// ============================================================
// AinReply — useHistory Hook
// ============================================================
import { useState, useEffect, useCallback } from 'react';
import { ReplyHistoryItem } from '../types';
import {
  loadHistory,
  addToHistory,
  toggleFavorite,
  deleteHistoryItem,
  clearHistory,
} from '../utils/storage';

/**
 * Hook for managing the reply history stored in chrome.storage.local.
 */
export function useHistory() {
  const [history, setHistory] = useState<ReplyHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const items = await loadHistory();
    setHistory(items);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = useCallback(
    async (item: ReplyHistoryItem) => {
      await addToHistory(item);
      await refresh();
    },
    [refresh]
  );

  const toggleFav = useCallback(
    async (id: string) => {
      await toggleFavorite(id);
      await refresh();
    },
    [refresh]
  );

  const remove = useCallback(
    async (id: string) => {
      await deleteHistoryItem(id);
      await refresh();
    },
    [refresh]
  );

  const clear = useCallback(async () => {
    await clearHistory();
    await refresh();
  }, [refresh]);

  const favorites = history.filter((item) => item.favorited);

  return { history, favorites, isLoading, add, toggleFav, remove, clear, refresh };
}
