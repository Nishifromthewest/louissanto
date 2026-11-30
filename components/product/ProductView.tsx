"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AddToBagButton } from "@/components/bag/AddToBagButton";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/products";
import { ProductGallery } from "./ProductGallery";

/*
  Product page laid out after Loui's ADER error screenshots.
  Desktop: name, price and accordions on the left; one large image in the
  centre with arrows; sizes and add to bag on the right. One screen, no grid.
  Mobile: the image first (swipe), then the info, with an add-to-bag bar that
  sticks to the bottom until the main button is on screen.
*/
export function ProductView({ product }: { product: Product }) {
  const [size, setSize] = useState<string | null>(null);
  const soldOut = product.sizes.every((s) => s.stock <= 0);
  const price = formatPrice(product.price, product.currency);

  const buyRef = useRef<HTMLDivElement>(null);
  const [buyVisible, setBuyVisible] = useState(true);
  useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setBuyVisible(entry.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const buy = (
    <BuyButton slug={product.slug} size={size} soldOut={soldOut} />
  );

  return (
    <article className="pt-12 lg:grid lg:h-svh lg:grid-cols-[minmax(260px,1fr)_minmax(0,1.6fr)_minmax(260px,1fr)] lg:items-center lg:gap-6 lg:px-10">
      {/* Image: first on mobile, centre column on desktop */}
      <section className="h-[72svh] lg:order-2 lg:h-[78svh]" aria-label="Images">
        <ProductGallery images={product.images} name={product.name} />
      </section>

      {/* Name, price, accordions: below the image on mobile, left column on desktop */}
      <section className="px-4 pt-6 lg:order-1 lg:flex lg:justify-center lg:px-0 lg:pt-0">
        <div className="mx-auto w-full max-w-[320px] text-center">
          <p className="font-mono text-label uppercase text-muted">
            {product.drop} · Item {product.itemNumber}
          </p>
          <h1 className="mt-2 text-[0.8125rem] font-medium uppercase tracking-[0.08em]">{product.name}</h1>
          <p className="mt-1 font-mono text-[0.75rem]">{price}</p>
          <p className="mt-1 text-label uppercase text-muted">{product.colour}</p>

          {/* Sizes and button sit here on mobile, in the right column on desktop */}
          <div className="mt-6 lg:hidden">
            <SizePicker sizes={product.sizes} value={size} onChange={setSize} />
            <div ref={buyRef} className="mt-4">{buy}</div>
          </div>

          <Accordions product={product} />
        </div>
      </section>

      {/* Sizes and add to bag: right column on desktop only */}
      <section className="hidden lg:order-3 lg:flex lg:justify-center" aria-label="Size and bag">
        <div className="w-full max-w-[240px]">
          <SizePicker sizes={product.sizes} value={size} onChange={setSize} />
          <div className="mt-4">{buy}</div>
        </div>
      </section>

      {/* Mobile bottom bar */}
      <div
        data-sticky-bar
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 transition-transform duration-300 lg:hidden ${
          buyVisible ? "translate-y-full" : "translate-y-0"
        }`}
        aria-hidden={buyVisible}
        inert={buyVisible}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-label font-medium uppercase tracking-[0.08em]">{product.name}</p>
            <p className="font-mono text-label text-muted">{size ? `Size ${size}` : price}</p>
          </div>
          <div className="w-[52%]">
            {size || soldOut ? (
              buy
            ) : (
              <button
                type="button"
                onClick={() => buyRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
                className={BUTTON}
              >
                Select size
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

const BUTTON =
  "flex h-11 w-full items-center justify-center bg-ink px-4 text-label font-medium uppercase tracking-[0.1em] text-paper transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted disabled:border disabled:border-line";

function BuyButton({ slug, size, soldOut }: { slug: string; size: string | null; soldOut: boolean }) {
  // Labels ("Select a size", "Add to bag", "Sold out") come from AddToBagButton.
  return <AddToBagButton slug={slug} size={size} disabled={soldOut} className={BUTTON} />;
}

function SizePicker({
  sizes,
  value,
  onChange,
}: {
  sizes: Product["sizes"];
  value: string | null;
  onChange: (size: string) => void;
}) {
  return (
    <fieldset>
      <legend className="sr-only">Size</legend>
      <div className="flex flex-wrap justify-center gap-1.5">
        {sizes.map(({ size, stock }) => {
          const out = stock <= 0;
          const selected = value === size;
          return (
            <label
              key={size}
              className={`relative flex h-9 min-w-9 cursor-pointer items-center justify-center border px-2 font-mono text-label uppercase transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
                selected ? "border-ink" : "border-transparent hover:border-line"
              } ${out ? "cursor-not-allowed text-muted line-through" : ""}`}
            >
              <input
                type="radio"
                name="size"
                value={size}
                checked={selected}
                disabled={out}
                onChange={() => onChange(size)}
                className="sr-only"
              />
              {size}
              {out && <span className="sr-only">, sold out</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function Accordions({ product }: { product: Product }) {
  return (
    <div className="mt-8 border border-line text-left">
      <Row title="Product details" open>
        <p>{product.description}</p>
        {product.details.length > 0 && (
          <ul className="mt-3 space-y-1">
            {product.details.map((d) => <li key={d}>{d}</li>)}
          </ul>
        )}
      </Row>
      <Row title="Size guide">
        <p>
          Measurements are on the <Link href="/size-guide" className="underline underline-offset-2">size guide</Link>.
        </p>
      </Row>
      {product.care.length > 0 && (
        <Row title="Care">
          <ul className="space-y-1">
            {product.care.map((c) => <li key={c}>{c}</li>)}
          </ul>
        </Row>
      )}
      <Row title="Shipping & returns">
        <p>
          See <Link href="/shipping-returns" className="underline underline-offset-2">shipping and returns</Link>.
        </p>
      </Row>
    </div>
  );
}

function Row({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details name="product-info" open={open} className="group border-b border-line last:border-b-0">
      <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5 text-label uppercase tracking-[0.06em] [&::-webkit-details-marker]:hidden">
        {title}
        <span className="font-mono text-muted group-open:hidden" aria-hidden="true">+</span>
        <span className="hidden font-mono text-muted group-open:inline" aria-hidden="true">−</span>
      </summary>
      <div className="px-3 pb-3 text-[0.75rem] leading-relaxed text-ink/80">{children}</div>
    </details>
  );
}
