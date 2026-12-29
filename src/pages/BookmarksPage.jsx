import { useEffect } from "react";
import PostList from "../components/PostList";
import { usePosts } from "../hooks/usePosts";

export default function BookmarksPage() {
  const list = usePosts({ source: "bookmarks" });
  useEffect(() => {
    document.title = "সংরক্ষিত লেখা - mkbs.media";
  }, []);
  return (
    <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">সংরক্ষিত লেখা</h1>
      <PostList list={list} empty="কোনো লেখা সংরক্ষণ করেননি। লেখার নিচে “সংরক্ষণ করুন” চাপলে এখানে পাবেন।" />
    </main>
  );
}
