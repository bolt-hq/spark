import { expect, test } from 'vitest';
import { inkFor, isHexColor } from './color';

test('inkFor picks dark text on gold and white text on navy', () => {
  expect(inkFor('#FFB612')).toBe('#141414');
  expect(inkFor('#D3BC8D')).toBe('#141414');
  expect(inkFor('#002244')).toBe('#ffffff');
  expect(inkFor('#000000')).toBe('#ffffff');
});

test('isHexColor accepts short and long hex', () => {
  expect(isHexColor('#abc')).toBe(true);
  expect(isHexColor('#aabbcc')).toBe(true);
  expect(isHexColor('red')).toBe(false);
});
