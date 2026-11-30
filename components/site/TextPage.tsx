import Link from "next/link";
import type { ReactNode } from "react";

/*
  Layout for the secondary pages (FAQ, legal, size guide...), after the calm
  ADER error policy pages: a small uppercase title, a narrow column of text,
  and a quiet list of the other pages on the side on desktop.
*/
const NAV = [
  { href: "/story", label: "Story" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
  { href: "/shipping-returns", label: "Shipping & returns" },
  { href: "/size-guide", label: "Size guide" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/cookies", label: "Cookies" },
  { href: "/legal", label: "Legal notice" },
];

export function TextPage({
  title,
  current,
  intro,
  updated,
  children,
}: {
  title: string;
  current: string;
  intro?: ReactNode;
  updated?: string | null;
  children: ReactNode;
}) {
  return (
    <main className="px-5 pb-24 pt-24 md:px-6 md:pt-32">
      <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-[180px_minmax(0,1fr)] md:gap-16">
        <nav aria-label="Information" className="hidden md:block">
          <ul className="sticky top-28 space-y-2 text-label uppercase tracking-[0.08em]">
            {NAV.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={l.href === current ? "page" : undefined}
                  className={l.href === current ? "text-ink" : "text-muted hover:text-ink"}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="max-w-xl text-[0.8125rem] leading-relaxed">
          <h1 className="text-xs font-medium uppercase tracking-[0.14em]">{title}</h1>
          {updated && <p className="mt-2 font-mono text-label text-muted">Last updated: {updated}</p>}
          {intro && <div className="mt-6 text-muted">{intro}</div>}
          <div className="mt-10">{children}</div>
        </article>
      </div>
    </main>
  );
}
