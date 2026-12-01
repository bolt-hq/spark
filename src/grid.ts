import type { Layout } from './types';

export function gridColumns(count: number, layout: Layout): number {
  const n = Math.max(1, count);
  if (layout === 'portrait') {
    if (n <= 8) return 2;
    if (n <= 18) return 3;
    return 4;
  }
  if (n <= 4) return 2;
  if (n <= 9) return 3;
  if (n <= 16) return 4;
  if (n <= 25) return 5;
  if (n <= 30) return 6;
  return 8;
}
