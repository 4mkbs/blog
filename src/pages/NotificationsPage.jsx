import { useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import Avatar from "../components/Avatar";
import ListEnd from "../components/ListEnd";
import { useList } from "../hooks/useList";
import { notificationsAPI } from "../services/api";
import { day } from "../utils/labels";
import { t, useTitle } from "../utils/i18n";

const what = () => ({
  comment: t("আপনার লেখায় মন্তব্য করেছেন", "commented on your post"),
  reply: t("আপনার মন্তব্যের উত্তর দিয়েছেন", "replied to your comment"),
  follow: t("আপনাকে অনুসরণ করছেন", "is following you"),
});

export default function NotificationsPage() {
  const list = useList(
    useCallback(async (page) => {
      const { notifications, pagination } = (await notificationsAPI.getAll(page)).data;
      return { items: notifications, pagination };
    }, [])
  );
  const { loading, error } = list;

  useTitle(t("নোটিফিকেশন", "Notifications"));

  // Seen now. The marks for new ones stay on this screen until the next visit.
  useEffect(() => {
    if (loading || error) return;
    notificationsAPI.markAllRead().then(
      () => window.dispatchEvent(new Event("notifications-read")),
      () => {}
    );
  }, [loading, error]);

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">{t("নোটিফিকেশন", "Notifications")}</h1>
      <ul className="space-y-3">
        {list.items.map((n) => (
          <li key={n._id} className={`flex gap-3 p-4 border rounded-lg ${n.readAt ? "border-gray-200 bg-white" : "border-blue-200 bg-blue-50"}`}>
            <Avatar person={n.actor} className="w-9 h-9" />
            <div className="min-w-0 space-y-1">
              <p className="text-gray-900 break-words">
                {n.actor ? <Link to={`/author/${n.actor._id}`} className="font-medium hover:underline">{n.actor.name}</Link> : t("একজন", "Someone")}{" "}
                {what()[n.type]}
                {n.post && <>: <Link to={`/post/${n.post.slug}#comments`} className="text-blue-700 hover:underline">{n.post.title}</Link></>}
              </p>
              {n.comment?.text && <p className="text-sm text-gray-600 line-clamp-2 break-words">{n.comment.text}</p>}
              <p className="text-xs text-gray-600">{day(n.createdAt)}</p>
            </div>
          </li>
        ))}
      </ul>
      <ListEnd list={list} empty={t("এখনো কোনো নোটিফিকেশন নেই।", "No notifications yet.")} />
    </main>
  );
}
