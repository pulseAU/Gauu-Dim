import "server-only";
import type { Db } from "./db";
import { buildSeed } from "./seed";

/**
 * Loads the invented sample data the first time the database is empty.
 * Set SEED_SAMPLE_DATA=false to start with an empty marketplace.
 * Sample rows are flagged is_sample so they can be removed later.
 */
export async function seedSampleData(db: Db): Promise<void> {
  if (process.env.SEED_SAMPLE_DATA === "false") return;
  const { profiles, tasks, offers, questions } = buildSeed();

  // Load on an empty database, and reload the sample rows (never real ones) when the sample set changed.
  const counts = await db.query<{ total: number; sample: number }>(
    `SELECT count(*)::int AS total, (count(*) FILTER (WHERE is_sample))::int AS sample FROM tasks`,
  );
  const { total, sample } = counts[0] ?? { total: 0, sample: 0 };
  if (sample === tasks.length) {
    // Update photos in place for an existing demo so saved offers and task activity survive.
    // The JSON is passed as text first. Cast straight to jsonb, postgres.js would encode it twice.
    const galleries = Object.fromEntries(tasks.map((task) => [task.id, task.photos ?? []]));
    await db.query(
      `WITH galleries AS (
         SELECT t.id, sampled.value AS urls
         FROM jsonb_each($1::text::jsonb) AS sampled
         JOIN tasks t ON t.id = sampled.key AND t.is_sample
       ), removed AS (
         DELETE FROM task_photos p USING galleries g
          WHERE p.task_id = g.id AND p.position >= jsonb_array_length(g.urls)
       )
       INSERT INTO task_photos (task_id, position, url)
       SELECT g.id, (photo.ordinality - 1)::int, photo.url
       FROM galleries g
       CROSS JOIN LATERAL jsonb_array_elements_text(g.urls) WITH ORDINALITY AS photo(url, ordinality)
       ON CONFLICT (task_id, position) DO UPDATE SET url = EXCLUDED.url
       WHERE task_photos.url IS DISTINCT FROM EXCLUDED.url`,
      [JSON.stringify(galleries)],
    );
    // Same for wording added or corrected later: translations, and offers that agree to the budget.
    const translations = tasks.flatMap((task) =>
      Object.entries(task.translations ?? {}).map(([lang, text]) => ({
        task_id: task.id,
        lang,
        title: text.title,
        description: text.description,
      })),
    );
    await db.query(
      `INSERT INTO task_translations (task_id, lang, title, description)
       SELECT x.task_id, x.lang, x.title, x.description
       FROM jsonb_to_recordset($1::text::jsonb) AS x(task_id text, lang text, title text, description text)
       JOIN tasks t ON t.id = x.task_id AND t.is_sample
       ON CONFLICT DO NOTHING`,
      [JSON.stringify(translations)],
    );
    const atBudget = offers.filter((offer) => offer.price === undefined).map((offer) => offer.id);
    await db.query(
      `UPDATE offers SET price = NULL
        WHERE price IS NOT NULL AND id IN (SELECT jsonb_array_elements_text($1::text::jsonb))`,
      [JSON.stringify(atBudget)],
    );
    return;
  }
  if (total > 0 && sample === 0) return;
  if (sample > 0) {
    await db.query("DELETE FROM tasks WHERE is_sample");
    await db.query("DELETE FROM users WHERE is_sample");
  }

  for (const p of profiles) {
    await db.query(
      `INSERT INTO users (id, phone, display_name, rating, review_count, completion_rate, id_verified, rebooked, is_sample)
       VALUES ($1, NULL, $2, $3, $4, $5, $6, $7, true) ON CONFLICT (id) DO NOTHING`,
      [p.id, p.name, p.rating, p.reviewCount, p.completionRate, p.idVerified, p.rebooked ?? 0],
    );
  }

  for (const t of tasks) {
    await db.query(
      `INSERT INTO tasks (id, slug, title, description, lang, category_id, district_id, area, lat, lng, remote,
                          timing_type, timing_date, time_of_day, budget, status, posted_at, poster_id,
                          access_floor, access_lift, access_loading_bay, is_sample)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,true)`,
      [
        t.id, t.slug, t.title, t.description, t.lang, t.categoryId, t.districtId, t.area, t.lat, t.lng, t.remote,
        t.timing.type, t.timing.date ?? null, t.timeOfDay, t.budget, t.status, t.postedAt, t.posterId,
        t.access?.floor ?? null, t.access?.lift ?? null, t.access?.loadingBay ?? null,
      ],
    );
  }

  for (const t of tasks) {
    for (const [i, url] of (t.photos ?? []).entries()) {
      await db.query("INSERT INTO task_photos (task_id, position, url) VALUES ($1,$2,$3)", [t.id, i, url]);
    }
  }

  for (const t of tasks) {
    for (const [lang, text] of Object.entries(t.translations ?? {})) {
      if (!text) continue;
      await db.query(
        "INSERT INTO task_translations (task_id, lang, title, description) VALUES ($1,$2,$3,$4)",
        [t.id, lang, text.title, text.description],
      );
    }
  }

  for (const o of offers) {
    await db.query(
      `INSERT INTO offers (id, task_id, tasker_id, message, availability, price, posted_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [o.id, o.taskId, o.taskerId, o.message, o.availability ?? null, o.price ?? null, o.postedAt],
    );
  }

  for (const q of questions) {
    await db.query(
      `INSERT INTO questions (id, task_id, author_id, text, reply_author_id, reply_text, posted_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [q.id, q.taskId, q.authorId, q.text, q.reply?.authorId ?? null, q.reply?.text ?? null, q.postedAt],
    );
  }
}
