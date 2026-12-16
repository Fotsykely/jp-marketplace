import type { Contact } from "./reservation";

/** Lien d'appel. */
export function telUrl(contact: Pick<Contact, "phoneInternational">): string {
  return `tel:${contact.phoneInternational}`;
}

/**
 * Lien WhatsApp (`wa.me` veut le numéro international sans « + »), avec un premier message prêt à envoyer.
 * `null` si la personne a indiqué que son numéro n'est pas sur WhatsApp.
 */
export function whatsAppUrl(contact: Pick<Contact, "phoneInternational" | "isWhatsApp">, message?: string): string | null {
  if (!contact.isWhatsApp) return null;
  const digits = contact.phoneInternational.replace(/\D/g, "");
  if (digits === "") return null;
  return message ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : `https://wa.me/${digits}`;
}

export type TimeLeft = { expired: boolean; hours: number; minutes: number };

/** Temps restant avant la fin d'une réservation (arrondi à la minute supérieure, jamais négatif). */
export function timeLeft(expiresAt: string, now: Date): TimeLeft {
  const remainingMs = new Date(expiresAt).getTime() - now.getTime();
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) return { expired: true, hours: 0, minutes: 0 };
  const totalMinutes = Math.ceil(remainingMs / 60_000);
  return { expired: false, hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 };
}
