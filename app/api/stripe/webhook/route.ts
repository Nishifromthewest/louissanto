import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { recordPaidOrder } from "@/lib/orders";

export const runtime = "nodejs";

/**
 * Stripe webhook. This, not the success page, is what confirms an order.
 * Local testing: stripe listen --forward-to localhost:3000/api/stripe/webhook
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) {
    return NextResponse.json({ error: "missing_signature" }, { status: 400 });
  }

  // The raw body is needed to verify the signature.
  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secret);
  } catch (err) {
    console.warn("[webhook] signature check failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        // Cards and wallets are paid right away. Delayed methods (e.g. SEPA debit) arrive later as
        // async_payment_succeeded, so only record the order once it is actually paid.
        if (session.payment_status === "paid") await recordPaidOrder(session);
        break;
      }
      case "checkout.session.async_payment_succeeded":
        await recordPaidOrder(event.data.object);
        break;
      case "checkout.session.async_payment_failed":
        console.warn("[webhook] delayed payment failed for session", event.data.object.id);
        break;
      default:
        break;
    }
  } catch (err) {
    console.error("[webhook] handling failed:", err instanceof Error ? err.message : err);
    // 500 makes Stripe retry the event later.
    return NextResponse.json({ error: "handler_failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
