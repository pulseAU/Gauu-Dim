"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { renderToStaticMarkup } from "react-dom/server";
import Icon from "./Icon";
import { HK_CENTER } from "@/lib/reference";

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  /** Category id, picks the icon drawn on the pin. */
  categoryId: string;
  ariaLabel: string;
}

export interface MapBounds {
  west: number;
  south: number;
  east: number;
  north: number;
}

interface Props {
  points: MapPoint[];
  /** Called when the visible area changes, after the user stops moving the map. */
  onBoundsChange?: (bounds: MapBounds) => void;
  activeId?: string | null;
  onSelect?: (id: string) => void;
  /** Zoom used when there is a single point, or before points load. */
  zoom?: number;
  /** Fit the map to all points whenever the set of points changes. */
  fit?: boolean;
  ariaLabel: string;
  scrollZoom?: boolean;
  unavailableLabel: string;
  /** Spoken label for a numbered group of pins. */
  clusterLabel?: (count: number) => string;
}

/** Pins closer than this on screen are drawn as one numbered group. */
const CLUSTER_PX = 54;
/** Zoomed in this far, every task gets its own pin. */
const CLUSTER_MAX_ZOOM = 15;

function groupPoints(map: maplibregl.Map, points: MapPoint[]): MapPoint[][] {
  if (map.getZoom() >= CLUSTER_MAX_ZOOM) return points.map((p) => [p]);
  const groups: { x: number; y: number; items: MapPoint[] }[] = [];
  for (const p of points) {
    const { x, y } = map.project([p.lng, p.lat]);
    const near = groups.find((g) => Math.hypot(g.x - x, g.y - y) < CLUSTER_PX);
    if (near) near.items.push(p);
    else groups.push({ x, y, items: [p] });
  }
  return groups.map((g) => g.items);
}

/**
 * Free OpenStreetMap based vector style, fine for development. Swap for a paid
 * tile provider before launch, and check Hong Kong street and building coverage.
 */
const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

function fitToPoints(map: maplibregl.Map, points: MapPoint[], zoom?: number) {
  if (points.length === 1) {
    map.jumpTo({ center: [points[0].lng, points[0].lat], zoom: zoom ?? 14 });
  } else if (points.length > 1) {
    const bounds = new maplibregl.LngLatBounds();
    points.forEach((p) => bounds.extend([p.lng, p.lat]));
    map.fitBounds(bounds, { padding: 56, maxZoom: 13, duration: 0 });
  }
}

