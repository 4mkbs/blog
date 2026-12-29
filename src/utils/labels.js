export const REASONS = {
  spam: "স্প্যাম বা বিজ্ঞাপন",
  abuse: "গালি, হুমকি বা হয়রানি",
  false: "ভুল বা বিভ্রান্তিকর তথ্য",
  copied: "অন্যের লেখা বা ছবি চুরি",
  other: "অন্য কিছু",
};

export const ROLES = { user: "সদস্য", editor: "এডিটর", admin: "অ্যাডমিন" };

export const isModerator = (user) => ["editor", "admin"].includes(user?.role);

export const day = (date) =>
  new Date(date).toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });

export const number = (value) => value.toLocaleString("bn-BD");
