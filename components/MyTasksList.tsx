"use client";

import Link from "next/link";
import { useState } from "react";
import TaskCard from "./TaskCard";
import { getDict } from "@/lib/i18n";
import type { Locale, TaskListItem, TaskStatus } from "@/lib/types";

type Show = "all" | TaskStatus;
const ORDER: TaskStatus[] = ["open", "assigned", "completed", "cancelled"];

/** The tasks you posted, grouped by status, with a filter like the phone app's "All tasks" menu. */
export default function MyTasksList({ tasks, locale }: { tasks: TaskListItem[]; locale: Locale }) {
  const dict = getDict(locale);
  const t = dict.myTasks;
  const [show, setShow] = useState<Show>("all");

  const groups = ORDER.filter((s) => show === "all" || show === s)
    .map((s) => ({ status: s, items: tasks.filter((x) => x.status === s) }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      <div className="mytasks__bar">
        <label className="bar__sort bar__sort--plain">
          <span className="sr-only">{t.title}</span>
          <select value={show} onChange={(e) => setShow(e.target.value as Show)}>
            <option value="all">{t.filter.all}</option>
            <option value="open">{t.filter.open}</option>
            <option value="assigned">{t.filter.assigned}</option>
            <option value="completed">{t.filter.completed}</option>
            <option value="cancelled">{t.filter.cancelled}</option>
          </select>
        </label>
      </div>

      {groups.length === 0 ? (
        <div className="empty-state">
          <h2>{t.emptyTitle}</h2>
          <p>{t.empty}</p>
          <Link href={`/${locale}/tasks/new`} className="button">{t.post}</Link>
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.status} className="mytasks__group">
            <h2 className="mytasks__heading">{t.sections[g.status]}</h2>
            <div className="mytasks__cards">
              {g.items.map((task) => (
                <TaskCard key={task.id} task={task} locale={locale} dict={dict} active={false} />
              ))}
            </div>
          </section>
        ))
      )}
      <p className="mytasks__note">{t.note}</p>
    </>
  );
}
