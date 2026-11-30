import type { Metadata } from "next";
import { ShopScroll } from "@/components/product/ShopScroll";
import { getVisibleProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Shop" };

export default async function ShopPage() {
  const products = await getVisibleProducts();
  return <ShopScroll products={products} />;
}
