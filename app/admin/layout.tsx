import type { Metadata } from "next";
import Link from "next/link";
import { isAdmin } from "@/lib/admin/auth";
import { logout } from "./actions";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · LOUISSANTO" },
  robots: { index: false, follow: false },
};

/* The admin has its own plain chrome; the shop header, footer and bag are hidden on /admin. */
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const signedIn = await isAdmin();
  return (
    <div className="min-h-svh bg-paper text-ink">
      {signedIn && (
        <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-[2px]">
          <div className="mx-auto flex h-12 max-w-5xl items-center justify-between gap-4 px-4 text-label uppercase tracking-[0.08em] md:px-6">
            <Link href="/admin" className="font-medium tracking-[0.22em]">
              LOUISSANTO <span className="text-muted">Admin</span>
            </Link>
            <nav className="flex items-center gap-4">
              <Link href="/admin/products/new" className="hover:text-muted">New piece</Link>
              <Link href="/shop" className="hidden hover:text-muted sm:inline" target="_blank">View shop</Link>
              <form action={logout}>
                <button type="submit" className="uppercase hover:text-muted">Log out</button>
              </form>
            </nav>
          </div>
        </header>
      )}
      <main className="mx-auto max-w-5xl px-4 pb-24 pt-6 md:px-6 md:pt-10">{children}</main>
    </div>
  );
}
