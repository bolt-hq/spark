import { expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { contrastRatio, inkFor, isHexColor } from './color';

test('inkFor picks dark text on gold and white text on navy', () => {
  expect(inkFor('#FFB612')).toBe('#141414');
  expect(inkFor('#D3BC8D')).toBe('#141414');
  expect(inkFor('#002244')).toBe('#ffffff');
  expect(inkFor('#000000')).toBe('#ffffff');
});

test('neon theme is the only board theme in CSS', () => {
  const css = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');
  expect(css).toMatch(/\.theme-neon \{/);
  expect(css).not.toMatch(/\.theme-light/);
  expect(css).not.toMatch(/\.theme-team/);
  const name = css.match(/\.theme-neon \.sub \{[^}]*color:\s*(#[0-9a-fA-F]{6})/)?.[1];
  expect(name).toBeTruthy();
  // Tile fill is near-black rgba(10, 16, 28); check sub ink against that solid.
  const ratio = contrastRatio(name ?? '#000', '#0a101c');
  expect(ratio).toBeGreaterThanOrEqual(4.5);
});

test('isHexColor accepts short and long hex', () => {
  expect(isHexColor('#abc')).toBe(true);
  expect(isHexColor('#aabbcc')).toBe(true);
  expect(isHexColor('red')).toBe(false);
});
