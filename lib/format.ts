/** Display price only. What is charged always comes from Stripe on the server. */
export function formatPrice(amount: number, currency = "EUR") {
  if (!amount) return "Price to follow";
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}
