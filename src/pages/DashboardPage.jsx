import { useState } from "react";
import { Link } from "react-router-dom";
import { usePosts } from "../hooks/usePosts";
import { postsAPI } from "../services/api";
import { categoryName, day, number } from "../utils/labels";
import { messageOf } from "../utils/messages";
import { t, useTitle } from "../utils/i18n";

const tabs = () => [
  ["all", t("সব", "All")],
  ["published", t("প্রকাশিত", "Published")],
  ["draft", t("ড্রাফট", "Draft")],
];

const statusLabels = () => ({
  draft: [t("ড্রাফট", "Draft"), "bg-gray-100 text-gray-700"],
  hidden: [t("মডারেটর লুকিয়েছেন", "Hidden by a moderator"), "bg-amber-100 text-amber-800"],
});

export default function DashboardPage() {
  const [status, setStatus] = useState("all");
  const { posts, total, loading, error: loadError, hasMore, loadingMore, loadMore, reload } =
    usePosts({ mine: status });
  const [error, setError] = useState(null);

  useTitle(t("আমার লেখা", "My posts"));

  const remove = async (post) => {
    if (!confirm(t(`"${post.title || "শিরোনামহীন"}" মুছে ফেলবেন? এটি আর ফেরত আনা যাবে না।`, `Delete "${post.title || "Untitled"}"? It cannot be brought back.`))) return;
    setError(null);
    try {
      await postsAPI.delete(post._id);
      await reload();
    } catch (err) {
      setError(messageOf(err));
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="text-2xl font-semibold text-gray-900 mr-auto">
            {t("আমার লেখা", "My posts")}{total > 0 && ` (${number(total)})`}
          </h1>
          <Link to="/stats" className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-100">
            {t("পরিসংখ্যান", "Statistics")}
          </Link>
          <Link to="/write" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            {t("নতুন লেখা", "New post")}
          </Link>
        </div>
        <div className="flex gap-2" role="group" aria-label={t("লেখার ধরন", "Kind of post")}>
          {tabs().map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === status}
              onClick={() => setStatus(value)}
              className={`px-3 py-1 rounded-full text-sm border ${
                value === status
                  ? "bg-blue-600 border-blue-600 text-white"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {(error || loadError) && (
          <p role="alert" className="text-sm text-red-700 bg-red-50 p-4 rounded">{error || loadError}</p>
        )}
        {loading && <p className="text-gray-600">{t("লোড হচ্ছে...", "Loading...")}</p>}
        {!loading && !loadError && posts.length === 0 && (
          <p className="bg-white border border-gray-200 rounded-lg p-8 text-center text-gray-600">
            {t("এখানে এখনো কোনো লেখা নেই।", "There is nothing here yet.")}
          </p>
        )}
        <ul className="space-y-3">
          {posts.map((post) => (
            <li key={post._id} className="bg-white border border-gray-200 rounded-lg p-4 flex flex-wrap items-start gap-4">
              <div className="flex-1 min-w-0 basis-60">
                <h2 className="text-lg font-semibold text-gray-900 break-words">
                  {post.status === "published" || !post.status ? (
                    <Link to={`/post/${post.slug}`} className="hover:underline">{post.title}</Link>
                  ) : (
                    post.title || t("শিরোনামহীন", "Untitled")
                  )}
                </h2>
                {post.excerpt && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{post.excerpt}</p>}
                <p className="flex flex-wrap items-center gap-3 mt-2 text-xs text-gray-600">
                  {statusLabels()[post.status] && (
                    <span className={`px-2 py-1 rounded ${statusLabels()[post.status][1]}`}>{statusLabels()[post.status][0]}</span>
                  )}
                  {post.category && <span>{categoryName(post.category)}</span>}
                  <span>
                    {post.status === "draft"
                      ? t(`শেষ পরিবর্তন ${day(post.updatedAt)}`, `Last changed ${day(post.updatedAt)}`)
                      : day(post.publishedAt ?? post.createdAt)}
                  </span>
                </p>
              </div>
              <div className="flex gap-2 text-sm">
                <Link to={`/write/${post._id}`} className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100">
                  {t("এডিট", "Edit")}
                </Link>
                <button type="button" onClick={() => remove(post)} className="px-3 py-1 text-red-700 border border-red-200 rounded hover:bg-red-50">
                  {t("মুছুন", "Delete")}
                </button>
              </div>
            </li>
          ))}
        </ul>
        {hasMore && (
          <div className="text-center">
            <button type="button" onClick={loadMore} disabled={loadingMore} className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-100 disabled:opacity-60">
              {loadingMore ? t("লোড হচ্ছে...", "Loading...") : t("আরও দেখুন", "Show more")}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
