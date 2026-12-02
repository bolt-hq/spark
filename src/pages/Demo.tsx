import { useEffect, useRef, useState } from 'react';
import { findBoard, loadBoardCatalog } from '../boards/load';
import { formatElapsed, formatNotes, notesKey, type DemoNote } from '../demo';

const catalog = loadBoardCatalog();

function readNotes(boardId: string): DemoNote[] {
  try {
    const raw = localStorage.getItem(notesKey(boardId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DemoNote[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function DemoPage({ boardId }: { boardId?: string }) {
  const board = (boardId && findBoard(catalog.boards, boardId)) || catalog.boards[0];
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [span, setSpan] = useState(30);
  const [draft, setDraft] = useState('');
  const [notes, setNotes] = useState<DemoNote[]>(() => (board ? readNotes(board.id) : []));
  const [copied, setCopied] = useState(false);
  const elapsedRef = useRef(0);
  const runningRef = useRef(false);

  useEffect(() => {
    if (!board) return;
    setNotes(readNotes(board.id));
    setCopied(false);
  }, [board]);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      if (runningRef.current) {
        elapsedRef.current += (now - last) / 1000;
        setElapsed(elapsedRef.current);
        setSpan((current) => Math.max(current, elapsedRef.current));
      }
      last = now;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  function toggle() {
    runningRef.current = !runningRef.current;
    setRunning(runningRef.current);
  }

  function seek(next: number) {
    elapsedRef.current = next;
    setElapsed(next);
    setSpan((current) => Math.max(current, next));
  }

  function pin(text?: string) {
    if (!board) return;
    const note: DemoNote = {
      id: `${Date.now()}-${notes.length}`,
      time: elapsedRef.current,
      text: (text ?? draft).trim() || 'Mark',
    };
    const next = [...notes, note];
    setNotes(next);
    setDraft('');
    localStorage.setItem(notesKey(board.id), JSON.stringify(next));
  }

  async function copyAll() {
    const body = formatNotes(notes);
    try {
      await navigator.clipboard.writeText(body);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (!board) {
    return (
      <main className="app-shell narrow">
        <h1>No boards to demo</h1>
      </main>
    );
  }

  return (
    <main className="demo-page">
      <header className="topbar demo-top">
        <a className="brand" href="/">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span>Spark</span>
        </a>
        <nav className="demo-boards" aria-label="Demo boards">
          {catalog.boards.map((item) => (
            <a key={item.id} href={`/demo/${item.id}`} aria-current={item.id === board.id ? 'page' : undefined}>
              {item.title}
            </a>
          ))}
        </nav>
      </header>
      <section className="demo-controls" aria-label="Demo clock">
        <p className="demo-clock" data-testid="demo-clock">
          {formatElapsed(elapsed)}
        </p>
        <button className="button primary" type="button" onClick={toggle} data-testid="demo-play">
          {running ? 'Pause' : 'Play'}
        </button>
        <input
          className="demo-scrub"
          type="range"
          min={0}
          max={span}
          step={0.01}
          value={Math.min(elapsed, span)}
          aria-label="Scrub time"
          data-testid="demo-scrub"
          onChange={(event) => seek(Number(event.target.value))}
        />
        <form
          className="demo-pin"
          onSubmit={(event) => {
            event.preventDefault();
            pin();
          }}
        >
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Note"
            aria-label="Note text"
          />
          <button className="button" type="submit">
            Pin note
          </button>
        </form>
        <button className="button" type="button" onClick={() => void copyAll()} data-testid="copy-notes">
          {copied ? 'Copied' : 'Copy all notes'}
        </button>
        <p className="meta">Click the board to pin a note at the clock time. These controls stay off the OBS page.</p>
      </section>
      <div className="demo-stage">
        <iframe title={`${board.title} display`} src={`/live/${board.id}`} />
        <button className="demo-stage-hit" type="button" onClick={() => pin()} data-testid="demo-stage">
          Click the board to pin {formatElapsed(elapsed)}
        </button>
      </div>
      <section className="demo-notes" aria-label="Pinned notes">
        {notes.length === 0 ? <p className="meta">No notes yet.</p> : null}
        <ol>
          {notes.map((note) => (
            <li key={note.id}>
              <span>{formatElapsed(note.time)}</span>
              {note.text}
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
