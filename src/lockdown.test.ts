import { expect, test } from 'vitest';
import { LOCKDOWN_OUTRO_S, lockdownAperture, lockdownName, lockdownRise } from './lockdown';

test('lockdown rise matches the aperture card clock', () => {
  expect(lockdownRise.delay).toBe(0.5);
  expect(lockdownRise.duration).toBe(0.58);
  expect(lockdownRise.ease).toEqual([0.16, 1, 0.3, 1]);
  expect(lockdownRise.from).toEqual({ opacity: 0, y: 32, scale: 0.96 });
  expect(lockdownRise.to).toEqual({ opacity: 1, y: 0, scale: 1 });
});

test('lockdown aperture, letters, and leave keep their clocks', () => {
  expect(lockdownAperture.duration).toBe(0.5);
  expect(lockdownAperture.ease).toEqual([0.215, 0.61, 0.355, 1]);
  expect(lockdownName.stagger).toBe(0.02);
  expect(lockdownName.ease).toEqual([0.34, 1.56, 0.64, 1]);
  expect(LOCKDOWN_OUTRO_S).toBe(0.9);
});
