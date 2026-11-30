import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getProduct, type Product } from "@/lib/products";
import { getVisibleProduct } from "@/lib/catalog";
import { getStripe, siteUrl, stripeSetupProblem } from "@/lib/stripe";
import { MAX_QUANTITY_PER_LINE } from "@/lib/bag/types";
import { encodeOrderItems } from "@/lib/orders";
import { isCountryCode, shippingFor } from "@/lib/shipping";
import { CHECKOUT_RETURNS_NOTE, DEV_PLACEHOLDER_PRICE_EUR, MAX_ORDER_LINES } from "@/lib/commerce";

export const runtime = "nodejs";

type IncomingItem = { slug?: unknown; size?: unknown; quantity?: unknown };
type CheckoutProblem = {
  slug: string;
  size: string;
  reason: "unavailable" | "out_of_stock" | "not_enough_stock" | "no_price";
};

const isDev = process.env.NODE_ENV !== "production";
const DEV_PLACEHOLDER_PRICE_CENTS = DEV_PLACEHOLDER_PRICE_EUR * 100;

const flag = (name: string, fallback: boolean) =>
  process.env[name] === undefined ? fallback : process.env[name] === "true";

/**
 * Creates a Stripe Checkout Session from the bag.
 * The browser only sends a country plus slug, size and quantity per line. Every amount is decided here:
 * the product's Stripe Price if it has one (stripePriceId), otherwise the price in its product JSON,
 * and lib/shipping.ts for shipping.
 */
