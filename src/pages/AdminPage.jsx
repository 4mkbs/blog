import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ListEnd from "../components/ListEnd";
import { useAuth } from "../context/AuthContext";
import { useList } from "../hooks/useList";
import { adminAPI } from "../services/api";
import { REASONS, ROLES, day, isModerator, number } from "../utils/labels";
import { messageOf } from "../utils/messages";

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
                <p className="font-semibold text-gray-900">{REASONS[report.reason]}</p>
                {report.note && <p className="text-gray-700 break-words">“{report.note}”</p>}
                <p className="text-gray-700 break-words">
                  {type === "Post" ? "লেখা" : "মন্তব্য"}:{" "}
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
                  }, list.reload)}>লেখা লুকান</button>
                )}
                {type === "Comment" && (
                  <button type="button" className={danger} onClick={() =>
                    // This also closes the reports about it
                    confirm("মন্তব্যটি মুছে ফেলবেন?") && act(() => adminAPI.deleteComment(target._id), list.reload)
                  }>মন্তব্য মুছুন</button>
                )}
                <button type="button" className={plain} onClick={() => act(() => adminAPI.resolveReport(report._id), list.reload)}>সমস্যা নেই</button>
              </div>
            </li>
          );
        })}
      </ul>
      <ListEnd list={list} empty="কোনো খোলা রিপোর্ট নেই।" />
    </div>
  );
}

