/**
 * Spot ids that just became sold.
 * A null previous snapshot means "first payload" and never animates, so a refresh
 * does not replay SOLD. After that, a spot animates only when it was not already sold.
 */
export function soldEdges(
  previous: Record<string, boolean> | null,
  next: Record<string, boolean>,
): string[] {
  if (previous === null) return [];
  const edges: string[] = [];
  for (const [id, sold] of Object.entries(next)) {
    if (sold && previous[id] !== true) edges.push(id);
  }
  return edges;
}

export function salesToFlags(sales: Record<string, { sold: boolean }>): Record<string, boolean> {
  const flags: Record<string, boolean> = {};
  for (const [id, flag] of Object.entries(sales)) flags[id] = Boolean(flag.sold);
  return flags;
}
