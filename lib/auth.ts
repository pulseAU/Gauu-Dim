import "server-only";
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { getDb } from "./db";
import { devCodeVisible, sendOtp } from "./otp-sender";
import { normaliseHkPhone } from "./phone";
import type { Profile } from "./types";

export const SESSION_COOKIE = "gd_session";
const SESSION_DAYS = 30;
const OTP_MINUTES = 10;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_SECONDS = 30;
// Per hour. A phone can ask for 5 codes, one address for 15 codes and 40 wrong guesses.
const LIMIT_CODES_PER_PHONE = 5;
const LIMIT_CODES_PER_IP = 15;
const LIMIT_WRONG_PER_IP = 40;

export type AuthError =
  | "invalidPhone"
  | "tooSoon"
  | "tooMany"
  | "codeInvalid"
  | "codeExpired"
  | "tooManyAttempts"
  | "sendFailed"
  | "generic";

export interface CurrentUser {
  id: string;
  displayName: string;
  /** True until the person has chosen a display name. */
  needsName: boolean;
  /** The number they log in with. Only ever shown back to its owner. */
  phone: string;
  profile: Profile;
}

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (s) return s;
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET must be set in production.");
  return "dev-only-secret-do-not-use-in-production";
}

function hashCode(phone: string, code: string): string {
  return createHmac("sha256", secret()).update(`${phone}:${code}`).digest("hex");
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function newId(prefix: string): string {
  return `${prefix}_${randomBytes(8).toString("hex")}`;
}

// ---------- limits ----------

/** The caller's address as set by the host's proxy. Null when there is none, e.g. on a laptop. */
async function clientIp(): Promise<string | null> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return h.get("x-real-ip")?.trim() || forwarded || null;
}

/** Number of recorded events of this kind for this key in the last hour. */
async function recentEvents(kind: string, key: string): Promise<number> {
  const db = await getDb();
  const rows = await db.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM auth_events WHERE kind = $1 AND key = $2 AND created_at > now() - interval '1 hour'",
    [kind, key],
  );
  return Number(rows[0]?.n ?? 0);
}

async function recordEvent(kind: string, key: string): Promise<void> {
  const db = await getDb();
  await db.query("INSERT INTO auth_events (kind, key) VALUES ($1, $2)", [kind, key]);
  // Housekeeping, now and then, so the table stays small.
  if (Math.random() < 0.05) await db.query("DELETE FROM auth_events WHERE created_at < now() - interval '1 day'");
}

// ---------- one time codes ----------

