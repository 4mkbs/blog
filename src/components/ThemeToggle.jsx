import { useState } from "react";

// index.html applies the saved choice before the first paint
export default function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

  const toggle = () => {
    document.documentElement.classList.toggle("dark", !dark);
    localStorage.setItem("theme", dark ? "light" : "dark");
    setDark(!dark);
  };

  return (
    <button type="button" onClick={toggle} aria-pressed={dark} className="px-3 py-2 rounded text-sm text-left hover:bg-gray-100">
      {dark ? "☀️ হালকা রং" : "🌙 গাঢ় রং"}
    </button>
  );
}
