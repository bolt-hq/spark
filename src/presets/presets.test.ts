import { expect, test } from 'vitest';
import { isHexColor } from '../color';
import { mlbSpots } from './mlb';
import { nbaSpots } from './nba';
import { nflSpots } from './nfl';

function expectRoster(spots: { id: string; name: string; color?: string; short?: string }[], count: number) {
  expect(spots).toHaveLength(count);
  const ids = spots.map((spot) => spot.id);
  expect(new Set(ids).size).toBe(count);
  for (const spot of spots) {
    expect(spot.name.length).toBeGreaterThan(1);
    expect(spot.short && spot.short.length).toBeLessThanOrEqual(12);
    expect(isHexColor(spot.color ?? '')).toBe(true);
  }
}

test('league presets are full current rosters', () => {
  expectRoster(nflSpots, 32);
  expectRoster(nbaSpots, 30);
  expectRoster(mlbSpots, 30);
  expect(nflSpots.map((spot) => spot.id)).toContain('kc');
  expect(nbaSpots.map((spot) => spot.id)).toContain('lal');
  expect(mlbSpots.map((spot) => spot.name)).toContain('Athletics');
});
