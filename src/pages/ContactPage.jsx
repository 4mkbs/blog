import { useState } from "react";
import { GITHUB_URL } from "../utils/links";
import { messagesAPI } from "../services/api";
import { messageOf } from "../utils/messages";
import { t, useTitle } from "../utils/i18n";

const EMPTY = { name: "", email: "", subject: "", message: "" };
const fields = () => [
  { name: "name", label: t("পূর্ণ নাম", "Full name"), type: "text", autoComplete: "name", maxLength: 100 },
  { name: "email", label: t("ইমেইল ঠিকানা", "Email address"), type: "email", autoComplete: "email", maxLength: 254 },
  { name: "subject", label: t("বিষয়", "Subject"), type: "text", maxLength: 200 },
];
const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent";

export default function ContactPage() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle"); // idle, sending, sent
  const [error, setError] = useState(null);

  useTitle(t("যোগাযোগ", "Contact"));

  const change = ({ target }) => {
    setForm((prev) => ({ ...prev, [target.name]: target.value }));
    if (status === "sent") setStatus("idle");
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setStatus("sending");
    try {
      await messagesAPI.send(form);
      setForm(EMPTY);
      setStatus("sent");
    } catch (err) {
      // The text stays in the form, so nothing has to be typed again
      setError(messageOf(err, t("বার্তা পাঠানো যায়নি। আবার চেষ্টা করুন।", "Your message was not sent. Please try again.")));
      setStatus("idle");
    }
  };

  return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold text-gray-900 leading-tight">{t("যোগাযোগ", "Contact")}</h1>
        <p className="text-gray-700 leading-relaxed">
          {t("মতামত বা প্রশ্ন পাঠান। আপনার দেওয়া ইমেইল ঠিকানায় উত্তর যাবে।", "Send feedback or a question. The reply goes to the email address you enter.")}
        </p>
      </header>

      <form
        onSubmit={submit}
        className="space-y-5 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
      >
        {fields().map(({ name, label, ...input }) => (
          <div key={name}>
            <label htmlFor={name} className="block text-sm font-semibold text-gray-900 mb-2">
              {label}
            </label>
            <input
              id={name}
              name={name}
              value={form[name]}
              onChange={change}
              required
              className={inputClass}
              {...input}
            />
          </div>
        ))}
        <div>
          <label htmlFor="message" className="block text-sm font-semibold text-gray-900 mb-2">
            {t("বার্তা", "Message")}
          </label>
          <textarea
            id="message"
            name="message"
            value={form.message}
            onChange={change}
            required
            rows={6}
            maxLength={5000}
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full rounded-lg bg-indigo-600 text-white font-semibold py-2 hover:bg-indigo-500 disabled:opacity-60 transition"
        >
          {status === "sending" ? t("পাঠানো হচ্ছে...", "Sending...") : t("বার্তা পাঠান", "Send message")}
        </button>
        <p role="status" className="text-sm text-green-700">
          {status === "sent" && t("আপনার বার্তা পাঠানো হয়েছে। ধন্যবাদ।", "Your message was sent. Thank you.")}
        </p>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
      </form>

      <p className="text-sm text-gray-600">
        {t("কোনো সমস্যা পেয়েছেন? এখানেও জানাতে পারেন:", "Found a bug? You can also report it on")}{" "}
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="text-indigo-600 underline">
          GitHub
        </a>
        .
      </p>
    </main>
  );
}
