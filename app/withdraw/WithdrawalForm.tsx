"use client";

import { useState } from "react";

type Fields = { name: string; email: string; order: string; items: string; website: string };
type Step = "fill" | "review" | "done";

const input =
  "mt-1 w-full border-0 border-b border-[var(--color-line)] bg-transparent py-2 text-sm " +
  "focus-visible:border-[var(--color-ink)] focus-visible:outline-none";
const label = "block text-xs uppercase tracking-[0.14em]";
const button =
  "h-12 w-full bg-[var(--color-ink)] text-xs uppercase tracking-[0.14em] text-[var(--color-paper)] " +
  "hover:opacity-85 disabled:opacity-50";

export function WithdrawalForm() {
  const [step, setStep] = useState<Step>("fill");
  const [fields, setFields] = useState<Fields>({ name: "", email: "", order: "", items: "", website: "" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ when: string; emailed: boolean } | null>(null);

  const set = (key: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFields((f) => ({ ...f, [key]: e.target.value }));

  async function confirm() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/withdrawal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error();
      setResult({ when: data.when, emailed: Boolean(data.emailed) });
      setStep("done");
    } catch {
      setError("Something went wrong. Please try again, or email us with the same details.");
    }
    setPending(false);
  }

  if (step === "done" && result) {
    return (
      <div className="mt-10 space-y-4 border-t border-[var(--color-line)] pt-8" role="status">
        <p className="text-sm">Your withdrawal was received on {result.when}.</p>
        <p className="text-sm text-[var(--color-muted)]">
          {result.emailed
            ? `A confirmation with these details is on its way to ${fields.email}.`
            : "Please save or screenshot this page as your confirmation. We will also email you."}
        </p>
        <Summary fields={fields} />
      </div>
    );
  }

  if (step === "review") {
    return (
      <div className="mt-10 space-y-8 border-t border-[var(--color-line)] pt-8">
        <p className="text-sm">Check your details, then confirm.</p>
        <Summary fields={fields} />
        {error && (
          <p className="text-xs" role="alert">
            {error}
          </p>
        )}
        <div className="space-y-3">
          <button type="button" onClick={confirm} disabled={pending} className={button}>
            {pending ? "One moment" : "Confirm withdrawal"}
          </button>
          <button
            type="button"
            onClick={() => setStep("fill")}
            className="w-full py-2 text-xs uppercase tracking-[0.14em] text-[var(--color-muted)] hover:text-[var(--color-ink)]"
          >
            Change details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="mt-10 space-y-7"
      onSubmit={(e) => {
        e.preventDefault();
        setStep("review");
      }}
    >
      <div>
        <label htmlFor="w-name" className={label}>Name</label>
        <input id="w-name" required autoComplete="name" value={fields.name} onChange={set("name")} className={input} />
      </div>
      <div>
        <label htmlFor="w-email" className={label}>Email</label>
        <input
          id="w-email"
          type="email"
          required
          autoComplete="email"
          value={fields.email}
          onChange={set("email")}
          className={input}
        />
        <p className="mt-1 text-xs text-[var(--color-muted)]">We send the confirmation here.</p>
      </div>
      <div>
        <label htmlFor="w-order" className={label}>Order number</label>
        <input id="w-order" required value={fields.order} onChange={set("order")} className={`${input} font-mono`} />
        <p className="mt-1 text-xs text-[var(--color-muted)]">On your order confirmation or invoice.</p>
      </div>
      <div>
        <label htmlFor="w-items" className={label}>Pieces</label>
        <textarea id="w-items" rows={3} value={fields.items} onChange={set("items")} className={input} />
        <p className="mt-1 text-xs text-[var(--color-muted)]">Leave empty to withdraw from the whole order.</p>
      </div>
      <div className="hidden" aria-hidden="true">
        <input tabIndex={-1} autoComplete="off" value={fields.website} onChange={set("website")} />
      </div>
      <button type="submit" className={button}>Continue</button>
    </form>
  );
}

function Summary({ fields }: { fields: Fields }) {
  const rows: [string, string][] = [
    ["Name", fields.name],
    ["Email", fields.email],
    ["Order", fields.order],
    ["Pieces", fields.items || "The whole order"],
  ];
  return (
    <dl className="space-y-3">
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 text-sm">
          <dt className="text-xs uppercase tracking-[0.14em] text-[var(--color-muted)]">{k}</dt>
          <dd className="break-words">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
