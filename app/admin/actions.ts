"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { Product } from "@/lib/products";
import { requireAdmin } from "@/lib/admin/auth";
import { ADMIN_COOKIE, adminConfigured, createSessionValue, passwordMatches } from "@/lib/admin/session";
import {
  SLUG_PATTERN,
  deleteMediaFile,
  getProductForAdmin,
  removeProduct,
  slugify,
  withWriteLock,
  writeProduct,
} from "@/lib/admin/store";
import { archiveInStripe, syncProductToStripe } from "@/lib/admin/stripeSync";

// Login

let failedLogins = 0;

export async function login(_prev: { error: string | null }, form: FormData): Promise<{ error: string | null }> {
  if (!adminConfigured()) return { error: "Add ADMIN_PASSWORD to .env.local first (at least 10 characters)." };
  // Slows down password guessing.
  await new Promise((r) => setTimeout(r, Math.min(400 + failedLogins * 400, 5000)));
  const password = String(form.get("password") ?? "");
  if (!(await passwordMatches(password))) {
    failedLogins++;
    return { error: "Wrong password." };
  }
  failedLogins = 0;
  const { value, maxAge } = await createSessionValue();
  (await cookies()).set(ADMIN_COOKIE, value, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
  redirect("/admin");
}

export async function logout(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

// Products

export type ProductInput = {
  /** null when creating a new product. */
  originalSlug: string | null;
  slug: string;
  itemNumber: string;
  name: string;
  drop: string;
  price: number;
  colour: string;
  sizes: { size: string; stock: number }[];
  description: string;
  details: string[];
  care: string[];
  images: { src: string; alt: string }[];
  published: boolean;
  stripePriceId: string;
};

export type SaveResult = { ok: true; slug: string; note: string | null } | { ok: false; error: string };

const clean = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const cleanBlock = (v: unknown, max: number) => String(v ?? "").replace(/\r/g, "").trim().slice(0, max);
const cleanList = (v: unknown, max = 20) =>
  (Array.isArray(v) ? v : []).map((x) => clean(x, 200)).filter(Boolean).slice(0, max);

function refreshShop() {
  revalidatePath("/", "layout");
}

export async function saveProduct(input: ProductInput): Promise<SaveResult> {
  await requireAdmin();

  const creating = input.originalSlug === null;
  const name = clean(input.name, 80);
  if (!name) return { ok: false, error: "Give the piece a name." };

  const slug = creating ? slugify(clean(input.slug, 60) || name) : String(input.originalSlug);
  if (!SLUG_PATTERN.test(slug)) return { ok: false, error: "The web address can only use a to z, 0 to 9 and hyphens." };

  const price = Number(input.price);
  if (!Number.isFinite(price) || price < 0 || price > 100000) return { ok: false, error: "Check the price." };

  const seen = new Set<string>();
  const sizes = (Array.isArray(input.sizes) ? input.sizes : [])
    .map((s) => ({
      size: clean(s.size, 12).toUpperCase(),
      stock: Math.max(0, Math.min(9999, Math.floor(Number(s.stock) || 0))),
    }))
    .filter((s) => s.size && !seen.has(s.size) && seen.add(s.size))
    .slice(0, 12);
  if (sizes.length === 0) return { ok: false, error: "Add at least one size." };

  // Only photos uploaded for this product, or the existing ones in public/images/products.
  const images = (Array.isArray(input.images) ? input.images : [])
    .filter(
      (img) =>
        typeof img.src === "string" &&
        (img.src.startsWith(`/media/products/${slug}/`) || /^\/images\/products\/[a-z0-9-]+\/[\w.-]+$/.test(img.src)),
    )
    .map((img) => ({ src: img.src, alt: clean(img.alt, 160) || name }))
    .slice(0, 20);

  const stripePriceId = clean(input.stripePriceId, 100);
  if (stripePriceId && !/^price_[A-Za-z0-9]+$/.test(stripePriceId)) {
    return { ok: false, error: "The Stripe price id should start with price_." };
  }

  return withWriteLock(async (): Promise<SaveResult> => {
    const existing = await getProductForAdmin(slug);
    if (creating && existing) {
      return { ok: false, error: "A piece with this web address already exists. Change the name or address." };
    }
    if (!creating && !existing) return { ok: false, error: "This piece no longer exists." };

    let product: Product = {
      slug,
      itemNumber: clean(input.itemNumber, 10) || existing?.itemNumber || "000",
      name,
      drop: clean(input.drop, 40),
      price: Math.round(price * 100) / 100,
      currency: "EUR",
      stripePriceId,
      colour: clean(input.colour, 60),
      sizes,
      description: cleanBlock(input.description, 1200),
      details: cleanList(input.details),
      care: cleanList(input.care),
      images,
      published: Boolean(input.published),
      ...(existing?.stripeProductId ? { stripeProductId: existing.stripeProductId } : {}),
    };

    const synced = await syncProductToStripe(product);
    product = synced.product;
    await writeProduct(product);

    // Delete uploaded photos that were removed in the form.
    const kept = new Set(product.images.map((i) => i.src));
    for (const old of existing?.images ?? []) if (!kept.has(old.src)) await deleteMediaFile(old.src);

    refreshShop();
    return { ok: true, slug, note: synced.note };
  });
}

export async function setPublished(slug: string, published: boolean): Promise<void> {
  await requireAdmin();
  await withWriteLock(async () => {
    const product = await getProductForAdmin(slug);
    if (!product) return;
    await writeProduct({ ...product, published });
  });
  refreshShop();
}

export async function setStock(slug: string, size: string, stock: number): Promise<void> {
  await requireAdmin();
  const value = Math.max(0, Math.min(9999, Math.floor(Number(stock) || 0)));
  await withWriteLock(async () => {
    const product = await getProductForAdmin(slug);
    if (!product) return;
    await writeProduct({ ...product, sizes: product.sizes.map((s) => (s.size === size ? { ...s, stock: value } : s)) });
  });
  refreshShop();
}

export async function deleteProduct(slug: string): Promise<void> {
  await requireAdmin();
  const product = await withWriteLock(async () => {
    const p = await getProductForAdmin(slug);
    if (p) await removeProduct(slug);
    return p;
  });
  if (product) await archiveInStripe(product);
  refreshShop();
  redirect("/admin?deleted=1");
}
