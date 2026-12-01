/**
 * Spark sync adapter.
 *
 * The app talks only to this file. Replace the body of `createSyncAdapter`
 * to use another push backend (Supabase, Upstash, Ably, and so on).
 * Keep the exported types and method names. Do not poll. Subscribe, and
 * push a full BoardLiveState whenever it changes.
 *
 * Firebase env (Vite):
 *   VITE_FIREBASE_API_KEY
 *   VITE_FIREBASE_AUTH_DOMAIN
 *   VITE_FIREBASE_DATABASE_URL
 *   VITE_FIREBASE_PROJECT_ID
 *   VITE_FIREBASE_APP_ID
 *   VITE_FIREBASE_EMULATOR_HOST   optional, "host:port" for the local emulator
 *
 * Live data shape in Realtime Database:
 *   boards/{boardId}/sales/{spotId} = { sold: boolean, updatedAt: number }
 *   boards/{boardId}/spotOverride   = Spot[] | null
 *   health/{id}                     = { ok: true, at: number }  (setup check only)
 */

import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { connectDatabaseEmulator, getDatabase, onValue, ref, set, type Database } from 'firebase/database';
import type { Spot } from '../types';

export type SaleFlag = {
  sold: boolean;
  updatedAt: number;
};

export type BoardLiveState = {
  sales: Record<string, SaleFlag>;
  spotOverride: Spot[] | null;
};

export type ConnectionCheck = {
  ok: boolean;
  detail: string;
};

export type ConfigSummary = {
  apiKey: boolean;
  authDomain: boolean;
  databaseURL: boolean;
  projectId: boolean;
  appId: boolean;
  emulator: boolean;
  projectIdValue: string | null;
};

export interface SyncAdapter {
  subscribe(
    boardId: string,
    onChange: (state: BoardLiveState) => void,
    onError?: (error: Error) => void,
  ): () => void;
  setSold(boardId: string, spotId: string, sold: boolean): Promise<void>;
  setSpotOverride(boardId: string, spots: Spot[] | null): Promise<void>;
  checkConnection(): Promise<ConnectionCheck>;
}

type FirebaseConfig = {
  apiKey: string;
  authDomain: string;
  databaseURL: string;
  projectId: string;
  appId: string;
  emulatorHost: string | null;
};

const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

function envValue(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name];
  return typeof value === 'string' ? value.trim() : '';
}

function readConfig(): FirebaseConfig | null {
  const apiKey = envValue('VITE_FIREBASE_API_KEY');
  const authDomain = envValue('VITE_FIREBASE_AUTH_DOMAIN');
  const databaseURL = envValue('VITE_FIREBASE_DATABASE_URL');
  const projectId = envValue('VITE_FIREBASE_PROJECT_ID');
  const appId = envValue('VITE_FIREBASE_APP_ID');
  const emulatorHost = envValue('VITE_FIREBASE_EMULATOR_HOST');
  if (!apiKey || !authDomain || !databaseURL || !projectId || !appId) return null;
  return {
    apiKey,
    authDomain,
    databaseURL,
    projectId,
    appId,
    emulatorHost: emulatorHost || null,
  };
}

export function configSummary(): ConfigSummary {
  const projectId = envValue('VITE_FIREBASE_PROJECT_ID');
  return {
    apiKey: Boolean(envValue('VITE_FIREBASE_API_KEY')),
    authDomain: Boolean(envValue('VITE_FIREBASE_AUTH_DOMAIN')),
    databaseURL: Boolean(envValue('VITE_FIREBASE_DATABASE_URL')),
    projectId: Boolean(projectId),
    appId: Boolean(envValue('VITE_FIREBASE_APP_ID')),
    emulator: Boolean(envValue('VITE_FIREBASE_EMULATOR_HOST')),
    projectIdValue: projectId || null,
  };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) return value as Record<string, unknown>;
  return null;
}

function normalizeSpot(value: unknown): Spot | null {
  const record = asRecord(value);
  if (!record) return null;
  if (typeof record.id !== 'string' || !ID_RE.test(record.id)) return null;
  if (typeof record.name !== 'string' || record.name.trim().length === 0 || record.name.length > 80) return null;
  const spot: Spot = { id: record.id, name: record.name.trim() };
  if (typeof record.short === 'string' && record.short.trim()) spot.short = record.short.trim().slice(0, 12);
  if (typeof record.color === 'string' && /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(record.color)) spot.color = record.color;
  if (typeof record.art === 'string' && record.art.startsWith('/art/') && !record.art.includes('..')) spot.art = record.art;
  return spot;
}

export function normalizeLiveState(raw: unknown): BoardLiveState {
  const record = asRecord(raw);
  const sales: Record<string, SaleFlag> = {};
  const salesRaw = record ? asRecord(record.sales) : null;
  if (salesRaw) {
    for (const [id, value] of Object.entries(salesRaw)) {
      const flag = asRecord(value);
      if (!ID_RE.test(id) || !flag || typeof flag.sold !== 'boolean') continue;
      const updatedAt = typeof flag.updatedAt === 'number' ? flag.updatedAt : 0;
      sales[id] = { sold: flag.sold, updatedAt };
    }
  }

  let spotOverride: Spot[] | null = null;
  const overrideRaw = record?.spotOverride;
  if (Array.isArray(overrideRaw)) {
    spotOverride = overrideRaw.map(normalizeSpot).filter((spot): spot is Spot => Boolean(spot));
  } else {
    const overrideRecord = asRecord(overrideRaw);
    if (overrideRecord) {
      const keys = Object.keys(overrideRecord).sort((a, b) => Number(a) - Number(b));
      const spots = keys.map((key) => normalizeSpot(overrideRecord[key])).filter((spot): spot is Spot => Boolean(spot));
      if (spots.length) spotOverride = spots;
    }
  }
  if (spotOverride && spotOverride.length === 0) spotOverride = null;
  return { sales, spotOverride };
}

