# Spark

Bolt's free public breaker-board template (Vite + React, Firebase Realtime Database). The current work lives on `cursor/spark-live-board-0220`; `main` is only a README until this branch ships.

## Setup

Follow [docs/setup.md](docs/setup.md). Copy `.env.example` to `.env.local`, set the `VITE_FIREBASE_*` names listed there (never commit values), publish `firebase.rules.json`, then `npm install` and `npm run dev`.

Routes: `/setup`, `/live/<id>` (OBS), `/b/<id>` (phone control), `/demo` (no-login review with timer, play/pause, scrub, and pin notes — those controls must never appear on `/live`).

## Motion and theme

Spark uses **free Motion** (`motion`, `motion/react`), not Motion+. A paid Motion+ key would break public deploys. The board is the neon (dark) look. There is no theme switch. A redesign is queued last and starts only after Joe picks from researched options.

## Joe locks

Standing rules: [`.cursor/rules/joe-locks.mdc`](.cursor/rules/joe-locks.mdc). **Notion is the source of truth:** [Decisions & Locks](https://app.notion.com/p/a42f0d6faa214b10a73fd3d9f6b70ed0).

Nothing merges or installs without Joe's explicit "Go." Feature PRs on this repo target `cursor/spark-live-board-0220` until that branch is the default.
