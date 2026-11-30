import "server-only";
import { promises as fs } from "fs";
import path from "path";

/** One product, stored as content/products/<slug>.json. See the add-product skill. */
export type ProductImage = { src: string; alt: string };
export type ProductSize = { size: string; stock: number };

export type Product = {
  slug: string;
  itemNumber: string;
  name: string;
  drop: string;
  /** Whole euros, for display only. Stripe's Price (stripePriceId) is what is charged. */
  price: number;
  currency: string;
  stripePriceId: string;
  colour: string;
  sizes: ProductSize[];
  description: string;
  details: string[];
  care: string[];
  images: ProductImage[];
  published: boolean;
  /** Set by the admin when it creates the product in Stripe. */
  stripeProductId?: string;
};

/**
 * Where product files live. Defaults to content/ in the project. When hosted, DATA_DIR can point at a
 * persistent disk so admin changes survive a redeploy (see docs/admin.md).
 */
export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "content");
export const PRODUCTS_DIR = path.join(DATA_DIR, "products");

async function readProductFile(file: string): Promise<Product> {
  const raw = await fs.readFile(path.join(PRODUCTS_DIR, file), "utf8");
  return JSON.parse(raw) as Product;
}

/**
 * All products, sorted by item number. Files starting with "_" (like _example.json) are skipped.
 * Unpublished products are left out unless includeUnpublished is true.
 */
export async function getAllProducts(
  { includeUnpublished = false }: { includeUnpublished?: boolean } = {},
): Promise<Product[]> {
  let files: string[];
  try {
    files = await fs.readdir(PRODUCTS_DIR);
  } catch {
    return [];
  }
  const products = await Promise.all(
    files.filter((f) => f.endsWith(".json") && !f.startsWith("_")).map(readProductFile),
  );
  return products
    .filter((p) => includeUnpublished || p.published)
    .sort((a, b) => a.itemNumber.localeCompare(b.itemNumber, undefined, { numeric: true }));
}

/** One published product by slug, or null. */
export async function getProduct(slug: string): Promise<Product | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  try {
    const product = await readProductFile(`${slug}.json`);
    return product.published ? product : null;
  } catch {
    return null;
  }
}

export function formatPrice(amount: number, currency = "EUR"): string {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}
