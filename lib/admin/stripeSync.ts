import "server-only";
import type { Product } from "@/lib/products";
import { getStripe } from "@/lib/stripe";

export function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export type StripeSyncResult = { product: Product; note: string | null };

/**
 * Keeps the Stripe Product and Price in line with what was saved in the admin, so Loui never has to
 * copy price ids by hand. Prices in Stripe can't be edited, so a new price is created when the amount
 * changes and the old one is archived. Checkout always charges the Stripe price, never the JSON price.
 * Without a Stripe key the product is saved anyway and a note explains why it can't be bought yet.
 */
export async function syncProductToStripe(product: Product): Promise<StripeSyncResult> {
  if (!stripeConfigured()) {
    return { product, note: "Saved. Stripe is not connected yet, so checkout works once the Stripe key is added to .env.local." };
  }
  if (!(product.price > 0)) {
    return { product, note: "Saved. Set a price above €0 to make this piece buyable." };
  }

  const stripe = getStripe();
  const amount = Math.round(product.price * 100);
  const next = { ...product };

  try {
    if (next.stripeProductId) {
      await stripe.products.update(next.stripeProductId, {
        name: `${next.name} (${next.itemNumber})`,
        active: true,
        metadata: { slug: next.slug, itemNumber: next.itemNumber },
      });
    } else {
      const created = await stripe.products.create({
        name: `${next.name} (${next.itemNumber})`,
        metadata: { slug: next.slug, itemNumber: next.itemNumber },
      });
      next.stripeProductId = created.id;
    }

    let current = null;
    if (next.stripePriceId) {
      try {
        current = await stripe.prices.retrieve(next.stripePriceId);
      } catch {
        current = null;
      }
    }
    const priceOk =
      current &&
      current.active &&
      current.currency === "eur" &&
      current.unit_amount === amount &&
      current.product === next.stripeProductId;

    if (!priceOk) {
      const price = await stripe.prices.create({
        product: next.stripeProductId!,
        currency: "eur",
        unit_amount: amount,
        tax_behavior: "inclusive",
        metadata: { slug: next.slug },
      });
      await stripe.products.update(next.stripeProductId!, { default_price: price.id });
      if (current && current.active && current.product === next.stripeProductId) {
        await stripe.prices.update(current.id, { active: false });
      }
      next.stripePriceId = price.id;
    }
    return { product: next, note: null };
  } catch (err) {
    console.error("[admin] Stripe sync failed:", err instanceof Error ? err.message : err);
    return {
      product: next,
      note: "Saved, but Stripe could not be updated. Check the Stripe key in .env.local and save again.",
    };
  }
}

/** Hides a deleted product in Stripe. Past orders keep pointing at it, so it is archived, not deleted. */
export async function archiveInStripe(product: Product): Promise<void> {
  if (!stripeConfigured() || !product.stripeProductId) return;
  try {
    await getStripe().products.update(product.stripeProductId, { active: false });
  } catch (err) {
    console.error("[admin] Stripe archive failed:", err instanceof Error ? err.message : err);
  }
}
