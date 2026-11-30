import Link from "next/link";

/*
  Plain footer in columns, after the ADER error reference.
  The withdrawal link must stay visible on every page (EU withdrawal-button
  rule, in force in Belgium since 14 Aug 2026), so it sits in the footer on
  every route and is not hidden behind a menu.
  Social links and company details are left out until the handles and
  registration details are confirmed.
*/
const columns = [
  {
    title: "Customer",
    links: [
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
      { href: "/shipping-returns", label: "Shipping & returns" },
      { href: "/size-guide", label: "Size guide" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
      { href: "/cookies", label: "Cookies" },
      { href: "/legal", label: "Legal notice" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer snap-end border-t border-line px-4 pb-6 pt-10 text-label uppercase tracking-[0.06em] md:px-6">
      <div className="grid grid-cols-2 gap-8 md:flex md:gap-20">
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="text-muted">{col.title}</p>
            <ul className="mt-3 space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-muted">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mt-10 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Link href="/withdraw" className="underline underline-offset-4 hover:text-muted">
          Withdraw from contract here
        </Link>
        <p className="text-muted">© {new Date().getFullYear()} Louissanto</p>
      </div>
    </footer>
  );
}
