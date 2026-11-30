import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getStripe } from "@/lib/stripe";
import { ClearBag } from "./ClearBag";
import { orderReference } from "@/lib/orders";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

type Props = { searchParams: Promise<{ session_id?: string }> };

/**
 * Thank-you page after Stripe Checkout. It only confirms to the customer;
 * the webhook is what records the order.
 */
export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const { session_id } = await searchParams;
  if (!session_id || !session_id.startsWith("cs_")) redirect("/bag");

  let email: string | null = null;
  let reference = "";
  try {
    const session = await getStripe().checkout.sessions.retrieve(session_id);
    if (session.status !== "complete") redirect("/bag");
    email = session.customer_details?.email ?? null;
    reference = orderReference(session.id);
  } catch (err) {
    // redirect() throws on purpose; let it through.
    if (err && typeof err === "object" && "digest" in err) throw err;
    redirect("/bag");
  }

  return (
    <main className="mx-auto flex min-h-[80svh] w-full max-w-xl flex-col justify-center gap-6 px-5 py-24">
      <ClearBag />
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-muted,#8A8A85)]">
        Order {reference}
      </p>
      <h1 className="text-lg">Thank you. Your order is in.</h1>
      <p className="text-sm text-[var(--color-muted,#8A8A85)]">
        {email ? `A confirmation is on its way to ${email}.` : "A confirmation is on its way by email."} We will let
        you know when it ships.
      </p>
      <Link href="/shop" className="text-xs uppercase tracking-[0.14em] underline underline-offset-4 hover:opacity-60">
        Back to shop
      </Link>
    </main>
  );
}
