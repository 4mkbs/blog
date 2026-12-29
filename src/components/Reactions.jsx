import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { reactionsAPI } from "../services/api";
import { number } from "../utils/labels";
import { messageOf } from "../utils/messages";
import { t } from "../utils/i18n";

const buttonClass = (active) =>
  `px-4 py-2 rounded-lg border text-sm disabled:opacity-60 ${
    active ? "bg-blue-50 border-blue-300 text-blue-800" : "border-gray-300 text-gray-700 hover:bg-gray-100"
  }`;

export default function Reactions({ postId }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState({ likes: 0, liked: false, bookmarked: false });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading) return;
    let current = true;
    reactionsAPI.get(postId).then(({ data }) => current && setState(data), () => {});
    return () => {
      current = false;
    };
    // Someone who signs in or out sees their own reactions
  }, [postId, user?._id, loading]);

  const toggle = async (type, active) => {
    if (!user) return navigate("/login");
    setBusy(true);
    try {
      setState((await (active ? reactionsAPI.remove : reactionsAPI.add)(postId, type)).data);
    } catch (err) {
      alert(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={state.liked} disabled={busy} onClick={() => toggle("like", state.liked)} className={buttonClass(state.liked)}>
        {state.liked ? "♥" : "♡"} {t("পছন্দ", "Like")} {state.likes > 0 && number(state.likes)}
      </button>
      <button type="button" aria-pressed={state.bookmarked} disabled={busy} onClick={() => toggle("bookmark", state.bookmarked)} className={buttonClass(state.bookmarked)}>
        {state.bookmarked ? t("সংরক্ষিত", "Saved") : t("সংরক্ষণ করুন", "Save")}
      </button>
    </div>
  );
}
