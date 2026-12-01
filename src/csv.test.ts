import { describe, expect, test } from 'vitest';
import { parseCsvLine, parseSpotList, slugId } from './csv';

describe('parseSpotList', () => {
  test('accepts one name per line and slugs the id', () => {
    const result = parseSpotList('Gold Hit\nIce Parallel\n');
    expect(result.errors).toEqual([]);
    expect(result.spots.map((spot) => spot.id)).toEqual(['gold-hit', 'ice-parallel']);
  });

  test('reads a header and quoted commas', () => {
    const result = parseSpotList('id,name,color,art\ngold,"Gold, Hit",#D4A017,/art/chaser-gold.svg\n');
    expect(result.errors).toEqual([]);
    expect(result.spots[0]).toMatchObject({
      id: 'gold',
      name: 'Gold, Hit',
      color: '#D4A017',
      art: '/art/chaser-gold.svg',
    });
  });

  test('rejects a bad color and keeps the good row', () => {
    const result = parseSpotList('gold,Gold,#nope\nice,Ice,#9AD7EE');
    expect(result.spots.map((spot) => spot.id)).toEqual(['ice']);
    expect(result.errors[0]).toMatch(/color/);
  });

  test('rejects art that leaves /art/', () => {
    const result = parseSpotList('id,name,color,art\ngold,Gold,#D4A017,https://example.com/a.png');
    expect(result.spots).toEqual([]);
    expect(result.errors[0]).toMatch(/\/art\//);
  });
});

test('parseCsvLine unescapes quotes', () => {
  expect(parseCsvLine('"a""b",c')).toEqual(['a"b', 'c']);
});

test('slugId falls back when the name has no letters', () => {
  expect(slugId('***')).toBe('spot');
});
