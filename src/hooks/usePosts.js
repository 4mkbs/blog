import { useCallback, useEffect, useState } from "react";
import { postsAPI } from "../services/api";
import { messageOf } from "../utils/messages";
import { t } from "../utils/i18n";

/**
 * Loads posts page by page. The API does the searching and filtering, so results
 * cover every post and not only the ones already on screen. With `mine` ("all",
 * "published" or "draft") it lists the signed-in person's own posts instead, and
 * `source` can be "feed" or "bookmarks".
 */
export function usePosts({ search = "", category = "", tag = "", author = "", mine = "", source = "all", limit = 12 } = {}) {
  const [state, setState] = useState({ key: null, posts: [], pagination: null, error: null });
  const [loadingMore, setLoadingMore] = useState(false);
  const key = JSON.stringify([search, category, tag, author, mine, source, limit]);

  const fetchPage = useCallback(
    async (page) => {
      if (mine) return (await postsAPI.getAllMine({ status: mine, page, limit })).data;
      if (source === "feed") return (await postsAPI.getFeed({ page, limit })).data;
      if (source === "bookmarks") return (await postsAPI.getBookmarks({ page, limit })).data;
      const params = {
        page,
        limit,
        // axios leaves out undefined values
        search: search.trim() || undefined,
        category: category || undefined,
        tag: tag || undefined,
        author: author || undefined,
      };
      return (await postsAPI.getAll(params)).data;
    },
    [search, category, tag, author, mine, source, limit]
  );

  useEffect(() => {
    let current = true;
    fetchPage(1).then(
      ({ posts, pagination }) => current && setState({ key, posts, pagination, error: null }),
      (err) =>
        current &&
        setState({
          key,
          posts: [],
          pagination: null,
          error: messageOf(err, t("লেখা আনা যায়নি। আবার চেষ্টা করুন।", "Failed to fetch posts from server")),
        })
    );
    return () => {
      current = false;
    };
  }, [fetchPage, key]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const next = await fetchPage(state.pagination.page + 1);
      setState((prev) => {
        if (prev.key !== key) return prev; // the filters changed meanwhile
        const seen = new Set(prev.posts.map((p) => p._id));
        return {
          ...prev,
          posts: [...prev.posts, ...next.posts.filter((p) => !seen.has(p._id))],
          pagination: next.pagination,
          error: null,
        };
      });
    } catch (err) {
      setState((prev) => ({ ...prev, error: messageOf(err, t("আরও লেখা আনা যায়নি। আবার চেষ্টা করুন।", "Failed to load more posts")) }));
    } finally {
      setLoadingMore(false);
    }
  };

  /** Fetch the first page again, for example after a change. */
  const reload = async () => {
    try {
      const { posts, pagination } = await fetchPage(1);
      setState((prev) => (prev.key === key ? { key, posts, pagination, error: null } : prev));
    } catch (err) {
      setState((prev) => ({ ...prev, error: messageOf(err, t("লেখা আনা যায়নি। আবার চেষ্টা করুন।", "Failed to fetch posts from server")) }));
    }
  };

  // Results of the previous search do not count as loaded
  const loading = state.key !== key;
  return {
    posts: loading ? [] : state.posts,
    total: loading ? 0 : state.pagination?.total ?? 0,
    hasMore: !loading && Boolean(state.pagination?.hasNext),
    error: loading ? null : state.error,
    loading,
    loadingMore,
    loadMore,
    reload,
  };
}

/** The names an author can choose from. Empty means that any name is allowed. */
export function useCategoryNames() {
  const [names, setNames] = useState([]);

  useEffect(() => {
    postsAPI.getCategoryNames().then(({ data }) => setNames(data), () => setNames([]));
  }, []);

  return names;
}

export function useCategories() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    postsAPI.getCategories().then(
      ({ data }) => setCategories(data),
      // Posts still work without the category bar
      () => setCategories([])
    );
  }, []);

  return categories;
}

const loadPost = async (slugOrId) => {
  try {
    return (await postsAPI.getBySlug(encodeURIComponent(slugOrId))).data;
  } catch (err) {
    const isId = /^[0-9a-f]{24}$/i.test(slugOrId);
    if (err.response?.status !== 404 || !isId) throw err;
    return (await postsAPI.getById(slugOrId)).data;
  }
};

export function usePost(slugOrId) {
  const [state, setState] = useState({ key: null, post: null, error: null });

  useEffect(() => {
    let current = true;
    loadPost(slugOrId).then(
      (post) => current && setState({ key: slugOrId, post, error: null }),
      (err) =>
        current &&
        setState({ key: slugOrId, post: null, error: messageOf(err, t("লেখাটি আনা যায়নি। আবার চেষ্টা করুন।", "Failed to fetch post")) })
    );
    return () => {
      current = false;
    };
  }, [slugOrId]);

  const loading = state.key !== slugOrId;
  return {
    post: loading ? null : state.post,
    error: loading ? null : state.error,
    loading,
  };
}

export function useRelatedPosts(postId) {
  const [state, setState] = useState({ key: null, posts: [] });

  useEffect(() => {
    if (!postId) return;
    let current = true;
    postsAPI.getRelated(postId).then(
      ({ data }) => current && setState({ key: postId, posts: data }),
      // The section is optional, so the page simply leaves it out
      () => current && setState({ key: postId, posts: [] })
    );
    return () => {
      current = false;
    };
  }, [postId]);

  const loading = state.key !== postId;
  return { posts: loading ? [] : state.posts, loading };
}
