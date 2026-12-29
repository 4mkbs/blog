import PostGrid from "./PostGrid";
import ListEnd from "./ListEnd";

/** Cards for the result of usePosts. */
export default function PostList({ list, empty }) {
  return (
    <div className="space-y-6">
      <PostGrid posts={list.posts} />
      <ListEnd list={{ ...list, items: list.posts }} empty={empty} auto />
    </div>
  );
}
