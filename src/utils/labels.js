import { locale, t } from "./i18n";

export const reasons = () => ({
  spam: t("স্প্যাম বা বিজ্ঞাপন", "Spam or advertising"),
  abuse: t("গালি, হুমকি বা হয়রানি", "Insults, threats or harassment"),
  false: t("ভুল বা বিভ্রান্তিকর তথ্য", "False or misleading information"),
  copied: t("অন্যের লেখা বা ছবি চুরি", "Copied text or pictures"),
  other: t("অন্য কিছু", "Something else"),
});

export const roles = () => ({
  user: t("সদস্য", "Member"),
  editor: t("এডিটর", "Editor"),
  admin: t("অ্যাডমিন", "Admin"),
});

// Categories are stored in Bangla. Names an admin adds later are shown as they are.
const ENGLISH_CATEGORIES = {
  "প্রযুক্তি": "Technology",
  "বিজ্ঞান": "Science",
  "ইতিহাস": "History",
  "ব্যবসা": "Business",
  "পরিবেশ": "Environment",
  "জীবনশৈলী": "Lifestyle",
  "শিক্ষা": "Education",
  "স্বাস্থ্য": "Health",
  "খেলাধুলা": "Sports",
  "সংস্কৃতি": "Culture",
  "শিল্প-সংস্কৃতি": "Arts",
  "ফটোগ্রাফি": "Photography",
};
export const categoryName = (name) => t(name, ENGLISH_CATEGORIES[name] ?? name);

export const isModerator = (user) => ["editor", "admin"].includes(user?.role);

export const day = (date) =>
  new Date(date).toLocaleDateString(locale(), { day: "numeric", month: "long", year: "numeric" });

export const number = (value) => value.toLocaleString(locale());

/** English only: "1 post", "2 posts". */
export const plural = (count, word) => `${number(count)} ${word}${count === 1 ? "" : "s"}`;
