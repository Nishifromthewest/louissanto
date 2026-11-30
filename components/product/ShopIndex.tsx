"use client";

import { useEffect, useState } from "react";

type Item = { slug: string; itemNumber: string; name: string };

/*
  Where you are in the drop. Desktop: a quiet list of item numbers on the
  right, the current one in full. Mobile: a thin progress line under the
  header and the current number.
*/
export function ShopIndex({ items }: { items: Item[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const chapters = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.getAttribute("data-chapter"));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    chapters.forEach((c) => io.observe(c));

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? window.scrollY / max : 0);
        // Above the first chapter (intro) nothing is active.
        if (chapters[0] && window.scrollY < chapters[0].offsetTop - window.innerHeight / 2) setActive(null);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const current = items.findIndex((i) => i.slug === active);

  return (
    <>
      {/* Mobile */}
      <div className="fixed inset-x-0 top-12 z-30 h-px bg-line md:hidden" aria-hidden="true">
        <div className="h-full origin-left bg-ink" style={{ transform: `scaleX(${progress})` }} />
      </div>
      <p
        className={`fixed bottom-4 right-4 z-30 font-mono text-label text-white mix-blend-difference transition-opacity duration-500 md:hidden ${
          current >= 0 ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      >
        {current >= 0 ? `${items[current].itemNumber} / ${items[items.length - 1].itemNumber}` : ""}
      </p>

      {/* Desktop */}
      <nav
        aria-label="Pieces in this drop"
        className="fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 text-white mix-blend-difference md:block"
      >
        <ol className="space-y-2 text-right font-mono text-label uppercase">
          {items.map((it) => {
            const on = it.slug === active;
            return (
              <li key={it.slug}>
                <a
                  href={`#${it.slug}`}
                  aria-current={on ? "true" : undefined}
                  className={`inline-flex items-center gap-3 transition-colors duration-300 ${on ? "opacity-100" : "opacity-45 hover:opacity-100"}`}
                >
                  <span
                    className={`overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-500 ${
                      on ? "max-w-[16rem] opacity-100" : "max-w-0 opacity-0"
                    }`}
                  >
                    {it.name}
                  </span>
                  <span>{it.itemNumber}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
