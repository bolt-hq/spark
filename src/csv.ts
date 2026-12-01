import { isHexColor } from './color';
import type { Spot } from './types';

const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

export function slugId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return slug || 'spot';
}

export function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (quoted) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',' || char === '\t') {
      cells.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
}

function uniqueId(base: string, used: Set<string>): string {
  let id = base.slice(0, 64);
  if (!used.has(id)) {
    used.add(id);
    return id;
  }
  let n = 2;
  while (used.has(`${id.slice(0, 60)}-${n}`)) n += 1;
  const next = `${id.slice(0, 60)}-${n}`;
  used.add(next);
  return next;
}

export function parseSpotList(text: string): { spots: Spot[]; errors: string[] } {
  const errors: string[] = [];
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));
  if (lines.length === 0) return { spots: [], errors: ['Paste at least one spot.'] };

  const table = lines.map(parseCsvLine);
  const headerCells = table[0].map((cell) => cell.toLowerCase());
  const headerNames = ['id', 'name', 'short', 'color', 'art'];
  const hasHeader = headerCells.includes('name') && headerCells.every((cell) => headerNames.includes(cell));
  const rows = hasHeader ? table.slice(1) : table;
  const indexOf = (key: string) => (hasHeader ? headerCells.indexOf(key) : -1);

  const used = new Set<string>();
  const spots: Spot[] = [];

  rows.forEach((cells, rowIndex) => {
    const lineNo = hasHeader ? rowIndex + 2 : rowIndex + 1;
    const pick = (key: string, fallback: number) => {
      const index = hasHeader ? indexOf(key) : fallback;
      if (index < 0 || index >= cells.length) return '';
      return cells[index];
    };

    let id = '';
    let name = '';
    let short = '';
    let color = '';
    let art = '';

    if (hasHeader) {
      id = pick('id', -1);
      name = pick('name', -1);
      short = pick('short', -1);
      color = pick('color', -1);
      art = pick('art', -1);
    } else if (cells.length === 1) {
      name = cells[0];
    } else if (cells.length === 2) {
      id = cells[0];
      name = cells[1];
    } else if (cells.length === 3) {
      id = cells[0];
      name = cells[1];
      color = cells[2];
    } else {
      id = cells[0];
      name = cells[1];
      short = cells[2] ?? '';
      color = cells[3] ?? '';
      art = cells[4] ?? '';
    }

    if (!name) {
      errors.push(`Line ${lineNo}: missing name.`);
      return;
    }
    if (name.length > 80) {
      errors.push(`Line ${lineNo}: name is longer than 80 characters.`);
      return;
    }
    if (!id) id = slugId(name);
    if (!ID_RE.test(id)) {
      errors.push(`Line ${lineNo}: id "${id}" must be 1-64 letters, numbers, hyphens, or underscores.`);
      return;
    }
    id = uniqueId(id, used);
    const spot: Spot = { id, name };
    if (short) {
      if (short.length > 12) {
        errors.push(`Line ${lineNo}: short name is longer than 12 characters.`);
        return;
      }
      spot.short = short;
    }
    if (color) {
      if (!isHexColor(color)) {
        errors.push(`Line ${lineNo}: color must look like #C8102E.`);
        return;
      }
      spot.color = color;
    }
    if (art) {
      if (!art.startsWith('/art/') || art.includes('..')) {
        errors.push(`Line ${lineNo}: art must be a /art/ path inside this project.`);
        return;
      }
      spot.art = art;
    }
    spots.push(spot);
  });

  if (spots.length === 0 && errors.length === 0) errors.push('Paste at least one spot.');
  return { spots, errors };
}
