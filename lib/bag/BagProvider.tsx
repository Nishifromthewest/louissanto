"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { type BagItem, MAX_QUANTITY_PER_LINE } from "./types";
import { type CountryCode, DEFAULT_COUNTRY, isCountryCode } from "@/lib/shipping";

const STORAGE_KEY = "ls-bag-v1";
const COUNTRY_KEY = "ls-country-v1";

type State = { items: BagItem[]; isOpen: boolean };
type Action =
  | { type: "add"; slug: string; size: string; quantity: number }
  | { type: "setQuantity"; slug: string; size: string; quantity: number }
  | { type: "remove"; slug: string; size: string }
  | { type: "clear" }
  | { type: "hydrate"; items: BagItem[] }
  | { type: "open" }
  | { type: "close" };

const same = (i: BagItem, slug: string, size: string) => i.slug === slug && i.size === size;
const clamp = (q: number) => Math.max(0, Math.min(MAX_QUANTITY_PER_LINE, Math.floor(q)));

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "add": {
      const existing = state.items.find((i) => same(i, action.slug, action.size));
      const items = existing
        ? state.items.map((i) =>
            same(i, action.slug, action.size) ? { ...i, quantity: clamp(i.quantity + action.quantity) } : i,
          )
        : [...state.items, { slug: action.slug, size: action.size, quantity: clamp(action.quantity) }];
      return { items, isOpen: true };
    }
    case "setQuantity":
      return {
        ...state,
        items: state.items
          .map((i) => (same(i, action.slug, action.size) ? { ...i, quantity: clamp(action.quantity) } : i))
          .filter((i) => i.quantity > 0),
      };
    case "remove":
      return { ...state, items: state.items.filter((i) => !same(i, action.slug, action.size)) };
    case "clear":
      return { ...state, items: [] };
    case "hydrate":
      return { ...state, items: action.items };
    case "open":
      return { ...state, isOpen: true };
    case "close":
      return { ...state, isOpen: false };
  }
}

function readStored(): BagItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (i): i is BagItem =>
          i && typeof i.slug === "string" && typeof i.size === "string" && Number.isFinite(i.quantity),
      )
      .map((i) => ({ slug: i.slug, size: i.size, quantity: clamp(i.quantity) }))
      .filter((i) => i.quantity > 0);
  } catch {
    return [];
  }
}

type BagContextValue = {
  items: BagItem[];
  count: number;
  isOpen: boolean;
  /** Shipping country chosen in the bag. Stripe Checkout only accepts an address in this country. */
  country: CountryCode;
  setCountry: (country: CountryCode) => void;
  /** True once the bag has been read from storage, so counts don't flash 0 then n. */
  ready: boolean;
  addItem: (slug: string, size: string, quantity?: number) => void;
  setQuantity: (slug: string, size: string, quantity: number) => void;
  removeItem: (slug: string, size: string) => void;
  clear: () => void;
  openBag: () => void;
  closeBag: () => void;
};

const BagContext = createContext<BagContextValue | null>(null);

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { items: [], isOpen: false });
  const [ready, setReady] = useState(false);
  const [country, setCountryState] = useState<CountryCode>(DEFAULT_COUNTRY);

  useEffect(() => {
    dispatch({ type: "hydrate", items: readStored() });
    try {
      const stored = localStorage.getItem(COUNTRY_KEY);
      if (isCountryCode(stored)) setCountryState(stored);
    } catch {}
    setReady(true);
    // Keep several open tabs in sync.
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) dispatch({ type: "hydrate", items: readStored() });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch {
      // Private mode or storage full: the bag still works for this visit.
    }
  }, [state.items, ready]);

  const addItem = useCallback(
    (slug: string, size: string, quantity = 1) => dispatch({ type: "add", slug, size, quantity }),
    [],
  );
  const setQuantity = useCallback(
    (slug: string, size: string, quantity: number) => dispatch({ type: "setQuantity", slug, size, quantity }),
    [],
  );
  const removeItem = useCallback((slug: string, size: string) => dispatch({ type: "remove", slug, size }), []);
  const setCountry = useCallback((next: CountryCode) => {
    setCountryState(next);
    try {
      localStorage.setItem(COUNTRY_KEY, next);
    } catch {}
  }, []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);
  const openBag = useCallback(() => dispatch({ type: "open" }), []);
  const closeBag = useCallback(() => dispatch({ type: "close" }), []);

  const value = useMemo<BagContextValue>(
    () => ({
      items: state.items,
      count: state.items.reduce((n, i) => n + i.quantity, 0),
      isOpen: state.isOpen,
      country,
      setCountry,
      ready,
      addItem,
      setQuantity,
      removeItem,
      clear,
      openBag,
      closeBag,
    }),
    [state, country, setCountry, ready, addItem, setQuantity, removeItem, clear, openBag, closeBag],
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag(): BagContextValue {
  const ctx = useContext(BagContext);
  if (!ctx) throw new Error("useBag must be used inside <BagProvider>");
  return ctx;
}
