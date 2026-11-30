import type { Metadata } from "next";
import { getBagCatalog } from "@/lib/bag/catalog";
import { BagContents } from "@/components/bag/BagContents";

export const metadata: Metadata = { title: "Bag", robots: { index: false } };

/** Full-page bag. Stripe's "back" link from checkout returns here. */
export default async function BagPage() {
  const catalog = await getBagCatalog();
  return (
    <main className="mx-auto flex min-h-[80svh] w-full max-w-xl flex-col pt-20">
      <h1 className="px-5 pb-6 text-xs uppercase tracking-[0.14em]">Bag</h1>
      <BagContents catalog={catalog} />
    </main>
  );
}
