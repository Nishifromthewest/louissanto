---
name: add-product
description: Add or update a Louissanto product on the site. Use when the owner gives a new piece (name, price, sizes, photos, description) or wants to change an existing one.
---

# Adding a product

The easiest way is the admin panel at `/admin` (see `docs/admin.md`): it writes the JSON file, stores the
photos and creates the Stripe price. The steps below are the manual way, and the schema the admin follows.

1. Create `content/products/<slug>.json` (slug in lowercase with hyphens, e.g. `archive-camo-sweatpant`),
   following the schema below. Copy `content/products/_example.json` as a starting point.
2. Put the images in `public/images/products/<slug>/`, named `01.jpg`, `02.jpg`, ... in display order.
   First image: the main on-body shot. Include detail close-ups. Export around 2000px on the long side, JPG or WebP.
3. Write the description following the `louissanto-brand` tone: short and plain, about fabric, fit and details.
4. Create the Product and Price in Stripe (test mode first) and paste the price id into `stripePriceId`.
5. Run the site locally and check the product on both mobile and desktop.

## Schema
```json
{
  "slug": "archive-camo-sweatpant",
  "itemNumber": "004",
  "name": "Archive Camo Sweatpant",
  "drop": "Drop 01",
  "price": 0,
  "currency": "EUR",
  "stripePriceId": "price_...",
  "colour": "Washed camo",
  "sizes": [{ "size": "S", "stock": 0 }],
  "description": "Short description in the brand tone.",
  "details": ["Fabric and weight", "Fit", "Construction details"],
  "care": ["Care instructions"],
  "images": [{ "src": "/images/products/archive-camo-sweatpant/01.jpg", "alt": "Describe the image" }],
  "published": false
}
```
- `price` is in whole euros for display only; Stripe's Price is what is charged.
- Keep `published: false` until the photos and the Stripe price are ready.
