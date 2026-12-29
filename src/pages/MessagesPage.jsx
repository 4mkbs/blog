import { useCallback, useEffect, useState } from "react";
import { messagesAPI } from "../services/api";
import { number } from "../utils/labels";
import { messageOf } from "../utils/messages";
import { locale, t, useTitle } from "../utils/i18n";

/** Messages from the contact form. The API gives them to admins only. */
export default function MessagesPage() {
  const [state, setState] = useState({ messages: [], unread: 0, hasNext: false, page: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async (page) => {
    try {
      const { data } = await messagesAPI.getAll(page);
      setState((prev) => {
        const seen = new Set(data.messages.map((m) => m._id));
        const earlier = page === 1 ? [] : prev.messages.filter((m) => !seen.has(m._id));
        return {
          messages: [...earlier, ...data.messages],
          unread: data.unread,
          hasNext: data.pagination.hasNext,
          page,
        };
      });
      setError(null);
    } catch (err) {
      setError(messageOf(err, t("বার্তা আনা যায়নি", "Could not load the messages")));
    } finally {
      setLoading(false);
    }
  }, []);

  useTitle(t("বার্তা", "Messages"));
  useEffect(() => {
    // The state is set after the request, not during this effect
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(1);
  }, [load]);

  const change = async (request) => {
    try {
      await request();
      await load(1);
    } catch (err) {
      setError(messageOf(err));
    }
  };

  const remove = (id) => {
    if (confirm(t("বার্তাটি মুছে ফেলবেন?", "Delete this message?"))) change(() => messagesAPI.delete(id));
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">
        {t("বার্তা", "Messages")}{state.unread > 0 && t(` (${number(state.unread)}টি নতুন)`, ` (${number(state.unread)} unread)`)}
      </h1>
      {error && (
        <p role="alert" className="text-sm text-red-700 bg-red-50 p-4 rounded">
          {error}
        </p>
      )}
      {loading && <p className="text-gray-600">{t("লোড হচ্ছে...", "Loading...")}</p>}
      {!loading && !error && state.messages.length === 0 && (
        <p className="text-gray-600">{t("এখনো কোনো বার্তা নেই।", "No messages yet.")}</p>
      )}
      <ul className="space-y-4">
        {state.messages.map((m) => (
          <li key={m._id} className="border border-gray-200 rounded-lg p-4 space-y-2">
            <h2 className={`break-words ${m.readAt ? "text-gray-700" : "font-semibold text-gray-900"}`}>
              {m.subject}
              {!m.readAt && <span className="badge ml-2">{t("নতুন", "New")}</span>}
            </h2>
            <p className="text-sm text-gray-600 break-words">
              {m.name},{" "}
              <a href={`mailto:${encodeURIComponent(m.email)}`} className="text-indigo-600 underline">
                {m.email}
              </a>
              , {new Date(m.createdAt).toLocaleString(locale())}
            </p>
            <p className="text-gray-900 whitespace-pre-wrap break-words">{m.message}</p>
            <div className="flex gap-4 text-sm">
              <button
                type="button"
                onClick={() => change(() => messagesAPI.setRead(m._id, !m.readAt))}
                className="text-indigo-600 underline"
              >
                {m.readAt ? t("অপঠিত করুন", "Mark as unread") : t("পঠিত করুন", "Mark as read")}
              </button>
              <button type="button" onClick={() => remove(m._id)} className="text-red-700 underline">
                {t("মুছুন", "Delete")}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {state.hasNext && (
        <button
          type="button"
          onClick={() => load(state.page + 1)}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
        >
          {t("আরও দেখুন", "Load more")}
        </button>
      )}
    </main>
  );
}
