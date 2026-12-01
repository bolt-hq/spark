import { useEffect } from 'react';
import { inkFor } from '../color';
import { gridColumns } from '../grid';
import type { Board, Layout, Spot } from '../types';
import { useLiveBoard } from '../useLiveBoard';
import { useSoldAnimation } from '../useSoldAnimation';

const FALLBACK = '#2a2e38';

function Tile({
  spot,
  theme,
  sold,
  playId,
}: {
  spot: Spot;
  theme: Board['theme'];
  sold: boolean;
  playId?: number;
}) {
  const teamStyle =
    theme === 'team'
      ? { background: spot.color || FALLBACK, color: inkFor(spot.color || FALLBACK) }
      : undefined;
  const hero = spot.short || spot.name;
  return (
    <article
      className={`tile ${sold ? 'is-sold' : ''} ${sold && playId ? 'is-playing' : ''}`}
      style={teamStyle}
      data-testid={`tile-${spot.id}`}
      data-sold={sold ? 'yes' : 'no'}
      data-animating={sold && playId ? 'yes' : 'no'}
    >
      {spot.art && <img className="tile-art" src={spot.art} alt="" />}
      <p className={`hero ${spot.short ? '' : 'is-name'}`}>{hero}</p>
      {spot.short && <p className="sub">{spot.name}</p>}
      {sold && (
        <p key={playId ?? 'still'} className={`stamp ${playId ? 'play' : ''}`} data-testid={`stamp-${spot.id}`}>
          SOLD
        </p>
      )}
    </article>
  );
}

export function DisplayPage({ board, layout }: { board: Board; layout?: Layout }) {
  const live = useLiveBoard(board.id);
  const playing = useSoldAnimation(live.state.sales, live.ready);
  const spots = live.state.spotOverride ?? board.spots;
  const usedLayout = layout ?? board.layout;
  const columns = gridColumns(spots.length, usedLayout);

  useEffect(() => {
    document.title = `${board.title} · Spark live`;
  }, [board.title]);

  return (
    <main
      className={`display theme-${board.theme} layout-${usedLayout}`}
      data-testid="display-board"
      data-theme={board.theme}
      data-layout={usedLayout}
      style={{ ['--cols' as string]: String(columns) }}
    >
      <header className="display-bar">
        <p>{board.title}</p>
        <span className={`live-dot ${live.ready ? 'is-on' : ''} ${live.error ? 'is-off' : ''}`} title={live.error ?? 'Live'} />
      </header>
      {live.error && <p className="display-error">{live.error}</p>}
      <section className="display-grid" aria-label={board.title}>
        {spots.map((spot) => (
          <Tile
            key={spot.id}
            spot={spot}
            theme={board.theme}
            sold={Boolean(live.state.sales[spot.id]?.sold)}
            playId={live.state.sales[spot.id]?.sold ? playing[spot.id] : undefined}
          />
        ))}
      </section>
    </main>
  );
}
