# Louissanto

Workspace for the Louissanto brand and the louissanto.com webshop.

- `CLAUDE.md`: start here. Project guide for Claude (brand, stack, rules, status).
- `skills/`: project skills: `louissanto-brand`, `storefront-design`, `stripe-checkout`, `add-product`.
- `docs/`: brand brief, references, site map, decisions, and instructions for a Claude Project.
- `content/products/`: product data (`_example.json` shows the format).
- `public/images/`: images.
- `/admin`: the admin panel for pieces, stock, photos and prices. See `docs/admin.md`.

## Run the site on your computer
1. Install Node.js (LTS) from https://nodejs.org once.
2. Open a terminal in this folder and run `npm install` (only the first time, or after an update).
3. Copy `.env.example` to `.env.local` and set `ADMIN_PASSWORD` (and the Stripe test keys when you have them).
4. Run `npm run dev` and open http://localhost:3000. The admin is at http://localhost:3000/admin.

## Next steps
1. Confirm the product page direction (describe or screenshot the TikTok reference into `docs/references.md`).
2. Scaffold the Next.js app in this folder.
3. Create a Stripe account in test mode and fill in `.env.local`.
4. Add the first products.
