import { buildSeed } from "./seed";
import type { Offer, Profile, Question, TaskListItem } from "./types";

/**
 * Data access boundary. Everything the pages need comes through these
 * functions, so swapping the seed data for Postgres later only touches this file.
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

export async function listTasks(): Promise<TaskListItem[]> {
  const { tasks, offers, profiles } = buildSeed();
  const byId = new Map(profiles.map((p) => [p.id, p]));
  return tasks
    .map((t) => ({
      ...t,
      offerCount: offers.filter((o) => o.taskId === t.id).length,
      poster: byId.get(t.posterId) as Profile,
    }))
    .sort((a, b) => (a.postedAt < b.postedAt ? 1 : -1));
}

export async function getTaskDetail(slug: string): Promise<TaskDetail | null> {
  const seed = buildSeed();
  const byId = new Map(seed.profiles.map((p) => [p.id, p]));
  const task = seed.tasks.find((t) => t.slug === slug);
  if (!task) return null;

  const offers = seed.offers
    .filter((o) => o.taskId === task.id)
    .map((o) => ({ ...o, tasker: byId.get(o.taskerId) as Profile }))
    .sort((a, b) => (a.postedAt < b.postedAt ? 1 : -1));

  const questions = seed.questions
    .filter((q) => q.taskId === task.id)
    .map((q) => ({
      ...q,
      author: byId.get(q.authorId) as Profile,
      replyAuthor: q.reply ? byId.get(q.reply.authorId) : undefined,
    }));

  return {
    task: { ...task, offerCount: offers.length, poster: byId.get(task.posterId) as Profile },
    offers,
    questions,
  };
}
