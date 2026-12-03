/** Pages à afficher : première, dernière et voisines de la page courante, séparées par des « … ». */
export function visiblePages(page: number, total: number): Array<number | "gap"> {
  const wanted = new Set([1, total, page - 1, page, page + 1]);
  const sorted = [...wanted].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: Array<number | "gap"> = [];
  sorted.forEach((p, index) => {
    if (index > 0 && p - (sorted[index - 1] as number) > 1) result.push("gap");
    result.push(p);
  });
  return result;
}
