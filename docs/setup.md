# Firebase setup

Spark uses Firebase Realtime Database on the free Spark plan. The static site reads and writes sold flags. It does not use Auth, Storage, or a custom server.

## 1. Create the database

1. In the [Firebase console](https://console.firebase.google.com/), create a project.
2. Build > Realtime Database > Create Database. Pick a region. You can start in locked mode; you will replace the rules in the next step.
3. Project settings > General > Your apps > Web, and register an app. Copy the config.

## 2. Env vars

Set these in `.env.local` for local dev, and in your host’s environment for production. Vite only exposes variables that start with `VITE_`.

| Name | Where it comes from |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_DATABASE_URL` | `databaseURL` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_APP_ID` | `appId` |

Do not commit `.env` or `.env.local`. `.env.example` lists the names with empty values.

Redeploy the site after changing them. Vite bakes them in at build time.

## 3. Publish the rules

`firebase.rules.json` is the whole ruleset. It denies every read and write, then allows only:

- read of `boards/{boardId}`
- write of `boards/{boardId}/sales/{spotId}` as `{ sold: boolean, updatedAt: number }`
- write of `boards/{boardId}/spotOverride` as a list of spots (`id`, `name`, optional `short`, `color`, `art`)
- read and write of `health/{id}` as `{ ok: true, at: number }`, used by `/setup`

Nothing else can be stored. A static site cannot keep a write password hidden, so anyone who can open the control URL can toggle sales. Put `/live/...` in OBS. Keep `/b/...` off stream.

Publish the file with the CLI (from this repo, so `firebase.json` points at the rules file):

```bash
npx firebase-tools deploy --only database --project YOUR_PROJECT_ID
```

Or paste the contents of `firebase.rules.json` into the Realtime Database rules tab and publish.

## 4. Check

Open `/setup` on the deployed site. Every required variable should say Set, and the connection card should say Connected. The page never prints the key or the database URL.

## Local emulator

The emulator is optional and is still Realtime Database, not a second backend.

```bash
npx firebase-tools emulators:start --only database --project spark-demo
```

`.env.local` for that session:

```bash
VITE_FIREBASE_API_KEY=demo
VITE_FIREBASE_AUTH_DOMAIN=demo.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://spark-demo-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=spark-demo
VITE_FIREBASE_APP_ID=demo
VITE_FIREBASE_EMULATOR_HOST=127.0.0.1:9000
```

The CLI loads your rules onto the `{projectId}-default-rtdb` instance, so `VITE_FIREBASE_DATABASE_URL` should use that host while you are on the emulator. `VITE_FIREBASE_EMULATOR_HOST` tells the adapter to call `connectDatabaseEmulator`. Leave the emulator variable empty in production, and use the `databaseURL` from the Firebase console there.
