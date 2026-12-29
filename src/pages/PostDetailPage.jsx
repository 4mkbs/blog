import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Avatar from "../components/Avatar";
import Comments from "../components/Comments";
import FollowButton from "../components/FollowButton";
import Reactions from "../components/Reactions";
import ReportButton from "../components/ReportButton";
import { useAuth } from "../context/AuthContext";
import { postsAPI } from "../services/api";
import { articleOf, readingMinutes } from "../utils/article";
import { categoryName, day, number } from "../utils/labels";
import { usePost, useRelatedPosts } from "../hooks/usePosts";
import { PLACEHOLDER_IMAGE, showPlaceholder } from "../utils/image";
import RelatedPosts from "../components/RelatedPosts";
import { t, useTitle } from "../utils/i18n";

const SHARE_LINKS = [
  ["Twitter", "https://twitter.com/intent/tweet?url="],
  ["Facebook", "https://www.facebook.com/sharer/sharer.php?u="],
  ["LinkedIn", "https://www.linkedin.com/sharing/share-offsite/?url="],
];

/** Counts one visit per tab. The API leaves out the author's own. */
const countView = (id) => {
  const key = `viewed:${id}`;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, "1");
  postsAPI.addView(id).catch(() => sessionStorage.removeItem(key));
};

function Series({ post }) {
  const [parts, setParts] = useState([]);
  useEffect(() => {
    if (!post.series) return;
    let current = true;
    postsAPI.getSeries(post._id).then(({ data }) => current && setParts(data), () => {});
    return () => {
      current = false;
    };
  }, [post._id, post.series]);

  if (parts.length < 2) return null;
  return (
    <nav aria-label={t("সিরিজ", "Series")} className="mb-8 p-4 border border-gray-200 rounded-lg bg-gray-50 text-sm">
      <p className="font-semibold text-gray-900 mb-2">{t("সিরিজ", "Series")}: {post.series}</p>
      <ol className="list-decimal pl-5 space-y-1">
        {parts.map(({ _id, slug, title }) => (
          <li key={_id}>
            {_id === post._id ? <span aria-current="page" className="font-medium text-gray-900">{title}</span> : <Link to={`/post/${slug}`} className="text-blue-700 hover:underline">{title}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function PostDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const { slug } = useParams();
  const { post, loading, error } = usePost(slug);
  const { posts: relatedPosts, loading: relatedLoading } = useRelatedPosts(
    post?._id
  );

  useTitle(post?.title);
  useEffect(() => {
    // A link to a section or the comments goes there once the article is in place
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [post]);

  const article = useMemo(() => articleOf(post?.content), [post]);

  // Waits for the sign-in, so that authors are recognised
  useEffect(() => {
    if (post && !authLoading) countView(post._id);
  }, [post, authLoading]);

  if (loading) {
    return (
      <div className="container-wrapper py-12">
        <div className="max-w-4xl mx-auto space-y-4 animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/4" />
          <div className="h-12 bg-gray-300 rounded w-3/4" />
          <div className="aspect-video bg-gray-300 rounded-xl" />
          <div className="space-y-2">
            <div className="h-4 bg-gray-300 rounded" />
            <div className="h-4 bg-gray-300 rounded" />
            <div className="h-4 bg-gray-300 rounded w-5/6" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container-wrapper py-12">
        <div className="max-w-2xl mx-auto bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-red-700 mb-2">
            {t("লেখাটি পাওয়া যায়নি", "This post could not be found")}
          </h2>
          <p className="text-red-600 mb-4">
            {error}
          </p>
          <Link
            to="/"
            className="inline-block px-6 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-500 transition"
          >
            {t("প্রথম পাতায় যান", "Go to the home page")}
          </Link>
        </div>
      </div>
    );
  }

  const { title, coverImage, category, tags, author } = post;
  const date = post.publishedAt ?? post.createdAt;

  return (
    <main className="bg-gray-50">
      {/* Article Header */}
      <article className="py-8 md:py-12">
        <div className="bg-white container-wrapper max-w-4xl border border-gray-200 p-6 rounded-lg shadow-sm">
          {/* Breadcrumb */}
          <nav className="mb-4 text-sm text-gray-500">
            <Link to="/" className="hover:text-brand-600">
              {t("প্রথম পাতা", "Home")}
            </Link>
            {category && (
              <>
                <span className="mx-2">/</span>
                <Link
                  to={`/?category=${encodeURIComponent(category)}`}
                  className="text-gray-700 hover:text-brand-600"
                >
                  {categoryName(category)}
                </Link>
              </>
            )}
          </nav>

          {/* Category Badge */}
          {category && (
            <div className="mb-4">
              <span className="badge text-sm">{categoryName(category)}</span>
            </div>
          )}

          {/* Title */}
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 leading-tight">
            {title}
          </h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 mb-8 pb-8 border-b border-gray-200">
            <Avatar person={author} />
            <div>
              {author ? (
                <Link to={`/author/${author._id}`} className="font-medium text-gray-900 hover:underline">{author.name}</Link>
              ) : (
                <p className="font-medium text-gray-900">{t("অজানা লেখক", "Unknown author")}</p>
              )}
              <p className="text-xs">
                <time dateTime={date}>{day(date)}</time> · {number(readingMinutes(post.content))} {t("মিনিটের পড়া", "min read")}
              </p>
            </div>
            {author && <FollowButton key={author._id} type="author" target={author._id} />}
            {author && user?._id === author._id && (
              <Link to={`/write/${post._id}`} className="ml-auto px-3 py-1 border border-gray-300 rounded hover:bg-gray-100">{t("এডিট", "Edit")}</Link>
            )}
          </div>

          {/* Cover Image */}
          <div className="mb-8 rounded-xl overflow-hidden">
            <img
              src={coverImage || PLACEHOLDER_IMAGE}
              alt={title}
              onError={showPlaceholder}
              className="w-full h-auto"
            />
          </div>

          <Series post={post} />
          {article.headings.length > 0 && (
            <nav aria-label={t("সূচিপত্র", "Contents")} className="mb-8 p-4 border border-gray-200 rounded-lg text-sm">
              <p className="font-semibold text-gray-900 mb-2">{t("সূচিপত্র", "Contents")}</p>
              <ul className="space-y-1">
                {article.headings.map(({ id, text, sub }) => (
                  <li key={id} className={sub ? "pl-4" : ""}><a href={`#${id}`} className="text-blue-700 hover:underline">{text}</a></li>
                ))}
              </ul>
            </nav>
          )}

          {/* Content */}
          <div className="prose max-w-none break-words">
            <div
              dangerouslySetInnerHTML={{
                __html: article.html,
              }}
            />
          </div>

          {/* Tags */}
          {tags && tags.length > 0 && (
            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="flex flex-wrap gap-2">
                {tags.map((tag, idx) => (
                  <Link
                    key={idx}
                    to={`/?tag=${encodeURIComponent(tag)}`}
                    className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 pt-8 border-t border-gray-200 flex flex-wrap items-center justify-between gap-4">
            <Reactions postId={post._id} />
            {user?._id !== author?._id && <ReportButton type="Post" target={post._id} />}
          </div>

          {/* Share Section */}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <span className="text-sm font-medium text-gray-700">{t("শেয়ার:", "Share:")}</span>
            <div className="flex flex-wrap gap-2">
              {SHARE_LINKS.map(([platform, link]) => (
                <a
                  key={platform}
                  href={
                    link + encodeURIComponent(window.location.origin + window.location.pathname)
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                  aria-label={t(`${platform} এ শেয়ার`, `Share on ${platform}`)}
                >
                  {platform}
                </a>
              ))}
            </div>
          </div>
        </div>
      </article>

      <Comments key={post._id} postId={post._id} />

      {/* Related Posts */}
      <RelatedPosts posts={relatedPosts} loading={relatedLoading} />
    </main>
  );
}
