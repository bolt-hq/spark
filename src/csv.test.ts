import { describe, expect, test } from 'vitest';
import { parseCsvLine, parseSpotList, slugId } from './csv';

describe('parseSpotList', () => {
  test('accepts one name per line and slugs the id', () => {
    const result = parseSpotList('Gold Hit\nIce Parallel\n');
    expect(result.errors).toEqual([]);
    expect(result.spots.map((spot) => spot.id)).toEqual(['gold-hit', 'ice-parallel']);
  });

  test('reads a header and quoted commas', () => {
    const result = parseSpotList('id,name,short,art\ngold,"Gold, Hit",GOLD,/art/chaser-gold.svg\n');
    expect(result.errors).toEqual([]);
    expect(result.spots[0]).toMatchObject({
      id: 'gold',
      name: 'Gold, Hit',
      short: 'GOLD',
      art: '/art/chaser-gold.svg',
    });
  });

  test('rejects art that leaves /art/', () => {
    const result = parseSpotList('id,name,art\ngold,Gold,https://example.com/a.png');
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
