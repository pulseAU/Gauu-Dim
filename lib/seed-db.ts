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
  const existing = await db.query<{ n: number }>("SELECT count(*)::int AS n FROM tasks");
  if (existing[0]?.n > 0) return;

  const { profiles, tasks, offers, questions } = buildSeed();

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
