import { useCallback, useEffect, useState } from 'react';
import { clearHistory, getHistory, markRollOpened, saveRoll, uniquePlacesThisMonth } from '@/services/storage';
import { HistoryEntry } from '@/types';

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [uniqueThisMonth, setUniqueThisMonth] = useState(0);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [list, count] = await Promise.all([getHistory(50), uniquePlacesThisMonth()]);
      setHistory(list);
      setUniqueThisMonth(count);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const log = useCallback(
    async (entry: { placeId: string; name: string; cravings: string[] }) => {
      await saveRoll({
        placeId: entry.placeId,
        name: entry.name,
        rolledAt: Date.now(),
        cravings: entry.cravings,
      });
      await refresh();
    },
    [refresh]
  );

  const markOpened = useCallback(
    async (placeId: string, rolledAt: number) => {
      await markRollOpened(placeId, rolledAt);
      await refresh();
    },
    [refresh]
  );

  const clear = useCallback(async () => {
    await clearHistory();
    await refresh();
  }, [refresh]);

  return { history, uniqueThisMonth, loading, log, markOpened, clear, refresh };
}
