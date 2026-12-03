import { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { gridColumns } from '../grid';
import { LOCKDOWN_OUTRO_S, lockdownAperture, lockdownEase, lockdownName, lockdownRise } from '../lockdown';
import type { Board, Layout, Spot } from '../types';
import { useLiveBoard } from '../useLiveBoard';

const SOLD = 'SOLD';

function Tile({ spot, sold }: { spot: Spot; sold: boolean }) {
  const hero = spot.short || spot.name;
  return (
    <article className={`tile ${sold ? 'is-sold' : ''}`} data-testid={`tile-${spot.id}`} data-sold={sold ? 'yes' : 'no'}>
      {spot.art && <img className="tile-art" src={spot.art} alt="" />}
      <p className={`hero ${spot.short ? '' : 'is-name'}`}>{hero}</p>
      {spot.short && <p className="sub">{spot.name}</p>}
      <AnimatePresence initial={false}>
        {sold ? (
          <motion.div
            key="sold"
            className="stamp"
            data-testid={`stamp-${spot.id}`}
            initial={lockdownRise.from}
            animate={lockdownRise.to}
            exit={{
              opacity: 0,
              y: 30,
              scale: 0.96,
              transition: { duration: LOCKDOWN_OUTRO_S, ease: lockdownEase },
            }}
            transition={{ duration: lockdownRise.duration, delay: lockdownRise.delay, ease: lockdownRise.ease }}
          >
            <motion.span
              className="stamp-aperture"
              aria-hidden="true"
              initial={{ opacity: 0, clipPath: 'inset(50% 50% 50% 50%)' }}
              animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
              transition={lockdownAperture}
            />
            <p className="stamp-word">
              {SOLD.split('').map((letter, index) => (
                <motion.span
                  key={letter}
                  initial={lockdownName.from}
                  animate={lockdownName.to}
                  transition={{
                    duration: lockdownName.duration,
                    delay: lockdownName.delay + index * lockdownName.stagger,
                    ease: lockdownName.ease,
                  }}
                >
                  {letter}
                </motion.span>
              ))}
            </p>
          </motion.div>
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
      </main>
    </MotionConfig>
  );
}
