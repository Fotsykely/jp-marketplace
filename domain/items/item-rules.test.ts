import { describe, expect, it } from "vitest";

import { BUYER_ID, SELLER_ID, itemDetail } from "@/tests/builders";
import {
  canCancelReservation,
  canDeleteItem,
  canEditItem,
  canMakeOffer,
  validateOfferAmount,
  validatePhotoFile,
} from "./item-rules";

describe("validateOfferAmount", () => {
  it("accepte une offre strictement inférieure au prix", () => {
    expect(validateOfferAmount(40, 45)).toBeNull();
    expect(validateOfferAmount(0.5, 45)).toBeNull();
  });

  it("refuse une offre égale ou supérieure au prix", () => {
    expect(validateOfferAmount(45, 45)).toMatch(/inférieure/);
    expect(validateOfferAmount(50, 45)).toMatch(/inférieure/);
  });

  it.each([0, -5, Number.NaN, Number.POSITIVE_INFINITY])("refuse le montant invalide %s", (amount) => {
    expect(validateOfferAmount(amount, 45)).not.toBeNull();
  });
});

describe("droits sur une annonce", () => {
  const available = itemDetail({ status: "Available" });
  const reserved = itemDetail({ status: "Reserved" });
  const sold = itemDetail({ status: "Sold" });

  it("autorise une offre à un acheteur connecté sur un article disponible", () => {
    expect(canMakeOffer(available, BUYER_ID)).toBe(true);
  });

  it.each([
    ["un visiteur", available, null],
    ["le vendeur lui-même", available, SELLER_ID],
    ["un article réservé", reserved, BUYER_ID],
    ["un article vendu", sold, BUYER_ID],
  ])("refuse l'offre pour %s", (_label, item, userId) => {
    expect(canMakeOffer(item, userId)).toBe(false);
  });

  it("ne laisse modifier que le vendeur, et seulement si l'article est disponible", () => {
    expect(canEditItem(available, SELLER_ID)).toBe(true);
    expect(canEditItem(available, BUYER_ID)).toBe(false);
    expect(canEditItem(reserved, SELLER_ID)).toBe(false);
    expect(canEditItem(sold, SELLER_ID)).toBe(false);
  });

  it("ne laisse supprimer que le vendeur, sauf si l'article est réservé", () => {
    expect(canDeleteItem(available, SELLER_ID)).toBe(true);
    expect(canDeleteItem(sold, SELLER_ID)).toBe(true);
    expect(canDeleteItem(reserved, SELLER_ID)).toBe(false);
    expect(canDeleteItem(available, BUYER_ID)).toBe(false);
  });

  it("ne laisse annuler une réservation qu'au vendeur d'un article réservé", () => {
    expect(canCancelReservation(reserved, SELLER_ID)).toBe(true);
    expect(canCancelReservation(available, SELLER_ID)).toBe(false);
    expect(canCancelReservation(reserved, BUYER_ID)).toBe(false);
  });
});

describe("validatePhotoFile", () => {
  const jpeg = { type: "image/jpeg", size: 1_000_000 };

  it("accepte JPEG, PNG et WebP jusqu'à 5 Mo", () => {
    expect(validatePhotoFile(jpeg, 0)).toBeNull();
    expect(validatePhotoFile({ type: "image/png", size: 5 * 1024 * 1024 }, 0)).toBeNull();
    expect(validatePhotoFile({ type: "image/webp", size: 10 }, 0)).toBeNull();
  });

  it("refuse un format non pris en charge", () => {
    expect(validatePhotoFile({ type: "image/gif", size: 10 }, 0)).toMatch(/Format/);
    expect(validatePhotoFile({ type: "application/pdf", size: 10 }, 0)).toMatch(/Format/);
  });

  it("refuse une photo de plus de 5 Mo", () => {
    expect(validatePhotoFile({ type: "image/jpeg", size: 5 * 1024 * 1024 + 1 }, 0)).toMatch(/5 Mo/);
  });

  it("refuse une neuvième photo", () => {
    expect(validatePhotoFile(jpeg, 7)).toBeNull();
    expect(validatePhotoFile(jpeg, 8)).toMatch(/Maximum 8/);
  });
});
