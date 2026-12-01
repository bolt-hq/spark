import { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { inkFor } from '../color';
import { gridColumns } from '../grid';
import type { Board, Layout, Spot } from '../types';
import { useLiveBoard } from '../useLiveBoard';

const FALLBACK = '#2a2e38';

const enterTransition = { duration: 0.4, ease: [0.22, 0.85, 0.28, 1] as const };
const exitTransition = { duration: 0.2, ease: [0.4, 0, 0.8, 0.4] as const };

function Tile({ spot, theme, sold }: { spot: Spot; theme: Board['theme']; sold: boolean }) {
  const teamStyle =
    theme === 'team'
      ? { background: spot.color || FALLBACK, color: inkFor(spot.color || FALLBACK) }
      : undefined;
  const hero = spot.short || spot.name;
  return (
    <article className={`tile ${sold ? 'is-sold' : ''}`} style={teamStyle} data-testid={`tile-${spot.id}`} data-sold={sold ? 'yes' : 'no'}>
      {spot.art && <img className="tile-art" src={spot.art} alt="" />}
      <p className={`hero ${spot.short ? '' : 'is-name'}`}>{hero}</p>
      {spot.short && <p className="sub">{spot.name}</p>}
      <AnimatePresence initial={false}>
        {sold ? (
          <motion.p
            key="sold"
            className="stamp"
            data-testid={`stamp-${spot.id}`}
            initial={{ opacity: 0, scale: 0.4, rotate: -22 }}
            animate={{ opacity: 1, scale: 1, rotate: -8 }}
            exit={{ opacity: 0, scale: 0.55, rotate: 4, transition: exitTransition }}
            transition={enterTransition}
          >
            SOLD
          </motion.p>
        ) : null}
      </AnimatePresence>
    </article>
  );
}

export function DisplayPage({ board, layout }: { board: Board; layout?: Layout }) {
  const live = useLiveBoard(board.id);
  const spots = live.state.spotOverride ?? board.spots;
  const usedLayout = layout ?? board.layout;
  const columns = gridColumns(spots.length, usedLayout);

  useEffect(() => {
    document.title = `${board.title} · Spark live`;
  }, [board.title]);

  return (
    <MotionConfig reducedMotion="never">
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
            <Tile key={spot.id} spot={spot} theme={board.theme} sold={Boolean(live.state.sales[spot.id]?.sold)} />
          ))}
        </section>
      </main>
    </MotionConfig>
  );
}
