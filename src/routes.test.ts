import { expect, test } from 'vitest';
import { controlPath, livePath, parseRoute } from './routes';

test('routes the four screens', () => {
  expect(parseRoute('/', '')).toEqual({ name: 'list' });
  expect(parseRoute('/setup', '')).toEqual({ name: 'setup' });
  expect(parseRoute('/demo', '')).toEqual({ name: 'demo' });
  expect(parseRoute('/demo/nba-matinee', '')).toEqual({ name: 'demo', id: 'nba-matinee' });
  expect(parseRoute('/b/nfl-prime/', '')).toEqual({ name: 'control', id: 'nfl-prime' });
  expect(parseRoute('/live/nba-matinee', '?layout=portrait')).toEqual({
    name: 'live',
    id: 'nba-matinee',
    layout: 'portrait',
  });
  const ignored = parseRoute('/live/mlb-opening', '?layout=nope');
  expect(ignored.name).toBe('live');
  if (ignored.name === 'live') expect(ignored.layout).toBeUndefined();
  expect(parseRoute('/edit', '')).toEqual({ name: 'missing' });
});

test('paths stay short for OBS', () => {
  expect(controlPath('nfl-prime')).toBe('/b/nfl-prime');
  expect(livePath('nfl-prime', 'portrait')).toBe('/live/nfl-prime?layout=portrait');
});
