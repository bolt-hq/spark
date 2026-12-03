import { expect, test } from 'vitest';
import { lockdownMarks, lockdownOtbDoneMs, lockdownOutroStartMs } from './lockdown';

test('lockdown hold starts when OFF THE BOARD has landed', () => {
  expect(lockdownOtbDoneMs()).toBe(1730);
  expect(lockdownMarks.holdMs).toBe(1730);
});

test('lockdown leave starts after the 1.6s hold and lasts 900ms', () => {
  expect(lockdownOutroStartMs()).toBe(3330);
  expect(lockdownMarks.outroMs).toBe(3330);
  expect(lockdownMarks.endMs).toBe(4230);
});

test('lockdown beats stay in aperture order', () => {
  expect(lockdownMarks.apertureMs).toBeLessThan(lockdownMarks.riseMs);
  expect(lockdownMarks.riseMs).toBeLessThan(lockdownMarks.tapeMs);
  expect(lockdownMarks.tapeMs).toBeLessThan(lockdownMarks.otbMs);
  expect(lockdownMarks.otbMs).toBeLessThan(lockdownMarks.holdMs);
  expect(lockdownMarks.holdMs).toBeLessThan(lockdownMarks.outroMs);
});
