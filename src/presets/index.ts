import type { Preset, Spot } from '../types';
import { mlbSpots } from './mlb';
import { nbaSpots } from './nba';
import { nflSpots } from './nfl';

export function spotsForPreset(preset: Preset): Spot[] | null {
  if (preset === 'nfl') return nflSpots.map((spot) => ({ ...spot }));
  if (preset === 'nba') return nbaSpots.map((spot) => ({ ...spot }));
  if (preset === 'mlb') return mlbSpots.map((spot) => ({ ...spot }));
  return null;
}
