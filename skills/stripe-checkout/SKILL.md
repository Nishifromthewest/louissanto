---
name: stripe-checkout
description: How payments work on louissanto.com with Stripe. Use when building or changing the bag, checkout, order confirmation, webhooks, or anything that touches prices, payments or Stripe keys.
---

# Stripe checkout for louissanto.com

## Approach
Use **Stripe Checkout** (Stripe's hosted payment page). It handles cards, Apple Pay / Google Pay,
Bancontact, iDEAL and other European methods, plus 3-D Secure, so we never handle card details ourselves.

## Flow
1. The customer adds items to the bag (bag state on the client: product id, size, quantity only; never prices).
2. "Checkout" calls a server route, `app/api/checkout/route.ts`.
3. The server looks up each product and its price **on the server** (from `content/products/*.json` or the Stripe Price id
   stored there), checks the size exists and is in stock, then creates a Checkout Session with:
   - `mode: "payment"`
   - line items using the stored Stripe `price` ids
   - `shipping_address_collection` for the countries we ship to
   - `shipping_options` (shipping rates set up in Stripe)
   - `automatic_tax` if we use Stripe Tax (decide once the business is registered for VAT)
   - `success_url` → `/checkout/success?session_id={CHECKOUT_SESSION_ID}` and `cancel_url` → `/bag`
4. Redirect the customer to the session URL.
5. **Webhook** `app/api/stripe/webhook/route.ts` listens for `checkout.session.completed`, verifies the signature
   with `STRIPE_WEBHOOK_SECRET`, then records the order and lowers stock. The success page only shows a thank-you;
   the webhook is what confirms an order.

## Keys and safety
- Environment variables (in `.env.local`, never committed):
  - `STRIPE_SECRET_KEY` (server only)
  - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
  - `STRIPE_WEBHOOK_SECRET`
  - `NEXT_PUBLIC_SITE_URL`
- Build and test entirely in **test mode** (`sk_test_...` keys, Stripe test cards) before switching to live keys.
- Never trust an amount sent from the browser. Never log full keys.
- The owner creates the Stripe account and enters the keys themselves; Claude does not handle real keys.

## Products in Stripe
- Each product (and colour variant if needed) gets a Product and a Price in Stripe. Store the `stripePriceId` in the
  product JSON (see the `add-product` skill).
- Prices in EUR to start.

## Local testing
- Use the Stripe CLI to forward webhooks: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.
- Test card: 4242 4242 4242 4242, any future date, any CVC.
