import { t, useTitle } from "../utils/i18n";

export default function AboutPage() {
  useTitle(t("আমাদের সম্পর্কে", "About"));
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <header className="space-y-3">
        <p className="text-sm font-semibold text-indigo-600">
          {t("mkbs.media সম্পর্কে", "About mkbs.media")}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
          {t("mkbs.media চিন্তাশীল গল্প ও কাজের লেখার জায়গা, যেখানে বাংলা সবার আগে।", "mkbs.media is a Bengali-first space for thoughtful stories and practical guides.")}
        </h1>
        <p className="text-gray-700 leading-relaxed max-w-3xl">
          {t("এখানে ব্যাখ্যা, মতামত ও শেখার লেখা প্রকাশ হয়, যেগুলো আন্তরিক কিন্তু সংক্ষিপ্ত। পরিষ্কার হরফ, গোছানো বিন্যাস আর মোবাইলে সহজ পাতায় শান্তিতে পড়াই এর লক্ষ্য।", "mkbs.media publishes explainers, opinions, and how-tos that feel personal yet concise. It aims for a calm reading experience with clean type, clear hierarchy, and mobile-friendly layouts.")}
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-3">
        {[
          {
            title: t("পড়তে কেন আরাম", "Why it works"),
            body: t("ছোট অনুচ্ছেদ, লাইনের মাঝে যথেষ্ট জায়গা আর সাধারণ রঙের কারণে বড় লেখাও সহজে পড়া যায়।", "Short paragraphs, roomy line-height, and simple color use make long-form reading feel light."),
          },
          {
            title: t("যা রেখেছি", "What we kept"),
            body: t("শান্ত রং, আর এমন কার্ড যেখানে গল্পটাই আগে, ফোনেও মানিয়ে যায়।", "A quiet palette, and cards that put the story first and adapt down to phones."),
          },
          {
            title: t("ভেতরের প্রযুক্তি", "Tech underneath"),
            body: t("সাইটটি React, Vite ও Tailwind v4 দিয়ে তৈরি, তাই দ্রুত খোলে ও সহজে বদলানো যায়।", "React + Vite + Tailwind v4 power the UI, so it stays fast to load and easy to tweak."),
          },
        ].map((item) => (
          <article
            key={item.title}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-2"
          >
            <h3 className="text-lg font-semibold text-gray-900">
              {item.title}
            </h3>
            <p className="text-gray-700 leading-relaxed text-sm">{item.body}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-8 md:grid-cols-[1.5fr_1fr] md:items-start">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">
            {t("লেখার ধরন", "Editorial style")}
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {t("সংখ্যার চেয়ে যত্নকে আমরা বেশি গুরুত্ব দিই। লেখাগুলো বিষয় অনুযায়ী সাজানো, যেমন প্রযুক্তি, ইতিহাস ও সংস্কৃতি, তাই পাঠক হারিয়ে না গিয়ে গভীরে যেতে পারেন।", "mkbs.media leans on thoughtful curation over volume. Stories are grouped by topic, such as technology, history and culture, so readers can dive deep without feeling lost.")}
          </p>
          <div className="flex flex-wrap gap-2 text-xs font-semibold text-gray-700">
            {[t("বাংলা আগে", "Bengali-first"), t("সংক্ষিপ্ত", "Concise"), t("নিজস্ব মত", "Opinionated"), t("মোবাইলে সহজ", "Mobile-friendly")].map(
              (tag) => (
                <span key={tag} className="rounded-full bg-gray-100 px-3 py-1">
                  {tag}
                </span>
              )
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
