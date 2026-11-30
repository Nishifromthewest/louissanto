import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { DATA_DIR, PRODUCTS_DIR, getAllProducts, type Product } from "@/lib/products";

/**
 * Writing products and photos. Reading stays in lib/products.ts.
 * Everything is plain files under DATA_DIR (default: content/):
 *   products/<slug>.json      one file per product
 *   media/products/<slug>/    photos uploaded in the admin, served at /media/products/<slug>/<file>
 *   orders/<session>.json     paid orders, written by the Stripe webhook (lib/orders.ts)
 */

export const MEDIA_DIR = path.join(DATA_DIR, "media");
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// One write at a time, so two saves (or a save and a paid order) can't overwrite each other.
let queue: Promise<unknown> = Promise.resolve();
export function withWriteLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

export async function writeFileAtomic(file: string, data: string | Uint8Array): Promise<void> {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, data);
  await fs.rename(tmp, file);
}

export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Any product, published or not. */
export async function getProductForAdmin(slug: string): Promise<Product | null> {
  if (!SLUG_PATTERN.test(slug)) return null;
  try {
    return JSON.parse(await fs.readFile(path.join(PRODUCTS_DIR, `${slug}.json`), "utf8")) as Product;
  } catch {
    return null;
  }
}

export function listProductsForAdmin(): Promise<Product[]> {
  return getAllProducts({ includeUnpublished: true });
}

export async function nextItemNumber(): Promise<string> {
  const products = await listProductsForAdmin();
  const highest = products.reduce((max, p) => Math.max(max, Number.parseInt(p.itemNumber, 10) || 0), 0);
  return String(highest + 1).padStart(3, "0");
}

export async function writeProduct(product: Product): Promise<void> {
  if (!SLUG_PATTERN.test(product.slug)) throw new Error("Invalid slug");
  await writeFileAtomic(path.join(PRODUCTS_DIR, `${product.slug}.json`), JSON.stringify(product, null, 2) + "\n");
}

/** Removes the product file and the photos uploaded for it in the admin. Photos in public/ are left alone. */
export async function removeProduct(slug: string): Promise<void> {
  if (!SLUG_PATTERN.test(slug)) throw new Error("Invalid slug");
  await fs.rm(path.join(PRODUCTS_DIR, `${slug}.json`), { force: true });
  await fs.rm(path.join(MEDIA_DIR, "products", slug), { recursive: true, force: true });
}

// Photos

export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
// Below the 10 MB request limit that applies to routes behind proxy.ts.
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/** Checks the first bytes, so only real images are stored whatever the browser claims. */
export function sniffImageType(bytes: Uint8Array): string | null {
  const b = bytes;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(4, 8) === "ftyp" && /^avi[fs]$/.test(ascii(8, 12))) return "image/avif";
  return null;
}

/** Saves an uploaded photo and returns its public URL. */
export async function saveProductImage(slug: string, bytes: Uint8Array, type: string): Promise<string> {
  if (!SLUG_PATTERN.test(slug)) throw new Error("Invalid slug");
  const ext = IMAGE_TYPES[type];
  if (!ext) throw new Error("Unsupported image type");
  const name = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  await writeFileAtomic(path.join(MEDIA_DIR, "products", slug, name), bytes);
  return `/media/products/${slug}/${name}`;
}

/** Deletes an uploaded photo by its URL. Only touches files under media/. */
export async function deleteMediaFile(src: string): Promise<void> {
  const match = /^\/media\/products\/([a-z0-9-]+)\/([a-z0-9-]+\.(?:jpg|png|webp|avif))$/.exec(src);
  if (!match) return;
  await fs.rm(path.join(MEDIA_DIR, "products", match[1], match[2]), { force: true });
}
