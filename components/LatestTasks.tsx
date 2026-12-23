"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import TaskCard from "./TaskCard";
import Icon from "./Icon";
import TaskMapLoader from "./TaskMapLoader";
import type { MapBounds } from "./TaskMap";
import { categoryLabel, regionLabel } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import { localizedText } from "@/lib/localize";
import { CATEGORIES, REGIONS, regionOfDistrict } from "@/lib/reference";
import type { Locale, TaskListItem } from "@/lib/types";

/** Cards shown at first, and added by each press of Show more. */
const PAGE = 12;

/**
 * Open tasks newest first, with a map beside them. The list follows the visible map area,
 * so zooming or moving the map narrows it. Remote tasks have no pin and are always listed.
 */
export default function LatestTasks({ tasks: allTasks, locale }: { tasks: TaskListItem[]; locale: Locale }) {
  const dict = getDict(locale);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeId = selectedId ?? hoveredId;
  const [bounds, setBounds] = useState<MapBounds | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [cats, setCats] = useState<string[]>([]);
  const [regions, setRegions] = useState<string[]>([]);

  // Quick filters. A remote task suits any area, so it passes the area filter.
  const matchesCat = useCallback((t: TaskListItem, list: string[]) => list.length === 0 || list.includes(t.categoryId), []);
  const matchesRegion = useCallback(
    (t: TaskListItem, list: string[]) => list.length === 0 || t.remote || list.includes(regionOfDistrict(t.districtId) ?? ""),
    [],
  );
  const tasks = useMemo(
    () => allTasks.filter((t) => matchesCat(t, cats) && matchesRegion(t, regions)),
    [allTasks, cats, regions, matchesCat, matchesRegion],
  );
  // Counts on each chip follow the other filter, so a chip never promises tasks that are filtered out.
  const catCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of allTasks) if (matchesRegion(t, regions)) m.set(t.categoryId, (m.get(t.categoryId) ?? 0) + 1);
    return m;
  }, [allTasks, regions, matchesRegion]);
  const regionCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of allTasks) {
      if (!matchesCat(t, cats) || t.remote) continue;
      const r = regionOfDistrict(t.districtId);
      if (r) m.set(r, (m.get(r) ?? 0) + 1);
    }
    return m;
  }, [allTasks, cats, matchesCat]);

  function toggle(list: string[], set: (v: string[]) => void, id: string) {
    set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
    setLimit(PAGE);
  }
  function clearFilters() {
    setCats([]);
    setRegions([]);
    setLimit(PAGE);
  }
  const filtering = cats.length + regions.length > 0;

  // "See all tasks" keeps whatever is picked here.
  const picked = new URLSearchParams();
  if (cats.length) picked.set("category", cats.join(","));
  if (regions.length) picked.set("region", regions.join(","));
  const allHref = `/${locale}/tasks${picked.size ? `?${picked}` : ""}`;

  const points = useMemo(() => tasks.filter((task) => !task.remote).map((task) => ({
    id: task.id,
    lat: task.lat,
    lng: task.lng,
    categoryId: task.categoryId,
    ariaLabel: localizedText(task, locale).title,
  })), [tasks, locale]);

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

  const hasMap = allTasks.some((t) => !t.remote);
  const noMatch = tasks.length === 0 ? dict.home.noResultsFilter : dict.browse.noResultsMap;

  return (
    <>
    <div className="qfilter" role="group" aria-label={dict.home.filterGroup}>
      <div className="qfilter__row">
        <span className="qfilter__label">{dict.home.filterRegion}</span>
        <div className="qfilter__chips">
          <button type="button" className="chip" aria-pressed={regions.length === 0} onClick={() => setRegions([])}>
            {dict.home.filterAll}
          </button>
          {REGIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              className="chip chip--region"
              aria-pressed={regions.includes(r.id)}
              onClick={() => toggle(regions, setRegions, r.id)}
            >
              {regionLabel(r, locale)}
              <span className="chip__n">{regionCounts.get(r.id) ?? 0}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="qfilter__row">
        <span className="qfilter__label">{dict.home.filterCategory}</span>
        <div className="qfilter__chips">
          <button type="button" className="chip" aria-pressed={cats.length === 0} onClick={() => setCats([])}>
            {dict.home.filterAll}
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className="chip chip--cat"
              aria-pressed={cats.includes(c.id)}
              onClick={() => toggle(cats, setCats, c.id)}
            >
              <Icon name={c.id} size={16} />
              {categoryLabel(c, locale)}
              <span className="chip__n">{catCounts.get(c.id) ?? 0}</span>
            </button>
          ))}
        </div>
      </div>
      {filtering && (
        <button type="button" className="qfilter__clear" onClick={clearFilters}>
          {dict.home.filterClear}
        </button>
      )}
    </div>
    <div className={hasMap ? "home__latest home__latest--map" : "home__latest"}>
      <div className="home__list">
        <div className="home__row">
          <p className="home__list-count" aria-live="polite">{dict.home.inArea(inView.length)}</p>
          <Link href={allHref} className="home__link">{dict.home.recentAll}</Link>
        </div>
        <div className="home__tasks">
          {shown.length === 0 ? (
            <p className="empty">{noMatch}</p>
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
      {hasMap && (
        <div className="home__task-map">
          <div className="home__task-map-canvas">
            <TaskMapLoader
              points={points}
              activeId={activeId}
              onSelect={selectTask}
              onBoundsChange={changeBounds}
              ariaLabel={dict.home.recentMap}
              clusterLabel={dict.browse.clusterLabel}
              unavailableLabel={dict.browse.mapUnavailable}
            />
          </div>
          <p>{dict.browse.mapNote}</p>
        </div>
      )}
    </div>
    </>
  );
}
