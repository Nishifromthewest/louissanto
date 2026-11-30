import "server-only";
import { getAllProducts, type Product } from "@/lib/products";

/**
 * Products the storefront shows. Unpublished products are visible while
 * developing locally (`npm run dev`), so pieces can be previewed before
 * launch, and hidden in production builds.
 */
const includeUnpublished = process.env.NODE_ENV !== "production";

export function getVisibleProducts(): Promise<Product[]> {
  return getAllProducts({ includeUnpublished });
}

export async function getVisibleProduct(slug: string): Promise<Product | null> {
  const products = await getVisibleProducts();
  return products.find((p) => p.slug === slug) ?? null;
}
