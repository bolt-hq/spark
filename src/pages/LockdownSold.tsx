import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { animate } from 'motion/react';
import {
  LOCKDOWN_EASE,
  LOCKDOWN_EASE_OUT,
  LOCKDOWN_INK,
  LOCKDOWN_SPRING,
  lockdownMarks,
} from '../lockdown';
import type { Spot } from '../types';

const STAGE_W = 1920;
const STAGE_H = 1080;
const SCRAMBLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#';
const TAPE = 'LOCKED IN';
const OTB = ['OFF', 'THE', 'BOARD'];

type Stop = () => void;

function waapi(el: Element | null, keyframes: Keyframe[] | PropertyIndexedKeyframes, opts: KeyframeAnimationOptions) {
  if (!el || typeof (el as Element & { animate?: unknown }).animate !== 'function') return null;
  try {
    return (el as HTMLElement).animate(keyframes, { fill: 'both', ...opts });
  } catch {
    return null;
  }
}

function cssEase(curve: readonly number[]): string {
  return `cubic-bezier(${curve.join(',')})`;
}

function playRise(card: HTMLElement, stops: Stop[]) {
  card.style.opacity = '0';
  card.style.transformOrigin = 'bottom center';
  card.style.transform = 'translateY(32px) scale(0.96)';
  try {
    const run = animate(
      card,
      {
        opacity: [0, 1],
        transform: ['translateY(32px) scale(0.96)', 'translateY(0px) scale(1)'],
      },
      { duration: 0.58, ease: [...LOCKDOWN_EASE] },
    );
    if (run && typeof run.stop === 'function') stops.push(() => run.stop());
  } catch {
    card.style.opacity = '1';
    card.style.transform = 'none';
  }
}

function playShow(el: HTMLElement, source: string, timers: number[], stops: Stop[]) {
  el.replaceChildren();
  el.style.opacity = '1';
  const glyphs = [...source].map((ch, index) => {
    const span = document.createElement('span');
    span.textContent = ch === ' ' ? '\u00A0' : SCRAMBLE[index % SCRAMBLE.length];
    span.style.display = 'inline-block';
    span.style.whiteSpace = 'pre';
    el.appendChild(span);
    return { span, ch, delay: (source.length - 1 - index) * 16, space: ch === ' ' };
  });
  const intervals: number[] = [];
  stops.push(() => {
    while (intervals.length) window.clearInterval(intervals.pop());
  });
  glyphs.forEach((glyph) => {
    if (glyph.space) {
      glyph.span.textContent = '\u00A0';
      return;
    }
    let pulse = 0;
    timers.push(window.setTimeout(() => {
      pulse = window.setInterval(() => {
        glyph.span.textContent = SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];
      }, 40);
      intervals.push(pulse);
    }, glyph.delay));
    timers.push(window.setTimeout(() => {
      if (pulse) window.clearInterval(pulse);
      glyph.span.textContent = glyph.ch;
    }, glyph.delay + 400));
  });
}

function eraseText(el: HTMLElement | null, timers: number[]) {
  if (!el) return;
  const source = (el.textContent || '').replace(/\u00A0/g, ' ');
  let left = source.length;
  const step = () => {
    if (!el.isConnected) return;
    left -= 1;
    const next = source.slice(0, Math.max(0, left));
    el.textContent = next.replace(/ /g, '\u00A0');
    if (left > 0) timers.push(window.setTimeout(step, 28));
  };
  timers.push(window.setTimeout(step, 120));
}

function sliceGlitch(img: HTMLImageElement, at: number, inset: string, x: number, stops: Stop[], timers: number[]) {
  const clone = img.cloneNode(true) as HTMLImageElement;
  clone.alt = '';
  clone.style.clipPath = inset;
  clone.style.transform = `translate3d(${x}px,0,0)`;
  clone.style.opacity = '0';
  clone.style.zIndex = '12';
  img.parentElement?.appendChild(clone);
  try {
    const run = animate(clone, { opacity: [0, 0.95, 0] }, { duration: 0.07, delay: at / 1000, ease: [...LOCKDOWN_EASE] });
    if (run && typeof run.stop === 'function') stops.push(() => run.stop());
  } catch {
    clone.remove();
  }
  timers.push(window.setTimeout(() => clone.remove(), 140 + at));
}

