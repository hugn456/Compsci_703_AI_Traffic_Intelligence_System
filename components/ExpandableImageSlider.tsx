"use client";

import { useEffect, useMemo, useState } from "react";

type Slide = {
  src: string;
  label: string;
  detail?: string;
};

export default function ExpandableImageSlider({
  label,
  title,
  description,
  slides,
  dark = false,
  accent = "blue",
  fullSize = false,
}: {
  label?: string;
  title?: string;
  description?: string;
  slides: Slide[];
  dark?: boolean;
  accent?: "blue" | "red" | "teal";
  fullSize?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [expanded, setExpanded] = useState<Slide | null>(null);
  const activeSlide = slides[activeIndex] ?? slides[0];
  const hasHeader = Boolean(label || title || description);

  const accentClasses = useMemo(() => {
    if (accent === "red") return "text-red-700 bg-red-50 ring-red-100 hover:bg-red-100";
    if (accent === "teal") return "text-lagoon bg-cyan-50 ring-cyan-100 hover:bg-cyan-100";
    return "text-lagoon bg-blue-50 ring-blue-100 hover:bg-blue-100";
  }, [accent]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setExpanded(null);
      if (event.key === "ArrowRight") setActiveIndex((value) => (value + 1) % slides.length);
      if (event.key === "ArrowLeft") setActiveIndex((value) => (value - 1 + slides.length) % slides.length);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slides.length]);

  if (!activeSlide) return null;

  const panelClass = dark
    ? "border-white/10 bg-white/10 text-white backdrop-blur-xl"
    : "border-slate-200 bg-white text-ink";

  function goPrevious() {
    setActiveIndex((value) => (value - 1 + slides.length) % slides.length);
  }

  function goNext() {
    setActiveIndex((value) => (value + 1) % slides.length);
  }

  return (
    <div className={`rounded-[2.5rem] border shadow-soft ${fullSize ? "p-3 md:p-4" : "p-5"} ${panelClass}`}>
      {hasHeader ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 px-2">
          <div>
            {label ? <p className={`text-sm font-black uppercase tracking-[0.24em] ${dark ? "text-cyan-200" : "text-lagoon"}`}>{label}</p> : null}
            {title ? <h3 className="mt-2 text-4xl font-black leading-tight">{title}</h3> : null}
            {description ? <p className={`mt-3 max-w-5xl text-xl font-semibold leading-8 ${dark ? "text-blue-50" : "text-slate-600"}`}>{description}</p> : null}
          </div>
          <span className={`rounded-full px-4 py-2 text-sm font-black ring-1 ${dark ? "bg-white/10 text-white ring-white/20" : "bg-slate-50 text-slate-600 ring-slate-200"}`}>
            Use arrows or expand slide
          </span>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
        <div className={`relative bg-white ${fullSize ? "" : ""}`}>
          <img
            src={activeSlide.src}
            alt={activeSlide.label}
            className={fullSize ? "block h-auto w-full bg-white object-contain" : "h-auto max-h-[88vh] min-h-[56vh] w-full object-contain bg-white"}
          />

          <div className="absolute right-5 top-5 flex flex-wrap items-center justify-end gap-3">
            <span className="rounded-full bg-white/92 px-4 py-2 text-sm font-black text-slate-700 shadow-soft ring-1 ring-slate-200 backdrop-blur">
              {activeIndex + 1} / {slides.length}
            </span>
            <button
              type="button"
              onClick={() => setExpanded(activeSlide)}
              className="rounded-full bg-navy/95 px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-white shadow-soft backdrop-blur transition hover:bg-lagoon"
            >
              Expand slide
            </button>
          </div>

          {slides.length > 1 ? (
            <>
              <button
                type="button"
                onClick={goPrevious}
                aria-label="Previous slide"
                className="absolute left-5 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-3xl font-black text-navy shadow-soft ring-1 ring-slate-200 transition hover:bg-blue-50"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="absolute right-5 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-3xl font-black text-navy shadow-soft ring-1 ring-slate-200 transition hover:bg-blue-50"
              >
                ›
              </button>
            </>
          ) : null}

          <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/88 via-slate-950/58 to-transparent ${fullSize ? "px-6 pb-6 pt-16" : "px-5 pb-5 pt-14"}`}>
            <div className="max-w-5xl text-white">
              <p className="text-2xl font-black leading-tight md:text-3xl">{activeSlide.label}</p>
              {activeSlide.detail ? <p className="mt-2 text-lg font-semibold leading-8 text-blue-50 md:text-xl">{activeSlide.detail}</p> : null}
            </div>
          </div>
        </div>
      </div>

      {slides.length > 1 ? (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`rounded-full px-4 py-2 text-sm font-black ring-1 transition ${
                activeIndex === index
                  ? accentClasses
                  : dark
                    ? "bg-white/10 text-white ring-white/20 hover:bg-white hover:text-navy"
                    : "bg-slate-50 text-slate-600 ring-slate-200 hover:bg-blue-50 hover:text-lagoon"
              }`}
            >
              Slide {index + 1}
            </button>
          ))}
        </div>
      ) : null}

      {expanded ? (
        <div className="fixed inset-0 z-[4000] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <button
            type="button"
            onClick={() => setExpanded(null)}
            className="absolute right-5 top-5 rounded-full bg-white px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-navy shadow-soft transition hover:bg-cyan-50"
          >
            Close
          </button>
          <img src={expanded.src} alt={expanded.label} className="max-h-[92vh] max-w-[96vw] rounded-2xl bg-white object-contain shadow-2xl" />
        </div>
      ) : null}
    </div>
  );
}
