/**
 * Lockdown sold motion, from the Pulse aperture clock.
 * Rise: t=0.5, 580ms, expo, no bounce.
 * Aperture: 500ms from the center.
 * Name letters: t=0.5, 500ms, 20ms stagger.
 * Leave: 900ms.
 */
export const lockdownEase = [0.16, 1, 0.3, 1] as const;
export const lockdownApertureEase = [0.215, 0.61, 0.355, 1] as const;
export const lockdownNameEase = [0.34, 1.56, 0.64, 1] as const;

export const lockdownAperture = {
  duration: 0.5,
  ease: lockdownApertureEase,
} as const;

export const lockdownRise = {
  delay: 0.5,
  duration: 0.58,
  ease: lockdownEase,
  from: { opacity: 0, y: 32, scale: 0.96 },
  to: { opacity: 1, y: 0, scale: 1 },
} as const;

export const lockdownName = {
  delay: 0.5,
  duration: 0.5,
  stagger: 0.02,
  ease: lockdownNameEase,
  from: { opacity: 0, scale: 1.5 },
  to: { opacity: 1, scale: 1 },
} as const;

export const LOCKDOWN_OUTRO_S = 0.9;
