import { MessageCircle, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Contact } from "@/domain/reservations/reservation";
import { telUrl, whatsAppUrl } from "@/domain/reservations/reservation-rules";

/** Les liens d'appel et WhatsApp d'un contact. `message` : premier message WhatsApp, déjà rédigé. */
function ContactLinks({ contact, message, size }: { contact: Contact; message?: string; size?: "sm" | "md" }) {
  const whatsApp = whatsAppUrl(contact, message);

  return (
    <div className="flex flex-wrap gap-3">
      <Button asChild size={size}>
        <a href={telUrl(contact)}>
          <Phone aria-hidden="true" /> Appeler
        </a>
      </Button>
      {whatsApp ? (
        <Button asChild variant="outline" size={size}>
          <a href={whatsApp} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden="true" /> WhatsApp
            <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span>
          </a>
        </Button>
      ) : null}
    </div>
  );
}

/** Comment joindre l'autre personne d'une réservation. */
export function ContactCard({ contact, heading, message }: { contact: Contact; heading: string; message?: string }) {
  return (
    <div className="flex flex-col gap-3 border-2 border-ink bg-paper p-4">
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wide">{heading}</h3>
        <p className="mt-1 text-lg font-bold">
          {contact.userName} · <span className="whitespace-nowrap">{contact.phoneNumber}</span>
        </p>
      </div>
      <ContactLinks contact={contact} message={message} />
    </div>
  );
}

/** Version compacte pour les listes : le numéro et les liens sur quelques lignes. */
export function ContactLine({ contact, message }: { contact: Contact; message?: string }) {
  return (
    <div className="flex flex-col gap-2 border-2 border-ink bg-paper p-3">
      <p className="text-base font-bold">
        {contact.userName} · <span className="whitespace-nowrap">{contact.phoneNumber}</span>
      </p>
      <ContactLinks contact={contact} message={message} size="sm" />
    </div>
  );
}

/** Quand l'autre personne n'a pas pu être chargée : on le dit plutôt que de cacher le bloc. */
export function ContactUnavailable() {
  return (
    <p role="status" className="border-2 border-ink bg-muted p-4 text-base">
      Le numéro de l&apos;autre personne n&apos;est pas disponible pour le moment. Recharge la page dans un instant.
    </p>
  );
}
