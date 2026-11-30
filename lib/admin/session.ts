/**
 * Admin login session. A signed cookie, checked in proxy.ts and again in every admin action.
 * Uses Web Crypto only, so it runs in both the proxy and Node.
 *
 * Settings in .env.local:
 *   ADMIN_PASSWORD        the password for /admin (required, at least 10 characters)
 *   ADMIN_SESSION_SECRET  optional long random string; changing it logs everyone out
 */

export const ADMIN_COOKIE = "ls_admin";
const SESSION_DAYS = 14;

const encoder = new TextEncoder();

function secret(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 10) return null;
  return `${process.env.ADMIN_SESSION_SECRET ?? ""}::${password}`;
}

export function adminConfigured(): boolean {
  return secret() !== null;
}

async function sign(value: string, key: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(value));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Compares a typed password with ADMIN_PASSWORD without leaking timing. */
export async function passwordMatches(input: string): Promise<boolean> {
  const password = process.env.ADMIN_PASSWORD;
  const key = secret();
  if (!password || !key) return false;
  const [a, b] = await Promise.all([sign(input, key), sign(password, key)]);
  return safeEqual(a, b);
}

export async function createSessionValue(): Promise<{ value: string; maxAge: number }> {
  const key = secret();
  if (!key) throw new Error("ADMIN_PASSWORD is not set");
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  const expires = Math.floor(Date.now() / 1000) + maxAge;
  return { value: `${expires}.${await sign(`admin.${expires}`, key)}`, maxAge };
}

export async function verifySessionValue(value: string | undefined): Promise<boolean> {
  const key = secret();
  if (!key || !value) return false;
  const [expires, sig] = value.split(".");
  if (!expires || !sig || !/^\d+$/.test(expires)) return false;
  if (Number(expires) < Date.now() / 1000) return false;
  return safeEqual(sig, await sign(`admin.${expires}`, key));
}
