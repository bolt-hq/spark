import { describe, expect, test } from 'vitest';
import { salesToFlags, soldEdges } from './sales';

describe('soldEdges', () => {
  test('does not animate the first snapshot', () => {
    expect(soldEdges(null, { kc: true, buf: true })).toEqual([]);
  });

  test('animates a spot that becomes sold', () => {
    expect(soldEdges({ kc: false }, { kc: true })).toEqual(['kc']);
    expect(soldEdges({}, { kc: true })).toEqual(['kc']);
  });

  test('does not animate a spot that was already sold', () => {
    expect(soldEdges({ kc: true }, { kc: true, buf: false })).toEqual([]);
  });

  test('undo does not count as a sold edge', () => {
    expect(soldEdges({ kc: true }, { kc: false })).toEqual([]);
  });
});

test('salesToFlags keeps sold booleans', () => {
  expect(salesToFlags({ kc: { sold: true }, buf: { sold: false } })).toEqual({ kc: true, buf: false });
});
