"use client";

import { useMemo, useState } from "react";
import TaskCard from "./TaskCard";
import TaskMapLoader from "./TaskMapLoader";
import type { MapBounds } from "./TaskMap";
import { CATEGORIES, DISTRICTS } from "@/lib/reference";
import { categoryLabel, districtLabel, formatHKD } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import { searchText } from "@/lib/localize";
import type { Locale, TaskListItem } from "@/lib/types";

type Sort = "newest" | "priceLow" | "priceHigh" | "offers";

const PRICE_STEPS = [200, 500, 1000, 2000, 5000];

export default function BrowseClient({ tasks, locale }: { tasks: TaskListItem[]; locale: Locale }) {
  const dict = getDict(locale);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [district, setDistrict] = useState("");
  const [maxPrice, setMaxPrice] = useState(0);
  const [openOnly, setOpenOnly] = useState(true);
  const [sort, setSort] = useState<Sort>("newest");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");
  const [mapSearch, setMapSearch] = useState(true);
  const [bounds, setBounds] = useState<MapBounds | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (openOnly && t.status !== "open") return false;
      if (category && t.categoryId !== category) return false;
      if (district && t.districtId !== district) return false;
      if (maxPrice && t.budget > maxPrice) return false;
      if (q) {
        if (!searchText(t).includes(q)) return false;
      }
      return true;
    });
    const sorted = [...list];
    if (sort === "priceLow") sorted.sort((a, b) => a.budget - b.budget);
    else if (sort === "priceHigh") sorted.sort((a, b) => b.budget - a.budget);
    else if (sort === "offers") sorted.sort((a, b) => b.offerCount - a.offerCount);
    else sorted.sort((a, b) => (a.postedAt < b.postedAt ? 1 : -1));
    return sorted;
  }, [tasks, query, category, district, maxPrice, openOnly, sort]);

  // Every task that matches the filters gets a pin. The list may show fewer of them.
  const points = useMemo(
    () =>
      filtered
        .filter((t) => !t.remote)
        .map((t) => ({ id: t.id, lat: t.lat, lng: t.lng, label: formatHKD(t.budget, locale) })),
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
  const hasFilters = query !== "" || category !== "" || district !== "" || maxPrice !== 0 || !openOnly;

  function clearFilters() {
    setQuery("");
    setCategory("");
    setDistrict("");
    setMaxPrice(0);
    setOpenOnly(true);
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
      <div className="filters" role="search">
        <input
          className="filters__search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={dict.browse.searchPlaceholder}
          aria-label={dict.browse.searchPlaceholder}
        />
        <label className="filters__field">
          <span className="sr-only">{dict.browse.category}</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">{dict.browse.allCategories}</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {categoryLabel(c, locale)}
              </option>
            ))}
          </select>
        </label>
        <label className="filters__field">
          <span className="sr-only">{dict.browse.district}</span>
          <select value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option value="">{dict.browse.allDistricts}</option>
            {DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {districtLabel(d, locale)}
              </option>
            ))}
          </select>
        </label>
        <label className="filters__field">
          <span className="sr-only">{dict.browse.maxPrice}</span>
          <select value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}>
            <option value={0}>{dict.browse.anyPrice}</option>
            {PRICE_STEPS.map((p) => (
              <option key={p} value={p}>
                {`${dict.browse.maxPrice} ${formatHKD(p, locale)}`}
              </option>
            ))}
          </select>
        </label>
        <label className="filters__field">
          <span className="sr-only">{dict.browse.status}</span>
          <select value={openOnly ? "open" : "all"} onChange={(e) => setOpenOnly(e.target.value === "open")}>
            <option value="open">{dict.browse.openOnly}</option>
            <option value="all">{dict.browse.allStatuses}</option>
          </select>
        </label>
        <label className="filters__field">
          <span className="sr-only">{dict.browse.sort}</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="newest">{dict.browse.sortNewest}</option>
            <option value="priceLow">{dict.browse.sortPriceLow}</option>
            <option value="priceHigh">{dict.browse.sortPriceHigh}</option>
            <option value="offers">{dict.browse.sortOffers}</option>
          </select>
        </label>
        <div className="view-toggle" role="group">
          <button
            type="button"
            className={mobileView === "list" ? "is-on" : ""}
            onClick={() => setMobileView("list")}
          >
            {dict.browse.showList}
          </button>
          <button
            type="button"
            className={mobileView === "map" ? "is-on" : ""}
            onClick={() => setMobileView("map")}
          >
            {dict.browse.showMap}
          </button>
        </div>
      </div>

      <div className={`browse__body browse__body--${mobileView}`}>
        <section className="browse__list" aria-label={dict.browse.title}>
          <div className="browse__count" aria-live="polite">
            <strong>{dict.browse.results(visible.length)}</strong>
            {hasFilters ? (
              <button type="button" className="link-button" onClick={clearFilters}>
                {dict.browse.clear}
              </button>
            ) : null}
          </div>
          {visible.length === 0 ? (
            <p className="empty">{filtered.length > 0 && mapSearch ? dict.browse.noResultsMap : dict.browse.noResults}</p>
          ) : (
            visible.map((t) => (
              <TaskCard key={t.id} task={t} locale={locale} dict={dict} active={t.id === activeId} onHover={setActiveId} />
            ))
          )}
        </section>
        <section className="browse__map" aria-label={dict.browse.showMap}>
          <TaskMapLoader
            points={points}
            activeId={activeId}
            onSelect={selectFromMap}
            onBoundsChange={setBounds}
            ariaLabel={dict.browse.showMap}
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
    </main>
  );
}
