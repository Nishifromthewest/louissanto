import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/products";

/*
  Home page, after the structure and feel of the ADER error home:
  campaign images do the talking, text stays small and quiet.

  Order, top to bottom:
    1. Hero: one full-screen campaign image for the current drop
    2. Intro: one line about the drop
    3. Looks: two portrait looks (side by side on desktop, swipe on mobile)
    4. Feature: one full-bleed detail image for a key piece
    5. The drop: a horizontal strip of pieces, one large image each (no grid)
    6. Story: image and a short paragraph, linking to /story

  All campaign images in /public/images/campaign are PLACEHOLDERS, marked as
  such on the image itself. Swap the files (same names, same proportions)
  once the real campaign is shot: landscape 16:9 for desktop, portrait
  for mobile and looks (4:5 or 3:5).
*/

const CAMPAIGN = "/images/campaign";

const looks = [
  {
    src: `${CAMPAIGN}/look-01.jpg`,
    alt: "Placeholder: look 01, washed crew over the camo sweatpant",
    number: "Look 01",
    pieces: [
      { slug: "washed-crew-01", name: "Washed Crew 01" },
      { slug: "archive-camo-sweatpant", name: "Archive Camo Sweatpant" },
    ],
  },
  {
    src: `${CAMPAIGN}/look-02.jpg`,
    alt: "Placeholder: look 02, worn tee over the camo sweatpant",
    number: "Look 02",
    pieces: [
      { slug: "worn-tee-01", name: "Worn Tee 01" },
      { slug: "archive-camo-sweatpant", name: "Archive Camo Sweatpant" },
    ],
  },
];

function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`font-mono text-label uppercase tracking-[0.08em] ${className}`}>{children}</p>
  );
}

