"use client";

import { useMemo, useState } from "react";
import TaskCard from "./TaskCard";
import TaskMapLoader from "./TaskMapLoader";
import { formatHKD } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import { localizedText } from "@/lib/localize";
import type { Locale, TaskListItem } from "@/lib/types";

export default function LatestTasks({ tasks, locale }: { tasks: TaskListItem[]; locale: Locale }) {
  const dict = getDict(locale);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeId = selectedId ?? hoveredId;
  const points = useMemo(() => tasks.filter((task) => !task.remote).map((task) => {
    const label = formatHKD(task.budget, locale);
    return {
      id: task.id,
      lat: task.lat,
      lng: task.lng,
      label,
      ariaLabel: `${localizedText(task, locale).title} (${label})`,
    };
  }), [tasks, locale]);

  function selectTask(id: string) {
    setSelectedId(id);
    const card = document.getElementById(`card-${id}`);
    card?.focus({ preventScroll: true });
    card?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  return (
    <div className={points.length > 0 ? "home__latest home__latest--map" : "home__latest"}>
      <div className="home__tasks">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            locale={locale}
            dict={dict}
            active={task.id === activeId}
            onHover={setHoveredId}
          />
        ))}
      </div>
      {points.length > 0 && (
        <div className="home__task-map">
          <div className="home__task-map-canvas">
            <TaskMapLoader
              points={points}
              activeId={activeId}
              onSelect={selectTask}
              scrollZoom={false}
              ariaLabel={dict.home.recentMap}
            />
          </div>
          <p>{dict.browse.mapNote}</p>
        </div>
      )}
    </div>
  );
}
