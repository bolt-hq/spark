import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const banned = [/new Audio\b/, /<audio\b/i, /speechSynthesis/, /AudioContext/, /webkitAudioContext/, /\.mp3\b/i, /\.wav\b/i, /\.ogg\b/i];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return [path];
  });
}

test('the app ships no sound and no voice', () => {
  const paths = [...files('src'), ...files('public'), 'index.html'];
  const hits: string[] = [];
  for (const path of paths) {
    if (!/\.(ts|tsx|css|html|svg|json)$/.test(path) || path.endsWith('.test.ts')) continue;
    const text = readFileSync(path, 'utf8');
    for (const pattern of banned) {
      if (pattern.test(text)) hits.push(`${path} matches ${pattern}`);
    }
  }
  expect(hits).toEqual([]);
});
