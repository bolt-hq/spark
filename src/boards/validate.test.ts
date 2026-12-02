import { expect, test } from 'vitest';
import { loadBoardCatalog } from './load';
import { validateBoardFile } from './validate';

test('starter boards expand presets and keep custom spots', () => {
  const { boards, issues } = loadBoardCatalog();
  expect(issues).toEqual([]);
  const byId = Object.fromEntries(boards.map((board) => [board.id, board]));
  expect(byId['nfl-prime'].spots).toHaveLength(32);
  expect(byId['nfl-prime'].theme).toBe('neon');
  expect(byId['nba-matinee'].theme).toBe('neon');
  expect(byId['nba-matinee'].spots).toHaveLength(30);
  expect(byId['mlb-opening'].theme).toBe('neon');
  expect(byId['mlb-opening'].spots).toHaveLength(30);
  expect(byId['friday-chase'].theme).toBe('neon');
  expect(byId['friday-chase'].layout).toBe('portrait');
  expect(byId['friday-chase'].spots[0].art).toBe('/art/chaser-gold.svg');
});

test('a custom board without spots is rejected', () => {
  const result = validateBoardFile(
    { id: 'empty', title: 'Empty', theme: 'neon', layout: 'landscape', preset: 'custom' },
    'empty.json',
  );
  expect(result.board).toBeUndefined();
  expect(result.errors.join(' ')).toMatch(/spots/);
});

test('theme and file name are locked to the documented set', () => {
  const result = validateBoardFile(
    { id: 'other', title: 'Other', theme: 'retro', layout: 'landscape', preset: 'nfl' },
    'wrong.json',
  );
  expect(result.errors.join(' ')).toMatch(/theme/);
  expect(result.errors.join(' ')).toMatch(/file name/);
});
