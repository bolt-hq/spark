import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { configSummary, createSyncAdapter, normalizeLiveState } from './adapter';

test('normalizeLiveState keeps sold flags and ordered spot overrides', () => {
  const state = normalizeLiveState({
    sales: {
      kc: { sold: true, updatedAt: 10 },
      bad: { sold: 'yes' },
      buf: { sold: false, updatedAt: 11 },
    },
    spotOverride: {
      '1': { id: 'ice', name: 'Ice', color: '#9AD7EE' },
      '0': { id: 'gold', name: 'Gold', art: '/art/chaser-gold.svg' },
      '2': { id: '', name: 'Skip' },
    },
  });
  expect(state.sales.kc).toEqual({ sold: true, updatedAt: 10 });
  expect(state.sales.bad).toBeUndefined();
  expect(state.spotOverride?.map((spot) => spot.id)).toEqual(['gold', 'ice']);
});

test('empty and junk payloads do not throw', () => {
  expect(normalizeLiveState(null)).toEqual({ sales: {}, spotOverride: null });
  expect(normalizeLiveState({ spotOverride: [] }).spotOverride).toBeNull();
});

test('checkConnection fails closed when Firebase env is absent', async () => {
  const summary = configSummary();
  const ready = summary.apiKey && summary.authDomain && summary.databaseURL && summary.projectId && summary.appId;
  if (ready) return;
  const result = await createSyncAdapter().checkConnection();
  expect(result.ok).toBe(false);
  expect(result.detail).toMatch(/Missing Firebase config/);
  expect(result.detail).not.toMatch(/AIza/);
});

test('the adapter subscribes with onValue and does not poll', () => {
  const source = readFileSync(new URL('./adapter.ts', import.meta.url), 'utf8');
  expect(source).toMatch(/onValue/);
  expect(source).not.toMatch(/setInterval/);
  expect(source).toMatch(/export interface SyncAdapter/);
});
