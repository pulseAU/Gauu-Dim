"use client";

import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import FiltersSheet, { DEFAULT_FILTERS, activeFilterCount, type Filters } from "./FiltersSheet";
import Icon from "./Icon";
import TaskCard from "./TaskCard";
import TaskMapLoader from "./TaskMapLoader";
import type { MapBounds } from "./TaskMap";
import { CATEGORIES, REGIONS, districtById, regionOfDistrict } from "@/lib/reference";
import { categoryLabel, regionLabel } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import { localizedText, searchText } from "@/lib/localize";
import type { Locale, TaskListItem } from "@/lib/types";

type Sort = "newest" | "priceLow" | "priceHigh" | "offers";

/** Straight line distance in km between two points. */
function km(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(bLat - aLat) / 2) ** 2 +
    Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(rad(bLng - aLng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export default function BrowseClient({ tasks, locale }: { tasks: TaskListItem[]; locale: Locale }) {
  const dict = getDict(locale);
  const params = useSearchParams();
  const [query, setQuery] = useState(() => params.get("q") ?? "");
  const [filters, setFilters] = useState<Filters>(() => ({
    ...DEFAULT_FILTERS,
    categories: (params.get("category") ?? "").split(",").filter((id) => CATEGORIES.some((c) => c.id === id)),
  }));
  // Areas picked on the home page. Shown as chips here, pressed to remove.
  const [regions, setRegions] = useState<string[]>(() =>
    (params.get("region") ?? "").split(",").filter((id) => REGIONS.some((r) => r.id === id)),
  );
  const [sort, setSort] = useState<Sort>("newest");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");
  const [mapSearch, setMapSearch] = useState(true);
  const [bounds, setBounds] = useState<MapBounds | null>(null);

  const patch = useCallback((p: Partial<Filters>) => setFilters((f) => ({ ...f, ...p })), []);
  const reset = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setRegions([]);
  }, []);
  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const centre = districtById(filters.district);
    const min = filters.minPrice ? Number(filters.minPrice) : 0;
    const max = filters.maxPrice ? Number(filters.maxPrice) : 0;
    const list = tasks.filter((t) => {
      if (filters.openOnly && t.status !== "open") return false;
      if (filters.noOffersOnly && t.offerCount > 0) return false;
      if (filters.categories.length && !filters.categories.includes(t.categoryId)) return false;
      if (regions.length && !t.remote && !regions.includes(regionOfDistrict(t.districtId) ?? "")) return false;
      if (filters.mode === "inperson" && t.remote) return false;
      if (filters.mode === "remote" && !t.remote) return false;
      if (centre && filters.mode !== "remote" && !t.remote && km(t.lat, t.lng, centre.lat, centre.lng) > filters.distance) return false;
      if (min && t.budget < min) return false;
      if (max && t.budget > max) return false;
      if (q && !searchText(t).includes(q)) return false;
      return true;
    });
    const sorted = [...list];
    if (sort === "priceLow") sorted.sort((a, b) => a.budget - b.budget);
    else if (sort === "priceHigh") sorted.sort((a, b) => b.budget - a.budget);
    else if (sort === "offers") sorted.sort((a, b) => b.offerCount - a.offerCount);
    else sorted.sort((a, b) => (a.postedAt < b.postedAt ? 1 : -1));
    return sorted;
  }, [tasks, query, filters, regions, sort]);

  // Every task that matches the filters gets a pin. The list may show fewer of them.
  const points = useMemo(
    () =>
      filtered
        .filter((t) => !t.remote)
        .map((task) => ({
          id: task.id,
          lat: task.lat,
          lng: task.lng,
          categoryId: task.categoryId,
          ariaLabel: localizedText(task, locale).title,
        })),
    [filtered, locale],
  );

  // With "update the list as I move the map" on, the list follows the visible map area.
  // Remote tasks have no place on the map, so they are always listed.
  const visible = useMemo(() => {
    if (!mapSearch || !bounds) return filtered;
    return filtered.filter(
      (t) =>
        t.remote ||
        (t.lat >= bounds.south && t.lat <= bounds.north && t.lng >= bounds.west && t.lng <= bounds.east),
    );
  }, [filtered, mapSearch, bounds]);

  const remoteCount = filtered.filter((t) => t.remote).length;
  const filterCount = activeFilterCount(filters);
  const hasFilters = query !== "" || filterCount > 0 || regions.length > 0;

  function clearFilters() {
    setQuery("");
    setFilters(DEFAULT_FILTERS);
    setRegions([]);
  }

  function selectFromMap(id: string) {
    setActiveId(id);
    setMobileView("list");
    // Wait for the list to be visible on small screens before scrolling.
    requestAnimationFrame(() => {
      document.getElementById(`card-${id}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  }

  return (
    <main className="browse">
      <div className="qbar" role="search">
        <label className="qbar__search">
          <Icon name="search" size={20} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.browse.searchPlaceholder}
            aria-label={dict.browse.searchPlaceholder}
          />
        </label>
        <div className="qbar__chips">
          <button type="button" className="chipbtn chipbtn--filter" onClick={() => setSheetOpen(true)} aria-haspopup="dialog">
            <Icon name="filter" size={18} />
            <span>{dict.filters.button}</span>
            {filterCount > 0 ? <span className="chipbtn__badge" aria-label={dict.filters.active(filterCount)}>{filterCount}</span> : null}
          </button>
          <label className="chipbtn chipbtn--sort">
            <span className="sr-only">{dict.browse.sort}</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="newest">{dict.browse.sortNewest}</option>
              <option value="priceLow">{dict.browse.sortPriceLow}</option>
              <option value="priceHigh">{dict.browse.sortPriceHigh}</option>
              <option value="offers">{dict.browse.sortOffers}</option>
            </select>
          </label>
          <span className="qbar__sep" aria-hidden="true" />
          {REGIONS.filter((r) => regions.includes(r.id)).map((r) => (
            <button
              key={r.id}
              type="button"
              className="chipbtn is-on"
              aria-pressed="true"
              onClick={() => setRegions(regions.filter((x) => x !== r.id))}
            >
              <span>{regionLabel(r, locale)} ×</span>
            </button>
          ))}
          <button
            type="button"
            className={`chipbtn${filters.categories.length === 0 ? " is-on" : ""}`}
            aria-pressed={filters.categories.length === 0}
            onClick={() => patch({ categories: [] })}
          >
            {dict.browse.allChip}
          </button>
          {CATEGORIES.map((c) => {
            const on = filters.categories.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                className={`chipbtn${on ? " is-on" : ""}`}
                aria-pressed={on}
                onClick={() => patch({ categories: on ? filters.categories.filter((x) => x !== c.id) : [...filters.categories, c.id] })}
              >
                <Icon name={c.id} size={16} />
                <span>{categoryLabel(c, locale)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={`browse__body browse__body--${mobileView}`}>
        <section className="browse__list" aria-labelledby="browse-title">
          <h1 className="browse__title" id="browse-title">{dict.browse.title}</h1>
          <div className="browse__count">
            <span aria-live="polite">{dict.browse.results(visible.length)}</span>
            {hasFilters ? (
              <button type="button" className="link-button" onClick={clearFilters}>
                {dict.browse.clear}
              </button>
            ) : null}
          </div>
          {visible.length === 0 ? (
            <p className="empty">{filtered.length > 0 && mapSearch ? dict.browse.noResultsMap : dict.browse.noResults}</p>
          ) : (
            <div className="tilegrid">
              {visible.map((t) => (
                <TaskCard key={t.id} task={t} locale={locale} dict={dict} active={t.id === activeId} onHover={setActiveId} />
              ))}
            </div>
          )}
        </section>
        <section className="browse__map" aria-label={dict.browse.showMap}>
          <TaskMapLoader
            points={points}
            activeId={activeId}
            onSelect={selectFromMap}
            onBoundsChange={setBounds}
            ariaLabel={dict.browse.showMap}
            clusterLabel={dict.browse.clusterLabel}
            unavailableLabel={dict.browse.mapUnavailable}
          />
          <label className="map-toggle">
            <input type="checkbox" checked={mapSearch} onChange={(e) => setMapSearch(e.target.checked)} />
            {dict.browse.mapSearch}
          </label>
          <p className="map-note">
            {dict.browse.mapNote}
            {mapSearch && remoteCount > 0 ? ` ${dict.browse.remoteListed(remoteCount)}.` : ""}
          </p>
        </section>
      </div>
      <div className="viewpill" role="group" aria-label={dict.browse.title}>
        <button type="button" aria-pressed={mobileView === "list"} className={mobileView === "list" ? "is-on" : ""} onClick={() => setMobileView("list")}>
          <Icon name="list" size={18} />{dict.browse.showList}
        </button>
        <button type="button" aria-pressed={mobileView === "map"} className={mobileView === "map" ? "is-on" : ""} onClick={() => setMobileView("map")}>
          <Icon name="map" size={18} />{dict.browse.showMap}
        </button>
      </div>
      {sheetOpen && (
        <FiltersSheet
          locale={locale}
          filters={filters}
          onChange={patch}
          onReset={reset}
          onClose={closeSheet}
          resultCount={filtered.length}
        />
      )}
    </main>
  );
}
