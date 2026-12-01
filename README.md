# Spark

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbolt-hq%2Fspark&env=VITE_FIREBASE_API_KEY,VITE_FIREBASE_AUTH_DOMAIN,VITE_FIREBASE_DATABASE_URL,VITE_FIREBASE_PROJECT_ID,VITE_FIREBASE_APP_ID&envDescription=Firebase%20Realtime%20Database%20web%20config&envLink=https%3A%2F%2Fgithub.com%2Fbolt-hq%2Fspark%2Fblob%2Fmain%2Fdocs%2Fsetup.md&project-name=spark)

**Netlify:** import this repo, set the `VITE_FIREBASE_*` variables, build `npm run build`, and publish `dist`.

**Cloudflare Pages:** connect the repo with the same build command, output directory `dist`, and env vars.

Spark is a free, open-source live board for Whatnot card breakers, by Bolt. It is a static Vite + React site. Sold and unsold state syncs through Firebase Realtime Database on the Spark (free) plan. There is no server and no editing screen: you, or your AI agent, edit `boards/*.json` and `public/art/`.

## Run a break

1. Deploy, or run `npm install` and `npm run dev` after copying `.env.example` to `.env.local`.
2. Publish `firebase.rules.json` to your Realtime Database. Steps are in [docs/setup.md](docs/setup.md).
3. Open `/setup` and confirm the connection check passes.
4. In OBS, add a browser source pointed at `/live/<board-id>` (for example `/live/nfl-prime`). Add `?layout=portrait` when the source is vertical.
5. On your phone, open `/b/<board-id>` and tap **Sold**. Tap the same spot again to undo.

The board list is `/`. Starter boards are NFL Prime (neon), NBA Matinee (light), MLB Opening (team colors), and Friday Chase (custom spots, portrait).

`/demo` is a no-login review page. Press play, and the clock runs in seconds to the hundredth (`12.34`). Pause it, or drag the scrub bar. Click the board to pin a note at that time, then use **Copy all notes**. Notes stay in this browser. The OBS route `/live/<id>` does not include the clock, the scrub bar, or the notes.

## Boards, themes, presets

Each file in `boards/` is one board. Presets are `nfl` (32), `nba` (30), `mlb` (30), and `custom`. Themes are `neon`, `light`, and `team`. Layouts are `landscape` and `portrait`. The file format, including CSV import, is in [docs/board-format.md](docs/board-format.md). A blog-style walkthrough with copy-paste agent prompts is in [docs/blog-post-draft.md](docs/blog-post-draft.md).

The control screen is built for a phone. **Practice** toggles spots in this browser only, so the OBS view does not change. Refreshing restores live sales from Firebase and practice sales from this device. **Import spots** accepts a CSV or a pasted name list and pushes it to the live board; **Reset to file** returns to the JSON. Permanent edits still belong in the file.

Placeholder art lives in `public/art/`.

## Sync

The only sync code is `src/sync/adapter.ts`. It subscribes with Firebase `onValue` (push, not polling). The interface is documented in [docs/sync-adapter.md](docs/sync-adapter.md) so you can swap in Supabase, Upstash, Ably, or anything else that can push.

## Updates

When you want newer template commits without losing your boards, follow [docs/updates.md](docs/updates.md).

## Scripts

```bash
npm install
npm run dev
npm test
npm run build
```

Whatnot auto-detect, which marks a spot sold from the sale feed, is a Bolt paid upgrade and is not part of this free template.

Licensed under MIT. See [LICENSE](LICENSE).
