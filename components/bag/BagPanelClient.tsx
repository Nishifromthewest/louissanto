"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useBag } from "@/lib/bag/BagProvider";
import type { BagCatalogEntry } from "@/lib/bag/types";
import { BagContents } from "./BagContents";

export function BagPanelClient({ catalog }: { catalog: BagCatalogEntry[] }) {
  const { isOpen, closeBag, count, ready } = useBag();
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // The /bag page shows the same contents, so the panel stays closed there.
  const open = isOpen && pathname !== "/bag";

  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBag();
      if (e.key !== "Tab" || !panelRef.current) return;
      // Keep keyboard focus inside the panel.
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      returnFocusRef.current?.focus?.();
    };
  }, [open, closeBag]);

  return (
    <div aria-hidden={!open} className={open ? "" : "pointer-events-none"}>
      <div
        onClick={closeBag}
        className={
          "fixed inset-0 z-40 bg-[var(--color-ink,#141414)] transition-opacity duration-300 " +
          (open ? "opacity-20" : "opacity-0")
        }
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Bag"
        inert={!open}
        className={
          "fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-[var(--color-paper,#F4F3EF)] " +
          "text-[var(--color-ink,#141414)] transition-transform duration-300 ease-out sm:w-[420px] " +
          "sm:border-l sm:border-[var(--color-line,#D9D8D3)] " +
          (open ? "translate-x-0" : "translate-x-full")
        }
      >
        <div className="flex h-14 shrink-0 items-center justify-between px-5">
          <p className="text-xs uppercase tracking-[0.14em]">
            Bag<span className="font-mono">{ready && count > 0 ? ` (${count})` : ""}</span>
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={closeBag}
            className="text-xs uppercase tracking-[0.14em] hover:opacity-60 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4"
          >
            Close
          </button>
        </div>
        <BagContents catalog={catalog} onNavigate={closeBag} />
      </div>
    </div>
  );
}