function Search({ label, onSearch }) {
  return (
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); onSearch(new FormData(e.target).get("search").trim()); }}>
      <input name="search" type="search" maxLength={100} aria-label={label} placeholder={label} className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg" />
      <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">খুঁজুন</button>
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
      <Search label="শিরোনাম দিয়ে খুঁজুন" onSearch={setSearch} />
      <label className="flex gap-2 text-sm text-gray-700">
        <input type="checkbox" checked={hiddenOnly} onChange={(e) => setHiddenOnly(e.target.checked)} /> শুধু লুকানো লেখা
      </label>
      <ul className="space-y-3">
        {list.items.map((post) => {
          const hidden = post.status === "hidden";
          return (
            <li key={post._id} className={rowClass}>
              <div className="flex-1 min-w-0 basis-60">
                <p className="font-medium text-gray-900 break-words">
                  {hidden ? post.title : <Link to={`/post/${post.slug}`} className="hover:underline">{post.title}</Link>}
                  {hidden && <span className="ml-2 px-2 py-1 text-xs rounded bg-amber-100 text-amber-800">লুকানো</span>}
                </p>
                <p className="text-sm text-gray-600">{[post.author?.name, post.category, post.publishedAt && day(post.publishedAt)].filter(Boolean).join(" · ")}</p>
              </div>
              <button type="button" className={hidden ? plain : danger} onClick={() => act(() => adminAPI.setHidden(post._id, !hidden), list.reload)}>
                {hidden ? "আবার দেখান" : "লুকান"}
              </button>
            </li>
          );
        })}
      </ul>
      <ListEnd list={list} empty="কোনো লেখা পাওয়া যায়নি।" />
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
        {data.categories.length ? "লেখকেরা এই তালিকা থেকে ক্যাটেগরি বেছে নেন।" : "তালিকা খালি থাকলে লেখকেরা যেকোনো নাম দিতে পারেন।"}
      </p>
      <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (await change(() => adminAPI.addCategory(name))) setName(""); }}>
        <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={50} aria-label="নতুন ক্যাটেগরি" placeholder="নতুন ক্যাটেগরি" className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg" />
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">যোগ করুন</button>
      </form>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <ul className="space-y-2">
        {data.categories.map((category) => (
          <li key={category._id} className={rowClass}>
            <span className="flex-1 text-gray-900">{category.name} <span className="text-sm text-gray-600">({number(category.count)}টি লেখা)</span></span>
            <button type="button" className={plain} onClick={() => {
              const next = prompt("নতুন নাম। এই ক্যাটেগরির সব লেখাতেও নাম বদলাবে।", category.name)?.trim();
              if (next && next !== category.name) change(() => adminAPI.renameCategory(category._id, next));
            }}>নাম বদলান</button>
            <button type="button" className={danger} onClick={() =>
              confirm(`"${category.name}" তালিকা থেকে বাদ দেবেন? পুরোনো লেখায় নামটি থাকবে।`) && change(() => adminAPI.deleteCategory(category._id))
            }>বাদ দিন</button>
          </li>
        ))}
      </ul>
      {data.unlisted.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold text-gray-900">লেখায় আছে, তালিকায় নেই</h2>
          <ul className="space-y-2">
            {data.unlisted.map(({ name: unlisted, count }) => (
              <li key={unlisted} className={rowClass}>
                <span className="flex-1 text-gray-900">{unlisted} <span className="text-sm text-gray-600">({number(count)}টি লেখা)</span></span>
                <button type="button" className={plain} onClick={() => change(() => adminAPI.addCategory(unlisted))}>তালিকায় যোগ করুন</button>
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
      <Search label="নাম বা ইমেইল দিয়ে খুঁজুন" onSearch={setSearch} />
      <ul className="space-y-3">
        {list.items.map((user) => {
          const self = user._id === me._id;
          return (
            <li key={user._id} className={rowClass}>
              <div className="flex-1 min-w-0 basis-60 text-sm">
                <p className="font-medium text-gray-900 break-words">
                  <Link to={`/author/${user._id}`} className="hover:underline">{user.name}</Link>{self && " (আপনি)"}
                  {user.bannedAt && <span className="ml-2 px-2 py-1 text-xs rounded bg-red-100 text-red-800">বন্ধ</span>}
                </p>
                <p className="text-gray-600 break-all">{user.email}{!user.emailVerified && " (নিশ্চিত নয়)"}</p>
              </div>
              <select aria-label={`${user.name} এর ভূমিকা`} value={user.role} disabled={self} className="px-2 py-1 border border-gray-300 rounded text-sm bg-white disabled:opacity-60"
                onChange={(e) => {
                  const role = e.target.value;
                  if (confirm(`${user.name} কে "${ROLES[role]}" করবেন?`)) act(() => adminAPI.updateUser(user._id, { role }), list.reload);
                }}>
                {Object.entries(ROLES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <button type="button" disabled={self} className={user.bannedAt ? plain : danger} onClick={() =>
                (user.bannedAt || confirm(`${user.name} আর লগইন করতে পারবেন না। তার লেখা থাকবে। ঠিক আছে?`)) &&
                act(() => adminAPI.updateUser(user._id, { banned: !user.bannedAt }), list.reload)
              }>{user.bannedAt ? "আবার চালু করুন" : "অ্যাকাউন্ট বন্ধ করুন"}</button>
            </li>
          );
        })}
      </ul>
      <ListEnd list={list} empty="কাউকে পাওয়া যায়নি।" />
    </div>
  );
}

const TABS = { reports: ["রিপোর্ট", Reports], posts: ["লেখা", Posts], categories: ["ক্যাটেগরি", Categories], users: ["সদস্য", Users] };

export default function AdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("reports");
  useEffect(() => {
    document.title = "পরিচালনা - mkbs.media";
  }, []);

  if (!isModerator(user)) return <p className="p-12 text-center text-gray-600">এই পাতা শুধু এডিটর ও অ্যাডমিনের জন্য।</p>;
  const Tab = TABS[tab][1];
  return (
    <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">পরিচালনা</h1>
      <div className="flex flex-wrap gap-2" role="group" aria-label="বিভাগ">
        {Object.entries(TABS).filter(([key]) => key !== "users" || user.role === "admin").map(([key, [label]]) => (
          <button key={key} type="button" aria-pressed={key === tab} onClick={() => setTab(key)}
            className={`px-3 py-1 rounded-full text-sm border ${key === tab ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-gray-300 text-gray-700 hover:bg-gray-100"}`}>
            {label}
          </button>
        ))}
        {user.role === "admin" && <Link to="/messages" className="px-3 py-1 text-sm text-blue-700 hover:underline">যোগাযোগের বার্তা</Link>}
      </div>
      <Tab />
    </main>
  );
}
