import "server-only";
import { MIGRATIONS } from "./migrations";

/**
 * Minimal database adapter.
 *
 * With DATABASE_URL set it talks to a real Postgres server (production, staging,
 * or a local Postgres). Without it, it runs an in-process Postgres (PGlite) that
 * stores its files under .data/pglite, so `npm run dev` needs no setup.
 *
 * Queries use numbered placeholders ($1, $2) and plain SQL on purpose, so the
 * same statements run on both drivers.
 */
export interface Db {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
}

const globalForDb = globalThis as unknown as { __gauuDb?: Promise<Db> };

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { default: postgres } = await import("postgres");
    const sql = postgres(url, { max: 5, onnotice: () => {} });
    return {
      async query<T>(text: string, params: unknown[] = []) {
        const rows = await sql.unsafe(text, params as never[]);
        return rows as unknown as T[];
      },
    };
  }

  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.PGLITE_DIR ?? ".data/pglite";
  const { mkdirSync } = await import("node:fs");
  const { dirname } = await import("node:path");
  mkdirSync(dirname(dir), { recursive: true });
  const pg = new PGlite(dir);
  await pg.waitReady;
  return {
    async query<T>(text: string, params: unknown[] = []) {
      const res = await pg.query(text, params);
      return res.rows as T[];
    },
  };
}

async function migrate(db: Db): Promise<void> {
  await db.query(
    "CREATE TABLE IF NOT EXISTS schema_migrations (id text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
  );
  const done = new Set((await db.query<{ id: string }>("SELECT id FROM schema_migrations")).map((r) => r.id));
  for (const m of MIGRATIONS) {
    if (done.has(m.id)) continue;
    // Run each statement on its own so both drivers behave the same.
    const statements = m.sql
      .split(/;\s*(?:\n|$)/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const statement of statements) await db.query(statement);
    await db.query("INSERT INTO schema_migrations (id) VALUES ($1)", [m.id]);
  }
}

async function init(): Promise<Db> {
  const db = await connect();
  await migrate(db);
  const { seedSampleData } = await import("./seed-db");
  await seedSampleData(db);
  return db;
}

export function getDb(): Promise<Db> {
  if (!globalForDb.__gauuDb) {
    globalForDb.__gauuDb = init().catch((err) => {
      // Allow a retry on the next request if startup failed.
      globalForDb.__gauuDb = undefined;
      throw err;
    });
  }
  return globalForDb.__gauuDb;
}

/** Normalise driver differences for timestamps. */
export function iso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return new Date(String(value)).toISOString();
}
