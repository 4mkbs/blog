import { useEffect, useState } from "react";
import { t } from "../utils/i18n";

const system = window.matchMedia("(prefers-color-scheme: dark)");

/**
 * Follows the system until the person chooses, then keeps the choice.
 * index.html applies the same rule before the first paint.
 */
export default function ThemeToggle() {
  const [choice, setChoice] = useState(() => localStorage.getItem("theme"));
  const [systemDark, setSystemDark] = useState(system.matches);
  const dark = choice ? choice === "dark" : systemDark;

  useEffect(() => {
    const follow = () => setSystemDark(system.matches);
    // The choice was made in another tab
    const sync = (e) => e.key === "theme" && setChoice(e.newValue);
    system.addEventListener("change", follow);
    window.addEventListener("storage", sync);
    return () => {
      system.removeEventListener("change", follow);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const toggle = () => {
    const next = dark ? "light" : "dark";
    localStorage.setItem("theme", next);
    setChoice(next);
  };

  const label = dark ? t("লাইট মোড চালু করুন", "Switch to light mode") : t("ডার্ক মোড চালু করুন", "Switch to dark mode");
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className="p-2 rounded text-gray-700 hover:bg-gray-100">
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d={
            dark
              ? "M12 3v1m0 16v1m9-9h-1M4 12H3m15.4 6.4l-.7-.7M6.3 6.3l-.7-.7m12.8 0l-.7.7M6.3 17.7l-.7.7M16 12a4 4 0 11-8 0 4 4 0 018 0z"
              : "M20.4 15.4A9 9 0 018.6 3.6a9 9 0 1011.8 11.8z"
          }
        />
      </svg>
    </button>
  );
}