export default function TaskMap({ points, activeId, onSelect, onBoundsChange, zoom, fit = true, scrollZoom = true, ariaLabel, unavailableLabel, clusterLabel }: Props) {
  const [unavailable, setUnavailable] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  /** Markers on the map, keyed by task id, or by all the ids in a group. */
  const pinsRef = useRef<Map<string, { marker: maplibregl.Marker; el: HTMLButtonElement; ids: string[] }>>(new Map());
  const activeRef = useRef(activeId);
  const clusterLabelRef = useRef(clusterLabel);
  const onSelectRef = useRef(onSelect);
  const lastFitKey = useRef<string>("");
  const onBoundsRef = useRef(onBoundsChange);
  const pointsRef = useRef(points);
  const pendingFit = useRef(false);
  const zoomRef = useRef(zoom);

  useEffect(() => {
    onSelectRef.current = onSelect;
    onBoundsRef.current = onBoundsChange;
    pointsRef.current = points;
    zoomRef.current = zoom;
    clusterLabelRef.current = clusterLabel;
  }, [onSelect, onBoundsChange, points, zoom, clusterLabel]);

  const highlight = useCallback(() => {
    pinsRef.current.forEach(({ el, ids }) => {
      const active = !!activeRef.current && ids.includes(activeRef.current);
      el.classList.toggle("pin--active", active);
      el.style.zIndex = active ? "2" : "1";
    });
  }, []);

  /** Puts the right pins and groups on the map for the current points and zoom. */
  const draw = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const pins = pinsRef.current;
    const groups = new Map(groupPoints(map, pointsRef.current).map((g) => [g.map((p) => p.id).join(","), g]));

    pins.forEach((pin, key) => {
      if (!groups.has(key)) {
        pin.marker.remove();
        pins.delete(key);
      }
    });

    groups.forEach((group, key) => {
      const [first] = group;
      const single = group.length === 1;
      const label = single ? first.ariaLabel : (clusterLabelRef.current?.(group.length) ?? String(group.length));
      const lng = group.reduce((sum, p) => sum + p.lng, 0) / group.length;
      const lat = group.reduce((sum, p) => sum + p.lat, 0) / group.length;
      const existing = pins.get(key);
      if (existing) {
        existing.el.setAttribute("aria-label", label);
        existing.el.title = label;
        existing.marker.setLngLat([lng, lat]);
        return;
      }
      const el = document.createElement("button");
      el.type = "button";
      el.className = single ? "pin" : "pin pin--cluster";
      if (single) el.innerHTML = renderToStaticMarkup(<Icon name={first.categoryId} size={20} />);
      else el.textContent = String(group.length);
      el.title = label;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        if (single) {
          onSelectRef.current?.(first.id);
          return;
        }
        const bounds = new maplibregl.LngLatBounds();
        group.forEach((p) => bounds.extend([p.lng, p.lat]));
        // A short straight zoom. The default flight takes several seconds from a wide view.
        map.fitBounds(bounds, { padding: 72, maxZoom: CLUSTER_MAX_ZOOM + 1, linear: true, duration: 600 });
      });
      const marker = new maplibregl.Marker({ element: el, anchor: single ? "bottom" : "center" })
        .setLngLat([lng, lat])
        .addTo(map);
      el.setAttribute("aria-label", label);
      pins.set(key, { marker, el, ids: group.map((p) => p.id) });
    });
    highlight();
  }, [highlight]);

  // Create the map once.
  useEffect(() => {
    if (!containerRef.current) return;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: STYLE_URL,
        center: HK_CENTER,
        zoom: zoom ?? 10.3,
        attributionControl: { compact: true },
        scrollZoom,
      });
    } catch {
      setUnavailable(true);
      return;
    }
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    mapRef.current = map;

    const el = containerRef.current;
    const sized = () => el.clientWidth >= 50 && el.clientHeight >= 50;

    // Tell the page what part of Hong Kong is on screen. A hidden map (small screens
    // while the list is showing) has no size, so it reports nothing and keeps its last area.
    const report = () => {
      if (!sized() || !onBoundsRef.current) return;
      const b = map.getBounds();
      onBoundsRef.current({ west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth() });
    };
    map.on("moveend", report);
    map.on("zoomend", draw);

    const observer = new ResizeObserver(() => {
      if (!sized()) return;
      map.resize();
      if (pendingFit.current) {
        pendingFit.current = false;
        fitToPoints(map, pointsRef.current, zoomRef.current);
      }
      report();
    });
    observer.observe(el);

    const pins = pinsRef.current;
    return () => {
      observer.disconnect();
      pins.forEach(({ marker }) => marker.remove());
      pins.clear();
      map.remove();
      mapRef.current = null;
      lastFitKey.current = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep markers in sync with the points, and fit the map when the set of tasks changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const key = points.map((p) => p.id).sort().join(",");
    const el = containerRef.current;
    const sized = !!el && el.clientWidth >= 50 && el.clientHeight >= 50;
    if (fit && key !== lastFitKey.current) {
      lastFitKey.current = key;
      if (sized) fitToPoints(map, points, zoom);
      else pendingFit.current = true;
    } else if (!fit && points.length === 1 && key !== lastFitKey.current) {
      lastFitKey.current = key;
      map.jumpTo({ center: [points[0].lng, points[0].lat], zoom: zoom ?? 14 });
    }
    draw();
  }, [points, fit, zoom, draw]);

  // Highlight the active pin, or the group it sits in.
  useEffect(() => {
    activeRef.current = activeId;
    highlight();
  }, [activeId, highlight]);

  if (unavailable) return <div className="map map--unavailable" role="status">{unavailableLabel}</div>;

  return <div ref={containerRef} className="map" role="region" aria-label={ariaLabel} />;
}
