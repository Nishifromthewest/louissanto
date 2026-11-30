"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import type { Product } from "@/lib/products";
import { deleteProduct, saveProduct, type ProductInput } from "@/app/admin/actions";

type Props = {
  /** Missing when adding a new piece. */
  product?: Product;
  defaults: { itemNumber: string; drop: string };
  stripeReady: boolean;
  savedNote?: string | null;
};

type Img = { src: string; alt: string };
type Size = { size: string; stock: number };

const DEFAULT_SIZES: Size[] = ["S", "M", "L", "XL"].map((size) => ({ size, stock: 0 }));
const MAX_MB = 8;

function slugify(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

const label = "mb-2 block text-label uppercase tracking-[0.08em] text-muted";
const field = "h-11 w-full border border-line bg-transparent px-3 text-base outline-none focus:border-ink md:text-sm";
const area = "w-full border border-line bg-transparent px-3 py-2.5 text-base leading-relaxed outline-none focus:border-ink md:text-sm";
const smallBtn = "text-label uppercase tracking-[0.08em] underline underline-offset-4 disabled:opacity-40";

export function ProductForm({ product, defaults, stripeReady, savedNote }: Props) {
  const router = useRouter();
  const creating = !product;
  const [saving, startSave] = useTransition();
  const [deleting, startDelete] = useTransition();

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(false);
  const [itemNumber, setItemNumber] = useState(product?.itemNumber ?? defaults.itemNumber);
  const [drop, setDrop] = useState(product?.drop ?? defaults.drop);
  const [colour, setColour] = useState(product?.colour ?? "");
  const [price, setPrice] = useState(product ? String(product.price || "") : "");
  const [published, setPublished] = useState(product?.published ?? false);
  const [sizes, setSizes] = useState<Size[]>(product?.sizes ?? DEFAULT_SIZES);
  const [description, setDescription] = useState(product?.description ?? "");
  const [details, setDetails] = useState((product?.details ?? []).join("\n"));
  const [care, setCare] = useState((product?.care ?? []).join("\n"));
  const [images, setImages] = useState<Img[]>(product?.images ?? []);
  const [stripePriceId, setStripePriceId] = useState(product?.stripePriceId ?? "");

  const [uploading, setUploading] = useState(0);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(
    savedNote !== undefined ? { kind: "ok", text: savedNote ?? "Saved." } : null,
  );
  const fileInput = useRef<HTMLInputElement>(null);

  const effectiveSlug = creating ? (slugEdited ? slugify(slug) : slugify(name)) : product.slug;
  // Photos are stored under the web address, so it is fixed once the first photo is uploaded.
  const slugLocked = !creating || images.some((i) => i.src.startsWith("/media/"));

  async function upload(files: FileList | null) {
    if (!files || files.length === 0) return;
    if (!effectiveSlug) {
      setMessage({ kind: "error", text: "Give the piece a name before adding photos." });
      return;
    }
    setMessage(null);
    for (const file of Array.from(files)) {
      if (file.size > MAX_MB * 1024 * 1024) {
        setMessage({ kind: "error", text: `${file.name} is over ${MAX_MB} MB. Export it smaller (about 2000 px) and try again.` });
        continue;
      }
      setUploading((n) => n + 1);
      try {
        const body = new FormData();
        body.set("slug", effectiveSlug);
        body.set("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.src) {
          const reason =
            data.error === "not_an_image" ? "is not a JPG, PNG, WebP or AVIF image" :
            data.error === "unauthorized" ? "could not upload because you were logged out" :
            "could not be uploaded";
          setMessage({ kind: "error", text: `${file.name} ${reason}.` });
        } else {
          if (creating && !slugEdited) {
            setSlug(effectiveSlug);
            setSlugEdited(true);
          }
          setImages((list) => [...list, { src: data.src, alt: name ? `${name}` : "" }]);
        }
      } catch {
        setMessage({ kind: "error", text: `${file.name} could not be uploaded. Check the connection.` });
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (fileInput.current) fileInput.current.value = "";
  }

  function moveImage(from: number, to: number) {
    setImages((list) => {
      if (to < 0 || to >= list.length) return list;
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const input: ProductInput = {
      originalSlug: product?.slug ?? null,
      slug: effectiveSlug,
      itemNumber,
      name,
      drop,
      price: Number(price.replace(",", ".")) || 0,
      colour,
      sizes,
      description,
      details: details.split("\n"),
      care: care.split("\n"),
      images,
      published,
      stripePriceId,
    };
    startSave(async () => {
      const result = await saveProduct(input);
      if (!result.ok) {
        setMessage({ kind: "error", text: result.error });
        return;
      }
      if (creating) {
        const q = result.note ? `?note=${encodeURIComponent(result.note)}` : "?saved=1";
        router.push(`/admin/products/${result.slug}${q}`);
      } else {
        setMessage({ kind: "ok", text: result.note ?? "Saved." });
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="text-label uppercase tracking-[0.08em] text-muted hover:text-ink">
            ← All pieces
          </Link>
          <h1 className="mt-3 text-lg">{creating ? "New piece" : product.name}</h1>
        </div>
        {!creating && (
          <Link href={`/shop/${product.slug}`} target="_blank" className={smallBtn}>
            View in shop
          </Link>
        )}
      </div>

      {/* Basics */}
      <section className="grid gap-5 md:grid-cols-2">
        <label className="block md:col-span-2">
          <span className={label}>Name</span>
          <input className={field} value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} placeholder="Archive Camo Sweatpant" />
        </label>
        <label className="block md:col-span-2">
          <span className={label}>Web address</span>
          <div className="flex items-center border border-line focus-within:border-ink">
            <span className="whitespace-nowrap pl-3 text-sm text-muted">/shop/</span>
            <input
              className="h-11 w-full bg-transparent pr-3 text-base outline-none disabled:text-muted md:text-sm"
              value={effectiveSlug}
              disabled={slugLocked}
              onChange={(e) => {
                setSlug(e.target.value.toLowerCase());
                setSlugEdited(true);
              }}
            />
          </div>
          <span className="mt-1.5 block text-xs text-muted">
            {slugLocked ? "Fixed once photos are added." : "Made from the name. Change it now if you like; it is fixed after the first photo."}
          </span>
        </label>
        <label className="block">
          <span className={label}>Price (EUR, incl. VAT)</span>
          <input className={field} value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" placeholder="140" />
        </label>
        <label className="block">
          <span className={label}>Colour</span>
          <input className={field} value={colour} onChange={(e) => setColour(e.target.value)} maxLength={60} placeholder="Washed camo" />
        </label>
        <label className="block">
          <span className={label}>Drop</span>
          <input className={field} value={drop} onChange={(e) => setDrop(e.target.value)} maxLength={40} placeholder="Drop 01" />
        </label>
        <label className="block">
          <span className={label}>Item number</span>
          <input className={field} value={itemNumber} onChange={(e) => setItemNumber(e.target.value)} maxLength={10} />
        </label>
      </section>

      {/* Photos */}
      <section>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <span className="text-label uppercase tracking-[0.08em] text-muted">Photos</span>
          <span className="text-xs text-muted">First photo is the main one. JPG, PNG or WebP, up to {MAX_MB} MB.</span>
        </div>
        <ol className="space-y-3">
          {images.map((img, i) => (
            <li key={img.src} className="flex gap-3 border border-line p-2">
              <div className="relative aspect-[3/4] w-20 shrink-0 bg-frame">
                <Image src={img.src} alt="" fill sizes="80px" className="object-cover" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <input
                  className="h-9 w-full border border-line bg-transparent px-2 text-base outline-none focus:border-ink md:text-sm"
                  value={img.alt}
                  placeholder="Describe the photo, e.g. Front, on body"
                  aria-label={`Description of photo ${i + 1}`}
                  onChange={(e) => setImages((list) => list.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))}
                />
                <div className="flex flex-wrap gap-4">
                  <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <button type="button" className={smallBtn} disabled={i === 0} onClick={() => moveImage(i, i - 1)}>Up</button>
                  <button type="button" className={smallBtn} disabled={i === images.length - 1} onClick={() => moveImage(i, i + 1)}>Down</button>
                  <button type="button" className={smallBtn} onClick={() => setImages((list) => list.filter((_, j) => j !== i))}>Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <label className="mt-3 flex h-20 cursor-pointer items-center justify-center border border-dashed border-line text-label uppercase tracking-[0.08em] text-muted hover:border-ink hover:text-ink">
          {uploading > 0 ? `Uploading ${uploading}…` : "Add photos"}
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={(e) => upload(e.target.files)} />
        </label>
        {images.length > 0 && <p className="mt-2 text-xs text-muted">Removed photos are deleted when you save.</p>}
      </section>

      {/* Sizes and stock */}
      <section>
        <span className={label}>Sizes and stock</span>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s, i) => (
            <div key={i} className="flex items-center border border-line">
              <input
                className="h-10 w-14 bg-transparent px-2 text-center text-base uppercase outline-none focus:bg-frame md:text-sm"
                value={s.size}
                aria-label={`Size ${i + 1}`}
                maxLength={12}
                onChange={(e) => setSizes((list) => list.map((x, j) => (j === i ? { ...x, size: e.target.value } : x)))}
              />
              <input
                type="number"
                min={0}
                inputMode="numeric"
                className="h-10 w-16 border-l border-line bg-transparent px-2 text-center text-base tabular-nums outline-none focus:bg-frame md:text-sm"
                value={s.stock}
                aria-label={`Stock for ${s.size || `size ${i + 1}`}`}
                onChange={(e) => setSizes((list) => list.map((x, j) => (j === i ? { ...x, stock: Math.max(0, Number(e.target.value) || 0) } : x)))}
              />
              <button
                type="button"
                aria-label={`Remove size ${s.size}`}
                className="h-10 w-9 border-l border-line text-muted hover:text-ink"
                onClick={() => setSizes((list) => list.filter((_, j) => j !== i))}
              >
                ×
              </button>
            </div>
          ))}
          <button type="button" className="h-10 border border-dashed border-line px-3 text-label uppercase tracking-[0.08em] text-muted hover:text-ink" onClick={() => setSizes((list) => [...list, { size: "", stock: 0 }])}>
            Add size
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">Left: size name (S, M, 30, ONE SIZE). Right: how many you have.</p>
      </section>

      {/* Text */}
      <section className="grid gap-5">
        <label className="block">
          <span className={label}>Description</span>
          <textarea className={area} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1200} placeholder="Short and plain: fabric, fit, the details that matter." />
        </label>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className={label}>Details (one per line)</span>
            <textarea className={area} rows={4} value={details} onChange={(e) => setDetails(e.target.value)} placeholder={"400 gsm cotton fleece\nRelaxed fit"} />
          </label>
          <label className="block">
            <span className={label}>Care (one per line)</span>
            <textarea className={area} rows={4} value={care} onChange={(e) => setCare(e.target.value)} placeholder={"Wash cold, inside out\nDo not tumble dry"} />
          </label>
        </div>
      </section>

      {/* Stripe */}
      <details className="border border-line p-4 text-sm">
        <summary className="cursor-pointer text-label uppercase tracking-[0.08em] text-muted">Stripe</summary>
        <p className="mt-3 text-muted">
          {stripeReady
            ? "Saving creates or updates this piece in Stripe automatically, using the price above. You don't need to change anything here."
            : "Stripe is not connected yet. Once the Stripe key is in .env.local, saving creates this piece in Stripe automatically."}
        </p>
        <label className="mt-4 block">
          <span className={label}>Stripe price id</span>
          <input className={field + " font-mono"} value={stripePriceId} onChange={(e) => setStripePriceId(e.target.value.trim())} placeholder="price_..." />
        </label>
      </details>

      {message && (
        <p role="status" className={`border px-4 py-3 text-sm ${message.kind === "error" ? "border-[#c9a9a2] text-[#9b2c1f]" : "border-line bg-frame"}`}>
          {message.text}
        </p>
      )}

      {/* Save bar */}
      <div className="sticky bottom-0 -mx-4 flex items-center justify-between gap-4 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur-[2px] md:-mx-6 md:px-6">
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="size-4 accent-[var(--color-ink)]" />
          Live in the shop
        </label>
        <button type="submit" disabled={saving || uploading > 0} className="h-11 min-w-32 bg-ink px-6 text-label uppercase tracking-[0.08em] text-paper disabled:opacity-50">
          {saving ? "Saving" : creating ? "Add piece" : "Save"}
        </button>
      </div>

      {!creating && (
        <section className="border-t border-line pt-6">
          <p className="mb-3 text-sm text-muted">
            Removing deletes this piece and its uploaded photos for good. To take it off the shop for a while, untick
            &ldquo;Live in the shop&rdquo; instead.
          </p>
          <button
            type="button"
            disabled={deleting}
            className="text-label uppercase tracking-[0.08em] text-[#9b2c1f] underline underline-offset-4 disabled:opacity-50"
            onClick={() => {
              if (window.confirm(`Remove ${product.name} for good? This can't be undone.`)) {
                startDelete(() => deleteProduct(product.slug));
              }
            }}
          >
            {deleting ? "Removing" : "Remove this piece"}
          </button>
        </section>
      )}
    </form>
  );
}
