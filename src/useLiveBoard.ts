import { useEffect, useState } from 'react';
import { createSyncAdapter, type BoardLiveState } from './sync/adapter';

const empty: BoardLiveState = { sales: {}, spotOverride: null };

export function useLiveBoard(boardId: string) {
  const [state, setState] = useState<BoardLiveState>(empty);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setReady(false);
    setError(null);
    const adapter = createSyncAdapter();
    return adapter.subscribe(
      boardId,
      (next) => {
        setState(next);
        setReady(true);
        setError(null);
      },
      (err) => {
        setError(err.message);
      },
    );
  }, [boardId]);

  return { state, ready, error };
}
