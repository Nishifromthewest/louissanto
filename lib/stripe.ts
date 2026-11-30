import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/**
 * Server-side Stripe client. The key comes from STRIPE_SECRET_KEY in .env.local (never committed).
 * Until the site goes live, only test keys (sk_test_...) are accepted, so a live key can't be used by accident.
 */
export function getStripe(): Stripe {
  if (client) return client;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set. Add your test key to .env.local.");
  if (!key.startsWith("sk_test_") && process.env.STRIPE_ALLOW_LIVE !== "true") {
    throw new Error("Only Stripe test keys (sk_test_...) are allowed until STRIPE_ALLOW_LIVE=true is set.");
  }
  // STRIPE_API_BASE (e.g. http://localhost:12111) points the client at a local mock server for automated tests.
  // Only honoured with a test key.
  const mock = key.startsWith("sk_test_") && process.env.STRIPE_API_BASE ? new URL(process.env.STRIPE_API_BASE) : null;
  client = new Stripe(key, {
    appInfo: { name: "louissanto.com" },
    ...(mock
      ? { host: mock.hostname, port: Number(mock.port || 80), protocol: mock.protocol.replace(":", "") as "http" | "https" }
      : {}),
  });
  return client;
}

/** Why checkout can't run yet, or null when Stripe is ready. Shown to Loui in the bag during development. */
export function stripeSetupProblem(): string | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key === "sk_test_...") return "STRIPE_SECRET_KEY is missing in .env.local.";
  if (key.startsWith("pk_")) return "STRIPE_SECRET_KEY holds the publishable key (pk_...). Use the secret key (sk_test_...).";
  if (!key.startsWith("sk_test_") && process.env.STRIPE_ALLOW_LIVE !== "true") {
    return "Only Stripe test keys (sk_test_...) are allowed for now.";
  }
  return null;
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
