"use client";

import { useBag } from "@/lib/bag/BagProvider";

type Props = {
  slug: string;
  /** The selected size, or null/undefined when none is chosen yet. */
  size?: string | null;
  disabled?: boolean;
  className?: string;
};

/** Adds one piece in the chosen size and opens the bag panel. The product page owns size selection. */
export function AddToBagButton({ slug, size, disabled, className = "" }: Props) {
  const { addItem } = useBag();
  const needsSize = !size;
  const isDisabled = disabled || needsSize;

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={() => size && addItem(slug, size)}
      className={
        "h-12 w-full border border-[var(--color-ink,#141414)] bg-[var(--color-ink,#141414)] px-6 text-xs uppercase " +
        "tracking-[0.14em] text-[var(--color-paper,#F4F3EF)] transition-opacity duration-200 " +
        "hover:opacity-85 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 " +
        "focus-visible:outline-[var(--color-ink,#141414)] disabled:cursor-not-allowed disabled:opacity-40 " +
        className
      }
    >
      {disabled ? "Sold out" : needsSize ? "Select a size" : "Add to bag"}
    </button>
  );
}
