import "server-only";

/**
 * Sends a plain-text email through Resend (https://resend.com) when RESEND_API_KEY and EMAIL_FROM are set.
 * TO DECIDE: the email provider. Resend is a suggestion; swap the fetch below for another provider if preferred.
 * Returns false when email isn't configured or sending failed, so callers can react.
 */
export async function sendEmail(msg: { to: string; subject: string; text: string; replyTo?: string }): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.warn("[email] not configured (RESEND_API_KEY / EMAIL_FROM); not sent:", msg.subject);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [msg.to],
        subject: msg.subject,
        text: msg.text,
        ...(msg.replyTo ? { reply_to: msg.replyTo } : {}),
      }),
    });
    if (!res.ok) console.error("[email] send failed with status", res.status);
    return res.ok;
  } catch (err) {
    console.error("[email] send failed:", err instanceof Error ? err.message : err);
    return false;
  }
}
