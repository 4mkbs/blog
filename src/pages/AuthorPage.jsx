import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Avatar from "../components/Avatar";
import FollowButton from "../components/FollowButton";
import PostList from "../components/PostList";
import { usePosts } from "../hooks/usePosts";
import { usersAPI } from "../services/api";
import { day, number, plural } from "../utils/labels";
import NotFoundPage from "./NotFoundPage";
import { t, useTitle } from "../utils/i18n";

export default function AuthorPage() {
  const { id } = useParams();
  const [state, setState] = useState({ id: null, author: null });
  const list = usePosts({ author: id });

  const load = useCallback(
    () =>
      usersAPI.getAuthor(id).then(
        ({ data }) => setState({ id, author: data }),
        () => setState({ id, author: null })
      ),
    [id]
  );
  useEffect(() => {
    load();
  }, [load]);

  const author = state.id === id ? state.author : null;
  useTitle(author?.name);

  if (state.id !== id) return <p className="p-12 text-center text-gray-600">{t("লোড হচ্ছে...", "Loading...")}</p>;
  if (!author) return <NotFoundPage />;
  return (
    <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <header className="flex flex-wrap items-center gap-5">
        <Avatar person={author} className="w-20 h-20 text-2xl" />
        <div className="flex-1 min-w-0 basis-60 space-y-1">
          <h1 className="text-2xl font-semibold text-gray-900 break-words">{author.name}</h1>
          {author.bio && <p className="text-gray-700 whitespace-pre-wrap break-words">{author.bio}</p>}
          <p className="text-sm text-gray-600">
            {t(
              `${number(author.posts)}টি লেখা · ${number(author.followers)} জন অনুসরণকারী · যোগ দিয়েছেন ${day(author.createdAt)}`,
              `${plural(author.posts, "post")} · ${plural(author.followers, "follower")} · Joined ${day(author.createdAt)}`
            )}
          </p>
        </div>
        <FollowButton type="author" target={author._id} onChange={load} />
      </header>
      <PostList list={list} empty={t("এখনো কোনো লেখা প্রকাশ হয়নি।", "Nothing has been published yet.")} />
    </main>
  );
}
