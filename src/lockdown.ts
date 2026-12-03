/**
 * Lockdown sold clock, from the Pulse aperture play.
 * Aperture opens from the center, the card rises at 0.5s, the tape at 0.8s,
 * OFF THE BOARD at 1.0s, then a 1.6s hold and a 900ms leave.
 */
export const LOCKDOWN_EASE = [0.16, 1, 0.3, 1] as const;
export const LOCKDOWN_EASE_OUT = [0.215, 0.61, 0.355, 1] as const;
export const LOCKDOWN_SPRING = [0.34, 1.56, 0.64, 1] as const;

export const LOCKDOWN_INK = '#D2FC51';
export const LOCKDOWN_HOLD_MS = 1600;
export const LOCKDOWN_OUTRO_MS = 900;

const OTB_START_S = 1;
const OTB_STAGGER_S = 0.14;
const OTB_DURATION_S = 0.45;
const OTB_WORDS = 3;

/** When the last OFF THE BOARD word has landed. */
export function lockdownOtbDoneMs(): number {
  return (OTB_START_S + OTB_STAGGER_S * (OTB_WORDS - 1) + OTB_DURATION_S) * 1000;
}

/** When the leave starts. */
export function lockdownOutroStartMs(): number {
  return lockdownOtbDoneMs() + LOCKDOWN_HOLD_MS;
}

export const lockdownMarks = {
  apertureMs: 0,
  riseMs: 500,
  tapeMs: 800,
  showMs: 1000,
  otbMs: 1000,
  holdMs: lockdownOtbDoneMs(),
  outroMs: lockdownOutroStartMs(),
  endMs: lockdownOutroStartMs() + LOCKDOWN_OUTRO_MS,
} as const;
