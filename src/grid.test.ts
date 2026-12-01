import { expect, test } from 'vitest';
import { gridColumns } from './grid';

test('league grids fit a landscape broadcast and a portrait phone', () => {
  expect(gridColumns(32, 'landscape')).toBe(8);
  expect(gridColumns(30, 'landscape')).toBe(6);
  expect(gridColumns(32, 'portrait')).toBe(4);
  expect(gridColumns(8, 'portrait')).toBe(2);
});