function coverWipe(stage: HTMLElement, stops: Stop[]) {
  const host = document.createElement('div');
  host.setAttribute('data-lockdown-wipe', '');
  host.style.cssText = 'position:absolute;inset:0;z-index:34;background:#0B0909;pointer-events:none;';
  stage.appendChild(host);
  const run = waapi(host, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], {
    duration: 420,
    easing: cssEase(LOCKDOWN_EASE),
  });
  if (run) stops.push(() => run.cancel());
}

function coverBlinds(stage: HTMLElement, stops: Stop[]) {
  const host = document.createElement('div');
  host.setAttribute('data-lockdown-blinds', '');
  host.style.cssText = 'position:absolute;inset:0;z-index:36;display:flex;flex-direction:column;pointer-events:none;';
  const count = Math.ceil(STAGE_H / 36);
  for (let i = 0; i < count; i += 1) {
    const bar = document.createElement('div');
    bar.style.cssText = 'flex:1 1 0;background:#0B0909;transform-origin:top center;transform:scaleY(0);';
    host.appendChild(bar);
    const run = waapi(bar, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], {
      duration: 360,
      easing: cssEase(LOCKDOWN_EASE),
    });
    if (run) stops.push(() => run.cancel());
  }
  stage.appendChild(host);
}

function playOutro(root: HTMLElement, stops: Stop[], timers: number[]) {
  const stage = root.classList.contains('lockdown-stage') ? root : root.querySelector<HTMLElement>('.lockdown-stage');
  const card = root.querySelector<HTMLElement>('.lockdown-card');
  const img = root.querySelector<HTMLImageElement>('.lockdown-card img');
  const ring = root.querySelector<HTMLElement>('[data-lockdown-ring]');
  const glow = root.querySelector<HTMLElement>('[data-lockdown-glow]');
  const name = root.querySelector<HTMLElement>('.lockdown-name');
  const show = root.querySelector<HTMLElement>('.lockdown-show');
  const tape = root.querySelector<HTMLElement>('.lockdown-tape');
  const monogram = root.querySelector<HTMLElement>('.lockdown-monogram');
  if (!stage) return;

  if (img && card) {
    sliceGlitch(img, 0, 'inset(16% 0 72% 0)', 48, stops, timers);
    sliceGlitch(img, 34, 'inset(40% 0 46% 0)', -54, stops, timers);
    sliceGlitch(img, 68, 'inset(68% 0 18% 0)', 36, stops, timers);
    const split = (color: string, x: number) => {
      const layer = document.createElement('div');
      layer.style.cssText = `position:absolute;inset:0;background:${color};mix-blend-mode:screen;opacity:0;pointer-events:none;transform:translateX(${x}px);z-index:13;`;
      card.appendChild(layer);
      try {
        const run = animate(
          layer,
          { opacity: [0.42, 0], transform: [`translateX(${x}px)`, 'translateX(0px)'] },
          { duration: 0.12, ease: [...LOCKDOWN_EASE] },
        );
        if (run && typeof run.stop === 'function') stops.push(() => run.stop());
      } catch {
        layer.remove();
      }
      timers.push(window.setTimeout(() => layer.remove(), 140));
    };
    split('#ff2a2a', -16);
    split('#21e6ff', 14);
    try {
      const run = animate(img, { transform: ['translateY(0px)', 'translateY(30px)'], opacity: [1, 0] }, {
        duration: 0.42,
        delay: 0.18,
        ease: [...LOCKDOWN_EASE],
      });
      if (run && typeof run.stop === 'function') stops.push(() => run.stop());
    } catch {
      /* the leave still covers the frame */
    }
  }

  if (ring) {
    ring.style.transformOrigin = 'center center';
    const run = waapi(ring, [{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(220deg) scale(0)' }], {
      duration: 480,
      delay: 270,
      easing: cssEase(LOCKDOWN_EASE),
    });
    if (run) stops.push(() => run.cancel());
  }

  const line = document.createElement('div');
  line.style.cssText = `position:absolute;left:8%;right:8%;top:50%;height:2px;background:${LOCKDOWN_INK};transform-origin:center center;z-index:32;pointer-events:none;`;
  stage.appendChild(line);
  const pinch = waapi(line, [{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(0)', opacity: 0 }], {
    duration: 360,
    delay: 360,
    easing: cssEase(LOCKDOWN_EASE),
  });
  if (pinch) stops.push(() => pinch.cancel());

  if (glow) {
    try {
      const run = animate(glow, { opacity: [1, 0] }, { duration: 0.28, delay: 0.62, ease: [...LOCKDOWN_EASE] });
      if (run && typeof run.stop === 'function') stops.push(() => run.stop());
    } catch {
      glow.style.opacity = '0';
    }
  }

  eraseText(name, timers);
  eraseText(show, timers);
  root.querySelectorAll<HTMLElement>('.lockdown-otb-word').forEach((word) => eraseText(word, timers));

  if (tape) {
    const run = waapi(tape, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 180, easing: cssEase(LOCKDOWN_EASE) });
    if (run) stops.push(() => run.cancel());
  }
  if (monogram) {
    const run = waapi(monogram, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 180, easing: cssEase(LOCKDOWN_EASE) });
    if (run) stops.push(() => run.cancel());
  }

  timers.push(window.setTimeout(() => coverWipe(stage, stops), 360));
  timers.push(window.setTimeout(() => coverBlinds(stage, stops), 450));
}

