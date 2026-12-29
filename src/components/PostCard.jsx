import { Link } from "react-router-dom";
import { readingMinutes } from "../utils/article";
import { t } from "../utils/i18n";
import { PLACEHOLDER_IMAGE, showPlaceholder } from "../utils/image";
import { categoryName, day, number } from "../utils/labels";

/**
 * Picture on top, text below. The text takes the height it needs and the picture
 * fills the rest, so every size of card is full. `wide` and `tall` cards show more text.
 */
export default function PostCard({ post, style, wide, tall }) {
  const { _id, slug, title, excerpt, coverImage, category, author } = post;
  const date = post.publishedAt ?? post.createdAt;
  const minutes = readingMinutes(post.content);

  return (
    <article style={style} className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow duration-200 hover:shadow-lg">
      <Link
        to={`/post/${slug || _id}`}
        className="flex h-full flex-col rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-blue-400"
      >
        <div className="relative min-h-0 flex-1 overflow-hidden bg-gray-100">
          <img
            src={coverImage || PLACEHOLDER_IMAGE}
            alt=""
            onError={showPlaceholder}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span className="absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate rounded-full bg-black/60 px-2.5 py-1 text-xs text-white">
            {category ? categoryName(category) : t("লেখা", "Post")}
          </span>
        </div>
        <div className="shrink-0 space-y-1.5 p-3 sm:px-4">
          <h3 className={`font-semibold leading-snug text-gray-900 break-words ${wide && tall ? "text-lg sm:text-2xl line-clamp-3" : "text-sm sm:text-base line-clamp-2"}`}>
            {title}
          </h3>
          {tall && excerpt && (
            <p className={`text-sm text-gray-600 ${wide ? "line-clamp-2" : "line-clamp-3 sm:line-clamp-4"}`}>{excerpt}</p>
          )}
          <p className="truncate text-xs text-gray-600">
            {author?.name || t("অজানা লেখক", "Unknown author")}
            {" · "}
            <time dateTime={date}>{day(date)}</time>
            {` · ${number(minutes)} ${t("মিনিট", "min")}`}
          </p>
        </div>
      </Link>
    </article>
  );
}
