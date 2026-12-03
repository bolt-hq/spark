import { useCallback, useEffect, useRef, useState } from 'react';
import { gridColumns } from '../grid';
import { salesToFlags, soldEdges } from '../sales';
import type { Board, Layout, Spot } from '../types';
import { useLiveBoard } from '../useLiveBoard';
import { LockdownSold } from './LockdownSold';

function Tile({ spot, sold }: { spot: Spot; sold: boolean }) {
  const hero = spot.short || spot.name;
  return (
    <article className={`tile ${sold ? 'is-sold' : ''}`} data-testid={`tile-${spot.id}`} data-sold={sold ? 'yes' : 'no'}>
      {spot.art && <img className="tile-art" src={spot.art} alt="" />}
      <p className={`hero ${spot.short ? '' : 'is-name'}`}>{hero}</p>
      {spot.short && <p className="sub">{spot.name}</p>}
      {sold ? (
        <p className="stamp" data-testid={`stamp-${spot.id}`}>
          SOLD
        </p>
      ) : null}
    </article>
  );
}

export function DisplayPage({ board, layout }: { board: Board; layout?: Layout }) {
  const live = useLiveBoard(board.id);
  const spots = live.state.spotOverride ?? board.spots;
  const usedLayout = layout ?? board.layout;
  const columns = gridColumns(spots.length, usedLayout);
  const seen = useRef(false);
  const previous = useRef<Record<string, boolean> | null>(null);
  const [queue, setQueue] = useState<Spot[]>([]);
  const finish = useCallback((id: string) => {
    setQueue((current) => current.filter((spot) => spot.id !== id));
  }, []);

  useEffect(() => {
    document.title = `${board.title} · Spark live`;
  }, [board.title]);

  useEffect(() => {
    if (!live.ready) return;
    const flags = salesToFlags(live.state.sales);
    if (!seen.current) {
      seen.current = true;
      previous.current = flags;
      return;
    }
    const edges = soldEdges(previous.current, flags);
    previous.current = flags;
    setQueue((current) => {
      const kept = current.filter((spot) => flags[spot.id]);
      const added = spots.filter((spot) => edges.includes(spot.id) && !kept.some((item) => item.id === spot.id));
      return [...kept, ...added];
    });
  }, [live.ready, live.state.sales, spots]);

  const playing = queue[0];

  return (
    <main
      className={`display layout-${usedLayout}`}
      data-testid="display-board"
      data-layout={usedLayout}
      style={{ ['--cols' as string]: String(columns) }}
    >
      <header className="display-bar">
        <div>
          <p>{board.title}</p>
          {live.error && <p className="display-error">{live.error}</p>}
        </div>
        <span className={`live-dot ${live.ready ? 'is-on' : ''} ${live.error ? 'is-off' : ''}`} title={live.error ?? 'Live'} />
      </header>
      <section className="display-grid" aria-label={board.title}>
        {spots.map((spot) => (
          <Tile key={spot.id} spot={spot} sold={Boolean(live.state.sales[spot.id]?.sold)} />
        ))}
      </section>
      {playing ? <LockdownSold spot={playing} title={board.title} onDone={finish} /> : null}
    </main>
  );
}
