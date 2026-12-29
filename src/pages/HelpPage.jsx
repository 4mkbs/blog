import { t, useTitle } from "../utils/i18n";

export default function HelpPage() {
  useTitle(t("সাহায্য", "Help"));
  const faqItems = [
    {
      q: t("লেখা খুঁজব কীভাবে?", "How do I search for posts?"),
      a: t("ওপরের সার্চ বক্সে লিখে এন্টার চাপুন। শিরোনাম, লেখা, ক্যাটেগরি ও ট্যাগে খোঁজা হয়। প্রথম পাতা থেকে ক্যাটেগরি বা যেকোনো লেখার ট্যাগও বেছে নিতে পারেন।", "Type in the search bar at the top and press Enter. Search looks at the title, text, category and tags. You can also pick a category on the home page, or a tag on any post."),
    },
    {
      q: t("লেখা প্রকাশ করব কীভাবে?", "How do I write a post?"),
      a: t("রেজিস্টার বা লগইন করে মেনু থেকে “✍️ নতুন লেখা” বেছে নিন। ড্রাফট নিজে নিজে সংরক্ষণ হয় এবং শুধু আপনি দেখতে পান। প্রকাশ করলে সঙ্গে সঙ্গে সবাই দেখতে পায়। শুধু আপনিই লেখাটি এডিট বা মুছতে পারবেন, তবে নিয়ম ভাঙলে মডারেটর লুকিয়ে দিতে পারেন।", "Register or sign in and choose ✍️ New post from the menu. Drafts save themselves and only you can see them. When you publish, the post is public right away. Only you can edit or delete it, but moderators can hide posts that break the rules."),
    },
    {
      q: t("লেখা সাজানো যায়?", "Can I use formatting in a post?"),
      a: t("যায়। লেখার ওপরের বোতাম দিয়ে শিরোনাম, বোল্ড, তালিকা, উদ্ধৃতি, কোড, লিংক ও ছবি যোগ করা যায়। ছবি পেস্ট করলে বা টেনে এনে ছাড়লেও যোগ হয়।", "Yes. The buttons above the text add headings, bold, lists, quotes, code, links and pictures. You can also paste or drop pictures into the text."),
    },
    {
      q: t("পাসওয়ার্ড ভুলে গেলে?", "I forgot my password. What now?"),
      a: t("লগইন পাতায় “পাসওয়ার্ড ভুলে গেছেন?” চাপুন। ইমেইলে একটি লিংক যাবে, যা এক ঘণ্টা কাজ করে।", "Open the sign-in page and choose “Forgot your password?”. We email you a link that works for one hour."),
    },
    {
      q: t("অ্যাকাউন্ট মুছব কীভাবে?", "How do I delete my account?"),
      a: t("প্রোফাইল পাতার একদম নিচে। আপনার লেখা ও মন্তব্যও মুছে যাবে, আর ফেরত আনা যাবে না।", "At the bottom of your profile. Your posts and comments are deleted too, and cannot be brought back."),
    },
    {
      q: t("যোগাযোগ করব কীভাবে?", "How do I contact you?"),
      a: t("মেনু থেকে যোগাযোগ পাতা খুলে বার্তা পাঠান।", "Open the Contact page from the menu and send a message."),
    },
  ];

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <header className="space-y-3 text-center">
        <p className="text-sm font-semibold text-indigo-600">{t("সাহায্য", "Help & FAQ")}</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
          {t("সাধারণ প্রশ্নের উত্তর", "Answers to common questions")}
        </h1>
        <p className="text-gray-700 leading-relaxed max-w-2xl mx-auto">
          {t("যা খুঁজছেন তা পাননি? যোগাযোগ পাতা থেকে বার্তা পাঠান।", "Can't find what you're looking for? Send a message on the Contact page.")}
        </p>
      </header>

      <section className="space-y-4">
        {faqItems.map((item, idx) => (
          <details
            key={idx}
            className="group rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden"
          >
            <summary className="flex items-center justify-between cursor-pointer px-5 py-4 hover:bg-gray-50 transition">
              <h3 className="font-semibold text-gray-900 text-sm">{item.q}</h3>
              <svg
                className="w-5 h-5 text-gray-500 group-open:rotate-180 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 14l-7 7m0 0l-7-7m7 7V3"
                />
              </svg>
            </summary>
            <div className="px-5 py-4 border-t border-gray-100 bg-gray-50 text-gray-700 leading-relaxed text-sm">
              {item.a}
            </div>
          </details>
        ))}
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <svg
            className="w-6 h-6 text-indigo-600 shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-gray-900">
              {t("আরও সাহায্য দরকার?", "Still need help?")}
            </h3>
            <p className="text-gray-700 leading-relaxed">
              {t("ওপরে উত্তর না পেলে আমাদের বার্তা পাঠান।", "If you didn't find your answer above, feel free to drop us a message. We're here to help.")}
            </p>
            <a
              href="/contact"
              className="inline-block mt-2 rounded-lg bg-indigo-500 text-white font-semibold px-4 py-2 hover:bg-indigo-400 transition"
            >
              {t("যোগাযোগ করুন", "Contact us")}
            </a>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: "🔍",
            label: t("খোঁজা", "Search"),
            desc: t("শব্দ, ট্যাগ বা বিষয় দিয়ে লেখা খুঁজুন।", "Find posts by keyword, tag, or topic instantly."),
          },
          {
            icon: "📱",
            label: t("মোবাইলে সহজ", "Mobile-friendly"),
            desc: t("যেকোনো ডিভাইসে আরামে পড়ুন।", "Read comfortably on any device or screen size."),
          },
          {
            icon: "⌨️",
            label: t("কিবোর্ডে চলাচল", "Keyboard nav"),
            desc: t("মাউস ছাড়াই দ্রুত চলাচল করুন।", "Navigate quickly without reaching for the mouse."),
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm text-center space-y-2"
          >
            <div className="text-3xl">{item.icon}</div>
            <h4 className="font-semibold text-gray-900">{item.label}</h4>
            <p className="text-sm text-gray-600">{item.desc}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
