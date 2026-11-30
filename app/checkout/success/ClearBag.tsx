"use client";

import { useEffect } from "react";
import { useBag } from "@/lib/bag/BagProvider";

/** Empties the bag once, after a completed checkout. */
export function ClearBag() {
  const { clear, closeBag, ready } = useBag();
  useEffect(() => {
    if (!ready) return;
    clear();
    closeBag();
  }, [ready, clear, closeBag]);
  return null;
}
