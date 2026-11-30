import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/products";
import { ShopIndex } from "./ShopIndex";

/*
  The shop. No grid: one product at a time, driven by scrolling.
  Each piece is a short chapter of two screens:
    1. the piece, large, over its big item number; hover shows the back
    2. a full-bleed close-up with the description and details
  An intro screen opens the drop and an end screen closes it. A side index
  (desktop) and a progress line (mobile) show where you are.
*/
export function ShopScroll({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <main className="flex h-svh items-center justify-center pt-12">
        <p className="text-label uppercase text-muted">Nothing here yet.</p>
      </main>
    );
  }

  const drop = products[0].drop;
  const total = products.length;

  return (
    <main className="snap-page" id="top">
      <h1 className="sr-only">Shop</h1>
      <ShopIndex items={products.map((p) => ({ slug: p.slug, itemNumber: p.itemNumber, name: p.name }))} />

      {/* Intro */}
      <section className="relative flex h-svh snap-start flex-col items-center justify-center px-4 pt-12 text-center">
        <p className="rise font-mono text-label uppercase text-muted">{drop}</p>
        <p className="rise mt-4 text-[clamp(3.5rem,16vw,13rem)] font-light uppercase leading-[0.85] tracking-[-0.04em]">
          {drop.replace(/\D+/g, "") ? `Drop ${drop.replace(/\D+/g, "")}` : drop}
        </p>
        <p className="rise mt-6 font-mono text-label uppercase text-muted">
          {String(total).padStart(2, "0")} pieces
        </p>
        <ScrollCue />
      </section>

      {products.map((p, i) => (
        <Chapter key={p.slug} product={p} index={i} total={total} />
      ))}

      {/* End */}
      <section className="flex h-svh snap-start flex-col items-center justify-center gap-6 px-4 pt-12 text-center">
        <p className="font-mono text-label uppercase text-muted">End of {drop}</p>
        <p className="text-[clamp(2rem,7vw,5rem)] font-light uppercase leading-none tracking-[-0.03em]">
          More to follow
        </p>
        <div className="flex gap-6 text-label uppercase">
          <Link href="/story" className="underline underline-offset-4 hover:text-muted">Story</Link>
          <a href="#top" className="underline underline-offset-4 hover:text-muted">Back to top</a>
        </div>
      </section>
    </main>
  );
}

function Chapter({ product: p, index, total }: { product: Product; index: number; total: number }) {
  const front = p.images[0];
  const back = p.images[1];
  const detail = p.images[p.images.length - 1] !== front ? p.images[p.images.length - 1] : undefined;
  const href = `/shop/${p.slug}`;

  return (
    <div id={p.slug} data-chapter={p.slug}>
      {/* 1. The piece */}
      <section className="relative h-svh snap-start overflow-hidden pt-12">
        <span
          aria-hidden="true"
          className="drift pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center font-mono text-[44vw] font-light leading-none tracking-[-0.06em] text-ink/[0.045] md:text-[30vw]"
        >
          {p.itemNumber}
        </span>

        <Link href={href} className="group relative flex h-full flex-col items-center justify-center px-4 pb-10">
          <div className="grow-in relative h-[62svh] mix-blend-multiply w-full max-w-[min(100%,56svh)]">
            {front ? (
              <>
                <Image
                  src={front.src}
                  alt={front.alt}
                  fill
                  preload={index === 0}
                  sizes="(min-width: 768px) 56vh, 100vw"
                  className="object-contain transition-opacity duration-700 ease-out md:group-hover:opacity-0"
                />
                {back && (
                  <Image
                    src={back.src}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 56vh, 100vw"
                    className="hidden object-contain opacity-0 transition-opacity duration-700 ease-out md:block md:group-hover:opacity-100"
                  />
                )}
              </>
            ) : (
              <div className="absolute inset-[6%] flex items-center justify-center border border-dashed border-line font-mono text-label uppercase text-muted">
                Image to come
              </div>
            )}
          </div>

          <div className="rise mt-6 w-full max-w-5xl md:mt-8 md:grid md:grid-cols-3 md:items-end">
            <p className="hidden font-mono text-label uppercase text-muted md:block">
              {p.drop} · Item {p.itemNumber}
            </p>
            <div className="text-center">
              <h2 className="text-[0.875rem] font-medium uppercase tracking-[0.08em]">{p.name}</h2>
              <p className="mt-1 font-mono text-[0.75rem]">
                {formatPrice(p.price, p.currency)}
                <span className="text-muted"> · {p.colour}</span>
              </p>
            </div>
            <p className="mt-3 text-center text-label uppercase tracking-[0.1em] md:mt-0 md:text-right">
              <span className="border-b border-ink pb-0.5 transition-colors group-hover:border-muted group-hover:text-muted">
                View piece
              </span>
            </p>
          </div>
        </Link>
      </section>

      {/* 2. Close-up and notes */}
      <section className="relative h-svh snap-start overflow-hidden">
        {detail ? (
          <Image
            src={detail.src}
            alt={detail.alt}
            fill
            sizes="100vw"
            className="zoom-in object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-frame" />
        )}
        <div className="absolute inset-x-4 bottom-6 md:inset-x-auto md:bottom-10 md:left-10 md:w-[380px]">
          <div className="rise border border-line bg-paper/95 p-5">
            <p className="font-mono text-label uppercase text-muted">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} · Notes
            </p>
            <p className="mt-3 text-[0.8125rem] leading-relaxed">{p.description}</p>
            {p.details.length > 0 && (
              <ul className="mt-3 space-y-1 font-mono text-label uppercase text-muted">
                {p.details.map((d) => <li key={d}>{d}</li>)}
              </ul>
            )}
            <Link
              href={href}
              className="mt-5 flex h-10 items-center justify-center bg-ink text-label uppercase tracking-[0.1em] text-paper transition-opacity hover:opacity-80"
            >
              Choose size
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function ScrollCue() {
  return (
    <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3" aria-hidden="true">
      <span className="font-mono text-label uppercase text-muted">Scroll</span>
      <span className="relative block h-10 w-px overflow-hidden bg-line">
        <span className="cue absolute inset-x-0 top-0 h-1/2 bg-ink" />
      </span>
    </div>
  );
}
