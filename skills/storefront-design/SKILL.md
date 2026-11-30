---
name: storefront-design
description: Layout and page rules for the louissanto.com webshop. Use before building or changing any page or component of the site, especially the home, shop, collection and product pages.
---

# louissanto.com storefront design

Read `louissanto-brand` first for colours, type and tone. Also use the `frontend-design` skill.

## Two references, two jobs
1. **Main and secondary pages → ADER error style** (structure and feel only, never their branding or assets):
   - A calm header: wordmark, a few text links, then utility links (search, wishlist, bag, account) as small text.
   - Navigation groups along the lines of: Shop, Collection / Drop, Story (lookbook, editorial), Archive.
   - Slide-in panels for the bag, search, login and language/country instead of separate pages.
   - Editorial pages (lookbook, story) with large full-width images and very little text.
   - A plain footer in columns: Customer (FAQ, contact, shipping & returns), Legal (terms, privacy, cookies), Social, company details.
2. **Products → eyecey.com TikTok reference. NO standard product grid.**

## Product presentation (no grid)
Working interpretation; confirm or adjust with the owner and record it in `docs/decisions.md`:
- **Shop page:** products appear one at a time as large full-height (or near full-height) images, moving through them
  by scrolling (vertical scroll-snap) or swiping. Name, price and a small item number sit quietly on top of or beside the image.
  It feels more like a lookbook than a catalogue.
- **Product page:**
  - Desktop: images stacked vertically, large, on the left or centre; a narrow **sticky info column** on the right with
    name, price, colour, a size selector, "Add to bag" and collapsible sections (details, fit & size, care, shipping).
  - Mobile: full-screen swipeable images first, then the info below, with a sticky "Add to bag" bar at the bottom.
  - Detail close-ups (distressing, labels) are part of the image sequence.
  - "You may also like" also avoids a grid: a horizontal strip or the next product as a full image.
- Optional: an "on body / flat" toggle, the way ADER offers its "item wearing cut".

## Interaction
- Smooth and subtle: fades and soft transitions, no bouncing or flashy animation.
- Hover on desktop can switch to a second image.
- Every interactive element works on touch and with the keyboard, and has visible focus states.

## Technical rules
- Next.js App Router; product pages generated statically from `content/products/*.json`.
- Use `next/image` with proper sizes; the first image loads with priority, the rest lazily.
- Pages must stay fast on mobile even though they are image-heavy (aim for good Core Web Vitals).
- Brand colours and fonts are defined once (Tailwind theme / CSS variables), never hard-coded per component.
- Pages to build: Home, Shop, Product, Collection/Drop, Story/Lookbook, Bag (panel), Checkout success / cancel,
  FAQ, Contact, Shipping & Returns, Terms, Privacy, Cookies. See `docs/site-map.md`.