export async function POST(request: Request) {
  const setupProblem = stripeSetupProblem();
  if (setupProblem) {
    console.error("[checkout] Stripe not set up:", setupProblem);
    return NextResponse.json(
      { error: "stripe_not_configured", ...(isDev ? { detail: setupProblem } : {}) },
      { status: 503 },
    );
  }

  let body: { items?: IncomingItem[]; country?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const country = body.country;
  if (!isCountryCode(country)) {
    return NextResponse.json({ error: "country_not_shipped" }, { status: 400 });
  }

  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length === 0 || rawItems.length > MAX_ORDER_LINES) {
    return NextResponse.json({ error: "empty_bag" }, { status: 400 });
  }

  // Merge duplicate lines and validate shape.
  const merged = new Map<string, { slug: string; size: string; quantity: number }>();
  for (const raw of rawItems) {
    const quantity = Number(raw.quantity);
    if (typeof raw.slug !== "string" || typeof raw.size !== "string" || !Number.isInteger(quantity) || quantity < 1) {
      return NextResponse.json({ error: "invalid_request" }, { status: 400 });
    }
    const key = `${raw.slug}::${raw.size}`;
    const prev = merged.get(key);
    merged.set(key, {
      slug: raw.slug,
      size: raw.size,
      quantity: Math.min(MAX_QUANTITY_PER_LINE, (prev?.quantity ?? 0) + quantity),
    });
  }

  const wanted: { slug: string; size: string; quantity: number; product: Product }[] = [];
  const problems: CheckoutProblem[] = [];

  for (const item of merged.values()) {
    // In development, unpublished pieces can be bought too, matching what the shop shows locally.
    const product = isDev ? await getVisibleProduct(item.slug) : await getProduct(item.slug);
    const size = product?.sizes.find((s) => s.size === item.size);
    if (!product || !size) {
      problems.push({ slug: item.slug, size: item.size, reason: "unavailable" });
    } else if (!product.stripePriceId && !(product.price > 0) && !isDev) {
      problems.push({ slug: item.slug, size: item.size, reason: "no_price" });
    } else if (size.stock <= 0) {
      problems.push({ slug: item.slug, size: item.size, reason: "out_of_stock" });
    } else if (size.stock < item.quantity) {
      problems.push({ slug: item.slug, size: item.size, reason: "not_enough_stock" });
    } else {
      wanted.push({ ...item, product });
    }
  }

  if (problems.length > 0) {
    return NextResponse.json({ error: "bag_changed", problems }, { status: 409 });
  }

  const stripe = getStripe();
  const base = siteUrl();

  try {
    // Build each line and the subtotal on the server, never from the browser.
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    let subtotal = 0;
    for (const w of wanted) {
      const { product } = w;
      if (product.stripePriceId) {
        const price = await stripe.prices.retrieve(product.stripePriceId);
        if (!price.active || price.currency !== "eur" || price.unit_amount == null) {
          console.error("[checkout] Stripe price not usable:", price.id);
          return NextResponse.json(
            { error: "bag_changed", problems: [{ slug: w.slug, size: w.size, reason: "unavailable" }] },
            { status: 409 },
          );
        }
        subtotal += price.unit_amount * w.quantity;
        lineItems.push({ price: price.id, quantity: w.quantity });
      } else {
        const placeholder = !(product.price > 0);
        const unitAmount = placeholder ? DEV_PLACEHOLDER_PRICE_CENTS : Math.round(product.price * 100);
        const image = product.images[0]?.src;
        subtotal += unitAmount * w.quantity;
        lineItems.push({
          quantity: w.quantity,
          price_data: {
            currency: "eur",
            unit_amount: unitAmount,
            tax_behavior: "inclusive",
            product_data: {
              name: `${product.name}, size ${w.size}${placeholder ? " (test price)" : ""}`,
              description: `Item ${product.itemNumber} · ${product.colour}`,
              // Stripe can only show images from a public address, so not from localhost.
              ...(image && !base.includes("localhost") ? { images: [`${base}${image}`] } : {}),
              metadata: { slug: product.slug, size: w.size },
            },
          },
        });
      }
    }

    const shipping = shippingFor(country, subtotal);
    const useTax = flag("STRIPE_AUTOMATIC_TAX", false);

    const params: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",
      line_items: lineItems,
      // Only the country chosen in the bag, so the shipping price always matches the address.
      shipping_address_collection: { allowed_countries: [country] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: shipping.free ? "Free shipping" : "Standard shipping",
            fixed_amount: { amount: shipping.amount, currency: "eur" },
            delivery_estimate: {
              minimum: { unit: "business_day", value: shipping.days[0] },
              maximum: { unit: "business_day", value: shipping.days[1] },
            },
            tax_behavior: "inclusive",
            tax_code: "txcd_92010001", // Stripe tax code for shipping
          },
        },
      ],
      ...(useTax ? { automatic_tax: { enabled: true } } : {}),
      phone_number_collection: { enabled: true },
      billing_address_collection: "auto",
      locale: "auto",
      custom_text: {
        submit: { message: CHECKOUT_RETURNS_NOTE },
      },
      // Needs a terms URL under Stripe Settings > Public details first; then set STRIPE_TERMS_CONSENT=true.
      ...(flag("STRIPE_TERMS_CONSENT", false) ? { consent_collection: { terms_of_service: "required" } } : {}),
      // A numbered invoice (PDF) after payment, with company details in the footer.
      ...(flag("STRIPE_INVOICES", true)
        ? {
            invoice_creation: {
              enabled: true,
              invoice_data: {
                footer: process.env.INVOICE_FOOTER || undefined,
                metadata: { country },
              },
            },
          }
        : {}),
      success_url: `${base}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/bag`,
      // One "slug|size|quantity" entry per line, so the webhook knows which stock to lower.
      metadata: { ...encodeOrderItems(wanted), country },
      payment_intent_data: {
        description: wanted.map((i) => `${i.product.itemNumber} ${i.size} x${i.quantity}`).join(", "),
      },
    };

    const session = await stripe.checkout.sessions.create(params);
    if (!session.url) throw new Error("Stripe returned no checkout URL");
    return NextResponse.json({ url: session.url });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.error("[checkout] could not create session:", detail);
    return NextResponse.json({ error: "checkout_unavailable", ...(isDev ? { detail } : {}) }, { status: 502 });
  }
}
