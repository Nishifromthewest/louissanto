/**
 * Where we ship and what it costs. Safe to import on the client (plain data, no secrets).
 *
 * PLACEHOLDER RATES, chosen from common practice for a Belgian webshop (bpost / PostNL / DHL parcel prices,
 * Nov 2026). Loui to confirm. Change the numbers here; nothing else needs to change.
 * Amounts are in euro cents and include VAT.
 */

export type ShippingZone = "BE" | "EU" | "UK";

export const SHIPPING_ZONES: Record<
  ShippingZone,
  { label: string; rate: number; freeFrom: number; days: [min: number, max: number] }
> = {
  BE: { label: "Belgium", rate: 595, freeFrom: 15000, days: [1, 3] },
  EU: { label: "European Union", rate: 1295, freeFrom: 15000, days: [3, 7] },
  UK: { label: "United Kingdom", rate: 1995, freeFrom: 25000, days: [4, 8] },
};

/** The 27 EU member states plus the United Kingdom. Codes match Stripe's allowed_countries. */
export const COUNTRIES = [
  ["AT", "Austria"],
  ["BE", "Belgium"],
  ["BG", "Bulgaria"],
  ["HR", "Croatia"],
  ["CY", "Cyprus"],
  ["CZ", "Czechia"],
  ["DK", "Denmark"],
  ["EE", "Estonia"],
  ["FI", "Finland"],
  ["FR", "France"],
  ["DE", "Germany"],
  ["GR", "Greece"],
  ["HU", "Hungary"],
  ["IE", "Ireland"],
  ["IT", "Italy"],
  ["LV", "Latvia"],
  ["LT", "Lithuania"],
  ["LU", "Luxembourg"],
  ["MT", "Malta"],
  ["NL", "Netherlands"],
  ["PL", "Poland"],
  ["PT", "Portugal"],
  ["RO", "Romania"],
  ["SK", "Slovakia"],
  ["SI", "Slovenia"],
  ["ES", "Spain"],
  ["SE", "Sweden"],
  ["GB", "United Kingdom"],
] as const;

export type CountryCode = (typeof COUNTRIES)[number][0];
export const DEFAULT_COUNTRY: CountryCode = "BE";

export function isCountryCode(value: unknown): value is CountryCode {
  return typeof value === "string" && COUNTRIES.some(([code]) => code === value);
}

export function countryName(code: CountryCode): string {
  return COUNTRIES.find(([c]) => c === code)?.[1] ?? code;
}

export function zoneFor(country: CountryCode): ShippingZone {
  if (country === "BE") return "BE";
  if (country === "GB") return "UK";
  return "EU";
}

/** Shipping cost in cents for a subtotal in cents. */
export function shippingFor(country: CountryCode, subtotalCents: number) {
  const zone = SHIPPING_ZONES[zoneFor(country)];
  const free = subtotalCents >= zone.freeFrom;
  return { amount: free ? 0 : zone.rate, free, freeFrom: zone.freeFrom, days: zone.days };
}
