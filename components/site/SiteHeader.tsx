import Link from "next/link";
import { BagButton } from "@/components/bag/BagButton";

/*
  Header after the ADER error reference: small text links top left, the
  wordmark centred, the bag top right. Nothing else.
*/
export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-paper/90 backdrop-blur-[2px]">
      <div className="grid h-12 grid-cols-[1fr_auto_1fr] items-center px-4 text-label uppercase tracking-[0.08em] md:px-6">
        <nav aria-label="Main" className="flex items-center gap-4">
          <Link href="/" className="hover:text-muted">Home</Link>
          <Link href="/shop" className="hover:text-muted">Shop</Link>
          <Link href="/story" className="hidden hover:text-muted sm:inline">Story</Link>
        </nav>
        <Link href="/" className="text-[0.75rem] font-medium tracking-[0.22em]" aria-label="Louissanto, home">
          Louissanto
        </Link>
        <div className="flex justify-end">
          <BagButton />
        </div>
      </div>
    </header>
  );
}
