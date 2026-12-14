"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser, type CurrentUser } from "@/lib/auth";
import { isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import {
  acceptOffer,
  cancelTask,
  completeTask,
  countWrittenSince,
  createOffer,
  createQuestion,
  getTaskBasics,
  replyToQuestion,
  sendMessage,
  withdrawOffer,
} from "@/lib/repository";

/**
 * Everything a signed in person can do on a task page. The session decides who is acting,
 * never a form field, and each write also checks ownership in its own SQL statement.
 */

export type FormErrorKey =
  | "message" | "price" | "availability" | "text"
  | "closed" | "duplicate" | "own" | "limit" | "generic";

export interface FormState {
  error?: FormErrorKey;
  /** Goes up by one after each success, so a form knows to clear itself. */
  done?: number;
  /** What was typed, sent back with an error so React's form reset doesn't wipe it. */
  values?: Record<string, string>;
}

const OFFERS_PER_DAY = 20;
const QUESTIONS_PER_DAY = 20;
const MESSAGES_PER_DAY = 300;

function id(prefix: string): string {
  return `${prefix}_${randomBytes(6).toString("hex")}`;
}

/** Trims, normalises line breaks and caps the length. Line breaks are kept. */
function tidy(value: FormDataEntryValue | null, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);
}

function text(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

function localeOf(fd: FormData): Locale {
  const l = text(fd, "locale");
  return isLocale(l) ? l : "zh-HK";
}

async function requireUser(locale: Locale, slug: string): Promise<CurrentUser> {
  const here = `/${locale}/tasks/${slug}`;
  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/login?next=${encodeURIComponent(here)}`);
  if (user.needsName) redirect(`/${locale}/welcome?next=${encodeURIComponent(here)}`);
  return user;
}

function refresh(locale: Locale, slug: string): void {
  revalidatePath(`/${locale}/tasks/${slug}`);
  revalidatePath(`/${locale}/messages`);
  revalidatePath(`/${locale}/my-tasks`);
  revalidatePath(`/${locale}/my-offers`);
}

export async function makeOfferAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const locale = localeOf(fd);
  const task = await getTaskBasics(text(fd, "taskId"));
  if (!task) return { error: "generic" };
  const user = await requireUser(locale, task.slug);

  const message = tidy(fd.get("message"), 1000);
  const availability = tidy(fd.get("availability"), 200).replace(/\n/g, " ");
  const rawPrice = text(fd, "price").replace(/[,\s]/g, "").replace(/^HK\$/i, "");
  const values = { message, availability, price: text(fd, "price").slice(0, 12) };
  const fail = (error: FormErrorKey): FormState => ({ error, values });

  if (message.length < 10) return fail("message");
  if (availability.length > 100) return fail("availability");
  let price: number | null = null;
  if (rawPrice !== "") {
    if (!/^\d{1,6}$/.test(rawPrice)) return fail("price");
    price = Number(rawPrice);
    if (price < 50 || price > 100000) return fail("price");
  }

  if ((await countWrittenSince("offers", "tasker_id", user.id, 24)) >= OFFERS_PER_DAY) return fail("limit");

  const outcome = await createOffer({
    id: id("o"), taskId: task.id, taskerId: user.id, message, availability: availability || null, price,
  });
  if (outcome === "closed" || outcome === "duplicate" || outcome === "own") return fail(outcome);
  if (outcome !== "ok") return fail("generic");
  refresh(locale, task.slug);
  return { done: 1 };
}

export async function askQuestionAction(prev: FormState, fd: FormData): Promise<FormState> {
  const locale = localeOf(fd);
  const task = await getTaskBasics(text(fd, "taskId"));
  if (!task) return { error: "generic" };
  const user = await requireUser(locale, task.slug);

  const body = tidy(fd.get("text"), 500);
  const values = { text: body };
  if (body.length < 3) return { error: "text", values };
  if ((await countWrittenSince("questions", "author_id", user.id, 24)) >= QUESTIONS_PER_DAY) return { error: "limit", values };

  if (!(await createQuestion({ id: id("q"), taskId: task.id, authorId: user.id, text: body }))) {
    return { error: task.posterId === user.id ? "own" : "closed", values };
  }
  refresh(locale, task.slug);
  return { done: (prev.done ?? 0) + 1 };
}

export async function replyQuestionAction(prev: FormState, fd: FormData): Promise<FormState> {
  const locale = localeOf(fd);
  const task = await getTaskBasics(text(fd, "taskId"));
  if (!task) return { error: "generic" };
  const user = await requireUser(locale, task.slug);

  const body = tidy(fd.get("text"), 500);
  const values = { text: body };
  if (body.length < 3) return { error: "text", values };
  if (!(await replyToQuestion(text(fd, "questionId"), user.id, body))) return { error: "generic", values };
  refresh(locale, task.slug);
  return { done: (prev.done ?? 0) + 1 };
}

export async function sendMessageAction(prev: FormState, fd: FormData): Promise<FormState> {
  const locale = localeOf(fd);
  const task = await getTaskBasics(text(fd, "taskId"));
  if (!task) return { error: "generic" };
  const user = await requireUser(locale, task.slug);

  const body = tidy(fd.get("text"), 2000);
  const values = { text: body };
  if (body.length < 1) return { error: "text", values };
  if ((await countWrittenSince("messages", "sender_id", user.id, 24)) >= MESSAGES_PER_DAY) return { error: "limit", values };

  if (!(await sendMessage({ id: id("m"), taskId: task.id, senderId: user.id, body }))) return { error: "generic", values };
  refresh(locale, task.slug);
  return { done: (prev.done ?? 0) + 1 };
}

/** The buttons below are plain forms. If something is no longer allowed, the page simply reloads as it now is. */
async function simple(fd: FormData, run: (taskId: string, userId: string) => Promise<unknown>): Promise<void> {
  const locale = localeOf(fd);
  const task = await getTaskBasics(text(fd, "taskId"));
  if (!task) return;
  const user = await requireUser(locale, task.slug);
  await run(task.id, user.id);
  refresh(locale, task.slug);
}

export async function acceptOfferAction(fd: FormData): Promise<void> {
  const offerId = text(fd, "offerId");
  await simple(fd, (taskId, userId) => acceptOffer(taskId, offerId, userId));
}

export async function withdrawOfferAction(fd: FormData): Promise<void> {
  const offerId = text(fd, "offerId");
  await simple(fd, (_taskId, userId) => withdrawOffer(offerId, userId));
}

export async function cancelTaskAction(fd: FormData): Promise<void> {
  await simple(fd, (taskId, userId) => cancelTask(taskId, userId));
}

export async function completeTaskAction(fd: FormData): Promise<void> {
  await simple(fd, (taskId, userId) => completeTask(taskId, userId));
}
