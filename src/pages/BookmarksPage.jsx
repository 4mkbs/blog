import PostList from "../components/PostList";
import { usePosts } from "../hooks/usePosts";
import { t, useTitle } from "../utils/i18n";

export default function BookmarksPage() {
  const list = usePosts({ source: "bookmarks" });
  useTitle(t("সংরক্ষিত লেখা", "Saved posts"));
  return (
    <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">{t("সংরক্ষিত লেখা", "Saved posts")}</h1>
      <PostList list={list} empty={t("কোনো লেখা সংরক্ষণ করেননি। লেখার নিচে “সংরক্ষণ করুন” চাপলে এখানে পাবেন।", "You have not saved any posts. Press “Save” under a post to find it here.")} />
    </main>
  );
}
