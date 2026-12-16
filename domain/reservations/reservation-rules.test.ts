import { describe, expect, it } from "vitest";

import { reservationEndsAt, telUrl, timeLeft, whatsAppUrl } from "./reservation-rules";

const contact = { phoneInternational: "+261341234567", isWhatsApp: true };

describe("telUrl / whatsAppUrl", () => {
  it("garde le + pour tel: et le retire pour wa.me", () => {
    expect(telUrl(contact)).toBe("tel:+261341234567");
    expect(whatsAppUrl(contact)).toBe("https://wa.me/261341234567");
  });

  it("encode le message prérempli", () => {
    expect(whatsAppUrl(contact, "Bonjour, c'est pour la robe & le sac")).toBe(
      "https://wa.me/261341234567?text=Bonjour%2C%20c'est%20pour%20la%20robe%20%26%20le%20sac",
    );
  });

  it("ne propose pas WhatsApp si le numéro n'y est pas", () => {
    expect(whatsAppUrl({ ...contact, isWhatsApp: false })).toBeNull();
  });
});

describe("timeLeft", () => {
  const now = new Date("2026-03-01T10:00:00Z");

  it("compte les heures et minutes restantes, arrondies à la minute supérieure", () => {
    expect(timeLeft("2026-03-03T10:00:00Z", now)).toEqual({ expired: false, hours: 48, minutes: 0 });
    expect(timeLeft("2026-03-01T12:30:30Z", now)).toEqual({ expired: false, hours: 2, minutes: 31 });
  });

  it("est expiré à l'instant exact et après, ou si la date est illisible", () => {
    expect(timeLeft("2026-03-01T10:00:00Z", now).expired).toBe(true);
    expect(timeLeft("2026-02-28T10:00:00Z", now)).toEqual({ expired: true, hours: 0, minutes: 0 });
    expect(timeLeft("pas une date", now).expired).toBe(true);
  });
});

describe("reservationEndsAt", () => {
  it("ajoute 48 h à l'heure de l'accord", () => {
    expect(reservationEndsAt("2026-03-01T10:00:00Z")).toBe("2026-03-03T10:00:00.000Z");
  });
});