function TapeCopies() {
  const nodes = [];
  for (let i = 0; i < 24; i += 1) {
    nodes.push(<span key={`t${i}`}>{TAPE}</span>);
    nodes.push(
      <span key={`s${i}`} className="lockdown-tape-sep">
        /
      </span>,
    );
  }
  return nodes;
}

export function LockdownSold({
  spot,
  title,
  onDone,
}: {
  spot: Spot;
  title: string;
  onDone: (id: string) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const label = (spot.short || spot.name).toUpperCase();
  const nameSize = Math.min(254, Math.floor(1700 / Math.max([...label].length, 1)));
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useLayoutEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const timers: number[] = [];
    const stops: Stop[] = [];
    const idle: Stop[] = [];
    let cancelled = false;
    const later = (ms: number, fn: () => void) => {
      timers.push(
        window.setTimeout(() => {
          if (!cancelled) fn();
        }, ms),
      );
    };
    const alive = () => !cancelled && root.isConnected;

    const aperture = root.querySelector('.lockdown-aperture');
    waapi(aperture, { opacity: [0, 1], clipPath: ['inset(50% 50% 50% 50%)', 'inset(0% 0% 0% 0%)'] }, {
      duration: 500,
      easing: cssEase(LOCKDOWN_EASE_OUT),
    });

    later(lockdownMarks.riseMs, () => {
      if (!alive()) return;
      const card = root.querySelector<HTMLElement>('.lockdown-card');
      const monogram = root.querySelector<HTMLElement>('.lockdown-monogram');
      if (card) playRise(card, stops);
      root.querySelectorAll<HTMLElement>('.lockdown-name-char').forEach((char, index) => {
        waapi(char, { opacity: [0, 1], transform: ['scale(1.5)', 'scale(1)'] }, {
          duration: 500,
          delay: index * 20,
          easing: cssEase(LOCKDOWN_SPRING),
        });
      });
      waapi(monogram, { opacity: [0, 1], transform: ['scale(0.5)', 'scale(1)'] }, {
        duration: 400,
        easing: cssEase(LOCKDOWN_EASE_OUT),
      });
    });

    later(lockdownMarks.tapeMs, () => {
      const tape = root.querySelector('.lockdown-tape');
      waapi(tape, { opacity: [0, 1], transform: ['translateX(-2500px)', 'translateX(0px)'] }, {
        duration: 500,
        easing: cssEase(LOCKDOWN_SPRING),
      });
    });

    later(lockdownMarks.showMs, () => {
      if (!alive()) return;
      const show = root.querySelector<HTMLElement>('.lockdown-show');
      if (show) playShow(show, title.toUpperCase(), timers, stops);
      root.querySelectorAll<HTMLElement>('.lockdown-otb-word').forEach((word, index) => {
        waapi(word, { opacity: [0, 1], transform: ['translateY(44px)', 'translateY(0px)'] }, {
          duration: 450,
          delay: index * 140,
          easing: cssEase(LOCKDOWN_SPRING),
        });
      });
    });

    later(lockdownMarks.holdMs, () => {
      const ring = root.querySelector<HTMLElement>('[data-lockdown-ring]');
      const glow = root.querySelector<HTMLElement>('[data-lockdown-glow]');
      if (ring) {
        try {
          const run = animate(ring, { rotate: [0, 360] }, { duration: 45, repeat: Infinity, ease: 'linear' });
          if (run && typeof run.stop === 'function') idle.push(() => run.stop());
        } catch {
          /* the ring can sit still */
        }
      }
      if (glow) {
        try {
          const run = animate(glow, { opacity: [0.8, 1] }, { duration: 5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' });
          if (run && typeof run.stop === 'function') idle.push(() => run.stop());
        } catch {
          /* the field can sit still */
        }
      }
    });

    later(lockdownMarks.outroMs, () => {
      if (!alive()) return;
      while (idle.length) {
        try {
          idle.pop()?.();
        } catch {
          /* already stopped */
        }
      }
      playOutro(root, stops, timers);
    });

    later(lockdownMarks.endMs, () => {
      if (!cancelled) doneRef.current(spot.id);
    });

    return () => {
      cancelled = true;
      while (timers.length) window.clearTimeout(timers.pop());
      while (idle.length) {
        try {
          idle.pop()?.();
        } catch {
          /* already stopped */
        }
      }
      while (stops.length) {
        try {
          stops.pop()?.();
        } catch {
          /* already stopped */
        }
      }
    };
  }, [spot.id, title]);

  const tree = (
    <div className="lockdown" data-testid="lockdown-sold" data-spot={spot.id} aria-hidden="true">
      <div className="lockdown-fit" style={{ width: STAGE_W * scale, height: STAGE_H * scale }}>
        <div
          ref={rootRef}
          className="lockdown-stage"
          style={{ transform: `scale(${scale})` }}
        >
          <div className="lockdown-field" />
          <div className="lockdown-glow" data-lockdown-glow="" />
          <div className="lockdown-vignette" />
          <div className="lockdown-aperture">
            <div className="lockdown-monogram" aria-hidden="true">
              {Array.from({ length: 4 }, (_, row) => (
                <div key={row} className="lockdown-mono-row" data-dir={row % 2 ? 'even' : 'odd'}>
                  {Array.from({ length: 6 }, (_, copy) => (
                    <span key={copy}>{label}</span>
                  ))}
                </div>
              ))}
            </div>
            <div className="lockdown-tape">
              <div className="lockdown-tape-track">
                <TapeCopies />
              </div>
            </div>
            <div className="lockdown-card">
              <div className="lockdown-ring" data-lockdown-ring="" />
              {spot.art ? <img src={spot.art} alt="" /> : null}
            </div>
            <div className="lockdown-name" style={{ fontSize: nameSize }}>
              {[...label].map((ch, index) => (
                <span key={`${ch}-${index}`} className="lockdown-name-char">
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              ))}
            </div>
            <p className="lockdown-show" />
            <div className="lockdown-otb">
              <div className="lockdown-otb-row">
                <span className="lockdown-otb-word">{OTB[0]}</span>
                <span className="lockdown-otb-word">{OTB[1]}</span>
              </div>
              <div className="lockdown-otb-row">
                <span className="lockdown-otb-word">{OTB[2]}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(tree, document.body);
}
