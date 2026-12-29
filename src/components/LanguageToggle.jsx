import { setLanguage, t } from "../utils/i18n";

/** Shows the other language, in that language. */
export default function LanguageToggle() {
  const label = t("Read this site in English", "সাইটটি বাংলায় দেখুন");
  const next = t("en", "bn");
  return (
    <button type="button" lang={next} onClick={() => setLanguage(next)} aria-label={label} title={label}
      className="h-9 min-w-9 px-1.5 rounded text-sm font-semibold text-gray-700 hover:bg-gray-100">
      {t("EN", "বাং")}
    </button>
  );
}
