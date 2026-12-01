import { useState } from 'react';
import { salesToFlags, soldEdges } from './sales';
import type { SaleFlag } from './sync/adapter';

/**
 * Marks spots that just became sold, in the same render as the new sales payload,
 * so the SOLD stamp mounts already animating instead of popping in and then restarting.
 */
export function useSoldAnimation(sales: Record<string, SaleFlag>, ready: boolean) {
  const flags = salesToFlags(sales);
  const signature = ready ? JSON.stringify(flags) : '';
  const [seen, setSeen] = useState('');
  const [playing, setPlaying] = useState<Record<string, number>>({});

  if (signature !== seen) {
    const previous = seen === '' ? null : (JSON.parse(seen) as Record<string, boolean>);
    const edges = signature === '' ? [] : soldEdges(previous, flags);
    setSeen(signature);
    if (edges.length > 0) {
      const stamp = Date.now();
      const copy = { ...playing };
      for (const id of edges) copy[id] = stamp;
      setPlaying(copy);
    }
  }

  return playing;
}
