"use client";

import { useEffect, useState, useCallback } from "react";

export function ImageGallery({
  images,
  headline,
  maxThumbs = 6,
}: {
  images: { id: string; src: string }[];
  headline: string;
  maxThumbs?: number;
}) {
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);

  const hasImages = images && images.length > 0;
  const thumbs = hasImages ? images.slice(0, maxThumbs) : [];

  const onOpen = (i: number) => {
    setIdx(i);
    setOpen(true);
  };

  const prev = useCallback(
    () => setIdx((i) => (i - 1 + images.length) % images.length),
    [images.length]
  );
  const next = useCallback(
    () => setIdx((i) => (i + 1) % images.length),
    [images.length]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, prev, next]);

  if (!hasImages) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-[#0F172A1A] bg-[linear-gradient(135deg,#F4FAE9,#fff)] text-[#0F172A]/70">
        Seller has not uploaded photos yet.
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Lead image */}
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl ring-1 ring-black/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[0].src}
          alt={headline}
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
          onClick={() => onOpen(0)}
        />
        <div className="pointer-events-none absolute inset-0 rounded-2xl shadow-inner" />
      </div>

      {/* Thumbs */}
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {thumbs.map((im, i) => (
            <button
              key={im.id}
              onClick={() => onOpen(i)}
              aria-label={`Open image ${i + 1}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl ring-1 ring-[#0F172A14] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#73981D]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={im.src}
                alt={`${headline} photo ${i + 1}`}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              />
              {i === maxThumbs - 1 && images.length > maxThumbs && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm font-semibold text-white">
                  +{images.length - maxThumbs} more
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-sm font-medium text-[#0F172A] shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-[#73981D]"
            onClick={() => setOpen(false)}
          >
            Close
          </button>

          <button
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-sm font-semibold text-[#0F172A] shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-[#73981D]"
            onClick={prev}
            aria-label="Previous image"
          >
            ‹
          </button>

          <button
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-sm font-semibold text-[#0F172A] shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-[#73981D]"
            onClick={next}
            aria-label="Next image"
          >
            ›
          </button>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[idx].src}
            alt={`${headline} large image`}
            className="max-h-[85vh] w-auto max-w-[92vw] rounded-xl object-contain ring-1 ring-white/10"
          />
        </div>
      )}
    </div>
  );
}
