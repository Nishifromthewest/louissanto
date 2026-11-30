import "server-only";
import { getVisibleProducts } from "@/lib/catalog";
import type { BagCatalogEntry } from "./types";
import { DEV_PLACEHOLDER_PRICE_EUR } from "@/lib/commerce";

/**
 * Display info for the bag panel and the /bag page. Uses the same product list as the storefront,
 * so unpublished pieces show in the bag during `npm run dev`. Checkout itself only accepts published products.
 */
export async function getBagCatalog(): Promise<BagCatalogEntry[]> {
  const products = await getVisibleProducts();
  const isDev = process.env.NODE_ENV !== "production";
  return products.map((p) => ({
    slug: p.slug,
    itemNumber: p.itemNumber,
    name: p.name,
    colour: p.colour,
    price: isDev && !(p.price > 0) ? DEV_PLACEHOLDER_PRICE_EUR : p.price,
    testPrice: isDev && !(p.price > 0),
    currency: p.currency,
    image: p.images[0] ?? null,
    sizes: p.sizes.map((s) => ({ size: s.size, inStock: s.stock > 0 })),
  }));
}
