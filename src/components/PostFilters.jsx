import { useSearchParams } from "react-router-dom";
import FollowButton from "./FollowButton";
import { useCategories } from "../hooks/usePosts";
import { categoryName, number } from "../utils/labels";
import { t } from "../utils/i18n";

const chipClass = (active) =>
  `px-3 py-1 rounded-full text-sm border whitespace-nowrap transition ${
    active
      ? "bg-blue-600 border-blue-600 text-white"
      : "bg-white border-gray-300 text-gray-700 hover:bg-gray-100"
  }`;

/** Category and tag filters, kept in the URL so they can be shared. */
export default function PostFilters() {
  const categories = useCategories();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "";
  const tag = searchParams.get("tag") || "";

  const setFilter = (name, value) =>
    setSearchParams((params) => {
      if (value) params.set(name, value);
      else params.delete(name);
      return params;
    });

  if (!categories.length && !category && !tag) return null;

  return (
    <div className="mb-6 px-2 flex flex-wrap gap-2" role="group" aria-label={t("লেখা বাছাই", "Filter posts")}>
      <button
        type="button"
        className={chipClass(!category)}
        aria-pressed={!category}
        onClick={() => setFilter("category", "")}
      >
        {t("সব", "All")}
      </button>
      {categories.map(({ name, count }) => (
        <button
          key={name}
          type="button"
          className={chipClass(name === category)}
          aria-pressed={name === category}
          onClick={() => setFilter("category", name === category ? "" : name)}
        >
          {categoryName(name)} ({number(count)})
        </button>
      ))}
      {tag && (
        <button
          type="button"
          className={chipClass(true)}
          aria-label={t(`${tag} ট্যাগ বাদ দিন`, `Remove tag filter ${tag}`)}
          onClick={() => setFilter("tag", "")}
        >
          #{tag} ✕
        </button>
      )}
      {tag && <FollowButton key={tag} type="tag" target={tag} />}
    </div>
  );
}
