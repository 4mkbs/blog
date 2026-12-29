import { t, useTitle } from "../utils/i18n";

export default function PrivacyPage() {
  useTitle(t("গোপনীয়তা নীতি", "Privacy Policy"));
  const sections = [
    {
      title: t("যেসব তথ্য রাখা হয়", "Data Collection"),
      content:
        t("রেজিস্টার করলে আমরা আপনার নাম, ইমেইল ঠিকানা, পাসওয়ার্ডের হ্যাশ এবং আপনি দিলে ছবির ঠিকানা ও পরিচিতি রাখি। আপনার লেখা, মন্তব্য, পছন্দ, সংরক্ষিত লেখা, যাঁদের ও যেসব ট্যাগ অনুসরণ করেন এবং আপনার পাঠানো রিপোর্টও রাখা হয়। কে রিপোর্ট পাঠিয়েছেন তা মডারেটররা দেখতে পান। যোগাযোগ ফর্মে যা লেখেন, উত্তর দেওয়ার জন্য তা রাখা হয়। প্রতিটি লেখা কতবার খোলা হয়েছে গোনা হয়, কে খুলেছেন তা রাখা হয় না। অপব্যবহার ঠেকাতে লগইন বা বার্তা পাঠানোর পর প্রায় এক ঘণ্টা পর্যন্ত আপনার আইপি ঠিকানা রাখা হয়।", "If you register, we store your name, email address, a hash of your password, and the optional picture address and bio. We also store what you write, your comments, likes, saved posts, the people and tags you follow, and reports you send. Moderators see who sent a report. If you use the Contact form, we store what you enter so that we can answer. For each post we count how often it is opened, without recording who opened it. To stop abuse, your IP address is kept for up to about an hour after you sign in or send a message."),
    },
    {
      title: t("কুকি ও ট্র্যাকিং", "Cookies & Tracking"),
      content:
        t("এই সাইটে অন্য কোনো প্রতিষ্ঠানের ট্র্যাকার নেই। লগইন করলে একটি কুকি আপনাকে লগইন অবস্থায় রাখে। পাতার কোনো স্ক্রিপ্ট সেটি পড়তে পারে না এবং বাইরের কোনো সেবাকে তা দেওয়া হয় না।", "This site has no third-party trackers. If you sign in, one cookie keeps you signed in. Scripts on the page cannot read it, and it is never shared with external services."),
    },
    {
      title: t("আপনার লেখা", "User Content"),
      content:
        t("আপনার দেওয়া লেখার মালিক আপনিই। প্রকাশ করলে আপনি আমাদের এই সাইটে সেটি দেখানোর অনুমতি দেন।", "Any posts or content you submit remains your intellectual property. By posting, you grant us a license to display your work on the platform."),
    },
    {
      title: t("অন্য প্রতিষ্ঠানের সেবা", "Third-Party Services"),
      content:
        t("বিজ্ঞাপনদাতা বা বিপণনকারীদের আপনার তথ্য দেওয়া হয় না। আপনার আপলোড করা ছবি Cloudinary তে থাকে, আর একটি ইমেইল সেবা আপনার ঠিকানায় আমাদের ইমেইল পৌঁছে দেয়। বাইরের সাইটের লিংকে সেই সাইটের নিজস্ব গোপনীয়তা নীতি প্রযোজ্য।", "We do not share your data with advertisers or marketers. Pictures you upload are kept by Cloudinary, and an email service delivers our emails to your address. Links to external sites are provided as-is and their privacy policies apply separately."),
    },
    {
      title: t("নিরাপত্তা", "Security"),
      content:
        t("তথ্য আদান-প্রদান সুরক্ষিত রাখতে HTTPS এনক্রিপশন ব্যবহার করা হয়। পাসওয়ার্ড হ্যাশ করে রাখা হয়, কখনো সরাসরি নয়।", "We use industry-standard encryption (HTTPS) to protect data in transit. Passwords are hashed and never stored in plain text."),
    },
    {
      title: t("আপনার অধিকার", "Your Rights"),
      content:
        t("প্রোফাইল থেকে নিজের তথ্য ঠিক করতে ও অ্যাকাউন্ট মুছতে পারেন। তাতে আপনার লেখা, মন্তব্য, পছন্দ ও অনুসরণ মুছে যায়। আপলোড করা ছবি থেকে যেতে পারে; সেগুলো মুছতে বা আপনার তথ্যের কপি পেতে যোগাযোগ পাতা থেকে লিখুন।", "You can correct your details and delete your account in your profile. That deletes your posts, comments, likes and follows. Pictures you uploaded may remain; write to us on the Contact page to have them removed or to get a copy of your data."),
    },
    {
      title: t("এই নীতির পরিবর্তন", "Changes to This Policy"),
      content:
        t("সময়ে সময়ে এই নীতি বদলাতে পারে। বড় পরিবর্তন প্রথম পাতায় জানানো হবে। এরপরও সাইট ব্যবহার করলে পরিবর্তন মেনে নিয়েছেন বলে ধরা হবে।", "We may update this policy from time to time. Significant changes will be announced on the home page. Your continued use indicates acceptance of any updates."),
    },
  ];

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <header className="space-y-3">
        <p className="text-sm font-semibold text-indigo-600">{t("নীতিমালা", "Legal")}</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
          {t("গোপনীয়তা নীতি", "Privacy Policy")}
        </h1>
        <p className="text-gray-700 leading-relaxed">
          {t("আমরা আপনার গোপনীয়তাকে সম্মান করি। আপনার তথ্য কীভাবে নেওয়া, ব্যবহার ও সুরক্ষিত রাখা হয়, এখানে তা বলা আছে।", "We respect your privacy. This policy explains how we collect, use, and protect your information.")}
        </p>
        <p className="text-xs text-gray-500">{t("সর্বশেষ হালনাগাদ: ২৯ ডিসেম্বর, ২০২৬", "Last updated: December 29, 2026")}</p>
      </header>

      <div className="space-y-4">
        {sections.map((section, idx) => (
          <article
            key={idx}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-2"
          >
            <h2 className="text-lg font-semibold text-gray-900">
              {section.title}
            </h2>
            <p className="text-gray-700 leading-relaxed text-sm">
              {section.content}
            </p>
          </article>
        ))}
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">{t("প্রশ্ন আছে?", "Questions?")}</h2>
        <p className="text-gray-700 leading-relaxed">
          {t("গোপনীয়তা বা আপনার তথ্য নিয়ে কোনো প্রশ্ন থাকলে যোগাযোগ পাতা থেকে লিখুন।", "If you have concerns about your privacy or how we handle your data, please reach out via the Contact page.")}
        </p>
        <a
          href="/contact"
          className="inline-block rounded-lg bg-indigo-500 text-white font-semibold px-4 py-2 hover:bg-indigo-400 transition"
        >
          {t("যোগাযোগ করুন", "Contact us")}
        </a>
      </section>
    </main>
  );
}
