"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isLocale } from "@/lib/i18n";
import { validatePostTask, FIELD_STEP, type PostTaskField, type PostTaskInput } from "@/lib/post-task";
import { districtById } from "@/lib/reference";
import { countTasksPostedSince, createTask } from "@/lib/repository";

export interface PostTaskResult {
  errors?: Partial<Record<PostTaskField, true>>;
  /** First wizard step that has an error, so the form can jump back to it. */
  step?: number;
  limit?: boolean;
  failed?: boolean;
}

const DAILY_LIMIT = 10;

function slugify(title: string, id: string): string {
  const ascii = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
    .replace(/-+$/, "");
  return ascii.length >= 3 ? `${ascii}-${id}` : `task-${id}`;
}

/** Small, repeatable offset so pins show the general area and never the exact door. */
function jitter(seed: string): { dLat: number; dLng: number } {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const a = ((h >>> 0) % 1000) / 1000;
  const b = (((h >>> 10) >>> 0) % 1000) / 1000;
  return { dLat: (a - 0.5) * 0.008, dLng: (b - 0.5) * 0.008 };
}

function clean(s: string, max: number): string {
  return s.replace(/\s+/g, " ").trim().slice(0, max);
}

export async function createTaskAction(locale: string, input: PostTaskInput): Promise<PostTaskResult> {
  if (!isLocale(locale)) return { failed: true };
  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/tasks/new`)}`);
  if (user.needsName) redirect(`/${locale}/welcome?next=${encodeURIComponent(`/${locale}/tasks/new`)}`);

  const errors = validatePostTask(input);
  const fields = Object.keys(errors) as PostTaskField[];
  if (fields.length) return { errors, step: Math.min(...fields.map((f) => FIELD_STEP[f])) };

  if ((await countTasksPostedSince(user.id, 24)) >= DAILY_LIMIT) return { limit: true };

  const id = randomBytes(4).toString("hex");
  const title = clean(input.title, 100);
  const district = districtById(input.districtId) ?? districtById("central-western") ?? null;
  const baseLat = district?.lat ?? 22.32;
  const baseLng = district?.lng ?? 114.17;
  const { dLat, dLng } = jitter(id + input.districtId);
  const landmark = clean(input.landmark, 60);

  const task = {
    id: `t_${id}`,
    slug: slugify(title, id),
    title,
    description: input.description.trim().slice(0, 2000),
    lang: input.lang === "en" ? ("en" as const) : ("zh-HK" as const),
    categoryId: input.categoryId,
    districtId: input.remote ? (district?.id ?? "") : input.districtId,
    area: input.remote ? "" : landmark,
    lat: baseLat + dLat,
    lng: baseLng + dLng,
    remote: input.remote,
    timingType: input.timingType,
    timingDate: input.timingType === "flexible" ? null : input.date,
    timeOfDay: input.timeOfDay,
    budget: Number(input.budget),
    posterId: user.id,
    access: {
      floor: input.floor === "" ? undefined : Number(input.floor),
      lift: input.lift === "" ? undefined : input.lift === "yes",
      loadingBay: input.loadingBay === "" ? undefined : input.loadingBay === "yes",
    },
  };

  try {
    await createTask(task);
  } catch (err) {
    console.error("[post-task] insert failed", err);
    return { failed: true };
  }
  redirect(`/${locale}/tasks/${task.slug}`);
}
