import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ListEnd from "../components/ListEnd";
import { useAuth } from "../context/AuthContext";
import { useList } from "../hooks/useList";
import { adminAPI } from "../services/api";
import { categoryName, day, isModerator, number, plural, reasons, roles } from "../utils/labels";
import { messageOf } from "../utils/messages";
import { t, useTitle } from "../utils/i18n";

const small = "px-3 py-1 border rounded text-sm disabled:opacity-60";
const plain = `${small} border-gray-300 text-gray-700 hover:bg-gray-100`;
const danger = `${small} border-red-200 text-red-700 hover:bg-red-50`;
const rowClass = "bg-white border border-gray-200 rounded-lg p-4 flex flex-wrap items-start gap-3";

/** Runs a change, then loads the list again. Shows what went wrong. */
const act = async (request, reload) => {
  try {
    await request();
    await reload();
  } catch (err) {
    alert(messageOf(err));
  }
};

function Reports() {
  const list = useList(
    useCallback(async (page) => {
      const { reports, pagination } = (await adminAPI.getReports(page)).data;
      return { items: reports, pagination };
    }, [])
  );
  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {list.items.map((report) => {
          const { target, type } = report;
          const post = type === "Post" ? target : target?.post;
          return (
            <li key={report._id} className={rowClass}>
              <div className="flex-1 min-w-0 basis-60 space-y-1 text-sm">
                <p className="font-semibold text-gray-900">{reasons()[report.reason]}</p>
                {report.note && <p className="text-gray-700 break-words">“{report.note}”</p>}
                <p className="text-gray-700 break-words">
                  {type === "Post" ? t("লেখা", "Post") : t("মন্তব্য", "Comment")}:{" "}
                  {type === "Comment" && <q>{target?.text}</q>}{" "}
                  {post && <Link to={`/post/${post.slug}`} className="text-blue-700 hover:underline">{post.title}</Link>}
                  {target?.author && ` (${target.author.name})`}
                </p>
                <p className="text-gray-600">{report.reporter?.name}, {day(report.createdAt)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {type === "Post" && target?.status !== "hidden" && (
                  <button type="button" className={danger} onClick={() => act(async () => {
                    await adminAPI.setHidden(target._id, true);
                    await adminAPI.resolveReport(report._id);
                  }, list.reload)}>{t("লেখা লুকান", "Hide post")}</button>
                )}
                {type === "Comment" && (
                  <button type="button" className={danger} onClick={() =>
                    // This also closes the reports about it
                    confirm(t("মন্তব্যটি মুছে ফেলবেন?", "Delete this comment?")) && act(() => adminAPI.deleteComment(target._id), list.reload)
                  }>{t("মন্তব্য মুছুন", "Delete comment")}</button>
                )}
                <button type="button" className={plain} onClick={() => act(() => adminAPI.resolveReport(report._id), list.reload)}>{t("সমস্যা নেই", "No problem")}</button>
              </div>
            </li>
          );
        })}
      </ul>
      <ListEnd list={list} empty={t("কোনো খোলা রিপোর্ট নেই।", "There are no open reports.")} />
    </div>
  );
}

function Search({ label, onSearch }) {
  return (
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); onSearch(new FormData(e.target).get("search").trim()); }}>
      <input name="search" type="search" maxLength={100} aria-label={label} placeholder={label} className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg" />
      <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">{t("খুঁজুন", "Search")}</button>
    </form>
  );
}

