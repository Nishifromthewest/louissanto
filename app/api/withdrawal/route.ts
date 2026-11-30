import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";
import { WITHDRAWAL_DAYS } from "@/lib/commerce";

export const runtime = "nodejs";

/**
 * Online withdrawal ("Withdraw from contract here"), required for EU webshops by Directive (EU) 2023/2673,
 * in Belgium Art. VI.61/2 Code of Economic Law (from 14 August 2026).
 * Receives the confirmed withdrawal statement and sends the customer an acknowledgement on a durable medium
 * (email) with its content and the date and time it was received. The shop gets a copy.
 */
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  // Honeypot field: real visitors never fill it.
  if (clean(body.website, 100)) return NextResponse.json({ ok: true, receivedAt: new Date().toISOString() });

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const order = clean(body.order, 60);
  const items = clean(body.items, 1000);
  if (!name || !order || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }

  const receivedAt = new Date();
  const when = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeStyle: "long",
    timeZone: "Europe/Brussels",
  }).format(receivedAt);

  const statement = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Order: ${order}`,
    `Pieces: ${items || "The whole order"}`,
    `Received: ${when}`,
  ].join("\n");

  const text =
    `We received your withdrawal from the order below on ${when}.\n\n${statement}\n\n` +
    `Please send the pieces back within ${WITHDRAWAL_DAYS} days of today. We will email you the return address ` +
    `and refund your payment, including the standard shipping cost, within ${WITHDRAWAL_DAYS} days of today. ` +
    `We may wait to refund until we have received the pieces or proof that you sent them.\n\n` +
    `Keep this email as your confirmation.\n\nLouissanto`;

  const shopInbox = process.env.ORDERS_EMAIL;
  const [sent] = await Promise.all([
    sendEmail({ to: email, subject: `Withdrawal received: order ${order}`, text, replyTo: shopInbox }),
    shopInbox
      ? sendEmail({ to: shopInbox, subject: `Withdrawal: order ${order}`, text: statement, replyTo: email })
      : Promise.resolve(false),
  ]);

  // Logged without the email address, so the request is never lost even if email fails.
  console.info("[withdrawal]", JSON.stringify({ order, receivedAt: receivedAt.toISOString(), emailed: sent }));

  return NextResponse.json({ ok: true, receivedAt: receivedAt.toISOString(), when, emailed: sent });
}
