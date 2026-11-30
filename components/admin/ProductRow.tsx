"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import type { Product } from "@/lib/products";
import { setPublished, setStock } from "@/app/admin/actions";

const eur = (n: number) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);

/** One piece in the admin list: photo, name, price, live switch and stock per size, editable in place. */
export function ProductRow({ product }: { product: Product }) {
  const [pending, start] = useTransition();
  const [published, setPub] = useState(product.published);
  const image = product.images[0];

  return (
    <li className="grid grid-cols-[64px_1fr] gap-4 py-4 md:grid-cols-[72px_1fr_auto]">
      <Link href={`/admin/products/${product.slug}`} className="relative block aspect-[3/4] w-16 bg-frame md:w-[72px]">
        {image && <Image src={image.src} alt="" fill sizes="72px" className="object-cover" />}
      </Link>

      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-mono text-xs text-muted">{product.itemNumber}</span>
          <Link href={`/admin/products/${product.slug}`} className="text-sm font-medium hover:underline">
            {product.name}
          </Link>
          <span className="text-sm tabular-nums text-muted">{product.price > 0 ? eur(product.price) : "No price"}</span>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Stock per size">
          {product.sizes.map((s) => (
            <label
              key={s.size}
              className={`flex items-center border text-xs ${s.stock === 0 ? "border-[#c9a9a2]" : "border-line"}`}
            >
              <span className="px-2 text-muted">{s.size}</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                defaultValue={s.stock}
                aria-label={`Stock ${s.size}`}
                className="h-8 w-12 border-l border-line bg-transparent px-1.5 text-center tabular-nums outline-none focus:bg-frame"
                onBlur={(e) => {
                  const v = Number(e.currentTarget.value);
                  if (v !== s.stock) start(() => setStock(product.slug, s.size, v));
                }}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              />
            </label>
          ))}
        </div>
      </div>

      <div className="col-span-2 flex items-center justify-between gap-4 md:col-span-1 md:flex-col md:items-end md:justify-start">
        <button
          type="button"
          role="switch"
          aria-checked={published}
          disabled={pending}
          onClick={() => {
            const next = !published;
            setPub(next);
            start(() => setPublished(product.slug, next));
          }}
          className="flex items-center gap-2 text-label uppercase tracking-[0.08em] disabled:opacity-50"
        >
          <span className={`relative h-4 w-7 rounded-full transition-colors ${published ? "bg-ink" : "bg-line"}`}>
            <span className={`absolute top-0.5 size-3 rounded-full bg-paper transition-all ${published ? "left-3.5" : "left-0.5"}`} />
          </span>
          {published ? "Live" : "Hidden"}
        </button>
        <Link href={`/admin/products/${product.slug}`} className="text-label uppercase tracking-[0.08em] underline underline-offset-4">
          Edit
        </Link>
      </div>
    </li>
  );
}
