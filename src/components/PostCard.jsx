import { Link } from "react-router-dom";
import { readingMinutes } from "../utils/article";
import { t } from "../utils/i18n";
import { PLACEHOLDER_IMAGE, showPlaceholder } from "../utils/image";
import { categoryName, day, number } from "../utils/labels";

/** The picture fills the card. `wide` and `tall` cards have room for more text. */
export default function PostCard({ post, style, wide, tall }) {
  const { _id, slug, title, excerpt, coverImage, category, author } = post;
  const date = post.publishedAt ?? post.createdAt;
  const minutes = readingMinutes(post.content);

  return (
    <article style={style} className="group relative overflow-hidden rounded-lg bg-neutral-800">
      <img
        src={coverImage || PLACEHOLDER_IMAGE}
        alt=""
        onError={showPlaceholder}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
      <Link
        to={`/post/${slug || _id}`}
        className="absolute inset-0 flex flex-col justify-between rounded-lg text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-blue-400"
      >
        <span className="m-3 mb-0 self-start max-w-[calc(100%-1.5rem)] truncate rounded-full bg-black/60 px-2.5 py-1 text-xs">
          {category ? categoryName(category) : t("লেখা", "Post")}
        </span>
        {/* The shade keeps white text readable on every picture */}
        <div className="space-y-1.5 px-3 pb-3 pt-10 sm:px-4 bg-linear-to-t from-black/90 via-black/70 via-65% to-transparent">
          <h3 className={`font-semibold leading-snug break-words line-clamp-3 ${wide && tall ? "text-lg sm:text-2xl" : "text-sm sm:text-lg"}`}>
            {title}
          </h3>
          {tall && excerpt && (
            <p className={`text-sm text-white/85 ${wide ? "line-clamp-3" : "hidden sm:line-clamp-4"}`}>{excerpt}</p>
          )}
          <p className="truncate text-xs text-white/85">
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
