import { useEffect, useMemo, useState } from 'react';
import { parseSpotList } from '../csv';
import {
  readPracticeMode,
  readPracticeSales,
  readPracticeSpots,
  writePracticeMode,
  writePracticeSales,
  writePracticeSpots,
} from '../practice';
import { livePath } from '../routes';
import { createSyncAdapter, type SaleFlag } from '../sync/adapter';
import type { Board, Spot } from '../types';
import { useLiveBoard } from '../useLiveBoard';

function soldCount(spots: Spot[], sales: Record<string, SaleFlag>): number {
  return spots.filter((spot) => sales[spot.id]?.sold).length;
}

export function ControlPage({ board }: { board: Board }) {
  const live = useLiveBoard(board.id);
  const [practice, setPractice] = useState(() => readPracticeMode(board.id));
  const [practiceSales, setPracticeSales] = useState<Record<string, SaleFlag>>(() => readPracticeSales(board.id));
  const [practiceSpots, setPracticeSpots] = useState<Spot[] | null>(() => readPracticeSpots(board.id));
  const [draft, setDraft] = useState('');
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = `${board.title} · Spark`;
  }, [board.title]);

  const spots = practice ? (practiceSpots ?? board.spots) : (live.state.spotOverride ?? board.spots);
  const sales = practice ? practiceSales : live.state.sales;
  const sold = soldCount(spots, sales);
  const displayUrl = useMemo(() => new URL(livePath(board.id, board.layout), window.location.origin).href, [board.id, board.layout]);

  function switchPractice(next: boolean) {
    setPractice(next);
    writePracticeMode(board.id, next);
    setStatus(next ? 'Practice is on. These toggles stay on this device.' : 'Practice is off. Toggles update the live board.');
  }

  async function toggle(spot: Spot) {
    const nextSold = !sales[spot.id]?.sold;
    const prefix = practice ? 'Practice: ' : '';
    const verb = nextSold ? `${prefix}${spot.name} marked sold` : `${prefix}Sale undone: ${spot.name}`;
    if (practice) {
      const next = {
        ...practiceSales,
        [spot.id]: { sold: nextSold, updatedAt: Date.now() },
      };
      setPracticeSales(next);
      writePracticeSales(board.id, next);
      setStatus(verb);
      return;
    }
    setPendingId(spot.id);
    try {
      await createSyncAdapter().setSold(board.id, spot.id, nextSold);
      setStatus(verb);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not update that spot.');
    } finally {
      setPendingId(null);
    }
  }

  async function applyImport() {
    const parsed = parseSpotList(draft);
    if (parsed.errors.length || parsed.spots.length === 0) {
      setImportMessage(parsed.errors.join(' ') || 'Paste at least one spot.');
      return;
    }
    if (practice) {
      setPracticeSpots(parsed.spots);
      writePracticeSpots(board.id, parsed.spots);
      setImportMessage(`Imported ${parsed.spots.length} practice spots on this device.`);
      return;
    }
    try {
      await createSyncAdapter().setSpotOverride(board.id, parsed.spots);
      setImportMessage(`Imported ${parsed.spots.length} spots to the live board.`);
    } catch (error) {
      setImportMessage(error instanceof Error ? error.message : 'Import failed.');
    }
  }

  async function resetSpots() {
    if (practice) {
      setPracticeSpots(null);
      writePracticeSpots(board.id, null);
      setImportMessage('Practice list reset to the file.');
      return;
    }
    try {
      await createSyncAdapter().setSpotOverride(board.id, null);
      setImportMessage('Live list reset to the file.');
    } catch (error) {
      setImportMessage(error instanceof Error ? error.message : 'Reset failed.');
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(displayUrl);
      setCopied(true);
    } catch {
      setCopied(false);
      setStatus(displayUrl);
    }
  }

  return (
    <main className={`app-shell control ${practice ? 'is-practice' : ''}`}>
      <header className="topbar">
        <a className="brand" href="/">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span>Spark</span>
        </a>
        <a className="text-link" href="/">
          Boards
        </a>
      </header>
      <section className="control-head">
        <div>
          <p className={`theme-pill theme-pill-${board.theme}`}>{board.theme}</p>
          <h1>{board.title}</h1>
          <p className="meta">
            {sold} sold · {spots.length - sold} left
            {live.ready && !practice ? ' · live' : ''}
            {live.error && !practice ? ' · offline' : ''}
          </p>
        </div>
        <div className="control-actions">
          <button
            className={`button ${practice ? 'primary' : ''}`}
            type="button"
            aria-pressed={practice}
            data-testid="practice-toggle"
            onClick={() => switchPractice(!practice)}
          >
            {practice ? 'Practice on' : 'Practice off'}
          </button>
          <button className="button" type="button" onClick={() => void copyLink()}>
            {copied ? 'OBS link copied' : 'Copy OBS link'}
          </button>
          <a className="button" href={livePath(board.id)} target="_blank" rel="noreferrer">
            Open display
          </a>
        </div>
      </section>
      {practice && (
        <p className="banner" role="status">
          Practice mode. Toggles and imports stay in this browser and do not change the OBS board.
        </p>
      )}
      <p className="status-line" role="status" data-testid="control-status">
        {status ?? 'Tap Sold to mark a spot. Tap it again to undo.'}
      </p>
      {live.error && !practice && (
        <p className="banner warn" role="status">
          {live.error} Live toggles need Firebase. Practice mode still works. Check <a href="/setup">/setup</a>.
        </p>
      )}
      <details className="import-box">
        <summary>Import spots (CSV or paste)</summary>
        <p className="meta">One name per line, or id, name, color. Permanent spot lists still live in the board JSON file.</p>
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={'gold, Gold Hit, #D4A017\nsilver, Silver Hit, #C0C6D1'}
          aria-label="Spot list"
          data-testid="import-text"
        />
        <div className="card-actions">
          <button className="button primary" type="button" onClick={() => void applyImport()}>
            Apply import
          </button>
          <button className="button" type="button" onClick={() => void resetSpots()}>
            Reset to file
          </button>
        </div>
        {importMessage && <p className="meta">{importMessage}</p>}
      </details>
      <ul className="spot-list">
        {spots.map((spot) => {
          const isSold = Boolean(sales[spot.id]?.sold);
          return (
            <li key={spot.id} className={isSold ? 'is-sold' : ''} data-testid={`spot-row-${spot.id}`}>
              <div className="spot-name">
                {spot.art && <img src={spot.art} alt="" />}
                {spot.short && <span className="short">{spot.short}</span>}
                <span className="full">{spot.name}</span>
              </div>
              <button
                type="button"
                className={`toggle ${isSold ? 'is-sold' : ''}`}
                aria-pressed={isSold}
                aria-label={isSold ? `Undo sale for ${spot.name}` : `Mark ${spot.name} sold`}
                data-testid={`sold-toggle-${spot.id}`}
                disabled={pendingId === spot.id}
                onClick={() => void toggle(spot)}
              >
                {isSold ? 'Sold' : 'Unsold'}
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
