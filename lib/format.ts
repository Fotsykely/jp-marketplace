const DEFAULT_CURRENCY = "EUR";

/** Devise d'affichage ; `NEXT_PUBLIC_` car des composants clients affichent des montants (aucun secret). */
export const APP_CURRENCY = process.env.NEXT_PUBLIC_APP_CURRENCY || DEFAULT_CURRENCY;

export function formatPrice(amount: number, currency: string = APP_CURRENCY): string {
  const hasCents = !Number.isInteger(amount);
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(amount);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));
}

/** « mars 2026 » */
export function formatMonthYear(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso),
  );
}
