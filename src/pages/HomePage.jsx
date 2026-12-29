import { Link, useSearchParams } from "react-router-dom";
import { usePosts } from "../hooks/usePosts";
import { useAuth } from "../context/AuthContext";
import PostFilters from "../components/PostFilters";
import PostGrid from "../components/PostGrid";
import { t, useTitle } from "../utils/i18n";
import { categoryName, number, plural } from "../utils/labels";

/** Everything, or what the signed-in person follows. */
function FeedTabs({ feed }) {
  return (
    <nav aria-label={t("কোন লেখা", "Which posts")} className="mb-4 px-2 flex gap-6 border-b border-gray-200">
      {[["/", t("সব লেখা", "All posts"), !feed], ["/?feed=1", t("আপনার ফিড", "Your feed"), feed]].map(([to, label, active]) => (
        <Link key={to} to={to} aria-current={active ? "page" : undefined}
          className={`pb-2 text-sm font-medium border-b-2 ${active ? "border-blue-600 text-blue-700" : "border-transparent text-gray-600 hover:text-gray-900"}`}>
          {label}
        </Link>
      ))}
    </nav>
  );
}

export default function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const tag = searchParams.get("tag") || "";
  const feed = searchParams.has("feed") && Boolean(user);
  const { posts, total, hasMore, loading, loadingMore, loadMore, error } =
    usePosts(feed ? { source: "feed" } : { search: searchQuery, category, tag });

  const shownCategory = category && categoryName(category);
  useTitle(
    searchQuery
      ? t(`খোঁজ: ${searchQuery}`, `Search: ${searchQuery}`)
      : [shownCategory, tag && `#${tag}`].filter(Boolean).join(" - ")
  );

  if (error && posts.length === 0) {
    return (
      <main className="min-h-screen bg-white">
        <section className="w-full mx-auto px-2 sm:px-3 lg:px-4 py-10">
          <div className="bg-red-50 border border-red-200 rounded-lg p-5 text-center max-w-xl mx-auto">
            <p className="text-red-700 font-medium">{t("লেখা আনা যায়নি", "The posts could not be loaded")}</p>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
        </section>
      </main>
    );
  }

  if (loading || (authLoading && searchParams.has("feed"))) {
    return (
      <main className="min-h-screen bg-gray-50">
        <section className="w-full mx-auto px-1 sm:px-2 lg:px-3 py-6">
          {user && <FeedTabs feed={feed} />}
        {!feed && <PostFilters />}
          <PostGrid posts={[]} loading />
        </section>
      </main>
    );
  }

  // Show search results message
  const showSearchMessage = searchQuery.trim() !== "";
  const isFiltered = Boolean(showSearchMessage || category || tag);

  return (
    <main className="bg-gray-50">
      <section className="w-full mx-auto px-1 sm:px-2 lg:px-3 py-6">
        {user && <FeedTabs feed={feed} />}
        {!feed && <PostFilters />}

        {/* Search results header */}
        {showSearchMessage && (
          <div className="mb-6 px-2">
            <h2 className="text-xl font-semibold text-gray-800">
              {t(`“${searchQuery}” এর ফলাফল`, `Search results for “${searchQuery}”`)}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {t(`${number(total)}টি লেখা পাওয়া গেছে`, `${plural(total, "post")} found`)}
            </p>
          </div>
        )}

        {/* No results message */}
        {isFiltered && posts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">
              {t("এমন কোনো লেখা পাওয়া যায়নি।", "No posts match your search or filters.")}
            </p>
            <Link
              to="/"
              className="inline-block mt-4 text-blue-600 hover:text-blue-700 underline"
            >
              {t("সব লেখা দেখুন", "Show all posts")}
            </Link>
          </div>
        )}

        {feed && posts.length === 0 && (
          <p className="text-center py-12 text-gray-600">
            {t(
              "এখানে আপনার অনুসরণ করা লেখক ও ট্যাগের লেখা আসবে। কোনো লেখকের নামে ক্লিক করে “অনুসরণ করুন” চাপুন।",
              "Posts by the authors and tags you follow appear here. Open an author’s page and press “Follow”."
            )}
          </p>
        )}
        {!feed && !isFiltered && posts.length === 0 && (
          <p className="text-center py-12 text-gray-600 text-lg">
            {t("এখনো কোনো লেখা নেই।", "No posts yet.")}
          </p>
        )}

        {posts.length > 0 && <PostGrid posts={posts} />}

        {error && <p className="mt-6 text-center text-sm text-red-600">{error}</p>}
        {hasMore && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={loadMore}
              disabled={loadingMore}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60"
            >
              {loadingMore ? t("লোড হচ্ছে...", "Loading...") : t("আরও দেখুন", "Show more")}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
