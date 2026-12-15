import { describe, expect, it } from "vitest";

import { ConflictError, UpstreamError, ValidationError } from "@/domain/shared/errors";
import type { ShopDraft } from "@/domain/shops/shop";
import type { ShopRepository } from "@/domain/shops/shop-repository";
import { myShops, shop } from "@/tests/builders";
import { CreateDefaultShopUseCase } from "./create-default-shop";

/** `taken` : adresses déjà prises côté API ; `existing` : boutiques déjà possédées par le compte. */
function setup({ taken = [] as string[], existing = 0 } = {}) {
  const attempts: ShopDraft[] = [];
  const shops = {
    listMine: async () => myShops({ used: existing, shops: [] }),
    create: async (draft: ShopDraft) => {
      attempts.push(draft);
      if (taken.includes(draft.slug)) throw new ConflictError("Ce slug est déjà pris.");
      return shop({ name: draft.name, slug: draft.slug });
    },
  } as unknown as ShopRepository;
  return { attempts, useCase: new CreateDefaultShopUseCase(shops) };
}

describe("CreateDefaultShopUseCase", () => {
  it("crée une boutique au nom du compte, avec l'adresse tirée de ce nom et sans ville", async () => {
    const { attempts, useCase } = setup();

    const created = await useCase.execute({ userName: "Mélanie Dupont", token: "jwt" });

    expect(created.slug).toBe("melanie-dupont");
    expect(attempts).toEqual([
      { name: "Mélanie Dupont", slug: "melanie-dupont", description: null, city: null, contactPhone: null },
    ]);
  });

  it("passe à l'adresse suivante quand la première est prise", async () => {
    const { attempts, useCase } = setup({ taken: ["alice", "alice-2"] });

    const created = await useCase.execute({ userName: "alice", token: "jwt" });

    expect(created.slug).toBe("alice-3");
    expect(attempts.map((draft) => draft.slug)).toEqual(["alice", "alice-2", "alice-3"]);
  });

  it("abandonne avec un message clair quand toutes les adresses proposées sont prises", async () => {
    const { attempts, useCase } = setup({ taken: ["alice", "alice-2", "alice-3", "alice-4", "alice-5"] });

    await expect(useCase.execute({ userName: "alice", token: "jwt" })).rejects.toThrow(ConflictError);
    expect(attempts).toHaveLength(5);
  });

  it("ne réessaie pas sur une autre erreur que le conflit d'adresse", async () => {
    const attempts: string[] = [];
    const shops = {
      listMine: async () => myShops({ used: 0, shops: [] }),
      create: async (draft: ShopDraft) => {
        attempts.push(draft.slug);
        throw new UpstreamError("API indisponible");
      },
    } as unknown as ShopRepository;

    await expect(new CreateDefaultShopUseCase(shops).execute({ userName: "alice", token: "jwt" })).rejects.toThrow(
      UpstreamError,
    );
    expect(attempts).toEqual(["alice"]);
  });

  it("refuse quand le compte a déjà une boutique, sans rien créer (double envoi)", async () => {
    const { attempts, useCase } = setup({ existing: 1 });

    await expect(useCase.execute({ userName: "alice", token: "jwt" })).rejects.toThrow("Tu as déjà une boutique.");
    expect(attempts).toEqual([]);
  });

  it("demande une adresse quand le nom ne donne aucune lettre exploitable", async () => {
    const { attempts, useCase } = setup();

    await expect(useCase.execute({ userName: "日本語", token: "jwt" })).rejects.toThrow(ValidationError);
    expect(attempts).toEqual([]);
  });
});
