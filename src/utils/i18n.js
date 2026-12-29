import { useEffect, useSyncExternalStore } from "react";

const KEY = "language";
const listeners = new Set();
const known = (value) => (value === "en" ? "en" : "bn");

let language = known(localStorage.getItem(KEY));

const apply = (next) => {
  language = next;
  document.documentElement.lang = next;
  listeners.forEach((listener) => listener());
};
apply(language);

// The choice was made in another tab
window.addEventListener("storage", (e) => e.key === KEY && apply(known(e.newValue)));

export const setLanguage = (next) => {
  localStorage.setItem(KEY, next);
  apply(next);
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** App uses this, so everything on screen is drawn again when the language changes. */
export const useLanguage = () => useSyncExternalStore(subscribe, () => language);

/** The text in the chosen language. Call it while rendering, not in a constant outside. */
export const t = (bangla, english) => (language === "en" ? english : bangla);

export const locale = () => t("bn-BD", "en-GB");

/** The title of the browser tab. */
export const useTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} - mkbs.media` : "mkbs.media";
  }, [title]);
};
