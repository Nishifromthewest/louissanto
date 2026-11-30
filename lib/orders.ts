import "server-only";
import { promises as fs } from "fs";
import path from "path";
import type Stripe from "stripe";
import { revalidatePath } from "next/cache";
import { DATA_DIR } from "@/lib/products";
import { getProductForAdmin, withWriteLock, writeFileAtomic, writeProduct } from "@/lib/admin/store";

export type OrderItem = { slug: string; size: string; quantity: number };

/**
 * One paid order, saved as <DATA_DIR>/orders/<stripe session id>.json (DATA_DIR defaults to content/).
 * The admin panel can list these. Personal details stay in Stripe; only the country is kept here.
 */
export type Order = {
  id: string; // Stripe Checkout Session id
  reference: string; // short reference shown to the customer, last 8 characters of the id
  createdAt: string; // ISO date
  status: "paid";
  total: number; // cents
  currency: string;
  country: string | null;
  items: OrderItem[];
  stockUpdated: boolean;
};

const ORDERS_DIR = path.join(DATA_DIR, "orders");

export function orderReference(sessionId: string): string {
  return sessionId.slice(-8).toUpperCase();
}

/** Session metadata: item_0 = "slug|size|quantity", item_1 = ... (Stripe allows 50 keys of 500 chars). */
export function encodeOrderItems(items: OrderItem[]): Record<string, string> {
  return Object.fromEntries(items.map((i, n) => [`item_${n}`, `${i.slug}|${i.size}|${i.quantity}`]));
}

export function decodeOrderItems(metadata: Stripe.Metadata | null): OrderItem[] {
  return Object.entries(metadata ?? {})
    .filter(([key]) => key.startsWith("item_"))
    .sort(([a], [b]) => Number(a.slice(5)) - Number(b.slice(5)))
    .map(([, value]) => {
      const [slug, size, quantity] = value.split("|");
      return { slug, size, quantity: Number(quantity) };
    })
    .filter((i) => i.slug && i.size && i.quantity > 0);
}

/** All saved orders, newest first. */
export async function getOrders(): Promise<Order[]> {
  let files: string[];
  try {
    files = await fs.readdir(ORDERS_DIR);
  } catch {
    return [];
  }
  const orders = await Promise.all(
    files
      .filter((f) => f.endsWith(".json"))
      .map(async (f) => JSON.parse(await fs.readFile(path.join(ORDERS_DIR, f), "utf8")) as Order),
  );
  return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Records a paid order and lowers stock. Called by the Stripe webhook only.
 * Safe to call twice for the same session (Stripe retries): the second call does nothing.
 * On a read-only host (Vercel) nothing can be saved; the order is then only in the Stripe dashboard
 * and stock must be lowered in the admin panel.
 */
export async function recordPaidOrder(session: Stripe.Checkout.Session): Promise<void> {
  const items = decodeOrderItems(session.metadata);
  const order: Order = {
    id: session.id,
    reference: orderReference(session.id),
    createdAt: new Date((session.created ?? Date.now() / 1000) * 1000).toISOString(),
    status: "paid",
    total: session.amount_total ?? 0,
    currency: session.currency ?? "eur",
    country: session.collected_information?.shipping_details?.address?.country ?? null,
    items,
    stockUpdated: false,
  };

  const file = path.join(ORDERS_DIR, `${session.id.replace(/[^a-zA-Z0-9_]/g, "")}.json`);

  // Same write lock as the admin, so a paid order and an admin save can't overwrite each other.
  await withWriteLock(async () => {
    try {
      await fs.mkdir(ORDERS_DIR, { recursive: true });
      // "wx" fails if the file exists, so a retried webhook can't lower stock twice.
      await fs.writeFile(file, JSON.stringify(order, null, 2) + "\n", { flag: "wx" });
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "EEXIST") return;
      console.warn("[order] could not save order file (read-only host?):", (err as Error).message);
      console.info("[order] paid", JSON.stringify(order));
      return;
    }

    let allUpdated = true;
    for (const item of items) {
      const product = await getProductForAdmin(item.slug);
      const size = product?.sizes.find((s) => s.size === item.size);
      if (!product || !size) {
        allUpdated = false;
        continue;
      }
      size.stock = Math.max(0, size.stock - item.quantity);
      try {
        await writeProduct(product);
      } catch {
        allUpdated = false;
      }
    }
    order.stockUpdated = allUpdated;
    await writeFileAtomic(file, JSON.stringify(order, null, 2) + "\n");
    console.info("[order] paid", order.reference, allUpdated ? "stock updated" : "stock NOT fully updated");
  });

  // Shop pages are pre-rendered, so refresh them to show the new stock.
  try {
    revalidatePath("/", "layout");
  } catch (err) {
    console.warn("[order] could not refresh pages:", (err as Error).message);
  }
}
