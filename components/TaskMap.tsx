"use client";

import { useEffect, useRef, useState } from "react";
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

export default function TaskMap({ points, activeId, onSelect, onBoundsChange, zoom, fit = true, scrollZoom = true, ariaLabel, unavailableLabel }: Props) {
  const [unavailable, setUnavailable] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const pinsRef = useRef<Map<string, { marker: maplibregl.Marker; el: HTMLButtonElement }>>(new Map());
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
  }, [onSelect, onBoundsChange, points, zoom]);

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

  // Keep markers in sync with the points.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const pins = pinsRef.current;
    const wanted = new Set(points.map((p) => p.id));

    pins.forEach((pin, id) => {
      if (!wanted.has(id)) {
        pin.marker.remove();
        pins.delete(id);
      }
    });

    for (const p of points) {
      const existing = pins.get(p.id);
      if (existing) {
        existing.el.setAttribute("aria-label", p.ariaLabel);
        existing.el.title = p.ariaLabel;
        existing.marker.setLngLat([p.lng, p.lat]);
        continue;
      }
      const el = document.createElement("button");
      el.type = "button";
      el.className = "pin";
      el.innerHTML = renderToStaticMarkup(<Icon name={p.categoryId} size={20} />);
      el.title = p.ariaLabel;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        onSelectRef.current?.(p.id);
      });
      const marker = new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([p.lng, p.lat])
        .addTo(map);
      el.setAttribute("aria-label", p.ariaLabel);
      pins.set(p.id, { marker, el });
    }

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
  }, [points, fit, zoom]);

  // Highlight the active pin.
  useEffect(() => {
    pinsRef.current.forEach(({ el }, id) => {
      const active = id === activeId;
      el.classList.toggle("pin--active", active);
      el.style.zIndex = active ? "2" : "1";
    });
  }, [activeId, points]);

  if (unavailable) return <div className="map map--unavailable" role="status">{unavailableLabel}</div>;

  return <div ref={containerRef} className="map" role="region" aria-label={ariaLabel} />;
}
