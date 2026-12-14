import "server-only";
import { getDb, iso } from "./db";
import type { AccessInfo, Locale, Offer, Profile, Question, Task, TaskListItem, TimeOfDay, TimingType, TaskStatus } from "./types";

/**
 * Data access boundary. Pages and server actions go through these functions
 * and never write SQL themselves.
 */

export interface OfferView extends Offer {
  tasker: Profile;
}

export interface QuestionView extends Question {
  author: Profile;
  replyAuthor?: Profile;
}

export interface TaskDetail {
  task: TaskListItem;
  offers: OfferView[];
  questions: QuestionView[];
}

// ---------- row mapping ----------

interface UserRow {
  id: string;
  display_name: string;
  rating: number;
  review_count: number;
  completion_rate: number;
  id_verified: boolean;
  rebooked: number;
}

function toProfile(r: UserRow): Profile {
  return {
    id: r.id,
    name: r.display_name,
    rating: Number(r.rating),
    reviewCount: Number(r.review_count),
    completionRate: Number(r.completion_rate),
    idVerified: r.id_verified,
    rebooked: Number(r.rebooked) > 0 ? Number(r.rebooked) : undefined,
  };
}

interface TaskRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  lang: string;
  category_id: string;
  district_id: string;
  area: string;
  lat: number;
  lng: number;
  remote: boolean;
  timing_type: string;
  timing_date: string | null;
  time_of_day: string;
  budget: number;
  status: string;
  posted_at: unknown;
  poster_id: string;
  access_floor: number | null;
  access_lift: boolean | null;
  access_loading_bay: boolean | null;
  assigned_offer_id: string | null;
}

const TASK_COLUMNS = `t.id, t.slug, t.title, t.description, t.lang, t.category_id, t.district_id, t.area,
  t.lat, t.lng, t.remote, t.timing_type, t.timing_date::text AS timing_date, t.time_of_day, t.budget,
  t.status, t.posted_at, t.poster_id, t.access_floor, t.access_lift, t.access_loading_bay, t.assigned_offer_id`;

function toTask(r: TaskRow): Task {
  const access: AccessInfo = {};
  if (r.access_floor !== null) access.floor = Number(r.access_floor);
  if (r.access_lift !== null) access.lift = r.access_lift;
  if (r.access_loading_bay !== null) access.loadingBay = r.access_loading_bay;
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    description: r.description,
    lang: r.lang as Locale,
    categoryId: r.category_id,
    districtId: r.district_id,
    area: r.area,
    lat: Number(r.lat),
    lng: Number(r.lng),
    remote: r.remote,
    timing: r.timing_date
      ? { type: r.timing_type as TimingType, date: r.timing_date.slice(0, 10) }
      : { type: r.timing_type as TimingType },
    timeOfDay: r.time_of_day as TimeOfDay,
    budget: Number(r.budget),
    status: r.status as TaskStatus,
    assignedOfferId: r.assigned_offer_id ?? undefined,
    postedAt: iso(r.posted_at),
    posterId: r.poster_id,
    access: Object.keys(access).length ? access : undefined,
  };
}

const USER_COLUMNS = "id, display_name, rating, review_count, completion_rate, id_verified, rebooked";

