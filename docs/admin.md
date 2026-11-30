# Admin panel

Address: `/admin` (locally: http://localhost:3000/admin). Protected by the password in `ADMIN_PASSWORD`.

## First time
1. Open `.env.local` in the site folder (copy `.env.example` to `.env.local` if it doesn't exist yet).
2. Add a line `ADMIN_PASSWORD=` followed by a password of at least 10 characters.
3. Stop the site (Ctrl + C in the terminal) and start it again with `npm run dev`.
4. Go to http://localhost:3000/admin and log in.

## What you can do
- **Overview:** number of pieces, stock, sold-out sizes, whether Stripe is connected, latest orders.
- **Pieces list:** change stock per size in place (type a number, press Enter), switch a piece Live or Hidden.
- **Add a piece / Edit:** name, price, colour, drop, item number, sizes and stock, description, details, care,
  photos (upload, reorder, describe, remove).
- **Remove a piece:** at the bottom of its edit page. This deletes it for good; use "Hidden" for a pause.
- **Stripe:** saving creates or updates the piece in Stripe with the price you typed. A changed price
  makes a new Stripe price and archives the old one. Nothing to copy by hand.

## Where things are stored
- Products: `content/products/<web-address>.json`
- Photos uploaded in the admin: `content/media/products/<web-address>/`, shown at `/media/products/...`
  (older photos in `public/images/products/` keep working)
- Paid orders: `content/orders/` (written by the Stripe webhook; no names or addresses)

`DATA_DIR` can move all three to another folder.

## Before launch: hosting (still to decide)
The admin writes files, so the live site needs a place where files are kept:
- **A server with a disk** (e.g. Railway, Render, Fly): set `DATA_DIR` to the disk and copy
  `content/products` and `content/media` onto it once. No code changes.
- **Vercel:** files can't be written there. Products, photos and orders would move to a database and file
  storage; only `lib/products.ts`, `lib/admin/store.ts` and `lib/orders.ts` change.
