"use client";

import Image from "next/image";
import Link from "next/link";
import { useBag } from "@/lib/bag/BagProvider";
import { type BagCatalogEntry, MAX_QUANTITY_PER_LINE } from "@/lib/bag/types";
import { useCheckout } from "./useCheckout";
import { COUNTRIES, isCountryCode, shippingFor } from "@/lib/shipping";
import { VAT_NOTE } from "@/lib/commerce";

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

const muted = "text-[var(--color-muted,#8A8A85)]";
const line = "border-[var(--color-line,#D9D8D3)]";

/** The bag's lines, subtotal and checkout button. Used in the slide-in panel and on /bag. */
export function BagContents({ catalog, onNavigate }: { catalog: BagCatalogEntry[]; onNavigate?: () => void }) {
  const { items, ready, setQuantity, removeItem, country, setCountry } = useBag();
  const { checkout, pending, message } = useCheckout();

  const bySlug = new Map(catalog.map((c) => [c.slug, c]));
  const lines = items
    .map((item) => ({ item, product: bySlug.get(item.slug) }))
    .filter((l): l is { item: typeof l.item; product: BagCatalogEntry } => Boolean(l.product));

  // Display only. The amount charged is set by Stripe from the server-side price ids.
  const currency = lines[0]?.product.currency ?? "EUR";
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.item.quantity, 0);
  const shipping = shippingFor(country, Math.round(subtotal * 100));
  const toFreeShipping = (shipping.freeFrom - Math.round(subtotal * 100)) / 100;

  if (!ready) return <div className="flex-1" aria-busy="true" />;

  if (lines.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-start justify-center gap-6 px-5 py-16">
        <p className="text-sm">Your bag is empty.</p>
        <Link
          href="/shop"
          onClick={onNavigate}
          className="text-xs uppercase tracking-[0.14em] underline underline-offset-4 hover:opacity-60"
        >
          Continue to shop
        </Link>
        {message && <p className={`text-xs ${muted}`} role="status">{message}</p>}
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ul className={`min-h-0 flex-1 overflow-y-auto border-t ${line}`}>
        {lines.map(({ item, product }) => (
          <li key={`${item.slug}-${item.size}`} className={`flex gap-4 border-b ${line} px-5 py-5`}>
            <Link
              href={`/shop/${product.slug}`}
              onClick={onNavigate}
              className="relative block aspect-[3/4] w-20 shrink-0 bg-[var(--color-line,#D9D8D3)]"
            >
              {product.image && (
                <Image src={product.image.src} alt={product.image.alt} fill sizes="80px" className="object-cover" />
              )}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className={`font-mono text-[10px] uppercase tracking-[0.12em] ${muted}`}>
                    Item {product.itemNumber}
                  </p>
                  <Link href={`/shop/${product.slug}`} onClick={onNavigate} className="text-sm hover:opacity-60">
                    {product.name}
                  </Link>
                  <p className={`text-xs ${muted}`}>
                    {product.colour} <span aria-hidden="true">/</span>{" "}
                    <span className="font-mono">Size {item.size}</span>
                  </p>
                  {product.testPrice && (
                    <p className={`font-mono text-[10px] uppercase tracking-[0.12em] ${muted}`}>Test price</p>
                  )}
                </div>
                <p className="shrink-0 font-mono text-xs">
                  {formatPrice(product.price * item.quantity, product.currency)}
                </p>
              </div>
              <div className="mt-auto flex items-center justify-between pt-3">
                <div className={`flex items-center border ${line}`}>
                  <button
                    type="button"
                    onClick={() => setQuantity(item.slug, item.size, item.quantity - 1)}
                    aria-label={`One less ${product.name}, size ${item.size}`}
                    className="h-8 w-8 font-mono text-sm hover:opacity-60 focus-visible:outline focus-visible:outline-1"
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-mono text-xs" aria-live="polite">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(item.slug, item.size, item.quantity + 1)}
                    disabled={item.quantity >= MAX_QUANTITY_PER_LINE}
                    aria-label={`One more ${product.name}, size ${item.size}`}
                    className="h-8 w-8 font-mono text-sm hover:opacity-60 focus-visible:outline focus-visible:outline-1 disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.slug, item.size)}
                  className={`text-[11px] uppercase tracking-[0.12em] ${muted} hover:text-[var(--color-ink,#141414)]`}
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className={`border-t ${line} px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5`}>
        <label className="flex items-center justify-between gap-4 pb-4">
          <span className="text-xs uppercase tracking-[0.14em]">Ship to</span>
          <select
            value={country}
            onChange={(e) => isCountryCode(e.target.value) && setCountry(e.target.value)}
            className={`min-w-0 border-0 border-b ${line} bg-transparent py-1 pr-1 text-right text-sm focus-visible:outline focus-visible:outline-1`}
          >
            {COUNTRIES.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <dl className="space-y-1.5">
          <div className="flex items-baseline justify-between">
            <dt className="text-xs uppercase tracking-[0.14em]">Subtotal</dt>
            <dd className="font-mono text-sm">{formatPrice(subtotal, currency)}</dd>
          </div>
          <div className="flex items-baseline justify-between">
            <dt className={`text-xs ${muted}`}>
              Shipping, {shipping.days[0]} to {shipping.days[1]} working days
            </dt>
            <dd className="font-mono text-xs">{shipping.free ? "Free" : formatPrice(shipping.amount / 100, currency)}</dd>
          </div>
        </dl>
        <p className={`mt-2 text-xs ${muted}`}>
          {shipping.free
            ? VAT_NOTE
            : `Free shipping from ${formatPrice(shipping.freeFrom / 100, currency)}, ${formatPrice(toFreeShipping, currency)} to go. ${VAT_NOTE}`}
        </p>
        {message && (
          <p className="mt-3 text-xs" role="alert">
            {message}
          </p>
        )}
        <button
          type="button"
          onClick={checkout}
          disabled={pending}
          className={
            "mt-5 h-12 w-full bg-[var(--color-ink,#141414)] text-xs uppercase tracking-[0.14em] " +
            "text-[var(--color-paper,#F4F3EF)] transition-opacity hover:opacity-85 focus-visible:outline " +
            "focus-visible:outline-1 focus-visible:outline-offset-2 disabled:opacity-50"
          }
        >
          {pending ? "One moment" : "Checkout"}
        </button>
      </div>
    </div>
  );
}
