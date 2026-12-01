import { isHexColor } from '../color';
import { spotsForPreset } from '../presets';
import { LAYOUTS, PRESETS, THEMES, type Board, type Layout, type Preset, type Spot, type Theme } from '../types';

const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const ART_RE = /^\/art\/[A-Za-z0-9/_-]{1,160}\.[A-Za-z0-9]{2,5}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateSpot(raw: unknown, index: number): { spot?: Spot; errors: string[] } {
  const errors: string[] = [];
  if (!isRecord(raw)) return { errors: [`spots[${index}] must be an object.`] };
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (!ID_RE.test(id)) errors.push(`spots[${index}].id must be 1-64 letters, numbers, hyphens, or underscores.`);
  if (!name || name.length > 80) errors.push(`spots[${index}].name must be 1-80 characters.`);
  const spot: Spot = { id, name };
  if (raw.short !== undefined) {
    if (typeof raw.short !== 'string' || raw.short.trim().length < 1 || raw.short.trim().length > 12) {
      errors.push(`spots[${index}].short must be 1-12 characters.`);
    } else {
      spot.short = raw.short.trim();
    }
  }
  if (raw.color !== undefined) {
    if (typeof raw.color !== 'string' || !isHexColor(raw.color.trim())) {
      errors.push(`spots[${index}].color must be a hex color like #E31837.`);
    } else {
      spot.color = raw.color.trim();
    }
  }
  if (raw.art !== undefined) {
    if (typeof raw.art !== 'string' || !ART_RE.test(raw.art.trim()) || raw.art.includes('..')) {
      errors.push(`spots[${index}].art must be a file under /art/, like /art/chaser-gold.svg.`);
    } else {
      spot.art = raw.art.trim();
    }
  }
  return errors.length ? { errors } : { spot, errors };
}

export function validateBoardFile(raw: unknown, fileName: string): { board?: Board; errors: string[] } {
  const errors: string[] = [];
  if (!isRecord(raw)) return { errors: [`${fileName} must be a JSON object.`] };

  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  const stem = fileName.replace(/\.json$/i, '').split('/').pop() ?? fileName;
  if (!ID_RE.test(id)) errors.push('id must be 1-64 letters, numbers, hyphens, or underscores.');
  if (id && stem !== id) errors.push(`id "${id}" must match the file name ${stem}.json.`);
  if (!title || title.length > 80) errors.push('title must be 1-80 characters.');

  const theme = raw.theme;
  const layout = raw.layout;
  const preset = raw.preset;
  if (!THEMES.includes(theme as Theme)) errors.push('theme must be neon, light, or team.');
  if (!LAYOUTS.includes(layout as Layout)) errors.push('layout must be landscape or portrait.');
  if (!PRESETS.includes(preset as Preset)) errors.push('preset must be nfl, nba, mlb, or custom.');

  let spots: Spot[] | undefined;
  if (raw.spots !== undefined) {
    if (!Array.isArray(raw.spots)) {
      errors.push('spots must be an array.');
    } else {
      spots = [];
      const seen = new Set<string>();
      raw.spots.forEach((entry, index) => {
        const result = validateSpot(entry, index);
        errors.push(...result.errors);
        if (result.spot) {
          if (seen.has(result.spot.id)) errors.push(`spots[${index}].id "${result.spot.id}" is duplicated.`);
          seen.add(result.spot.id);
          spots?.push(result.spot);
        }
      });
      if (raw.spots.length === 0) errors.push('spots must include at least one spot.');
    }
  } else if (preset === 'custom') {
    errors.push('custom boards must include a spots array.');
  } else if (PRESETS.includes(preset as Preset) && preset !== 'custom') {
    spots = spotsForPreset(preset as Preset) ?? undefined;
  }

  if (errors.length || !spots) return { errors };
  return {
    errors,
    board: {
      id,
      title,
      theme: theme as Theme,
      layout: layout as Layout,
      preset: preset as Preset,
      spots,
    },
  };
}
