"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: null });
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-2 block text-label uppercase tracking-[0.08em] text-muted">Password</span>
        <input
          type="password"
          name="password"
          required
          autoFocus
          autoComplete="current-password"
          className="h-11 w-full border border-line bg-transparent px-3 text-base outline-none focus:border-ink"
        />
      </label>
      {state.error && <p className="text-sm text-[#9b2c1f]" role="alert">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="h-11 w-full bg-ink text-label uppercase tracking-[0.08em] text-paper disabled:opacity-50"
      >
        {pending ? "Checking" : "Log in"}
      </button>
    </form>
  );
}
