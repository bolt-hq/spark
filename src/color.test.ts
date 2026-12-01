import { expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { contrastRatio, inkFor, isHexColor } from './color';

test('inkFor picks dark text on gold and white text on navy', () => {
  expect(inkFor('#FFB612')).toBe('#141414');
  expect(inkFor('#D3BC8D')).toBe('#141414');
  expect(inkFor('#002244')).toBe('#ffffff');
  expect(inkFor('#000000')).toBe('#ffffff');
});

test('light theme team names clear 4.5:1 on the white tile', () => {
  const css = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');
  const name = css.match(/\.theme-light \.sub \{[^}]*color:\s*(#[0-9a-fA-F]{6})/)?.[1];
  const tile = css.match(/\.theme-light \.tile \{[^}]*background:\s*(#[0-9a-fA-F]{6})/)?.[1];
  expect(name).toBeTruthy();
  expect(tile).toBeTruthy();
  const ratio = contrastRatio(name ?? '#000', tile ?? '#fff');
  expect(ratio).toBeGreaterThanOrEqual(4.5);
  expect(css).toMatch(/\.theme-light \.tile\.is-sold \.sub \{\s*opacity:\s*1/);
});

test('isHexColor accepts short and long hex', () => {
  expect(isHexColor('#abc')).toBe(true);
  expect(isHexColor('#aabbcc')).toBe(true);
  expect(isHexColor('red')).toBe(false);
});
