import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/products";

/*
  Below the product fold: the piece in more depth, still one image at a time.
  A short statement, then the remaining images full-screen as you scroll,
  then the next piece in the drop as a single large image.
*/
export function ProductMore({ product: p, next }: { product: Product; next: Product | null }) {
  const more = p.images.slice(1);

  return (
    <div>
      <section className="flex min-h-[80svh] flex-col items-center justify-center px-4 py-24 text-center">
        <p className="rise font-mono text-label uppercase text-muted">
          Item {p.itemNumber} · Notes
        </p>
        <p className="rise mt-6 max-w-[22ch] text-[clamp(1.5rem,4.2vw,3rem)] font-light leading-[1.15] tracking-[-0.02em]">
          {p.description}
        </p>
        {p.details.length > 0 && (
          <ul className="rise mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-label uppercase text-muted">
            {p.details.map((d) => <li key={d}>{d}</li>)}
          </ul>
        )}
      </section>

      {more.map((img, i) => {
        // The last image is the close-up: full-bleed. The others are the
        // piece itself (front/back, on body), shown whole on the page colour.
        const closeUp = i === more.length - 1;
        return (
          <figure key={img.src} className="relative h-svh overflow-hidden">
            {closeUp ? (
              <Image src={img.src} alt={img.alt} fill sizes="100vw" className="zoom-in object-cover" />
            ) : (
              <div className="grow-in absolute inset-x-4 inset-y-16 mix-blend-multiply md:inset-y-20">
                <Image src={img.src} alt={img.alt} fill sizes="100vw" className="object-contain" />
              </div>
            )}
            <figcaption className="absolute bottom-5 left-4 font-mono text-label uppercase text-muted md:left-10">
              {String(i + 2).padStart(2, "0")} / {String(p.images.length).padStart(2, "0")}
            </figcaption>
          </figure>
        );
      })}

      {next && next.slug !== p.slug && (
        <Link
          href={`/shop/${next.slug}`}
          className="group relative flex h-svh flex-col items-center justify-center overflow-hidden border-t border-line px-4"
        >
          <span
            aria-hidden="true"
            className="drift pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center font-mono text-[44vw] font-light leading-none tracking-[-0.06em] text-ink/[0.045] md:text-[30vw]"
          >
            {next.itemNumber}
          </span>
          <p className="relative font-mono text-label uppercase text-muted">Next piece</p>
          <div className="grow-in relative mt-6 h-[52svh] mix-blend-multiply w-full max-w-[min(100%,46svh)]">
            {next.images[0] && (
              <Image
                src={next.images[0].src}
                alt={next.images[0].alt}
                fill
                sizes="(min-width: 768px) 46vh, 100vw"
                className="object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            )}
          </div>
          <p className="relative mt-6 text-[0.875rem] font-medium uppercase tracking-[0.08em] group-hover:underline group-hover:underline-offset-4">
            {next.name}
          </p>
          <p className="relative mt-1 font-mono text-[0.75rem]">{formatPrice(next.price, next.currency)}</p>
        </Link>
      )}
    </div>
  );
}
