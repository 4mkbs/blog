import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { postsAPI } from "../services/api";
import { number, plural } from "../utils/labels";
import { messageOf } from "../utils/messages";
import { locale, t, useTitle } from "../utils/i18n";

const shortDay = (day) =>
  new Date(`${day}T00:00:00`).toLocaleDateString(locale(), { day: "numeric", month: "short" });

function DailyViews({ daily }) {
  const [active, setActive] = useState(null);
  const max = Math.max(...daily.map((d) => d.views), 1);
  const shown = daily[active];
  return (
    <section className="bg-white border border-gray-200 rounded-lg p-5 space-y-3">
      <div className="flex flex-wrap justify-between gap-2">
        <h2 className="font-semibold text-gray-900">{t("গত ৩০ দিনে কতবার পড়া হয়েছে", "Views in the last 30 days")}</h2>
        <p className="text-sm text-gray-600" aria-live="polite">
          {shown ? `${shortDay(shown.day)}: ${t(`${number(shown.views)} বার`, plural(shown.views, "view"))}` : t(`এক দিনে সর্বোচ্চ ${number(Math.max(...daily.map((d) => d.views)))} বার`, `At most ${plural(Math.max(...daily.map((d) => d.views)), "view")} in a day`)}
        </p>
      </div>
      <div className="flex items-end gap-0.5 h-40 border-b border-gray-300" onMouseLeave={() => setActive(null)} aria-hidden="true">
        {daily.map(({ day, views }, i) => (
          // The whole column reacts, not only the bar
          <div key={day} className="flex-1 h-full flex items-end" onMouseEnter={() => setActive(i)} onClick={() => setActive(i)}>
            <div className={`w-full rounded-t ${active === i ? "bg-blue-800" : "bg-blue-600"}`} style={{ height: `${(views / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-xs text-gray-600" aria-hidden="true">
        <span>{shortDay(daily[0].day)}</span>
        <span>{shortDay(daily.at(-1).day)}</span>
      </div>
      <details className="text-sm text-gray-700">
        <summary className="cursor-pointer">{t("সংখ্যায় দেখুন", "Show the numbers")}</summary>
        <table className="mt-2">
          <thead><tr><th className="pr-6 text-left">{t("দিন", "Day")}</th><th className="text-right">{t("পড়া হয়েছে", "Views")}</th></tr></thead>
          <tbody>
            {daily.map(({ day, views }) => (
              <tr key={day}><td className="pr-6">{shortDay(day)}</td><td className="text-right">{number(views)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

export default function StatsPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useTitle(t("পরিসংখ্যান", "Statistics"));
  useEffect(() => {
    postsAPI.getStats().then(({ data }) => setStats(data), (err) => setError(messageOf(err)));
  }, []);

  const sum = (field) => stats.posts.reduce((total, post) => total + post[field], 0);

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">{t("পরিসংখ্যান", "Statistics")}</h1>
      {error && <p role="alert" className="text-sm text-red-700 bg-red-50 p-4 rounded">{error}</p>}
      {!stats && !error && <p className="text-gray-600">{t("লোড হচ্ছে...", "Loading...")}</p>}
      {stats && (
        <>
          <dl className="grid grid-cols-3 gap-3">
            {[[t("পড়া হয়েছে", "Views"), "views"], [t("পছন্দ", "Likes"), "likes"], [t("মন্তব্য", "Comments"), "comments"]].map(([label, field]) => (
              <div key={field} className="bg-white border border-gray-200 rounded-lg p-4">
                <dt className="text-sm text-gray-600">{label}</dt>
                <dd className="text-2xl font-semibold text-gray-900">{number(sum(field))}</dd>
              </div>
            ))}
          </dl>
          <DailyViews daily={stats.daily} />
          {stats.posts.length === 0 ? (
            <p className="text-gray-600">{t("এখনো কোনো লেখা প্রকাশ করেননি।", "You have not published anything yet.")}</p>
          ) : (
            <div className="bg-white border border-gray-200 rounded-lg overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-gray-600 border-b border-gray-200">
                  <tr>
                    <th className="p-3 text-left font-medium">{t("লেখা", "Posts")}</th>
                    <th className="p-3 text-right font-medium">{t("পড়া", "Views")}</th>
                    <th className="p-3 text-right font-medium">{t("পছন্দ", "Likes")}</th>
                    <th className="p-3 text-right font-medium">{t("মন্তব্য", "Comments")}</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.posts.map((post) => (
                    <tr key={post._id} className="border-b border-gray-100 last:border-0">
                      <td className="p-3 text-gray-900"><Link to={`/post/${post.slug}`} className="hover:underline">{post.title}</Link></td>
                      <td className="p-3 text-right">{number(post.views)}</td>
                      <td className="p-3 text-right">{number(post.likes)}</td>
                      <td className="p-3 text-right">{number(post.comments)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </main>
  );
}
