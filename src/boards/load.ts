import { validateBoardFile } from './validate';
import type { Board, BoardIssue } from '../types';

const modules = import.meta.glob('../../boards/*.json', { eager: true }) as Record<string, { default: unknown }>;

export function loadBoardCatalog(): { boards: Board[]; issues: BoardIssue[] } {
  const boards: Board[] = [];
  const issues: BoardIssue[] = [];
  const seen = new Set<string>();

  for (const [path, module] of Object.entries(modules).sort(([a], [b]) => a.localeCompare(b))) {
    const file = path.split('/').pop() ?? path;
    const result = validateBoardFile(module.default, file);
    if (!result.board || result.errors.length) {
      issues.push({ file, errors: result.errors.length ? result.errors : ['Invalid board file.'] });
      continue;
    }
    if (seen.has(result.board.id)) {
      issues.push({ file, errors: [`id "${result.board.id}" is already used by another board.`] });
      continue;
    }
    seen.add(result.board.id);
    boards.push(result.board);
  }

  boards.sort((a, b) => a.title.localeCompare(b.title));
  return { boards, issues };
}

export function findBoard(boards: Board[], id: string): Board | undefined {
  return boards.find((board) => board.id === id);
}
