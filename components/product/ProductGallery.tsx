"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/products";

type Props = {
  images: Product["images"];
  name: string;
};

/*
  One large image at a time. Desktop: arrows either side and the keyboard
  arrow keys. Mobile: swipe (native horizontal scroll-snap, so it feels
  right on iOS and Android). Products are never shown in a grid.
*/
export function ProductGallery({ images, name }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  // Until photos exist, show numbered empty frames so the layout can be judged.
  const slides: Slide[] = images.length > 0 ? images : [{}, {}, {}];
  const count = slides.length;

  const goTo = useCallback((i: number) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(count - 1, i));
    el.scrollTo({ left: next * el.clientWidth, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [count]);

  // Keep the counter in sync with swipes and arrow clicks.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setIndex(Math.round(el.scrollLeft / el.clientWidth)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      className="relative flex h-full w-full items-center"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${name} images`}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); goTo(index + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); goTo(index - 1); }
      }}
    >
      <Arrow dir="prev" hidden={index === 0} onClick={() => goTo(index - 1)} />

      <div
        ref={track}
        tabIndex={0}
        className="no-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain focus-visible:outline-none"
      >
        {slides.map((img, i) => (
          <div
            key={i}
            className="relative h-full w-full shrink-0 snap-center snap-always"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
          >
            {img.src ? (
              <Image
                src={img.src}
                alt={img.alt ?? ""}
                fill
                preload={i === 0}
                loading={i === 0 ? undefined : "lazy"}
                sizes="(min-width: 1024px) 50vw, 100vw"
                // multiply lets photos shot on white sit on the off-white page
                className="object-contain mix-blend-multiply"
              />
            ) : (
              <div className="absolute inset-[8%] flex items-center justify-center border border-dashed border-line font-mono text-label uppercase text-muted">
                Image {String(i + 1).padStart(2, "0")}
              </div>
            )}
          </div>
        ))}
      </div>

      <Arrow dir="next" hidden={index >= count - 1} onClick={() => goTo(index + 1)} />

      {count > 1 && (
        <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 font-mono text-label text-muted" aria-live="polite">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </p>
      )}
    </div>
  );
}

type Slide = { src?: string; alt?: string };

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function Arrow({ dir, hidden, onClick }: { dir: "prev" | "next"; hidden: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "prev" ? "Previous image" : "Next image"}
      className={`absolute top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center text-ink transition-opacity duration-300 hover:opacity-50 md:flex ${
        dir === "prev" ? "left-0" : "right-0"
      } ${hidden ? "pointer-events-none opacity-0" : "opacity-100"}`}
      tabIndex={hidden ? -1 : 0}
    >
      <svg width="22" height="10" viewBox="0 0 22 10" fill="none" aria-hidden="true" className={dir === "prev" ? "rotate-180" : ""}>
        <path d="M0 5h20.5M16.5 1l4 4-4 4" stroke="currentColor" strokeWidth="1" />
      </svg>
    </button>
  );
}
