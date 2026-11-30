/**
 * Shop-wide settings for checkout and legal text. Safe on the client.
 * Values marked TO CONFIRM depend on Loui's registrations (see docs/checkout-plan.md).
 */

/**
 * Shown under the subtotal. Belgian law requires consumer prices to include VAT.
 * TO CONFIRM: if the business uses the Belgian small-business VAT exemption, change this to
 * "VAT exempt under the small business scheme." and the invoice footer to match.
 */
export const VAT_NOTE = "Prices include VAT.";

export const WITHDRAWAL_DAYS = 14;

/** Shown on Stripe's payment page, above the pay button. Max 1200 characters. */
export const CHECKOUT_RETURNS_NOTE =
  `You can withdraw from your order within ${WITHDRAWAL_DAYS} days of delivery without giving a reason. ` +
  `Use "Withdraw from contract here" at the bottom of every page of louissanto.com.`;

export const MAX_ORDER_LINES = 20;

/**
 * Local development only (`npm run dev`): pieces whose price is still 0 show and check out at this
 * placeholder price, marked "test price", so a full test payment works before prices are decided.
 * Never used in a production build.
 */
export const DEV_PLACEHOLDER_PRICE_EUR = 100;
