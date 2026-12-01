# Sync adapter

`src/sync/adapter.ts` is the only file that talks to a backend. The rest of the app calls `createSyncAdapter()`.

## Interface

```ts
export type SaleFlag = { sold: boolean; updatedAt: number };

export type BoardLiveState = {
  sales: Record<string, SaleFlag>;
  spotOverride: Spot[] | null;
};

export interface SyncAdapter {
  subscribe(boardId: string, onChange: (state: BoardLiveState) => void, onError?: (error: Error) => void): () => void;
  setSold(boardId: string, spotId: string, sold: boolean): Promise<void>;
  setSpotOverride(boardId: string, spots: Spot[] | null): Promise<void>;
  checkConnection(): Promise<{ ok: boolean; detail: string }>;
}
```

`subscribe` must push. It returns an unsubscribe function. Do not poll with `setInterval` or a timer loop. The first callback should be the current state, so a refresh can restore sold spots without replaying the SOLD animation. Later callbacks fire when something changes.

`setSold(boardId, spotId, false)` is undo.

`setSpotOverride(boardId, null)` clears an imported list and the board falls back to its JSON file.

`Spot` is `{ id, name, short?, color?, art? }` from `src/types.ts`.

`checkConnection` is what `/setup` runs. It should fail with a short message when configuration is missing, and it must not include secret values in that message.

## Default: Firebase Realtime Database

The default reads `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_DATABASE_URL`, `VITE_FIREBASE_PROJECT_ID`, and `VITE_FIREBASE_APP_ID`. `VITE_FIREBASE_EMULATOR_HOST` (`host:port`) is optional and only for the local emulator.

Paths:

```text
boards/{boardId}/sales/{spotId} = { sold, updatedAt }
boards/{boardId}/spotOverride   = Spot[] | null
health/{id}                     = { ok: true, at }
```

Rules for those paths ship in `firebase.rules.json`.

Practice mode does not use the adapter. It is stored in `localStorage` on the control device (`src/practice.ts`).

## Swap the provider

Keep the exported types and the four methods. Replace the inside of `createSyncAdapter` so it subscribes to your backend and pushes a full `BoardLiveState` on every change. Read that provider’s settings from `VITE_` env vars. Leave the React pages alone.

A swap is done when:

- two browsers on `/b/<id>` and `/live/<id>` see a Sold tap without reloading
- tapping again clears it
- a refresh shows the same sold spots, and the SOLD animation does not replay them
- `/setup` reports a real success and a real failure
- `npm test` and `npm run build` pass
