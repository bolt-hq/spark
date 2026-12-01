import type { Board, BoardIssue } from '../types';
import { controlPath, livePath } from '../routes';

export function BoardList({ boards, issues }: { boards: Board[]; issues: BoardIssue[] }) {
  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span>Spark</span>
        </a>
        <span className="top-links">
          <a className="text-link" href="/demo">
            Demo
          </a>
          <a className="text-link" href="/setup">
            Setup check
          </a>
        </span>
      </header>
      <section className="intro">
        <h1>Live boards</h1>
        <p>Open a board to mark spots sold. The OBS link updates live. Boards themselves are JSON files.</p>
      </section>
      {issues.length > 0 && (
        <section className="issues" aria-label="Board file problems">
          {issues.map((issue) => (
            <article key={issue.file}>
              <strong>{issue.file}</strong>
              <ul>
                {issue.errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      )}
      <section className="board-grid">
        {boards.map((board) => (
          <article className="board-card" key={board.id} data-testid={`board-card-${board.id}`}>
            <p className={`theme-pill theme-pill-${board.theme}`}>{board.theme}</p>
            <h2>{board.title}</h2>
            <p className="meta">
              {board.spots.length} spots · {board.preset} · {board.layout}
            </p>
            <div className="card-actions">
              <a className="button primary" href={controlPath(board.id)}>
                Control
              </a>
              <a className="button" href={livePath(board.id)}>
                OBS display
              </a>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
