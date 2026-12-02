import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { formatElapsed, formatNotes } from './demo';

test('formatElapsed prints seconds to the hundredth', () => {
  expect(formatElapsed(0)).toBe('0.00');
  expect(formatElapsed(12.344)).toBe('12.34');
  expect(formatElapsed(12.345)).toBe('12.35');
  expect(formatElapsed(75.2)).toBe('75.20');
});

test('formatNotes is a copyable list', () => {
  expect(
    formatNotes([
      { id: 'a', time: 1.2, text: 'Sold' },
      { id: 'b', time: 3, text: 'Undo' },
    ]),
  ).toBe('1.20\tSold\n3.00\tUndo');
});

test('the OBS display does not render demo controls', () => {
  const display = readFileSync(new URL('./pages/Display.tsx', import.meta.url), 'utf8');
  expect(display).not.toMatch(/Copy all notes|demo-controls|demo-scrub|Pin note/);
  const liveRoute = readFileSync(new URL('./App.tsx', import.meta.url), 'utf8');
  expect(liveRoute).toMatch(/route\.name === 'live'/);
  expect(liveRoute).not.toMatch(/route\.name === 'live'[\s\S]{0,80}DemoPage/);
});
