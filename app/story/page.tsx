import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Story",
  description: "Louissanto makes urban, simple clothing in Belgium. Washed, worn-in, archive pieces for every day.",
};

/*
  The story page, after ADER error's editorial pages: large images carry it,
  text stays short and sits in a narrow column beside a small label.

  COPY: sentences in [brackets] are facts only Loui can give (where the name
  comes from, who is behind it, where pieces are made). They show on the page
  until filled in, so nothing goes live by accident.

  IMAGES: placeholders taken from the product photos. Swap for campaign or
  detail shots in public/images/story/ when they exist.
*/

const SECTIONS = [
  {
    label: "The name",
    text: [
      "Louissanto is written as one word.",
      "[Where the name comes from, in one or two sentences. Loui to write.]",
    ],
  },
  {
    label: "The clothes",
    text: [
      "We start from what is already in every wardrobe: sweatpants, hoodies, crewnecks, tees. Then we wash them, wear them in and work the details until they look found rather than bought.",
      "The camo sweatpant with white distressing sets the tone. Fashion-led, never loud. No big logos, no hype graphics.",
    ],
  },
  {
    label: "The finish",
    text: [
      "Fabrics are washed for a soft, faded hand. Distressing is worked piece by piece, so no two are exactly alike. Marks and fading are part of the piece.",
    ],
  },
] as const;

const SECTIONS_AFTER = [
  {
    label: "The archive",
    text: [
      "Every piece has an item number and every drop has a number. Drop 01 is the first.",
      "[What happens when a drop sells out: restock, or it moves to the archive. Loui to decide.]",
    ],
  },
  {
    label: "Where",
    text: [
      "Louissanto is based in Belgium. We ship to every EU country and the United Kingdom.",
      "[Where the pieces are made, and by whom. Loui to confirm.]",
    ],
  },
  {
    label: "Who",
    text: ["[Optional: a line about who is behind Louissanto.]"],
  },
] as const;

function TextBlock({ label, text }: { label: string; text: readonly string[] }) {
  return (
    <section className="grid gap-3 border-t border-line py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10 md:py-14">
      <h2 className="text-label font-medium uppercase tracking-[0.12em]">{label}</h2>
      <div className="max-w-[34rem] space-y-4 text-[0.875rem] leading-relaxed md:text-[0.9375rem]">
        {text.map((t) => (
          <p key={t} className={t.startsWith("[") ? "text-muted" : undefined}>
            {t}
          </p>
        ))}
      </div>
    </section>
  );
}

function Photo({
  src,
  alt,
  caption,
  className = "",
  sizes,
  preload = false,
}: {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  sizes: string;
  preload?: boolean;
}) {
  return (
    <figure className={className}>
      <div className="relative h-full w-full overflow-hidden bg-frame">
        <Image src={src} alt={alt} fill sizes={sizes} preload={preload} className="object-cover" />
      </div>
      {caption && <figcaption className="mt-2 text-label uppercase tracking-[0.08em] text-muted">{caption}</figcaption>}
    </figure>
  );
}

export default function StoryPage() {
  return (
    <main>
      {/* Opening: one full-screen image, the name small beneath it. */}
      <section className="relative h-svh">
        <Photo
          src="/images/products/archive-camo-sweatpant/03.jpg"
          alt="Placeholder: close-up of white distressing on washed camo fabric"
          className="absolute inset-0"
          sizes="100vw"
          preload
        />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-4 pb-5 text-label uppercase tracking-[0.12em] text-paper mix-blend-difference md:px-6">
          <h1 className="font-medium tracking-[0.22em]">Louissanto</h1>
          <span>Story</span>
        </div>
      </section>

      {/* Statement */}
      <section className="px-5 py-24 md:px-6 md:py-36">
        <p className="mx-auto max-w-[44rem] text-balance text-center text-[1.375rem] leading-snug tracking-[-0.01em] md:text-[2rem]">
          Louissanto makes everyday clothes that look like they have already lived a little.
        </p>
        <p className="mx-auto mt-8 max-w-[30rem] text-center text-[0.8125rem] leading-relaxed text-muted">
          Urban, simple, archive streetwear from Belgium. Washed fabrics, hand distressing, military and archive
          references. Pieces you wear every day, not once.
        </p>
      </section>

      {/* Two images side by side on desktop, stacked on mobile */}
      <section className="grid gap-4 px-4 md:grid-cols-2 md:gap-6 md:px-6">
        <Photo
          src="/images/products/archive-camo-sweatpant/01.jpg"
          alt="Placeholder: Archive Camo Sweatpant, front"
          caption="Archive Camo Sweatpant"
          className="aspect-[4/5]"
          sizes="(min-width: 768px) 50vw, 100vw"
        />
        <Photo
          src="/images/products/archive-hoodie/03.jpg"
          alt="Placeholder: detail of a washed hoodie"
          caption="Archive Hoodie, detail"
          className="aspect-[4/5] md:mt-32"
          sizes="(min-width: 768px) 50vw, 100vw"
        />
      </section>

      <div className="mx-auto max-w-5xl px-5 pt-16 md:px-6 md:pt-28">
        {SECTIONS.map((s) => (
          <TextBlock key={s.label} {...s} />
        ))}
      </div>

      {/* One wide image to break the text */}
      <section className="px-4 py-16 md:px-6 md:py-28">
        <Photo
          src="/images/products/washed-crew-01/03.jpg"
          alt="Placeholder: washed crewneck fabric, close-up"
          caption="Washed Crew 01, fabric"
          className="mx-auto aspect-[4/5] max-w-3xl md:aspect-[16/10]"
          sizes="(min-width: 768px) 768px, 100vw"
        />
      </section>

      <div className="mx-auto max-w-5xl px-5 md:px-6">
        {SECTIONS_AFTER.map((s) => (
          <TextBlock key={s.label} {...s} />
        ))}
      </div>

      {/* Way out: to the clothes, or to us */}
      <section className="mx-auto flex max-w-5xl flex-col items-start gap-4 border-t border-line px-5 pb-28 pt-14 text-label uppercase tracking-[0.12em] md:flex-row md:items-center md:justify-between md:px-6">
        <Link href="/shop" className="underline underline-offset-4 hover:text-muted">
          Shop Drop 01
        </Link>
        <Link href="/contact" className="text-muted hover:text-ink">
          Contact
        </Link>
      </section>
    </main>
  );
}
