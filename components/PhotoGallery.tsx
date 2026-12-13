"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { assetUrl } from "@/lib/assets";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

/** Photos the poster attached. Thumbnails open a simple full size viewer. */
export default function PhotoGallery({ photos, locale, label }: { photos: string[]; locale: Locale; label: string }) {
  const t = getDict(locale).task;
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(null);
    openerRef.current?.focus();
  }, []);
  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    if (open === null) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close, step]);

  if (photos.length === 0) return null;

  return (
    <>
      <ul className="gallery" aria-label={t.photos(photos.length)}>
        {photos.map((src, i) => (
          <li key={src + i}>
            <button
              type="button"
              className="gallery__thumb"
              onClick={(e) => {
                openerRef.current = e.currentTarget;
                setOpen(i);
              }}
              aria-label={t.openPhoto(i + 1, photos.length)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={assetUrl(src)} alt={`${label} ${i + 1}`} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>

      {open !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={t.photos(photos.length)} onClick={close}>
          <button ref={closeRef} type="button" className="lightbox__close" onClick={close} aria-label={t.closePhoto}>
            ×
          </button>
          {photos.length > 1 && (
            <button
              type="button"
              className="lightbox__nav lightbox__nav--prev"
              onClick={(e) => {
                e.stopPropagation();
                step(-1);
              }}
              aria-label={t.previousPhoto}
            >
              ‹
            </button>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="lightbox__img"
            src={assetUrl(photos[open])}
            alt={`${label} ${open + 1}`}
            onClick={(e) => e.stopPropagation()}
          />
          {photos.length > 1 && (
            <button
              type="button"
              className="lightbox__nav lightbox__nav--next"
              onClick={(e) => {
                e.stopPropagation();
                step(1);
              }}
              aria-label={t.nextPhoto}
            >
              ›
            </button>
          )}
          <p className="lightbox__count">{open + 1} / {photos.length}</p>
        </div>
      )}
    </>
  );
}
