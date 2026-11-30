"use client";

import { useBag } from "@/lib/bag/BagProvider";

/** Small text link for the header: "Bag (2)". Opens the slide-in bag. */
export function BagButton({ className = "" }: { className?: string }) {
  const { count, ready, openBag, isOpen } = useBag();
  return (
    <button
      type="button"
      onClick={openBag}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      className={
        "text-xs uppercase tracking-[0.12em] hover:opacity-60 focus-visible:outline focus-visible:outline-1 " +
        "focus-visible:outline-offset-4 " +
        className
      }
    >
      Bag<span className="font-mono">{ready && count > 0 ? ` (${count})` : ""}</span>
    </button>
  );
}
