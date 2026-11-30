# Bag, checkout and legal setup

Status (2026-11-30): the full flow (bag, checkout, payment page, webhook, order saved, stock lowered, thank-you page)
runs end to end locally against a stand-in for Stripe. Not yet run against a real Stripe test account: that needs Loui's test keys.
Not legal or tax advice: the "Before launch" list needs an accountant's check.

## Decided
- Based in Belgium. Ship to all 27 EU countries and the United Kingdom.
- Free shipping above a set amount. **Placeholder numbers, change in `lib/shipping.ts`:**

| Zone | Shipping | Free from | Delivery |
|---|---|---|---|
| Belgium | €5.95 | €150 | 1 to 3 working days |
| Rest of EU | €12.95 | €150 | 3 to 7 working days |
| United Kingdom | €19.95 | €250 | 4 to 8 working days |

Why these: bpost/PostNL parcels cost roughly €5 to €7 in Belgium and €10 to €15 to the EU, and €150 is a common
free-shipping line for €80 to €150 pieces (about one and a half items). The UK costs more because of customs paperwork.

## How it works
1. **Add to bag.** Saves `{ slug, size, quantity }` in the browser and opens the slide-in bag. No prices in the browser.
2. **Bag.** Shows the pieces, a "Ship to" country (saved for next time), the shipping cost or "Free", how much is
   left to free shipping, and "Prices include VAT."
3. **Checkout** (`POST /api/checkout`). The server checks each product is published, the size exists and is in stock,
   takes each price from Stripe (the `stripePriceId` the admin creates) or, if a piece has none yet, from its product
   file, works out shipping, and creates a Checkout Session.
   The address must be in the country chosen in the bag, so the shipping price always matches.
4. **Stripe Checkout.** Payment (cards, Apple Pay, Google Pay, Bancontact, iDEAL...), address and phone. Above the
   pay button: the 14-day withdrawal note. Optional: a required tick-box for the terms. A numbered PDF invoice is created.
5. **Thank you** (`/checkout/success`). Checks the session with Stripe, shows the order reference, empties the bag.
6. **Webhook** (`/api/stripe/webhook`). Verifies Stripe's signature, saves the order as `content/orders/<id>.json`
   (country, pieces, total; personal details stay in Stripe) and lowers stock in the product files. Safe if Stripe
   sends the same event twice. This is what confirms an order.
7. **Withdraw from contract here** (`/withdraw`). Required since 14 August 2026 in Belgium. A two-step form
   (fill in, then "Confirm withdrawal"). The customer gets an email with what they sent and the date and time; the shop gets a copy.

