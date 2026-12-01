import type { Spot } from './types';
import type { SaleFlag } from './sync/adapter';

const salesKey = (boardId: string) => `spark:practice-sales:${boardId}`;
const spotsKey = (boardId: string) => `spark:practice-spots:${boardId}`;
const modeKey = (boardId: string) => `spark:practice-on:${boardId}`;

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function readPracticeMode(boardId: string): boolean {
  return readJson<boolean>(modeKey(boardId)) === true;
}

export function writePracticeMode(boardId: string, on: boolean) {
  writeJson(modeKey(boardId), on);
}

export function readPracticeSales(boardId: string): Record<string, SaleFlag> {
  const value = readJson<Record<string, SaleFlag>>(salesKey(boardId));
  return value && typeof value === 'object' ? value : {};
}

export function writePracticeSales(boardId: string, sales: Record<string, SaleFlag>) {
  writeJson(salesKey(boardId), sales);
}

export function readPracticeSpots(boardId: string): Spot[] | null {
  const value = readJson<Spot[]>(spotsKey(boardId));
  return Array.isArray(value) ? value : null;
}

export function writePracticeSpots(boardId: string, spots: Spot[] | null) {
  if (spots === null) localStorage.removeItem(spotsKey(boardId));
  else writeJson(spotsKey(boardId), spots);
}
