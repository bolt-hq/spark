import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

test('database rules deny by default and only open sale, import, and health paths', () => {
  const rules = JSON.parse(readFileSync('firebase.rules.json', 'utf8')) as {
    rules: {
      '.read': boolean;
      '.write': boolean;
      boards: { $boardId: { sales: unknown; spotOverride: unknown } };
      health: unknown;
    };
  };
  expect(rules.rules['.read']).toBe(false);
  expect(rules.rules['.write']).toBe(false);
  expect(JSON.stringify(rules.rules.boards.$boardId.sales)).toMatch(/sold/);
  expect(JSON.stringify(rules.rules.boards.$boardId.spotOverride)).toMatch(/name/);
  expect(JSON.stringify(rules.rules.health)).toMatch(/ok/);
  const text = readFileSync('firebase.rules.json', 'utf8');
  expect(text).not.toMatch(/"\.read": true/);
  expect(text).not.toMatch(/"\.write": true/);
});
