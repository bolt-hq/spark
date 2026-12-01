import { useEffect, useState } from 'react';
import { configSummary, createSyncAdapter, type ConfigSummary, type ConnectionCheck } from '../sync/adapter';

const fields: Array<{ key: keyof ConfigSummary; label: string }> = [
  { key: 'apiKey', label: 'VITE_FIREBASE_API_KEY' },
  { key: 'authDomain', label: 'VITE_FIREBASE_AUTH_DOMAIN' },
  { key: 'databaseURL', label: 'VITE_FIREBASE_DATABASE_URL' },
  { key: 'projectId', label: 'VITE_FIREBASE_PROJECT_ID' },
  { key: 'appId', label: 'VITE_FIREBASE_APP_ID' },
  { key: 'emulator', label: 'VITE_FIREBASE_EMULATOR_HOST (optional)' },
];

export function SetupPage() {
  const summary = configSummary();
  const [check, setCheck] = useState<ConnectionCheck | null>(null);
  const [running, setRunning] = useState(false);

  async function run() {
    setRunning(true);
    const result = await createSyncAdapter().checkConnection();
    setCheck(result);
    setRunning(false);
  }

  useEffect(() => {
    void run();
  }, []);

  return (
    <main className="app-shell narrow">
      <header className="topbar">
        <a className="brand" href="/">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span>Spark</span>
        </a>
        <a className="text-link" href="/">
          Boards
        </a>
      </header>
      <section className="intro">
        <h1>Setup check</h1>
        <p>Confirms the Firebase env vars are present and that Realtime Database accepts a health write. Values stay on this machine.</p>
      </section>
      <ul className="check-list">
        {fields.map((field) => {
          const ok = Boolean(summary[field.key]);
          return (
            <li key={field.label} data-ok={ok ? 'yes' : field.key === 'emulator' ? 'optional' : 'no'}>
              <span>{ok ? 'Set' : field.key === 'emulator' ? 'Off' : 'Missing'}</span>
              <code>{field.label}</code>
            </li>
          );
        })}
      </ul>
      {summary.projectIdValue && (
        <p className="meta">
          Project id <strong>{summary.projectIdValue}</strong>
          {summary.emulator ? ' · emulator host is set' : ' · cloud database'}
        </p>
      )}
      <section className={`connection ${check?.ok ? 'is-ok' : check ? 'is-bad' : ''}`} data-testid="connection-result">
        <h2>{running && !check ? 'Checking connection…' : check?.ok ? 'Connected' : check ? 'Not connected' : 'Waiting'}</h2>
        <p>{check?.detail ?? 'Running the socket and rules check.'}</p>
        <button className="button primary" type="button" onClick={() => void run()} disabled={running}>
          {running ? 'Checking…' : 'Run check again'}
        </button>
      </section>
    </main>
  );
}
