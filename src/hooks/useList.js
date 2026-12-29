import { useCallback, useEffect, useState } from "react";
import { messageOf } from "../utils/messages";

/**
 * Loads a list page by page. `fetchPage(page)` must be stable (useCallback) and
 * return { items, pagination }. A new `fetchPage` starts a new list.
 */
export function useList(fetchPage) {
  const [state, setState] = useState({ source: null, items: [], pagination: null, extra: {}, error: null });
  const [loadingMore, setLoadingMore] = useState(false);

  const load = useCallback(
    async (page) => {
      try {
        const { items, pagination, ...extra } = await fetchPage(page);
        setState((prev) => {
          // An answer for an older list may arrive late
          if (page > 1 && prev.source !== fetchPage) return prev;
          const earlier = page > 1 ? prev.items : [];
          const seen = new Set(earlier.map((item) => item._id));
          return {
            source: fetchPage,
            items: [...earlier, ...items.filter((item) => !seen.has(item._id))],
            pagination,
            extra,
            error: null,
          };
        });
      } catch (err) {
        setState((prev) => ({
          ...(prev.source === fetchPage ? prev : { items: [], pagination: null, extra: {} }),
          source: fetchPage,
          error: messageOf(err),
        }));
      }
    },
    [fetchPage]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  const loadMore = async () => {
    setLoadingMore(true);
    await load(state.pagination.page + 1);
    setLoadingMore(false);
  };

  const loading = state.source !== fetchPage;
  return {
    items: loading ? [] : state.items,
    extra: loading ? {} : state.extra,
    total: loading ? 0 : (state.pagination?.total ?? 0),
    error: loading ? null : state.error,
    hasMore: !loading && Boolean(state.pagination?.hasNext),
    loading,
    loadingMore,
    loadMore,
    reload: useCallback(() => load(1), [load]),
  };
}
