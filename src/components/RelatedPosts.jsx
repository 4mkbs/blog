import { t } from "../utils/i18n";
import PostGrid from "./PostGrid";

export default function RelatedPosts({ posts, loading }) {
  if (loading || !posts?.length) return null;
  return (
    <section className="py-12 border-t border-gray-200">
      <div className="container-wrapper">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{t("আরও পড়ুন", "Related posts")}</h2>
        <PostGrid posts={posts} />
      </div>
    </section>
  );
}