let firebaseApp: FirebaseApp | null = null;
let database: Database | null = null;

function databaseOrThrow(): Database {
  if (database) return database;
  const config = readConfig();
  if (!config) throw new Error('Firebase config is missing. Open /setup.');
  if (getApps().length > 0) {
    firebaseApp = getApp();
    database = getDatabase(firebaseApp);
    return database;
  }
  firebaseApp = initializeApp({
    apiKey: config.apiKey,
    authDomain: config.authDomain,
    databaseURL: config.databaseURL,
    projectId: config.projectId,
    appId: config.appId,
  });
  database = getDatabase(firebaseApp);
  if (config.emulatorHost) {
    const [host, portText] = config.emulatorHost.split(':');
    const port = Number(portText);
    if (!host || !Number.isFinite(port)) throw new Error('VITE_FIREBASE_EMULATOR_HOST must look like 127.0.0.1:9000.');
    connectDatabaseEmulator(database, host, port);
  }
  return database;
}

function serializeSpots(spots: Spot[]): Array<Record<string, string>> {
  return spots.map((spot) => {
    const payload: Record<string, string> = { id: spot.id, name: spot.name };
    if (spot.short) payload.short = spot.short;
    if (spot.color) payload.color = spot.color;
    if (spot.art) payload.art = spot.art;
    return payload;
  });
}

function requireBoardId(boardId: string) {
  if (!ID_RE.test(boardId)) throw new Error('Invalid board id.');
}

function requireSpotId(spotId: string) {
  if (!ID_RE.test(spotId)) throw new Error('Invalid spot id.');
}

export function createSyncAdapter(): SyncAdapter {
  return {
    subscribe(boardId, onChange, onError) {
      try {
        requireBoardId(boardId);
        const db = databaseOrThrow();
        return onValue(
          ref(db, `boards/${boardId}`),
          (snapshot) => onChange(normalizeLiveState(snapshot.val())),
          (error) => onError?.(error instanceof Error ? error : new Error('Firebase subscribe failed.')),
        );
      } catch (error) {
        onError?.(error instanceof Error ? error : new Error('Firebase subscribe failed.'));
        return () => undefined;
      }
    },
    async setSold(boardId, spotId, sold) {
      requireBoardId(boardId);
      requireSpotId(spotId);
      const db = databaseOrThrow();
      await set(ref(db, `boards/${boardId}/sales/${spotId}`), {
        sold,
        updatedAt: Date.now(),
      });
    },
    async setSpotOverride(boardId, spots) {
      requireBoardId(boardId);
      const db = databaseOrThrow();
      await set(ref(db, `boards/${boardId}/spotOverride`), spots ? serializeSpots(spots) : null);
    },
    async checkConnection() {
      if (!readConfig()) {
        const summary = configSummary();
        const missing = [
          summary.apiKey ? null : 'VITE_FIREBASE_API_KEY',
          summary.authDomain ? null : 'VITE_FIREBASE_AUTH_DOMAIN',
          summary.databaseURL ? null : 'VITE_FIREBASE_DATABASE_URL',
          summary.projectId ? null : 'VITE_FIREBASE_PROJECT_ID',
          summary.appId ? null : 'VITE_FIREBASE_APP_ID',
        ].filter((item): item is string => Boolean(item));
        return { ok: false, detail: `Missing Firebase config: ${missing.join(', ')}.` };
      }
      try {
        const db = databaseOrThrow();
        await new Promise<void>((resolve, reject) => {
          const timer = setTimeout(() => {
            unsubscribe();
            reject(new Error('Timed out waiting for the Realtime Database socket.'));
          }, 8000);
          const unsubscribe = onValue(
            ref(db, '.info/connected'),
            (snapshot) => {
              if (snapshot.val() === true) {
                clearTimeout(timer);
                unsubscribe();
                resolve();
              }
            },
            (error) => {
              clearTimeout(timer);
              reject(error);
            },
          );
        });
        const id = `ping-${Date.now()}`;
        const healthRef = ref(db, `health/${id}`);
        await set(healthRef, { ok: true, at: Date.now() });
        await new Promise<void>((resolve, reject) => {
          const timer = setTimeout(() => {
            unsubscribe();
            reject(new Error('Timed out reading the health check back.'));
          }, 8000);
          const unsubscribe = onValue(
            healthRef,
            (snapshot) => {
              const value = snapshot.val() as { ok?: boolean } | null;
              if (value?.ok === true) {
                clearTimeout(timer);
                unsubscribe();
                resolve();
              }
            },
            (error) => {
              clearTimeout(timer);
              unsubscribe();
              reject(error);
            },
          );
        });
        await set(healthRef, null);
        return { ok: true, detail: 'Connected. A health write and read succeeded.' };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Connection failed.';
        return { ok: false, detail: message };
      }
    },
  };
}
