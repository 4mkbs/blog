import { t } from "./i18n";
// The API answers in English. These are the messages people can run into.
const BANGLA = {
  "Invalid email or password": "ইমেইল বা পাসওয়ার্ড ঠিক নয়।",
  "User already exists": "এই ইমেইলে আগে থেকেই অ্যাকাউন্ট আছে।",
  "This account is suspended": "এই অ্যাকাউন্টটি বন্ধ করা হয়েছে। যোগাযোগ পাতা থেকে জানান।",
  "Verify your email address before publishing": "প্রকাশ করার আগে আপনার ইমেইল নিশ্চিত করুন।",
  "Verify your email address first": "আগে আপনার ইমেইল নিশ্চিত করুন।",
  "Choose a category from the list": "তালিকা থেকে একটি ক্যাটেগরি বেছে নিন।",
  "Title is required": "শিরোনাম দিন।",
  "Content is required": "কিছু লিখুন।",
  "Post not found": "লেখাটি পাওয়া যায়নি।",
  "Comment not found": "মন্তব্যটি আর নেই।",
  "Your current password is not right": "বর্তমান পাসওয়ার্ড ঠিক নয়।",
  "Your password is not right": "পাসওয়ার্ড ঠিক নয়।",
  "Password must be at least 8 characters": "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।",
  "Password is too long": "পাসওয়ার্ড অনেক বড়।",
  "This link has expired or was already used. Please ask for a new one":
    "লিংকটির মেয়াদ শেষ বা আগে ব্যবহার হয়েছে। নতুন একটি লিংক নিন।",
  "This link is not complete": "লিংকটি সম্পূর্ণ নয়। ইমেইল থেকে আবার খুলুন।",
  "This site cannot send email yet. Please use the contact page":
    "সাইটটি এখনো ইমেইল পাঠাতে পারে না। যোগাযোগ পাতা থেকে জানান।",
  "Make another person an admin first": "আগে অন্য কাউকে অ্যাডমিন করুন।",
  "You follow too many authors and tags": "আপনি অনেক বেশি লেখক ও ট্যাগ অনুসরণ করছেন।",
  "This category already exists": "এই ক্যাটেগরি আগে থেকেই আছে।",
  "Picture upload is not set up on this site": "এই সাইটে ছবি আপলোড এখনো চালু হয়নি। ছবির লিংক দিন।",
  "Tag cannot exceed 30 characters": "প্রতিটি ট্যাগ সর্বোচ্চ ৩০ অক্ষরের হতে পারে।",
  "Tags must be a list of at most 10 items": "সর্বোচ্চ ১০টি ট্যাগ দেওয়া যায়।",
  "Cover image must be an http or https URL": "কভার ছবির লিংকটি ঠিক নয়।",
  "Content cannot exceed 100000 characters": "লেখাটি অনেক বড়। কয়েকটি পর্বে ভাগ করুন।",
};

/** What to show when a request fails. */
export const messageOf = (err, fallback = t("কাজটি হয়নি। একটু পরে আবার চেষ্টা করুন।", "That did not work. Please try again later.")) => {
  const message = err.response?.data?.message;
  if (err.response?.status === 429) return t("অনেকবার চেষ্টা হয়েছে। একটু পরে আবার করুন।", "Too many attempts. Please try again later.");
  return t(BANGLA[message], message) ?? message ?? fallback;
};
