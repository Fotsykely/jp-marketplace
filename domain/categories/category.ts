export type Category = {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
};

export type CategoryNode = Category & { children: Category[] };

/** L'API renvoie une liste plate (parents d'abord) sur deux niveaux : on reconstruit l'arbre. */
export function buildCategoryTree(flat: readonly Category[]): CategoryNode[] {
  const roots = flat.filter((category) => category.parentId === null);
  return roots.map((root) => ({
    ...root,
    children: flat.filter((category) => category.parentId === root.id),
  }));
}

export function findCategoryBySlug(flat: readonly Category[], slug: string): Category | undefined {
  return flat.find((category) => category.slug === slug);
}

export function findCategoryById(flat: readonly Category[], id: number): Category | undefined {
  return flat.find((category) => category.id === id);
}