## Files
| File | What it does |
|---|---|
| `lib/shipping.ts` | Countries, zones, rates and free-shipping amounts |
| `lib/commerce.ts` | VAT note, withdrawal text shown at checkout |
| `lib/products.ts` | Reads product JSON on the server |
| `lib/bag/*` | Bag state and country (`useBag()`), display catalogue |
| `components/bag/*` | Bag panel, bag contents, Add to bag, Bag (n) button |
| `app/api/checkout/route.ts` | Creates the Checkout Session |
| `app/api/stripe/webhook/route.ts`, `lib/orders.ts` | Confirms and records paid orders |
| `app/withdraw/*`, `app/api/withdrawal/route.ts`, `lib/email.ts` | Online withdrawal and confirmation email |
| `app/bag/page.tsx`, `app/checkout/success/*` | Bag page (Stripe's "back" link) and thank-you page |
| `content/legal/*.md` | Drafts: terms, shipping & returns (with model withdrawal form), legal notice, privacy |
| `.env.example` | Every setting, with notes |

## Before launch: things only Loui can do
1. **Company and enterprise number.** Register with a business counter (ondernemingsloket / guichet d'entreprises)
   for a KBO/BCE number. It must be on the site (`content/legal/legal-notice.md`) and on invoices.
2. **Belgian VAT.** Choose with an accountant:
   - **VAT exemption for small businesses** (turnover up to €25,000 a year in 2026, rising from 2027). No VAT charged,
     simpler, but you can't reclaim VAT on costs. Then change `VAT_NOTE` in `lib/commerce.ts`.
   - **Normal VAT registration** (21% on clothing in Belgium). Needed anyway once sales pass the threshold.
3. **EU VAT on sales to other countries (OSS).** Up to €10,000 a year of sales to consumers in other EU countries
   (all countries together), Belgian rules apply. Above that, you charge each country's own VAT and declare it
   quarterly through the One Stop Shop (register via MyMinfin). Prices can stay the same everywhere (VAT included).
4. **UK.** Since Brexit, a seller from the EU shipping orders of **£135 or less** straight to UK customers must
   **register for UK VAT with HMRC** and charge 20% UK VAT, from the first sale (there is no minimum).
   Above £135, the customer pays import VAT and fees on delivery. You also need an **EORI number** (from Belgian
   customs) to export, and customs forms (CN22/CN23) on each parcel; carriers like DHL or bpost handle most of it.
   Customs duty: none for pieces made in the EU with an origin statement; pieces made outside the EU may pay duty.
   **Until UK VAT registration is done, don't take real UK orders.** In code, remove `GB` from `COUNTRIES` in
   `lib/shipping.ts` to switch the UK off.
5. **Stripe Tax** (optional, recommended once registered): works out the right VAT per country, including UK VAT.
   Set prices as "tax inclusive" in Stripe, then `STRIPE_AUTOMATIC_TAX=true`.
6. **Email provider** for withdrawal confirmations (suggestion: Resend, with louissanto.com as sender). Until it's set,
   the confirmation shows on screen only, which isn't enough for the law: it must be emailed.
7. **Fill in and check the legal drafts** in `content/legal/`, put the terms URL in Stripe, then `STRIPE_TERMS_CONSENT=true`.
8. **Fibre composition.** EU textile rules say the composition (e.g. "100% cotton") must be shown before purchase.
   Add it to each product's `details`.
9. **Hosting with a writable disk.** Orders and stock are files. Locally that just works. On Vercel files can't be
   written, so either host where `DATA_DIR` points at a persistent disk (see `docs/admin.md`), or move orders and stock
   to a small database later. Until then, on Vercel the order is only in the Stripe dashboard.

## Also good to know
- Show the lowest price of the last 30 days next to any sale price (EU price rules).
- No pre-ticked boxes, no hidden costs: shipping is shown in the bag before checkout.
- The EU online dispute platform (ODR) closed in July 2025, so no link to it is needed any more.
- Green claims rules apply since 27 September 2026: avoid vague words like "sustainable" or "eco" without proof.
- Small businesses (under 10 people and €2M turnover) are exempt from the European Accessibility Act, but keep the
  site accessible anyway.
- Stripe's own receipt email can be switched on in Stripe > Settings > Emails.

## Make a test payment (about 10 minutes)
1. **Stripe account.** Sign up at stripe.com. You don't need to activate payments; stay in **test mode**
   (the "Test mode" switch, top right in the dashboard).
2. **Keys.** Dashboard > Developers > API keys. Copy `.env.example` to `.env.local` in the project folder and paste:
   - the **Secret key** (`sk_test_...`) into `STRIPE_SECRET_KEY`
   - the **Publishable key** (`pk_test_...`) into `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
3. **Webhook.** Install the Stripe CLI (stripe.com/docs/stripe-cli), then in a second terminal:
   `stripe login` and `stripe listen --forward-to localhost:3000/api/stripe/webhook`.
   Copy the `whsec_...` it prints into `STRIPE_WEBHOOK_SECRET`. Leave it running.
4. **Run the site.** `npm install`, then `npm run dev`, and open http://localhost:3000.
5. **Buy something.** Open a piece, pick a size, Add to bag, choose a country, Checkout. Pay with card
   `4242 4242 4242 4242`, any future date, any CVC, any name and address in that country.
6. **Check.** You land on the thank-you page and the bag is empty. The `stripe listen` terminal shows
   `checkout.session.completed` answered with 200. A file appears in `content/orders/`, the size's stock goes down by
   one, and the payment shows under Payments in the Stripe dashboard (test mode).

While prices are still €0, `npm run dev` charges a placeholder **€100 "test price"** per piece so this works now.
Production builds never do this: a piece needs a real price (set in the admin) to be bought.
If something is missing, the bag says what to fix (for example "STRIPE_SECRET_KEY is missing in .env.local").

Other test cards: `4000 0000 0000 3220` (3-D Secure), `4000 0000 0000 9995` (declined).
