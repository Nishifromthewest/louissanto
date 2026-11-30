# Decisions log

| Date | Decision |
|---|---|
| 2026-11-30 | Brand name Louissanto, domain louissanto.com |
| 2026-11-30 | Style: urban, simple, archive streetwear; fashion-led, not flashy |
| 2026-11-30 | Own website built in-house; payments via Stripe |
| 2026-11-30 | Main pages styled after ADER error; products presented without a grid (eyecey.com TikTok reference) |
| 2026-11-30 | Default stack: Next.js + TypeScript + Tailwind + Stripe Checkout (to confirm) |
| 2026-11-30 | Product page follows Loui's ADER error screenshots: name, price and accordions left; one large image centre with arrows (swipe on mobile); sizes and add to bag right. Shop is a vertical scroll, one product per screen, no grid |
| 2026-11-30 | App scaffolded at the folder root: Next.js 16.4.6, React 19, TypeScript, Tailwind v4, plus stripe and server-only. Cache Components left off for now |
| 2026-11-30 | Business based in Belgium. Ship to the EU and the UK. Free shipping above a set amount (placeholder: BE €5.95, EU €12.95, free from €150; UK €19.95, free from €250; see `lib/shipping.ts`) |
| 2026-11-30 | Customer picks the shipping country in the bag; Stripe Checkout only accepts an address there. Prices include VAT. Stripe creates an invoice per order |
| 2026-11-30 | Online "Withdraw from contract here" form at `/withdraw` (Belgian law since 14 Aug 2026). Emails via Resend (to confirm) |
| 2026-11-30 | Launch: orders live in the Stripe dashboard, stock updated by hand. No real UK orders until UK VAT registration is done |
| 2026-11-30 | Brand name is one word: Louissanto (wordmark LOUISSANTO), not "Louis Santo" |
| 2026-11-30 | Story page at `/story` (editorial: big images, short text). Text pages (FAQ, contact, size guide, cookies, terms, privacy, legal notice, shipping & returns) render Markdown from `content/pages/` and `content/legal/`, so copy changes need no code. [Brackets] stay visible until Loui fills them |
| 2026-11-30 | Home page is editorial and campaign-led, after the ADER error home: full-screen campaign hero, intro line, two looks, a full-bleed feature piece, a horizontal strip of the drop (no grid), and a story teaser. Campaign images in `public/images/campaign` are placeholders until the real shoot |
| 2026-11-30 | Checkout charges the Stripe price the admin creates; a piece without one is charged its product-file price (server side). In `npm run dev` only, €0 pieces use a €100 "test price". Paid orders are saved to `content/orders/` and lower stock automatically |
| 2026-11-30 | Admin panel at `/admin`, behind a password (`ADMIN_PASSWORD` in `.env.local`). Add, edit, hide and remove pieces, stock per size, photos, prices. Saving creates the Stripe product and price automatically. Products, photos and orders stay plain files under `content/` (or `DATA_DIR`); hosting is decided later (see `docs/admin.md`) |
