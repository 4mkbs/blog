import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useList } from "../hooks/useList";
import { adminAPI, commentsAPI } from "../services/api";
import { day, isModerator, number } from "../utils/labels";
import { messageOf } from "../utils/messages";
import Avatar from "./Avatar";
import ListEnd from "./ListEnd";
import ReportButton from "./ReportButton";
import { t } from "../utils/i18n";

/** Keeps the text when sending fails. */
function CommentForm({ label, initial = "", button, onSubmit, onCancel }) {
  const [text, setText] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSubmit(text);
      setText("");
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-2">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        required
        maxLength={2000}
        rows={3}
        aria-label={label}
        placeholder={label}
        autoFocus={Boolean(onCancel)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
      />
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex gap-2 text-sm">
        <button disabled={busy || !text.trim()} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60">
          {busy ? t("পাঠানো হচ্ছে...", "Sending...") : button}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">{t("বাতিল", "Cancel")}</button>
        )}
      </div>
    </form>
  );
}

function Comment({ comment, postId, onChange }) {
  const { user } = useAuth();
  const [mode, setMode] = useState(null); // null, "reply" or "edit"
  const mine = user && comment.author?._id === user._id;

  if (comment.deleted) return <p className="text-sm text-gray-600 italic">{t("মন্তব্যটি মুছে ফেলা হয়েছে", "This comment was deleted")}</p>;

  const done = async () => {
    setMode(null);
    await onChange();
  };
  const remove = async () => {
    if (!confirm(t("মন্তব্যটি মুছে ফেলবেন?", "Delete this comment?"))) return;
    try {
      await (mine ? commentsAPI.delete : adminAPI.deleteComment)(comment._id);
      await onChange();
    } catch (err) {
      alert(messageOf(err));
    }
  };

  return (
    <div id={`comment-${comment._id}`} className="flex gap-3">
      <Avatar person={comment.author} className="w-9 h-9" />
      <div className="flex-1 min-w-0 space-y-1">
        <p className="text-sm text-gray-600">
          {comment.author ? (
            <Link to={`/author/${comment.author._id}`} className="font-medium text-gray-900 hover:underline">{comment.author.name}</Link>
          ) : (
            t("অজানা", "Unknown")
          )}{" "}
          · {day(comment.createdAt)}
          {comment.editedAt && t(" · সম্পাদিত", " · edited")}
        </p>
        {mode === "edit" ? (
          <CommentForm label={t("মন্তব্য এডিট", "Edit comment")} initial={comment.text} button={t("সংরক্ষণ করুন", "Save")} onCancel={() => setMode(null)}
            onSubmit={async (text) => { await commentsAPI.update(comment._id, text); await done(); }} />
        ) : (
          <p className="text-gray-900 whitespace-pre-wrap break-words">{comment.text}</p>
        )}
        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
          {user && <button type="button" onClick={() => setMode("reply")} className="hover:underline">{t("উত্তর দিন", "Reply")}</button>}
          {mine && <button type="button" onClick={() => setMode("edit")} className="hover:underline">{t("এডিট", "Edit")}</button>}
          {(mine || isModerator(user)) && <button type="button" onClick={remove} className="text-red-700 hover:underline">{t("মুছুন", "Delete")}</button>}
          {!mine && <ReportButton type="Comment" target={comment._id} />}
        </div>
        {mode === "reply" && (
          <CommentForm label={t(`${comment.author?.name ?? ""} কে উত্তর`, `Reply to ${comment.author?.name ?? "this comment"}`)} button={t("উত্তর দিন", "Reply")} onCancel={() => setMode(null)}
            onSubmit={async (text) => { await commentsAPI.create(postId, text, comment._id); await done(); }} />
        )}
      </div>
    </div>
  );
}

export default function Comments({ postId }) {
  const { user } = useAuth();
  const list = useList(
    useCallback(async (page) => {
      const { comments, total, pagination } = (await commentsAPI.getAll(postId, page)).data;
      return { items: comments, count: total, pagination };
    }, [postId])
  );
  const { items, extra, reload } = list;

  return (
    <section id="comments" aria-label={t("মন্তব্য", "Comments")} className="bg-white container-wrapper max-w-4xl border border-gray-200 p-6 rounded-lg shadow-sm space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">{t("মন্তব্য", "Comments")}{extra.count > 0 && ` (${number(extra.count)})`}</h2>
      {user ? (
        <CommentForm label={t("আপনার মন্তব্য লিখুন", "Write a comment")} button={t("মন্তব্য করুন", "Comment")}
          onSubmit={async (text) => { await commentsAPI.create(postId, text); await reload(); }} />
      ) : (
        <p className="text-gray-600"><Link to="/login" className="text-blue-700 underline">{t("লগইন করে", "Sign in")}</Link> {t("মন্তব্য করুন।", "to comment.")}</p>
      )}
      <ul className="space-y-6">
        {items.map((comment) => (
          <li key={comment._id} className="space-y-4">
            <Comment comment={comment} postId={postId} onChange={reload} />
            {comment.replies.length > 0 && (
              <ul className="ml-6 pl-4 border-l-2 border-gray-200 space-y-4">
                {comment.replies.map((reply) => (
                  <li key={reply._id}><Comment comment={reply} postId={postId} onChange={reload} /></li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      <ListEnd list={list} empty={t("এখনো কোনো মন্তব্য নেই।", "No comments yet.")} />
    </section>
  );
}
