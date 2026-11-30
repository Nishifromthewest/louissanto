import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { listProductsForAdmin } from "@/lib/admin/store";
import { stripeConfigured } from "@/lib/admin/stripeSync";
import { getOrders } from "@/lib/orders";
import { formatPrice } from "@/lib/products";
import { ProductRow } from "@/components/admin/ProductRow";

export const metadata: Metadata = { title: "Overview" };

function Panel({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="border border-line p-4">
      <p className="text-label uppercase tracking-[0.08em] text-muted">{label}</p>
      <p className="mt-3 text-2xl tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const params = await searchParams;
  const [products, allOrders] = await Promise.all([listProductsForAdmin(), getOrders()]);
  const orders = allOrders.slice(0, 10);
  const stripeBase = `https://dashboard.stripe.com/${process.env.STRIPE_SECRET_KEY?.startsWith("sk_live_") ? "" : "test/"}`;

  const live = products.filter((p) => p.published);
  const soldOut = products.flatMap((p) => p.sizes.filter((s) => s.stock === 0).map((s) => `${p.name} ${s.size}`));
  const pieces = products.reduce((sum, p) => sum + p.sizes.reduce((n, s) => n + s.stock, 0), 0);
  const notBuyable = live.filter((p) => !p.stripePriceId || !(p.price > 0) || p.images.length === 0);

  return (
    <div className="space-y-12">
      {params.deleted && <p className="border border-line bg-frame px-4 py-3 text-sm">The piece was removed.</p>}

      <section aria-label="Overview" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Panel label="Pieces" value={products.length} hint={`${live.length} live, ${products.length - live.length} hidden`} />
        <Panel label="In stock" value={pieces} hint="Items across all sizes" />
        <Panel label="Sold out" value={soldOut.length} hint={soldOut.length ? "Sizes at zero" : "No sizes at zero"} />
        <Panel label="Stripe" value={stripeConfigured() ? "Connected" : "Not set"} hint={stripeConfigured() ? undefined : "Add the key to .env.local"} />
      </section>

      {notBuyable.length > 0 && (
        <section className="border border-line p-4 text-sm">
          <p className="mb-2 text-label uppercase tracking-[0.08em] text-muted">Live but not ready</p>
          <ul className="space-y-1">
            {notBuyable.map((p) => (
              <li key={p.slug}>
                <Link href={`/admin/products/${p.slug}`} className="underline underline-offset-4">{p.name}</Link>
                <span className="text-muted">
                  {" "}
                  {[
                    !(p.price > 0) && "no price",
                    !p.stripePriceId && "not in Stripe yet",
                    p.images.length === 0 && "no photos",
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="pieces-title">
        <div className="mb-4 flex items-end justify-between">
          <h1 id="pieces-title" className="text-label uppercase tracking-[0.08em]">Pieces</h1>
          <Link href="/admin/products/new" className="bg-ink px-4 py-2.5 text-label uppercase tracking-[0.08em] text-paper">
            Add a piece
          </Link>
        </div>
        {products.length === 0 ? (
          <p className="border border-line p-6 text-sm text-muted">No pieces yet. Add the first one.</p>
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {products.map((p) => (
              <ProductRow key={p.slug} product={p} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="orders-title">
        <h2 id="orders-title" className="mb-4 text-label uppercase tracking-[0.08em]">Latest orders</h2>
        {orders.length === 0 ? (
          <p className="border border-line p-6 text-sm text-muted">
            No paid orders yet. Orders appear here once Stripe confirms the payment.
          </p>
        ) : (
          <ul className="divide-y divide-line border-y border-line text-sm">
            {orders.map((o) => (
              <li key={o.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                <span className="font-mono text-xs">{o.reference}</span>
                <span className="tabular-nums text-muted">
                  {new Date(o.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                  {o.country ? ` · ${o.country}` : ""}
                </span>
                <span className="min-w-0 flex-1">
                  {o.items.map((i) => `${i.slug} ${i.size} ×${i.quantity}`).join(", ")}
                  {!o.stockUpdated && <span className="text-[#9b2c1f]"> · check stock by hand</span>}
                </span>
                <span className="tabular-nums">{formatPrice(o.total / 100)}</span>
              </li>
            ))}
          </ul>
        )}
        <a href={`${stripeBase}payments`} target="_blank" rel="noreferrer" className="mt-3 inline-block text-label uppercase tracking-[0.08em] underline underline-offset-4">
          Customer details and refunds in Stripe
        </a>
      </section>
    </div>
  );
}
