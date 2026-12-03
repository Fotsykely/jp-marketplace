import { describe, expect, it } from "vitest";

import { category } from "@/tests/builders";
import { buildCategoryTree, findCategoryBySlug } from "./category";

describe("buildCategoryTree", () => {
  const flat = [
    category({ id: 1, name: "Femmes", slug: "femmes" }),
    category({ id: 2, name: "Hommes", slug: "hommes" }),
    category({ id: 3, name: "Robes", slug: "robes", parentId: 1 }),
    category({ id: 4, name: "Vestes", slug: "vestes", parentId: 1 }),
    category({ id: 5, name: "Baskets", slug: "baskets", parentId: 2 }),
  ];

  it("regroupe les sous-catégories sous leur parent, dans l'ordre reçu", () => {
    const tree = buildCategoryTree(flat);

    expect(tree.map((node) => node.name)).toEqual(["Femmes", "Hommes"]);
    expect(tree[0]?.children.map((child) => child.name)).toEqual(["Robes", "Vestes"]);
    expect(tree[1]?.children.map((child) => child.name)).toEqual(["Baskets"]);
  });

  it("renvoie un parent sans enfant avec une liste vide", () => {
    const tree = buildCategoryTree([category({ id: 9, name: "Accessoires", slug: "accessoires" })]);

    expect(tree).toEqual([expect.objectContaining({ id: 9, children: [] })]);
  });

  it("ignore une sous-catégorie dont le parent est inconnu", () => {
    const tree = buildCategoryTree([category({ id: 7, parentId: 999 })]);

    expect(tree).toEqual([]);
  });
});

describe("findCategoryBySlug", () => {
  it("retrouve une catégorie par son slug", () => {
    const flat = [category({ id: 1, slug: "femmes" }), category({ id: 3, slug: "robes", parentId: 1 })];

    expect(findCategoryBySlug(flat, "robes")?.id).toBe(3);
    expect(findCategoryBySlug(flat, "inconnu")).toBeUndefined();
  });
});
