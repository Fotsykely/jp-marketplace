/**
 * Index de la diapositive affichée dans une piste à défilement horizontal aimanté.
 * Renvoie 0 tant que la piste n'est pas mesurée (largeur nulle).
 */
export function slideIndexAt(scrollLeft: number, slideWidth: number, count: number): number {
  if (slideWidth <= 0 || count <= 0) return 0;
  const index = Math.round(scrollLeft / slideWidth);
  return Math.min(Math.max(index, 0), count - 1);
}
