import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { reportsAPI } from "../services/api";
import { reasons } from "../utils/labels";
import { messageOf } from "../utils/messages";
import { t } from "../utils/i18n";

export default function ReportButton({ type, target }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const dialog = useRef(null);
  const [state, setState] = useState({ sent: false, busy: false, error: null });

  const submit = async (e) => {
    e.preventDefault();
    const { reason, note } = Object.fromEntries(new FormData(e.target));
    setState({ sent: false, busy: true, error: null });
    try {
      await reportsAPI.create({ type, target, reason, note });
      setState({ sent: true, busy: false, error: null });
    } catch (err) {
      setState({ sent: false, busy: false, error: messageOf(err) });
    }
  };

  return (
    <>
      <button type="button" onClick={() => (user ? dialog.current.showModal() : navigate("/login"))} className="text-sm text-gray-600 hover:underline">
        {t("রিপোর্ট", "Report")}
      </button>
      <dialog ref={dialog} aria-label={t("রিপোর্ট", "Report")} className="m-auto w-full max-w-md rounded-lg p-6 bg-white text-gray-900 border border-gray-200 backdrop:bg-black/50">
        {state.sent ? (
          <div className="space-y-4">
            <p>{t("ধন্যবাদ। একজন মডারেটর এটি দেখবেন।", "Thank you. A moderator will look at it.")}</p>
            <button type="button" onClick={() => dialog.current.close()} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">{t("বন্ধ করুন", "Close")}</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <h2 className="text-lg font-semibold">{type === "Post" ? t("লেখাটি নিয়ে সমস্যা কী?", "What is wrong with this post?") : t("মন্তব্যটি নিয়ে সমস্যা কী?", "What is wrong with this comment?")}</h2>
            {Object.entries(reasons()).map(([value, label]) => (
              <label key={value} className="flex gap-2">
                <input type="radio" name="reason" value={value} required /> {label}
              </label>
            ))}
            <textarea name="note" maxLength={500} rows={2} aria-label={t("বিস্তারিত", "Details")} placeholder={t("বিস্তারিত (ঐচ্ছিক)", "Details (optional)")} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
            <div className="flex gap-3">
              <button disabled={state.busy} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60">{t("পাঠান", "Send")}</button>
              <button type="button" onClick={() => dialog.current.close()} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">{t("বাতিল", "Cancel")}</button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