export async function requestOtp(
  rawPhone: string,
): Promise<{ ok: true; phone: string; devCode?: string } | { ok: false; error: AuthError }> {
  const phone = normaliseHkPhone(rawPhone);
  if (!phone) return { ok: false, error: "invalidPhone" };

  const ip = await clientIp();
  if ((await recentEvents("code_phone", phone)) >= LIMIT_CODES_PER_PHONE) return { ok: false, error: "tooMany" };
  if (ip && (await recentEvents("code_ip", ip)) >= LIMIT_CODES_PER_IP) return { ok: false, error: "tooMany" };

  const db = await getDb();
  const existing = await db.query<{ seconds: number }>(
    "SELECT extract(epoch FROM (now() - last_sent_at))::float AS seconds FROM otp_codes WHERE phone = $1",
    [phone],
  );
  if (existing.length && Number(existing[0].seconds) < OTP_RESEND_SECONDS) {
    return { ok: false, error: "tooSoon" };
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  try {
    await sendOtp(phone, code);
  } catch (err) {
    console.error("[otp] send failed", err);
    return { ok: false, error: "sendFailed" };
  }

  await db.query(
    `INSERT INTO otp_codes (phone, code_hash, expires_at, attempts, last_sent_at)
     VALUES ($1, $2, now() + ($3 || ' minutes')::interval, 0, now())
     ON CONFLICT (phone) DO UPDATE
       SET code_hash = EXCLUDED.code_hash, expires_at = EXCLUDED.expires_at,
           attempts = 0, last_sent_at = now()`,
    [phone, hashCode(phone, code), String(OTP_MINUTES)],
  );

  await recordEvent("code_phone", phone);
  if (ip) await recordEvent("code_ip", ip);

  return { ok: true, phone, devCode: devCodeVisible() ? code : undefined };
}

export async function verifyOtp(
  rawPhone: string,
  rawCode: string,
): Promise<{ ok: true; userId: string } | { ok: false; error: AuthError }> {
  const phone = normaliseHkPhone(rawPhone);
  const code = rawCode.replace(/\s/g, "");
  if (!phone) return { ok: false, error: "invalidPhone" };
  if (!/^\d{6}$/.test(code)) return { ok: false, error: "codeInvalid" };

  const ip = await clientIp();
  if (ip && (await recentEvents("wrong_ip", ip)) >= LIMIT_WRONG_PER_IP) return { ok: false, error: "tooMany" };

  const db = await getDb();
  const rows = await db.query<{ code_hash: string; expired: boolean; attempts: number }>(
    "SELECT code_hash, (expires_at < now()) AS expired, attempts FROM otp_codes WHERE phone = $1",
    [phone],
  );
  if (!rows.length) return { ok: false, error: "codeExpired" };
  const row = rows[0];
  if (row.expired) return { ok: false, error: "codeExpired" };
  if (Number(row.attempts) >= OTP_MAX_ATTEMPTS) return { ok: false, error: "tooManyAttempts" };

  // Count the attempt before comparing, so parallel guesses can't skip the limit.
  await db.query("UPDATE otp_codes SET attempts = attempts + 1 WHERE phone = $1", [phone]);
  if (!safeEqual(row.code_hash, hashCode(phone, code))) {
    if (ip) await recordEvent("wrong_ip", ip);
    return { ok: false, error: "codeInvalid" };
  }

  await db.query("DELETE FROM otp_codes WHERE phone = $1", [phone]);

  const users = await db.query<{ id: string }>("SELECT id FROM users WHERE phone = $1", [phone]);
  let userId = users[0]?.id;
  if (!userId) {
    userId = newId("u");
    await db.query("INSERT INTO users (id, phone, display_name) VALUES ($1, $2, '')", [userId, phone]);
  }
  return { ok: true, userId };
}

// ---------- sessions ----------

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const db = await getDb();
  await db.query(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, now() + ($3 || ' days')::interval)`,
    [hashToken(token), userId, String(SESSION_DAYS)],
  );
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.query("DELETE FROM sessions WHERE token_hash = $1", [hashToken(token)]);
  }
  jar.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const rows = await db.query<{
    id: string; display_name: string; phone: string; rating: number; review_count: number;
    completion_rate: number; id_verified: boolean; rebooked: number;
  }>(
    `SELECT u.id, u.display_name, u.phone, u.rating, u.review_count, u.completion_rate, u.id_verified, u.rebooked
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [hashToken(token)],
  );
  if (!rows.length) return null;
  const r = rows[0];
  return {
    id: r.id,
    displayName: r.display_name,
    needsName: r.display_name === "",
    phone: r.phone,
    profile: {
      id: r.id,
      name: r.display_name,
      rating: Number(r.rating),
      reviewCount: Number(r.review_count),
      completionRate: Number(r.completion_rate),
      idVerified: r.id_verified,
    },
  };
}

export async function setDisplayName(userId: string, name: string): Promise<boolean> {
  const clean = name.replace(/\s+/g, " ").trim();
  if (clean.length < 2 || clean.length > 30) return false;
  const db = await getDb();
  await db.query("UPDATE users SET display_name = $1 WHERE id = $2", [clean, userId]);
  return true;
}

/** Only allow redirects back into this site's own pages for the same locale. */
export function safeNext(next: string | null | undefined, locale: string): string {
  const fallback = `/${locale}`;
  if (next === `/${locale}`) return next;
  if (!next || !next.startsWith(`/${locale}/`) || next.startsWith("//") || next.includes("\\")) return fallback;
  return next;
}
