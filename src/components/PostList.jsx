import PostCard from "./PostCard";
import ListEnd from "./ListEnd";

/** Cards for the result of usePosts. */
export default function PostList({ list, empty }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.posts.map((post) => <PostCard key={post._id} post={post} />)}
      </div>
      <ListEnd list={{ ...list, items: list.posts }} empty={empty} />
    </div>
  );
}