function Posts() {
  const [search, setSearch] = useState("");
  const [hiddenOnly, setHiddenOnly] = useState(false);
  const list = useList(
    useCallback(async (page) => {
      const params = { page, search: search || undefined, status: hiddenOnly ? "hidden" : undefined };
      const { posts, pagination } = (await adminAPI.getPosts(params)).data;
      return { items: posts, pagination };
    }, [search, hiddenOnly])
  );
  return (
    <div className="space-y-4">
      <Search label={t("শিরোনাম দিয়ে খুঁজুন", "Search by title")} onSearch={setSearch} />
      <label className="flex gap-2 text-sm text-gray-700">
        <input type="checkbox" checked={hiddenOnly} onChange={(e) => setHiddenOnly(e.target.checked)} /> {t("শুধু লুকানো লেখা", "Only hidden posts")}
      </label>
      <ul className="space-y-3">
        {list.items.map((post) => {
          const hidden = post.status === "hidden";
          return (
            <li key={post._id} className={rowClass}>
              <div className="flex-1 min-w-0 basis-60">
                <p className="font-medium text-gray-900 break-words">
                  {hidden ? post.title : <Link to={`/post/${post.slug}`} className="hover:underline">{post.title}</Link>}
                  {hidden && <span className="ml-2 px-2 py-1 text-xs rounded bg-amber-100 text-amber-800">{t("লুকানো", "Hidden")}</span>}
                </p>
                <p className="text-sm text-gray-600">{[post.author?.name, categoryName(post.category), post.publishedAt && day(post.publishedAt)].filter(Boolean).join(" · ")}</p>
              </div>
              <button type="button" className={hidden ? plain : danger} onClick={() => act(() => adminAPI.setHidden(post._id, !hidden), list.reload)}>
                {hidden ? t("আবার দেখান", "Show again") : t("লুকান", "Hide")}
              </button>
            </li>
          );
        })}
      </ul>
      <ListEnd list={list} empty={t("কোনো লেখা পাওয়া যায়নি।", "No posts found.")} />
    </div>
  );
}

