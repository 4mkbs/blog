import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { usePosts } from "../hooks/usePosts";
import { useAuth } from "../context/AuthContext";
import PostFilters from "../components/PostFilters";
import PostCard from "../components/PostCard";
// FeaturedPostCard removed for uniform masonry
import SkeletonCard from "../components/SkeletonCard";

/** Everything, or what the signed-in person follows. */
function FeedTabs({ feed }) {
  return (
    <nav aria-label="কোন লেখা" className="mb-4 px-2 flex gap-6 border-b border-gray-200">
      {[["/", "সব লেখা", !feed], ["/?feed=1", "আপনার ফিড", feed]].map(([to, label, active]) => (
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

  useEffect(() => {
    document.title = searchQuery
      ? `Search: ${searchQuery} - mkbs.media`
      : [category, tag && `#${tag}`, "mkbs.media - Knowledge & Stories"]
          .filter(Boolean)
          .join(" - ");
  }, [searchQuery, category, tag]);

  useEffect(() => {
    // Simple mount animation: reveal items with staggered fade-up whenever posts change
    const els = document.querySelectorAll(".post-grid-item");
    els.forEach((el, i) => {
      // ensure a smooth transition even if CSS wasn't set
      el.style.transition =
        "opacity 420ms cubic-bezier(.2,.9,.2,1), transform 420ms cubic-bezier(.2,.9,.2,1)";
      el.style.transitionDelay = `${i * 45}ms`;
      // trigger the animation (initial styles provided inline below)
      requestAnimationFrame(() => {
        el.style.opacity = "1";
        el.style.transform = "translateY(0) scale(1)";
      });
    });
  }, [posts]);

  if (error && posts.length === 0) {
    return (
      <main className="min-h-screen bg-white">
        <section className="w-full mx-auto px-2 sm:px-3 lg:px-4 py-10">
          <div className="bg-red-50 border border-red-200 rounded-lg p-5 text-center max-w-xl mx-auto">
            <p className="text-red-700 font-medium">Failed to load posts</p>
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
          <div className="grid gap-3 sm:gap-4 md:gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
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
              Search results for "{searchQuery}"
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {total}{" "}
              {total === 1 ? "post" : "posts"} found
            </p>
          </div>
        )}

        {/* No results message */}
        {isFiltered && posts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">
              No posts found matching your search or filters.
            </p>
            <Link
              to="/"
              className="inline-block mt-4 text-blue-600 hover:text-blue-700 underline"
            >
              Show all posts
            </Link>
          </div>
        )}

        {feed && posts.length === 0 && (
          <p className="text-center py-12 text-gray-600">
            এখানে আপনার অনুসরণ করা লেখক ও ট্যাগের লেখা আসবে। কোনো লেখকের নামে ক্লিক করে “অনুসরণ করুন” চাপুন।
          </p>
        )}
        {!feed && !isFiltered && posts.length === 0 && (
          <p className="text-center py-12 text-gray-600 text-lg">
            No posts yet.
          </p>
        )}

        {/* Responsive grid: 2/3/4/5 columns on sm/md/lg/xl.
            Second item (index 1) spans two columns on screens >= sm. */}
        {posts.length > 0 && (
          <div className="grid gap-3 sm:gap-4 md:gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
            {posts.map((post, idx) => {
              const isSecond = idx === 1;
              const desc = String(post.description || "");
              const long = desc.length > 140;

              return (
                <div
                  key={post._id}
                  className={[
                    "post-grid-item rounded-lg overflow-hidden",
                    // make second card span two columns on multi-column layouts
                    isSecond
                      ? "sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2"
                      : "",
                  ].join(" ")}
                  // start invisible and slightly translated; the useEffect above will reveal them
                  style={{
                    opacity: 0,
                    transform: "translateY(8px) scale(0.995)",
                  }}
                >
                  {/* Card container controls min-height to create small/large visual weight
                      and adds a subtle shadow + hover lift for polish */}
                  <div
                    className={[
                      "bg-white shadow-sm hover:shadow-md transition-shadow duration-200 ease-out",
                      long ? "min-h-[220px]" : "min-h-[140px]",
                      // keep content flowing so cards vary naturally if PostCard grows
                      "flex flex-col",
                    ].join(" ")}
                  >
                    <PostCard post={post} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {error && <p className="mt-6 text-center text-sm text-red-600">{error}</p>}
        {hasMore && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={loadMore}
              disabled={loadingMore}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60"
            >
              {loadingMore ? "Loading..." : "Load more"}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
