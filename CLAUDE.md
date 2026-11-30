# Louissanto: project guide for Claude

This folder is the workspace for **Louissanto** (louissanto.com), a clothing brand and its own webshop.
Read this file at the start of every session. The brand and design rules are in the skills under `skills/`.

## The brand in short
- **Name:** Louissanto. **Domain:** louissanto.com
- **Style:** urban, simple, archive streetwear. Fashion-led clothes for everyday wear.
  Not too much streetwear, never flashy. Worn-in, washed, distressed, with archive references.
- **Reference piece:** camo sweatpants with white distressing.
- Full brief: `docs/brand-brief.md`. Business plan: the "Clothing Brand Business Plan" doc in Claude.

## The website
- Built in-house in this folder (no Shopify or other hosted shop builder).
- **Main and secondary pages** (home, shop, collection, story, account, policies) take their structure and calm,
  editorial feel from ADER error's shop. See `docs/references.md`.
- **Products are never shown in a standard grid.** Product presentation follows the eyecey.com TikTok reference:
  one product at a time, large images, driven by scrolling. See the `storefront-design` skill.
- **Payments:** Stripe Checkout. See the `stripe-checkout` skill.

## Tech stack (the default; change it here if we decide otherwise)
- Next.js (App Router) + TypeScript
- Tailwind CSS, with brand tokens in one place
- Stripe Checkout + webhooks for payments
- Products stored as JSON files in `content/products/`, images in `public/images/products/`
- Hosting: Vercel (to confirm)

## Folder layout
- `skills/`: project skills (brand, storefront design, Stripe, adding products)
- `docs/`: brand brief, site map, references, decisions log
- `content/products/`: one JSON file per product
- `public/images/`: site and product images
- The Next.js app goes in the root once it is scaffolded.

## Working rules
- Use the `louissanto-brand` skill for anything visual and for all copy. Use the `storefront-design` skill before building or changing a page.
- Also use the `frontend-design` skill when designing UI, so pages feel intentional rather than templated.
- Never put Stripe secret keys in code or commit them. They go in `.env.local` (git-ignored); `.env.example` lists the names.
- Always take prices from the server (product data or Stripe), never from the browser.
- Mobile first: most customers will come from TikTok and Instagram on their phone.
- Record important decisions in `docs/decisions.md`, with the date.
- Keep it minimal: fewer elements, more whitespace, strong photos.

## Status
- [x] Brand name and domain
- [x] Style direction and references
- [ ] Logo and final typefaces
- [ ] First collection: pieces, prices, photos
- [ ] Scaffold the Next.js app
- [ ] Stripe account (test mode first)
- [ ] Hosting, and connecting louissanto.com