export function HomeCampaign({ products }: { products: Product[] }) {
  const feature = products.find((p) => p.slug === "archive-camo-sweatpant") ?? products[0];
  const drop = products[0]?.drop ?? "Drop 01";

  return (
    <main className="pt-12">
      <h1 className="sr-only">Louissanto</h1>

      {/* 1. Hero */}
      <section aria-label={`${drop} campaign`} className="relative h-[calc(100svh-3rem)] overflow-hidden bg-frame">
        <Image
          src={`${CAMPAIGN}/hero-portrait.jpg`}
          alt="Placeholder campaign image for the current drop"
          fill
          preload
          sizes="100vw"
          className="object-cover md:hidden"
        />
        <Image
          src={`${CAMPAIGN}/hero-landscape.jpg`}
          alt="Placeholder campaign image for the current drop"
          fill
          preload
          sizes="100vw"
          className="hidden object-cover md:block"
        />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-4 text-paper md:p-6">
          <div>
            <Label className="opacity-80">{drop}</Label>
            <h2 className="mt-2 text-[1.375rem] font-medium uppercase leading-none tracking-[0.12em] md:text-[1.75rem]">
              Archive
            </h2>
          </div>
          <Link
            href="/shop"
            className="border-b border-paper/70 pb-0.5 text-label uppercase tracking-[0.08em] hover:border-paper"
          >
            View collection
          </Link>
        </div>
      </section>

      {/* 2. Intro */}
      <section className="px-6 py-24 text-center md:py-36">
        <Label className="text-muted">{drop} · Archive</Label>
        <p className="mx-auto mt-5 max-w-[26rem] text-[0.9375rem] leading-relaxed md:text-base">
          Washed, faded, worn in. Everyday pieces with an archive past, made to be lived in.
        </p>
      </section>

      {/* 3. Looks */}
      <section aria-label="Looks">
        <div className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 md:grid md:grid-cols-2 md:gap-0 md:overflow-visible md:px-0">
          {looks.map((look) => (
            <figure key={look.number} className="w-[84vw] shrink-0 snap-center md:w-auto">
              <div className="relative aspect-[4/5] overflow-hidden bg-frame">
                <Image
                  src={look.src}
                  alt={look.alt}
                  fill
                  sizes="(min-width: 768px) 50vw, 84vw"
                  className="reveal object-cover"
                />
              </div>
              <figcaption className="flex items-baseline justify-between gap-4 px-0 pb-2 pt-3 md:px-6">
                <Label className="shrink-0 text-muted">{look.number}</Label>
                <p className="text-right text-label uppercase tracking-[0.08em]">
                  {look.pieces.map((piece, i) => (
                    <span key={piece.slug}>
                      {i > 0 && <span className="text-muted"> / </span>}
                      <Link href={`/shop/${piece.slug}`} className="hover:text-muted">
                        {piece.name}
                      </Link>
                    </span>
                  ))}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* 4. Feature */}
      {feature && (
        <section aria-label={feature.name} className="mt-24 md:mt-36">
          <Link href={`/shop/${feature.slug}`} className="group relative block h-[88svh] overflow-hidden bg-frame md:h-[calc(100svh-3rem)]">
            <Image
              src={`${CAMPAIGN}/detail-camo-portrait.jpg`}
              alt="Placeholder: close-up of the white distressing on the camo sweatpant"
              fill
              sizes="100vw"
              className="object-cover transition-transform duration-[1.6s] ease-out group-hover:scale-[1.02] md:hidden"
            />
            <Image
              src={`${CAMPAIGN}/detail-camo.jpg`}
              alt="Placeholder: close-up of the white distressing on the camo sweatpant"
              fill
              sizes="100vw"
              className="hidden object-cover transition-transform duration-[1.6s] ease-out group-hover:scale-[1.02] md:block"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/45 to-transparent p-4 pt-24 text-paper md:p-6 md:pt-32">
              <Label className="opacity-80">Item {feature.itemNumber}</Label>
              <h2 className="mt-2 text-[0.9375rem] font-medium uppercase tracking-[0.1em]">{feature.name}</h2>
              <p className="mt-2 max-w-[22rem] text-[0.8125rem] leading-relaxed opacity-90">
                White distressing worked by hand. No two pairs are the same.
              </p>
              <span className="mt-4 inline-block border-b border-paper/70 pb-0.5 text-label uppercase tracking-[0.08em] group-hover:border-paper">
                View piece
              </span>
            </div>
          </Link>
        </section>
      )}

      {/* 5. The drop */}
      {products.length > 0 && (
        <section aria-labelledby="the-drop" className="py-24 md:py-36">
          <div className="flex items-baseline justify-between px-4 md:px-6">
            <h2 id="the-drop" className="text-label uppercase tracking-[0.08em]">
              {drop} <span className="text-muted">· {String(products.length).padStart(2, "0")} pieces</span>
            </h2>
            <Link href="/shop" className="text-label uppercase tracking-[0.08em] underline underline-offset-4 hover:text-muted">
              Shop all
            </Link>
          </div>
          <ol className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 md:gap-4 md:px-6">
            {products.map((p) => {
              const img = p.images[0];
              const alt = p.images[1];
              return (
                <li key={p.slug} className="w-[72vw] shrink-0 snap-start md:w-[34vw] lg:w-[28vw]">
                  <Link href={`/shop/${p.slug}`} className="group block">
                    <div className="relative aspect-[4/5] overflow-hidden bg-frame">
                      {img && (
                        <Image
                          src={img.src}
                          alt={img.alt}
                          fill
                          sizes="(min-width: 1024px) 28vw, (min-width: 768px) 34vw, 72vw"
                          className="object-contain mix-blend-multiply transition-opacity duration-500 group-hover:opacity-0"
                        />
                      )}
                      {alt && (
                        <Image
                          src={alt.src}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 28vw, (min-width: 768px) 34vw, 72vw"
                          className="object-contain opacity-0 mix-blend-multiply transition-opacity duration-500 group-hover:opacity-100"
                        />
                      )}
                    </div>
                    <div className="mt-3 flex items-baseline justify-between gap-3">
                      <div>
                        <p className="font-mono text-label text-muted">{p.itemNumber}</p>
                        <h3 className="mt-1 text-label uppercase tracking-[0.08em] group-hover:underline group-hover:underline-offset-4">
                          {p.name}
                        </h3>
                      </div>
                      <p className="shrink-0 font-mono text-label">{formatPrice(p.price, p.currency)}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* 6. Story */}
      <section aria-labelledby="story" className="border-t border-line md:grid md:grid-cols-2">
        <div className="relative aspect-[4/5] bg-frame md:aspect-auto md:min-h-[90svh]">
          <Image
            src={`${CAMPAIGN}/story.jpg`}
            alt="Placeholder image for the Louissanto story"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-center px-6 py-20 md:px-16">
          <Label className="text-muted">Story</Label>
          <h2 id="story" className="mt-4 text-[1.125rem] font-medium uppercase tracking-[0.12em]">
            Louissanto
          </h2>
          <p className="mt-5 max-w-[24rem] text-[0.9375rem] leading-relaxed">
            Urban, simple clothes with an archive feel. Pieces that look like they have already lived a little, made for every day.
          </p>
          <Link href="/story" className="mt-8 self-start border-b border-ink pb-0.5 text-label uppercase tracking-[0.08em] hover:text-muted">
            Read the story
          </Link>
        </div>
      </section>
    </main>
  );
}
