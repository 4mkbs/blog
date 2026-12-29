import { Link } from "react-router-dom";
import { t, useTitle } from "../utils/i18n";

export default function NotFoundPage() {
  useTitle(t("পাতাটি পাওয়া যায়নি", "Page not found"));

  return (
    <main className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">{t("পাতাটি পাওয়া যায়নি", "Page not found")}</h1>
      <p className="text-gray-700">{t("এই ঠিকানায় কিছু নেই, অথবা পাতাটি সরানো হয়েছে।", "This address does not exist, or the page has moved.")}</p>
      <Link to="/" className="inline-block text-indigo-600 underline hover:text-indigo-500">
        {t("সব লেখায় ফিরে যান", "Back to all posts")}
      </Link>
    </main>
  );
}