async function profilesById(ids: string[]): Promise<Map<string, Profile>> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (!unique.length) return new Map();
  const db = await getDb();
  const marks = unique.map((_, i) => `$${i + 1}`).join(", ");
  const rows = await db.query<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id IN (${marks})`, unique);
  return new Map(rows.map((r) => [r.id, toProfile(r)]));
}

// ---------- tasks ----------

async function translationsFor(taskIds: string[] | null): Promise<Map<string, Task["translations"]>> {
  const db = await getDb();
  const rows = await db.query<{ task_id: string; lang: string; title: string; description: string }>(
    taskIds
      ? `SELECT task_id, lang, title, description FROM task_translations WHERE task_id IN (${taskIds.map((_, i) => `$${i + 1}`).join(", ")})`
      : "SELECT task_id, lang, title, description FROM task_translations",
    taskIds ?? [],
  );
  const map = new Map<string, NonNullable<Task["translations"]>>();
  for (const r of rows) {
    const entry = map.get(r.task_id) ?? {};
    entry[r.lang as Locale] = { title: r.title, description: r.description };
    map.set(r.task_id, entry);
  }
  return map;
}

async function photosFor(taskIds: string[] | null): Promise<Map<string, string[]>> {
  const db = await getDb();
  const rows = await db.query<{ task_id: string; url: string }>(
    taskIds
      ? `SELECT task_id, url FROM task_photos WHERE task_id IN (${taskIds.map((_, i) => `$${i + 1}`).join(", ")}) ORDER BY position`
      : "SELECT task_id, url FROM task_photos ORDER BY task_id, position",
    taskIds ?? [],
  );
  const map = new Map<string, string[]>();
  for (const r of rows) map.set(r.task_id, [...(map.get(r.task_id) ?? []), r.url]);
  return map;
}

// ---------- on demand translation ----------

export interface TranslatableTask {
  id: string;
  lang: Locale;
  title: string;
  description: string;
  translations: Task["translations"];
}

export async function getTranslatableTask(id: string): Promise<TranslatableTask | null> {
  const db = await getDb();
  const rows = await db.query<{ id: string; lang: string; title: string; description: string }>(
    "SELECT id, lang, title, description FROM tasks WHERE id = $1",
    [id],
  );
  const r = rows[0];
  if (!r) return null;
  return {
    id: r.id,
    lang: r.lang as Locale,
    title: r.title,
    description: r.description,
    translations: (await translationsFor([r.id])).get(r.id),
  };
}

/** Keeps the first translation if two people ask at once. */
export async function saveTranslation(taskId: string, lang: Locale, title: string, description: string): Promise<void> {
  const db = await getDb();
  await db.query(
    "INSERT INTO task_translations (task_id, lang, title, description) VALUES ($1,$2,$3,$4) ON CONFLICT (task_id, lang) DO NOTHING",
    [taskId, lang, title, description],
  );
}

/**
 * Reserves characters against this month's allowance. Returns false, and reserves nothing,
 * when that would go over the limit. One statement, so two requests can't both slip past.
 */
export async function reserveTranslationChars(chars: number, limit: number): Promise<boolean> {
  if (chars > limit) return false;
  const db = await getDb();
  const month = new Date().toISOString().slice(0, 7);
  const rows = await db.query(
    `INSERT INTO translation_usage (month, chars) VALUES ($1, $2)
     ON CONFLICT (month) DO UPDATE SET chars = translation_usage.chars + $2
       WHERE translation_usage.chars + $2 <= $3
     RETURNING chars`,
    [month, chars, limit],
  );
  return rows.length > 0;
}

/** Gives characters back when the translation service failed. */
export async function releaseTranslationChars(chars: number): Promise<void> {
  const db = await getDb();
  const month = new Date().toISOString().slice(0, 7);
  await db.query("UPDATE translation_usage SET chars = GREATEST(chars - $2, 0) WHERE month = $1", [month, chars]);
}

export async function listTasks(): Promise<TaskListItem[]> {
  const db = await getDb();
  const rows = await db.query<TaskRow & { offer_count: number }>(
    `SELECT ${TASK_COLUMNS},
            (SELECT count(*)::int FROM offers o WHERE o.task_id = t.id) AS offer_count
       FROM tasks t
      ORDER BY t.posted_at DESC`,
  );
  const people = await profilesById(rows.map((r) => r.poster_id));
  const translations = await translationsFor(null);
  const photos = await photosFor(null);
  return rows.map((r) => ({
    ...toTask(r),
    translations: translations.get(r.id),
    photos: photos.get(r.id),
    offerCount: Number(r.offer_count),
    poster: people.get(r.poster_id) as Profile,
  }));
}

export async function getTaskDetail(slug: string): Promise<TaskDetail | null> {
  const db = await getDb();
  const rows = await db.query<TaskRow>(`SELECT ${TASK_COLUMNS} FROM tasks t WHERE t.slug = $1`, [slug]);
  if (!rows.length) return null;
  const task = {
    ...toTask(rows[0]),
    translations: (await translationsFor([rows[0].id])).get(rows[0].id),
    photos: (await photosFor([rows[0].id])).get(rows[0].id),
  };

  const offerRows = await db.query<{
    id: string; task_id: string; tasker_id: string; message: string;
    availability: string | null; price: number | null; posted_at: unknown;
  }>(`SELECT id, task_id, tasker_id, message, availability, price, posted_at
        FROM offers WHERE task_id = $1 ORDER BY posted_at DESC`, [task.id]);

  const questionRows = await db.query<{
    id: string; task_id: string; author_id: string; text: string;
    reply_author_id: string | null; reply_text: string | null; posted_at: unknown;
  }>(`SELECT id, task_id, author_id, text, reply_author_id, reply_text, posted_at
        FROM questions WHERE task_id = $1 ORDER BY posted_at ASC`, [task.id]);

  const people = await profilesById([
    task.posterId,
    ...offerRows.map((o) => o.tasker_id),
    ...questionRows.flatMap((q) => [q.author_id, q.reply_author_id ?? ""]),
  ]);

  const offers: OfferView[] = offerRows.map((o) => ({
    id: o.id,
    taskId: o.task_id,
    taskerId: o.tasker_id,
    message: o.message,
    availability: o.availability ?? undefined,
    price: o.price === null ? undefined : Number(o.price),
    postedAt: iso(o.posted_at),
    tasker: people.get(o.tasker_id) as Profile,
  }));

  const questions: QuestionView[] = questionRows.map((q) => ({
    id: q.id,
    taskId: q.task_id,
    authorId: q.author_id,
    text: q.text,
    reply: q.reply_author_id && q.reply_text ? { authorId: q.reply_author_id, text: q.reply_text } : undefined,
    postedAt: iso(q.posted_at),
    author: people.get(q.author_id) as Profile,
    replyAuthor: q.reply_author_id ? people.get(q.reply_author_id) : undefined,
  }));

  return {
    task: { ...task, offerCount: offers.length, poster: people.get(task.posterId) as Profile },
    offers,
    questions,
  };
}

// ---------- posting ----------

export interface NewTask {
  id: string;
  slug: string;
  title: string;
  description: string;
  lang: Locale;
  categoryId: string;
  districtId: string;
  area: string;
  lat: number;
  lng: number;
  remote: boolean;
  timingType: TimingType;
  timingDate: string | null;
  timeOfDay: TimeOfDay;
  budget: number;
  posterId: string;
  access: AccessInfo;
}

export async function countTasksPostedSince(userId: string, hours: number): Promise<number> {
  const db = await getDb();
  const rows = await db.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM tasks WHERE poster_id = $1 AND posted_at > now() - ($2 || ' hours')::interval",
    [userId, String(hours)],
  );
  return Number(rows[0]?.n ?? 0);
}

export async function createTask(t: NewTask): Promise<void> {
  const db = await getDb();
  await db.query(
    `INSERT INTO tasks (id, slug, title, description, lang, category_id, district_id, area, lat, lng, remote,
                        timing_type, timing_date, time_of_day, budget, status, poster_id,
                        access_floor, access_lift, access_loading_bay, is_sample)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'open',$16,$17,$18,$19,false)`,
    [
      t.id, t.slug, t.title, t.description, t.lang, t.categoryId, t.districtId, t.area, t.lat, t.lng, t.remote,
      t.timingType, t.timingDate, t.timeOfDay, t.budget, t.posterId,
      t.access.floor ?? null, t.access.lift ?? null, t.access.loadingBay ?? null,
    ],
  );
}

// ---------- offers, questions, assignment ----------

export type WriteOutcome = "ok" | "not_found" | "closed" | "own" | "duplicate";

export async function getTaskBasics(taskId: string): Promise<{ id: string; slug: string; posterId: string; status: TaskStatus } | null> {
  const db = await getDb();
  const rows = await db.query<{ id: string; slug: string; poster_id: string; status: string }>(
    "SELECT id, slug, poster_id, status FROM tasks WHERE id = $1",
    [taskId],
  );
  const r = rows[0];
  return r ? { id: r.id, slug: r.slug, posterId: r.poster_id, status: r.status as TaskStatus } : null;
}

/** How many rows a person has written in a table in the last day, for simple rate limits. */
export async function countWrittenSince(
  table: "offers" | "questions" | "messages",
  userColumn: "tasker_id" | "author_id" | "sender_id",
  userId: string,
  hours: number,
): Promise<number> {
  const db = await getDb();
  const when = table === "messages" ? "created_at" : "posted_at";
  const rows = await db.query<{ n: number }>(
    `SELECT count(*)::int AS n FROM ${table} WHERE ${userColumn} = $1 AND ${when} > now() - ($2 || ' hours')::interval`,
    [userId, String(hours)],
  );
  return Number(rows[0]?.n ?? 0);
}

export async function createOffer(o: {
  id: string; taskId: string; taskerId: string; message: string; availability: string | null; price: number | null;
}): Promise<WriteOutcome> {
  const db = await getDb();
  const rows = await db.query(
    `INSERT INTO offers (id, task_id, tasker_id, message, availability, price)
     SELECT $1::text, t.id, $3::text, $4::text, $5::text, $6::integer
       FROM tasks t
      WHERE t.id = $2 AND t.status = 'open' AND t.poster_id <> $3
     ON CONFLICT (task_id, tasker_id) DO NOTHING
     RETURNING id`,
    [o.id, o.taskId, o.taskerId, o.message, o.availability, o.price],
  );
  if (rows.length) return "ok";
  const task = await getTaskBasics(o.taskId);
  if (!task) return "not_found";
  if (task.posterId === o.taskerId) return "own";
  if (task.status !== "open") return "closed";
  return "duplicate";
}

/** Takes back an offer, unless it has already been accepted. */
export async function withdrawOffer(offerId: string, taskerId: string): Promise<boolean> {
  const db = await getDb();
  const rows = await db.query(
    `DELETE FROM offers o
      WHERE o.id = $1 AND o.tasker_id = $2
        AND NOT EXISTS (SELECT 1 FROM tasks t WHERE t.assigned_offer_id = o.id)
      RETURNING o.id`,
    [offerId, taskerId],
  );
  return rows.length > 0;
}

export async function createQuestion(q: { id: string; taskId: string; authorId: string; text: string }): Promise<boolean> {
  const db = await getDb();
  const rows = await db.query(
    `INSERT INTO questions (id, task_id, author_id, text)
     SELECT $1::text, t.id, $3::text, $4::text FROM tasks t
      WHERE t.id = $2 AND t.status = 'open' AND t.poster_id <> $3
     RETURNING id`,
    [q.id, q.taskId, q.authorId, q.text],
  );
  return rows.length > 0;
}

/** Only the poster can reply, and only once per question. */
export async function replyToQuestion(questionId: string, posterId: string, text: string): Promise<boolean> {
  const db = await getDb();
  const rows = await db.query(
    `UPDATE questions q SET reply_author_id = $2, reply_text = $3
      WHERE q.id = $1 AND q.reply_text IS NULL
        AND EXISTS (SELECT 1 FROM tasks t WHERE t.id = q.task_id AND t.poster_id = $2)
      RETURNING q.id`,
    [questionId, posterId, text],
  );
  return rows.length > 0;
}

/** One statement, so two clicks can't assign a task twice. */
export async function acceptOffer(taskId: string, offerId: string, posterId: string): Promise<boolean> {
  const db = await getDb();
  const rows = await db.query(
    `UPDATE tasks SET status = 'assigned', assigned_offer_id = $2, assigned_at = now()
      WHERE id = $1 AND poster_id = $3 AND status = 'open'
        AND EXISTS (SELECT 1 FROM offers WHERE id = $2 AND task_id = $1)
      RETURNING id`,
    [taskId, offerId, posterId],
  );
  return rows.length > 0;
}

export async function cancelTask(taskId: string, posterId: string): Promise<boolean> {
  const db = await getDb();
  const rows = await db.query(
    "UPDATE tasks SET status = 'cancelled' WHERE id = $1 AND poster_id = $2 AND status IN ('open', 'assigned') RETURNING id",
    [taskId, posterId],
  );
  return rows.length > 0;
}

export async function completeTask(taskId: string, posterId: string): Promise<boolean> {
  const db = await getDb();
  const rows = await db.query(
    "UPDATE tasks SET status = 'completed', completed_at = now() WHERE id = $1 AND poster_id = $2 AND status = 'assigned' RETURNING id",
    [taskId, posterId],
  );
  return rows.length > 0;
}

// ---------- chat ----------

export interface ChatMessage {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export interface Chat {
  other: Profile;
  messages: ChatMessage[];
}

/** The chat for an assigned task. Only the poster and the person they chose can open it. */
export async function getChat(taskId: string, userId: string): Promise<Chat | null> {
  const db = await getDb();
  const rows = await db.query<{ poster_id: string; tasker_id: string }>(
    `SELECT t.poster_id, o.tasker_id FROM tasks t JOIN offers o ON o.id = t.assigned_offer_id
      WHERE t.id = $1 AND t.status IN ('assigned', 'completed')`,
    [taskId],
  );
  const r = rows[0];
  if (!r || (userId !== r.poster_id && userId !== r.tasker_id)) return null;
  const otherId = userId === r.poster_id ? r.tasker_id : r.poster_id;
  const people = await profilesById([otherId]);
  const other = people.get(otherId);
  if (!other) return null;
  const msgs = await db.query<{ id: string; sender_id: string; body: string; created_at: unknown }>(
    "SELECT id, sender_id, body, created_at FROM messages WHERE task_id = $1 ORDER BY created_at ASC, id ASC LIMIT 500",
    [taskId],
  );
  return {
    other,
    messages: msgs.map((m) => ({ id: m.id, senderId: m.sender_id, body: m.body, createdAt: iso(m.created_at) })),
  };
}

export async function sendMessage(m: { id: string; taskId: string; senderId: string; body: string }): Promise<boolean> {
  const db = await getDb();
  const rows = await db.query(
    `INSERT INTO messages (id, task_id, sender_id, body)
     SELECT $1::text, t.id, $3::text, $4::text
       FROM tasks t JOIN offers o ON o.id = t.assigned_offer_id
      WHERE t.id = $2 AND t.status IN ('assigned', 'completed') AND (t.poster_id = $3 OR o.tasker_id = $3)
     RETURNING id`,
    [m.id, m.taskId, m.senderId, m.body],
  );
  return rows.length > 0;
}

export interface Conversation {
  taskId: string;
  slug: string;
  title: string;
  lang: Locale;
  status: TaskStatus;
  /** What you are to this task. */
  role: "poster" | "tasker";
  other: Profile;
  lastBody?: string;
  lastAt?: string;
  lastMine?: boolean;
}

export async function listConversations(userId: string): Promise<Conversation[]> {
  const db = await getDb();
  const rows = await db.query<{
    id: string; slug: string; title: string; lang: string; status: string; poster_id: string; tasker_id: string;
    last_body: string | null; last_at: unknown; last_sender: string | null; assigned_at: unknown;
  }>(
    `SELECT * FROM (
       SELECT t.id, t.slug, t.title, t.lang, t.status, t.poster_id, o.tasker_id, t.assigned_at,
              (SELECT body FROM messages m WHERE m.task_id = t.id ORDER BY m.created_at DESC, m.id DESC LIMIT 1) AS last_body,
              (SELECT created_at FROM messages m WHERE m.task_id = t.id ORDER BY m.created_at DESC, m.id DESC LIMIT 1) AS last_at,
              (SELECT sender_id FROM messages m WHERE m.task_id = t.id ORDER BY m.created_at DESC, m.id DESC LIMIT 1) AS last_sender
         FROM tasks t JOIN offers o ON o.id = t.assigned_offer_id
        WHERE t.status IN ('assigned', 'completed') AND (t.poster_id = $1 OR o.tasker_id = $1)
     ) x ORDER BY COALESCE(x.last_at, x.assigned_at) DESC NULLS LAST`,
    [userId],
  );
  const people = await profilesById(rows.map((r) => (r.poster_id === userId ? r.tasker_id : r.poster_id)));
  return rows.flatMap((r) => {
    const otherId = r.poster_id === userId ? r.tasker_id : r.poster_id;
    const other = people.get(otherId);
    if (!other) return [];
    return [{
      taskId: r.id,
      slug: r.slug,
      title: r.title,
      lang: r.lang as Locale,
      status: r.status as TaskStatus,
      role: r.poster_id === userId ? ("poster" as const) : ("tasker" as const),
      other,
      lastBody: r.last_body ?? undefined,
      lastAt: r.last_at ? iso(r.last_at) : undefined,
      lastMine: r.last_sender ? r.last_sender === userId : undefined,
    }];
  });
}

// ---------- my offers ----------

export type MyOfferState = "pending" | "accepted" | "completed" | "declined" | "cancelled";

export interface MyOffer {
  offerId: string;
  price?: number;
  postedAt: string;
  state: MyOfferState;
  task: TaskListItem;
}

export async function listMyOffers(userId: string): Promise<MyOffer[]> {
  const db = await getDb();
  const mine = await db.query<{ id: string; task_id: string; price: number | null; posted_at: unknown }>(
    "SELECT id, task_id, price, posted_at FROM offers WHERE tasker_id = $1 ORDER BY posted_at DESC",
    [userId],
  );
  if (!mine.length) return [];
  const byId = new Map((await listTasks()).map((t) => [t.id, t]));
  return mine.flatMap((o) => {
    const task = byId.get(o.task_id);
    if (!task) return [];
    let state: MyOfferState = "pending";
    if (task.status === "cancelled") state = "cancelled";
    else if (task.assignedOfferId === o.id) state = task.status === "completed" ? "completed" : "accepted";
    else if (task.status !== "open") state = "declined";
    return [{ offerId: o.id, price: o.price === null ? undefined : Number(o.price), postedAt: iso(o.posted_at), state, task }];
  });
}
