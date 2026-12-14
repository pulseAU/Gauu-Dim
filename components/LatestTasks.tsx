"use client";

import { useCallback, useMemo, useState } from "react";
import TaskCard from "./TaskCard";
import TaskMapLoader from "./TaskMapLoader";
import type { MapBounds } from "./TaskMap";
import { formatHKD } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import { localizedText } from "@/lib/localize";
import type { Locale, TaskListItem } from "@/lib/types";

/** Cards shown at first, and added by each press of Show more. */
const PAGE = 12;

/**
 * Open tasks newest first, with a map beside them. The list follows the visible map area,
 * so zooming or moving the map narrows it. Remote tasks have no pin and are always listed.
 */
export default function LatestTasks({ tasks, locale }: { tasks: TaskListItem[]; locale: Locale }) {
  const dict = getDict(locale);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeId = selectedId ?? hoveredId;
  const [bounds, setBounds] = useState<MapBounds | null>(null);
  const [limit, setLimit] = useState(PAGE);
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

  const inView = useMemo(() => {
    if (!bounds) return tasks;
    return tasks.filter(
      (t) =>
        t.remote ||
        (t.lat >= bounds.south && t.lat <= bounds.north && t.lng >= bounds.west && t.lng <= bounds.east),
    );
  }, [tasks, bounds]);

  // A task picked on the map is always listed, first, even when it is past the current limit.
  const shown = useMemo(() => {
    const top = inView.slice(0, limit);
    const picked = selectedId ? inView.find((t) => t.id === selectedId) : undefined;
    if (!picked || top.some((t) => t.id === picked.id)) return top;
    return [picked, ...top];
  }, [inView, limit, selectedId]);

  const changeBounds = useCallback((b: MapBounds) => {
    setBounds(b);
    setLimit(PAGE);
  }, []);

  function selectTask(id: string) {
    setSelectedId(id);
    requestAnimationFrame(() => {
      const card = document.getElementById(`card-${id}`);
      card?.focus({ preventScroll: true });
      card?.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  }

  return (
    <div className={points.length > 0 ? "home__latest home__latest--map" : "home__latest"}>
      <div className="home__list">
        <p className="home__list-count" aria-live="polite">{dict.home.inArea(inView.length)}</p>
        <div className="home__tasks">
          {shown.length === 0 ? (
            <p className="empty">{dict.browse.noResultsMap}</p>
          ) : (
            shown.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                locale={locale}
                dict={dict}
                active={task.id === activeId}
                onHover={setHoveredId}
              />
            ))
          )}
          {inView.length > limit && (
            <button type="button" className="button button--ghost home__more" onClick={() => setLimit((n) => n + PAGE)}>
              {dict.home.showMore(inView.length - limit)}
            </button>
          )}
        </div>
      </div>
      {points.length > 0 && (
        <div className="home__task-map">
          <div className="home__task-map-canvas">
            <TaskMapLoader
              points={points}
              activeId={activeId}
              onSelect={selectTask}
              onBoundsChange={changeBounds}
              ariaLabel={dict.home.recentMap}
            />
          </div>
          <p>{dict.browse.mapNote}</p>
        </div>
      )}
    </div>
  );
}
