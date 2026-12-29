import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import { readingMinutes } from "../utils/article";
import { day, number } from "../utils/labels";
import { PLACEHOLDER_IMAGE, showPlaceholder } from "../utils/image";

export default function PostCard({ post }) {
  const { _id, slug, title, excerpt, coverImage, category, author } =
    post;
  const postUrl = slug ? `/post/${slug}` : `/post/${_id}`;

  const date = post.publishedAt ?? post.createdAt;
  return (
    <article className="cursor-pointer bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-shadow duration-200 overflow-hidden h-full flex flex-col">
      <Link to={postUrl} className="block flex-1 flex flex-col">
        {/* Image / Top card */}
        <div className="relative w-full h-56 overflow-hidden bg-gray-100 rounded-t-2xl flex-shrink-0">
          <img
            src={coverImage || PLACEHOLDER_IMAGE}
            alt={title}
            onError={showPlaceholder}
            className="w-full h-full object-cover transform transition-transform duration-300 hover:scale-105"
            loading="lazy"
          />

          {/* category chip bottom-left */}
          <div className="absolute bottom-3 left-3 bg-black/60 text-xs text-white px-3 py-1 rounded-full">
            {category || "লেখা"}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col justify-between gap-3 flex-1">
          <div>
            <div className="flex items-center justify-between mb-2">
              <time className="text-xs text-gray-600" dateTime={date}>
                {day(date)}
              </time>
              <span className="text-xs text-gray-600">{number(readingMinutes(post.content))} মিনিট</span>
            </div>

            <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-2 leading-snug line-clamp-2">
              {title}
            </h3>

            <p className="text-sm text-gray-600 mb-2 line-clamp-3">
              {excerpt}
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2 mt-auto">
            <Avatar person={author} className="w-9 h-9" />
            <div className="text-sm">
              <div className="font-medium text-gray-800">
                {author?.name || "অজানা লেখক"}
              </div>
              <div className="text-xs text-gray-600">আরও পড়ুন →</div>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
