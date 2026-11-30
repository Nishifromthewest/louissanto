import type { Metadata } from "next";
import { WithdrawalForm } from "./WithdrawalForm";
import { WITHDRAWAL_DAYS } from "@/lib/commerce";

export const metadata: Metadata = { title: "Withdraw from contract", robots: { index: false } };

/** Linked as "Withdraw from contract here" in the footer of every page. */
export default function WithdrawPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-5 pb-24 pt-24">
      <h1 className="text-xs uppercase tracking-[0.14em]">Withdraw from contract</h1>
      <p className="mt-6 text-sm text-[var(--color-muted)]">
        You can withdraw from an order within {WITHDRAWAL_DAYS} days of receiving it, without giving a reason. Fill
        in the form, check it, then confirm. You will get a confirmation by email straight away.
      </p>
      <WithdrawalForm />
    </main>
  );
}
