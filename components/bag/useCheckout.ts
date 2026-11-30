"use client";

import { useState } from "react";
import { useBag } from "@/lib/bag/BagProvider";

type Problem = { slug: string; size: string; reason: string };

/** Sends the bag (slugs, sizes, quantities only) to the server and redirects to Stripe Checkout. */
export function useCheckout() {
  const { items, removeItem, country } = useBag();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function checkout() {
    if (pending || items.length === 0) return;
    setPending(true);
    setMessage(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country,
          items: items.map(({ slug, size, quantity }) => ({ slug, size, quantity })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && typeof data.url === "string") {
        window.location.assign(data.url);
        return; // keep the button in its pending state while the browser leaves
      }
      if (res.status === 409 && Array.isArray(data.problems)) {
        const problems = data.problems as Problem[];
        const gone = problems.filter((p) => p.reason !== "no_price");
        gone.forEach((p) => removeItem(p.slug, p.size));
        setMessage(
          gone.length
            ? "Some pieces are no longer available in that size and have been removed from your bag."
            : "Some pieces can't be ordered yet. Please try again later.",
        );
      } else if (typeof data.detail === "string") {
        // Development only: the server explains what to fix (for example missing Stripe test keys).
        setMessage(`Checkout setup: ${data.detail} See docs/checkout-plan.md.`);
      } else {
        setMessage("Checkout is unavailable right now. Please try again in a moment.");
      }
    } catch {
      setMessage("Checkout is unavailable right now. Please check your connection and try again.");
    }
    setPending(false);
  }

  return { checkout, pending, message };
}
