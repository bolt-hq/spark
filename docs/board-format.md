# Board file format

One JSON file in `boards/` is one board. The file name must match `id`.

```json
{
  "id": "nfl-prime",
  "title": "NFL Prime",
  "theme": "neon",
  "layout": "landscape",
  "preset": "nfl"
}
```

| Field | Values |
| --- | --- |
| `id` | 1–64 letters, numbers, hyphens, underscores. Matches the file name. |
| `title` | 1–80 characters. Shown on the control screen and the OBS board. |
| `theme` | `neon` (dark, cyan and magenta), `light` (paper and ink), or `team` (each spot uses its `color`). |
| `layout` | `landscape` or `portrait`. The OBS URL can override it with `?layout=portrait` or `?layout=landscape`. |
| `preset` | `nfl`, `nba`, `mlb`, or `custom`. |
| `spots` | Optional for league presets. Required for `custom`. When present, this list is the board and the preset is not expanded. |

League presets live in `src/presets/nfl.ts`, `nba.ts`, and `mlb.ts` (32, 30, and 30 teams). Each preset spot has `id`, `short`, `name`, and `color`.

## Spot object

```json
{
  "id": "gold",
  "name": "Gold Frame",
  "short": "GOLD",
  "color": "#E2B657",
  "art": "/art/chaser-gold.svg"
}
```

| Field | Required | Notes |
| --- | --- | --- |
| `id` | yes | Stable key for sold state. Same character rules as a board id. Unique inside the board. |
| `name` | yes | 1–80 characters. |
| `short` | no | 1–12 characters. Big label on the OBS tile. Defaults to `name`. |
| `color` | no | `#RGB` or `#RRGGBB`. Used by the `team` theme. Text ink is chosen from the color. |
| `art` | no | A file under `public/art/`, referenced as `/art/your-file.svg` or `.png`. No `..` and no remote URLs. |

Starter files: `boards/nfl-prime.json`, `boards/nba-matinee.json`, `boards/mlb-opening.json`, `boards/friday-chase.json`. Placeholder art is in `public/art/`.

Broken files show their errors on the board list instead of being skipped silently.

## URLs

| Screen | Path |
| --- | --- |
| Board list | `/` |
| Control | `/b/<id>` |
| OBS browser source | `/live/<id>` |
| Setup check | `/setup` |

Sold state is not in the JSON file. It is stored in Realtime Database and comes back after a refresh. Undo is the same Sold button, tapped again.

## CSV / paste import

On the control screen, **Import spots** replaces the live spot list until you press **Reset to file**. The JSON file is not rewritten. Practice mode keeps the import on this device only.

Accepted text:

```text
Gold Frame
Ice Parallel
```

```text
gold, Gold Frame, #E2B657
```

```text
id,name,short,color,art
gold,Gold Frame,GOLD,#E2B657,/art/chaser-gold.svg
```

Without a header: one column is a name, two columns are `id, name`, three are `id, name, color`, and further columns are `id, name, short, color, art`. Lines starting with `#` are ignored. Quote a cell that contains a comma.

## Practice

**Practice** on the control screen stores sold flags and imported spots in `localStorage` for that board. The OBS page never reads them. Leave practice before a real break. The practice switch itself is remembered after a refresh.
