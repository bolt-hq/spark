# Set up Spark

Paste this once. The agent creates the free Firebase database, deploys the site, and stops for the browser sign-in.

```text
Set up Spark for me from https://github.com/bolt-hq/spark. Read docs/setup.md and firebase.json. Create a free Firebase project, create a Realtime Database, and publish firebase.rules.json. Do not enable Auth or Storage, and do not add a server. Put the five VITE_FIREBASE_* values in the host environment, never in git, and never print them. Deploy the site. Open /setup and stop when it says Connected. Then give me two links only: the OBS browser source /live/nfl-prime at 1920x1080, and the phone control /b/nfl-prime. Tell me to keep the phone link off stream. When a browser opens for Firebase or Vercel, stop and let me sign in. That is the only step I will do.
```

# Customize Spark with an AI agent

Spark has no editor. A board is a JSON file, art is a file in `public/art/`, and the live sold flags move through one sync adapter. That is a good job for an agent: the contract is small, the files are plain, and a bad edit shows up on the board list as an error instead of a half-saved form.

Point the agent at this repo and tell it to read `docs/board-format.md` before it writes anything. The prompts below are meant to be pasted as-is. Fill in the bracketed bits.

## Create a board

```text
Read docs/board-format.md and src/presets/nfl.ts. Add boards/sunday-mixer.json for a board titled "Sunday Mixer". Use id sunday-mixer, layout landscape, and preset nfl. Do not copy all 32 teams into the file; omit spots so the preset expands. Do not add a settings screen. Run npm test.
```

A smaller break is the same prompt with one extra line: "Include a spots array of these team ids only, copied from the NFL preset with their name and short: KC, BUF, PHI, SF, DAL, BAL, DET, GB."

For a board that is not a league, set `"preset": "custom"` and list every spot. Custom boards without `spots` fail validation on purpose.

## Edit spots

```text
Read docs/board-format.md. In boards/sunday-mixer.json, replace the full-league preset with a spots array of 10 spots. Keep ids stable if a spot already exists, because sold state in Firebase is keyed by id. Names under 80 characters, short labels under 12. Do not build an editing UI. Run npm test.
```

Renaming a spot is safe. Changing its `id` orphans the old sold flag and starts the new id as unsold. Say that out loud in the prompt when a break is already in progress: "Do not change existing ids."

To drop an imported list that is covering the file, you do not need the agent. On the control screen, use Reset to file. The import never rewrites JSON.

## Add art

```text
Read the artwork section of docs/blog-post-draft.md and docs/board-format.md. I will put PNG files in public/art/sunday-mixer/, named exactly as the spot id plus .png (for example kc.png). Update only those spots' art fields to /art/sunday-mixer/kc.png. Do not hotlink images. Do not add sound. Run npm test.
```

The OBS page shows `art` above the short name when it is set. If a file is missing, the tile shows a broken image, so ask the agent to only reference files that exist.

## Swap the sync provider

```text
Read docs/sync-adapter.md. Replace the Firebase implementation inside src/sync/adapter.ts with <Supabase realtime | Upstash | Ably | my backend>. Keep the exported SyncAdapter type, BoardLiveState, SaleFlag, and the methods subscribe, setSold, setSpotOverride, and checkConnection. subscribe must push the whole BoardLiveState and must not poll. Read secrets only from VITE_ env vars. Do not print those values in the setup check. Leave the React pages as they are. Update docs/setup.md so it matches the new provider, and keep firebase.rules.json only if Firebase is still a supported option. Run npm test and npm run build.
```

Practice mode is local on purpose. Do not fold it into the adapter.

## What to say in every prompt

Add this line when the agent is eager to "improve" the product:

```text
Do not add an account system, a spot editor, sound, voice, or a new page. The screens are the board list, the control screen, the OBS display, and /setup.
```

The SOLD animation is silent. There is no audio element and no speech. If a spot is already sold when the display loads, the stamp is there and the animation does not replay. Undo is toggling that spot back to unsold.

## Artwork

Generate the pictures outside the repo, then drop the files into `public/art/`. The agent only wires paths.

### Prompt tips for Midjourney and Krea

- Ask for a single object, centered, on a flat background. "One gold picture frame, centered, no text, no letters, plain background."
- Keep the same sentence structure for every spot so the set feels like one break. Change only the object and the color.
- Prefer a square frame. `--ar 1:1` in Midjourney. In Krea, set the aspect to square before you generate.
- Ban words you do not want painted into the art: "no text, no watermark, no border, no hands, no card layout."
- Generate the whole set in one sitting with the same style words, for example "soft studio light, simple shapes, bold color, graphic, not a photograph of a room."
- If a result is busy, run a variation that says "fewer details, larger subject, more empty space around it" instead of starting from a new idea.

### Clean cutouts

- Remove the background so the tile color can show around the object. Midjourney's background removal or Krea's background removal both work. A flat chroma color (pure green or pure magenta) is easier to knock out than a photograph of a desk.
- Trim to the object, then leave a margin of about 8% so the subject is not touching the edge of the file.
- Export PNG with transparency, about 800×800. SVG is fine for flat marks you draw yourself. The starter pack in `public/art/` is SVG placeholders you can replace.
- Check the cutout on a near-black neon tile. Hairline halos show up against dark fills.

### Consistent framing

- Same canvas size for every spot.
- Same camera distance: if one object fills 70% of the square, they all should.
- Same light direction. Pick "light from the upper left" once and repeat it.
- Same crop. Centered. No rotated shots mixed with straight-on shots unless the whole set is rotated.
- View the files as a grid, the way the OBS board will, before you assign them. One glossy render next to seven flat icons will look like a mistake on stream.

### File naming

```text
public/art/<board-id>/<spot-id>.png
```

Examples: `public/art/sunday-mixer/kc.png`, `public/art/friday-chase/gold.png`.

The JSON field is the public path, with a leading slash and no `public` in it: `/art/sunday-mixer/kc.png`.

Match the spot `id` exactly, including hyphens. Do not use spaces. Do not number files `image-1.png` and then try to remember which team that was. One extension is enough (`.png` or `.svg`).

### A prompt for a custom Marvel or Disney chaser board

Use this when the break is a character chase rather than a team grid. You are responsible for the rights to anything you put on a public stream. These words ask for an original illustration in that neighborhood, not an official logo.

```text
Square 1:1 chaser icon of an original caped hero, full figure, centered, facing forward, feet and head fully in frame, thick clean shapes, flat cel color, one accent color of crimson, plain flat background, no text, no logo, no watermark, no border, same camera distance as a product icon, even margin around the figure.
```

Run it once per spot and change only the character description and the accent color: "original inventor in a red-and-gold suit", "original archer in forest green", "original ice queen in silver and blue". Keep "full figure, centered, plain flat background, no text" in every prompt so the board still lines up.

For a mouse-eared fairy-tale set, same skeleton:

```text
Square 1:1 chaser icon of an original storybook heroine with a simple round-eared silhouette, full figure, centered, facing forward, thick clean shapes, flat cel color, one accent color of royal blue, plain flat background, no text, no logo, no watermark, no castle logo, same camera distance as a product icon.
```

After the images are cut out and named with the spot ids, paste the "Add art" prompt above and let the agent update the board file.