function Categories() {
  const [data, setData] = useState({ categories: [], unlisted: [] });
  const [error, setError] = useState(null);
  const [name, setName] = useState("");

  useEffect(() => {
    adminAPI.getCategories().then(({ data: loaded }) => setData(loaded), (err) => setError(messageOf(err)));
  }, []);

  const change = async (request) => {
    setError(null);
    try {
      setData((await request()).data);
      return true;
    } catch (err) {
      setError(messageOf(err));
      return false;
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        {data.categories.length ? t("লেখকেরা এই তালিকা থেকে ক্যাটেগরি বেছে নেন।", "Authors choose a category from this list.") : t("তালিকা খালি থাকলে লেখকেরা যেকোনো নাম দিতে পারেন।", "While the list is empty, authors can enter any name.")}
      </p>
      <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (await change(() => adminAPI.addCategory(name))) setName(""); }}>
        <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={50} aria-label={t("নতুন ক্যাটেগরি", "New category")} placeholder={t("নতুন ক্যাটেগরি", "New category")} className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg" />
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{t("যোগ করুন", "Add")}</button>
      </form>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <ul className="space-y-2">
        {data.categories.map((category) => (
          <li key={category._id} className={rowClass}>
            <span className="flex-1 text-gray-900">{category.name} <span className="text-sm text-gray-600">({t(`${number(category.count)}টি লেখা`, plural(category.count, "post"))})</span></span>
            <button type="button" className={plain} onClick={() => {
              const next = prompt(t("নতুন নাম। এই ক্যাটেগরির সব লেখাতেও নাম বদলাবে।", "New name. It also changes on every post in this category."), category.name)?.trim();
              if (next && next !== category.name) change(() => adminAPI.renameCategory(category._id, next));
            }}>{t("নাম বদলান", "Rename")}</button>
            <button type="button" className={danger} onClick={() =>
              confirm(t(`"${category.name}" তালিকা থেকে বাদ দেবেন? পুরোনো লেখায় নামটি থাকবে।`, `Remove "${category.name}" from the list? Existing posts keep the name.`)) && change(() => adminAPI.deleteCategory(category._id))
            }>{t("বাদ দিন", "Remove")}</button>
          </li>
        ))}
      </ul>
      {data.unlisted.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold text-gray-900">{t("লেখায় আছে, তালিকায় নেই", "Used by posts, but not on the list")}</h2>
          <ul className="space-y-2">
            {data.unlisted.map(({ name: unlisted, count }) => (
              <li key={unlisted} className={rowClass}>
                <span className="flex-1 text-gray-900">{unlisted} <span className="text-sm text-gray-600">({t(`${number(count)}টি লেখা`, plural(count, "post"))})</span></span>
                <button type="button" className={plain} onClick={() => change(() => adminAPI.addCategory(unlisted))}>{t("তালিকায় যোগ করুন", "Add to the list")}</button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Users() {
  const { user: me } = useAuth();
  const [search, setSearch] = useState("");
  const list = useList(
    useCallback(async (page) => {
      const { users, pagination } = (await adminAPI.getUsers({ page, search: search || undefined })).data;
      return { items: users, pagination };
    }, [search])
  );
  return (
    <div className="space-y-4">
      <Search label={t("নাম বা ইমেইল দিয়ে খুঁজুন", "Search by name or email")} onSearch={setSearch} />
      <ul className="space-y-3">
        {list.items.map((user) => {
          const self = user._id === me._id;
          return (
            <li key={user._id} className={rowClass}>
              <div className="flex-1 min-w-0 basis-60 text-sm">
                <p className="font-medium text-gray-900 break-words">
                  <Link to={`/author/${user._id}`} className="hover:underline">{user.name}</Link>{self && t(" (আপনি)", " (you)")}
                  {user.bannedAt && <span className="ml-2 px-2 py-1 text-xs rounded bg-red-100 text-red-800">{t("বন্ধ", "Suspended")}</span>}
                </p>
                <p className="text-gray-600 break-all">{user.email}{!user.emailVerified && t(" (নিশ্চিত নয়)", " (not verified)")}</p>
              </div>
              <select aria-label={t(`${user.name} এর ভূমিকা`, `Role of ${user.name}`)} value={user.role} disabled={self} className="px-2 py-1 border border-gray-300 rounded text-sm bg-white disabled:opacity-60"
                onChange={(e) => {
                  const role = e.target.value;
                  if (confirm(t(`${user.name} কে "${roles()[role]}" করবেন?`, `Make ${user.name} "${roles()[role]}"?`))) act(() => adminAPI.updateUser(user._id, { role }), list.reload);
                }}>
                {Object.entries(roles()).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <button type="button" disabled={self} className={user.bannedAt ? plain : danger} onClick={() =>
                (user.bannedAt || confirm(t(`${user.name} আর লগইন করতে পারবেন না। তার লেখা থাকবে। ঠিক আছে?`, `${user.name} will not be able to sign in. Their posts stay. Continue?`))) &&
                act(() => adminAPI.updateUser(user._id, { banned: !user.bannedAt }), list.reload)
              }>{user.bannedAt ? t("আবার চালু করুন", "Allow again") : t("অ্যাকাউন্ট বন্ধ করুন", "Suspend account")}</button>
            </li>
          );
        })}
      </ul>
      <ListEnd list={list} empty={t("কাউকে পাওয়া যায়নি।", "Nobody was found.")} />
    </div>
  );
}

const TABS = { reports: Reports, posts: Posts, categories: Categories, users: Users };
const tabNames = () => ({
  reports: t("রিপোর্ট", "Reports"),
  posts: t("লেখা", "Posts"),
  categories: t("ক্যাটেগরি", "Categories"),
  users: t("সদস্য", "Members"),
});

export default function AdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("reports");
  useTitle(t("পরিচালনা", "Administration"));

  if (!isModerator(user)) return <p className="p-12 text-center text-gray-600">{t("এই পাতা শুধু এডিটর ও অ্যাডমিনের জন্য।", "This page is only for editors and admins.")}</p>;
  const Tab = TABS[tab];
  return (
    <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">{t("পরিচালনা", "Administration")}</h1>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("বিভাগ", "Section")}>
        {Object.entries(tabNames()).filter(([key]) => key !== "users" || user.role === "admin").map(([key, label]) => (
          <button key={key} type="button" aria-pressed={key === tab} onClick={() => setTab(key)}
            className={`px-3 py-1 rounded-full text-sm border ${key === tab ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-gray-300 text-gray-700 hover:bg-gray-100"}`}>
            {label}
          </button>
        ))}
        {user.role === "admin" && <Link to="/messages" className="px-3 py-1 text-sm text-blue-700 hover:underline">{t("যোগাযোগের বার্তা", "Contact messages")}</Link>}
      </div>
      <Tab />
    </main>
  );
}
