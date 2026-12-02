import { useEffect, useState } from 'react';
import { findBoard, loadBoardCatalog } from './boards/load';
import { BoardList } from './pages/BoardList';
import { ControlPage } from './pages/Control';
import { DemoPage } from './pages/Demo';
import { DisplayPage } from './pages/Display';
import { SetupPage } from './pages/Setup';
import { parseRoute, type Route } from './routes';

const catalog = loadBoardCatalog();

function currentRoute(): Route {
  return parseRoute(window.location.pathname, window.location.search);
}

export function App() {
  const [route, setRoute] = useState<Route>(currentRoute);

  useEffect(() => {
    const onPop = () => setRoute(currentRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (route.name === 'setup') return <SetupPage />;
  if (route.name === 'demo') return <DemoPage boardId={route.id} />;
  if (route.name === 'list') return <BoardList boards={catalog.boards} issues={catalog.issues} />;

  if (route.name === 'control' || route.name === 'live') {
    const board = findBoard(catalog.boards, route.id);
    if (!board) {
      return (
        <main className="app-shell narrow">
          <h1>No board named {route.id}</h1>
          <p className="meta">Add boards/{route.id}.json, then reload.</p>
          <a className="button primary" href="/">
            All boards
          </a>
        </main>
      );
    }
    if (route.name === 'control') return <ControlPage board={board} />;
    return <DisplayPage board={board} layout={route.layout} />;
  }

  return (
    <main className="app-shell narrow">
      <h1>That page is not part of Spark</h1>
      <a className="button primary" href="/">
        All boards
      </a>
    </main>
  );
}
