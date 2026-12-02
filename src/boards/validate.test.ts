import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { loadBoardCatalog } from './load';
import { validateBoardFile } from './validate';

test('starter boards expand presets and keep custom spots', () => {
  const { boards, issues } = loadBoardCatalog();
  expect(issues).toEqual([]);
  const byId = Object.fromEntries(boards.map((board) => [board.id, board]));
  expect(byId['nfl-prime'].spots).toHaveLength(32);
  expect(byId['nba-matinee'].spots).toHaveLength(30);
  expect(byId['mlb-opening'].spots).toHaveLength(30);
  expect(byId['friday-chase'].layout).toBe('portrait');
  expect(byId['friday-chase'].spots[0].art).toBe('/art/chaser-gold.svg');
});

test('a custom board without spots is rejected', () => {
  const result = validateBoardFile(
    { id: 'empty', title: 'Empty', layout: 'landscape', preset: 'custom' },
    'empty.json',
  );
  expect(result.board).toBeUndefined();
  expect(result.errors.join(' ')).toMatch(/spots/);
});

test('there is no theme switch and no team-color data', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const types = readFileSync(new URL('../types.ts', import.meta.url), 'utf8');
  const pages = ['../pages/BoardList.tsx', '../pages/Control.tsx', '../pages/Display.tsx']
    .map((file) => readFileSync(new URL(file, import.meta.url), 'utf8'))
    .join('\n');
  expect(css).not.toMatch(/theme-light|theme-team|theme-pill|theme-neon/);
  expect(types).not.toMatch(/theme|color\?/);
  expect(pages).not.toMatch(/theme-pill|data-theme|spot\.color/);
});

test('file name is locked to the board id', () => {
  const result = validateBoardFile(
    { id: 'other', title: 'Other', layout: 'landscape', preset: 'nfl' },
    'wrong.json',
  );
  expect(result.errors.join(' ')).toMatch(/file name/);
});
