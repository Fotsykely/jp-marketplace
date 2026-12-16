import type { TimeLeft } from "@/domain/reservations/reservation-rules";

const DEFAULT_CURRENCY = "MGA";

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

/** « 47 h 05 », « 12 min » : le temps qu'il reste, sans secondes. */
export function formatTimeLeft({ expired, hours, minutes }: TimeLeft): string {
  if (expired) return "délai dépassé";
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${String(minutes).padStart(2, "0")}`;
}

/** « mars 2026 » */
export function formatMonthYear(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso),
  );
}
