import { formatDate } from "@/lib/format";
import type { Dict } from "@/lib/i18n";
import type { Locale, Task } from "@/lib/types";

/** Short timing text shared by the task card and the detail page. */
export function timingText(task: Task, dict: Dict, locale: Locale): string {
  if (task.timing.type === "flexible" || !task.timing.date) return dict.task.flexible;
  const prefix = task.timing.type === "on" ? dict.task.onDate : dict.task.beforeDate;
  return `${prefix} ${formatDate(task.timing.date, locale)}`;
}

export function timeOfDayText(task: Task, dict: Dict): string {
  return dict.task[task.timeOfDay];
}

export function statusText(task: Task, dict: Dict): string {
  return dict.task[task.status];
}
