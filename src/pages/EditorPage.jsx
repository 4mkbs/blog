import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import ImageField from "../components/ImageField";
import RichEditor from "../components/editor/RichEditor";
import { useCategoryNames } from "../hooks/usePosts";
import { postsAPI } from "../services/api";
import { categoryName } from "../utils/labels";
import { messageOf } from "../utils/messages";
import { editorHtml } from "../utils/sanitize";
import { t, useTitle } from "../utils/i18n";

const AUTOSAVE_MS = 1500;
const EMPTY = { title: "", content: "", excerpt: "", category: "", series: "", coverImage: "", tags: "" };

const formOf = (post) => ({
  title: post.title ?? "",
  content: editorHtml(post.content),
  excerpt: post.excerpt ?? "",
  category: post.category ?? "",
  series: post.series ?? "",
  coverImage: post.coverImage ?? "",
  tags: (post.tags ?? []).join(", "),
});

const bodyOf = (form) => ({
  ...form,
  tags: [...new Set(form.tags.split(",").map((t) => t.trim()).filter(Boolean))],
});

const isEmpty = (form) => Object.values(form).every((value) => !value.trim());

const notSaved = () => t("সংরক্ষণ হয়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।", "Not saved. Check your connection and try again.");

// Changes to a post that is already public wait here until the author publishes them
const backupKey = (id) => `unpublished-edit:${id}`;
const readBackup = (id) => {
  try {
    return JSON.parse(localStorage.getItem(backupKey(id)));
  } catch {
    return null;
  }
};

const fieldClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300";

/** Loads the post, then shows the form. The key gives every post a fresh form. */
export default function EditorPage() {
  const { id } = useParams();
  const location = useLocation();
  const [state, setState] = useState({ id: undefined, post: null, error: null });

  useEffect(() => {
    if (!id) return;
    let current = true;
    postsAPI.getMine(id).then(
      ({ data }) => current && setState({ id, post: data, error: null }),
      (err) => current && setState({ id, post: null, error: messageOf(err, notSaved()) })
    );
    return () => {
      current = false;
    };
  }, [id]);

  if (!id) return <EditorForm key={location.key} post={null} />;
  if (state.post && state.id === id) return <EditorForm key={id} post={state.post} />;
  return (
    <main className="max-w-3xl mx-auto px-4 py-12 text-center text-gray-600">
      {state.id === id ? <p role="alert">{state.error}</p> : <p>{t("লোড হচ্ছে...", "Loading...")}</p>}
    </main>
  );
}

function EditorForm({ post }) {
  const navigate = useNavigate();
  const categories = useCategoryNames();
  const [backup] = useState(() => post && post.status !== "draft" ? readBackup(post._id) : null);
  const [form, setForm] = useState(() => backup ?? (post ? formOf(post) : EMPTY));
  const [restored, setRestored] = useState(Boolean(backup));
  const [status, setStatus] = useState(post?.status ?? "draft");
  const [saveState, setSaveState] = useState(post ? "saved" : "new"); // new, saved, changed, saving, failed
  const [error, setError] = useState(null);
  const [publishing, setPublishing] = useState(false);
  // Changing it gives the text editor new starting content
  const [editorKey, setEditorKey] = useState(0);

  const id = useRef(post?._id);
  const latest = useRef(form);
  const queue = useRef(Promise.resolve());
  const leaving = useRef(false);

  const change = (field, value) => {
    const next = { ...latest.current, [field]: value };
    latest.current = next;
    setForm(next);
    setError(null);
    setSaveState("changed");
    if (status !== "draft") localStorage.setItem(backupKey(id.current), JSON.stringify(next));
  };

  /** One request at a time, so an older version cannot overwrite a newer one. */
  const save = useCallback(
    (newStatus) => {
      const run = async () => {
        const sent = latest.current;
        setSaveState("saving");
        const body = { ...bodyOf(sent), status: newStatus };
        const { data } = id.current
          ? await postsAPI.update(id.current, body)
          : await postsAPI.create(body);
        if (!id.current) {
          id.current = data._id;
          // Not through the router, which would load the post again under the author's hands
          if (!leaving.current) window.history.replaceState(window.history.state, "", `/write/${data._id}`);
        }
        setSaveState(latest.current === sent ? "saved" : "changed");
        return data;
      };
      const result = queue.current.then(run);
      queue.current = result.catch(() => setSaveState("failed"));
      return result;
    },
    []
  );

  // Drafts save themselves shortly after the last change
  useEffect(() => {
    if (status !== "draft" || saveState !== "changed" || publishing) return;
    if (!id.current && isEmpty(form)) return;
    const timer = setTimeout(() => save("draft").catch((err) => setError(messageOf(err, notSaved()))), AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [form, status, saveState, publishing, save]);

  // Leaving within the page: save what the timer has not saved yet
  useEffect(() => {
    leaving.current = false;
    return () => {
      leaving.current = true;
    };
  }, []);
  const pending = status === "draft" && ["changed", "saving", "failed"].includes(saveState) && !isEmpty(form);
  const pendingRef = useRef(false);
  useEffect(() => {
    pendingRef.current = pending && saveState !== "saving";
  }, [pending, saveState]);
  useEffect(
    () => () => {
      if (pendingRef.current) save("draft").catch(() => {});
    },
    [save]
  );
  // Closing the tab: ask first
  useEffect(() => {
    if (!pending) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [pending]);

  useTitle(t("লেখা", "Write"));

  const publish = async () => {
    setError(null);
    if (!form.title.trim()) return setError(t("শিরোনাম দিন।", "Enter a title."));
    if (!form.content.trim()) return setError(t("কিছু লিখুন, তারপর প্রকাশ করুন।", "Write something before you publish."));
    setPublishing(true);
    try {
      const saved = await save("published");
      localStorage.removeItem(backupKey(saved._id));
      pendingRef.current = false;
      navigate(saved.status === "published" ? `/post/${saved.slug}` : "/dashboard");
    } catch (err) {
      setError(messageOf(err, notSaved()));
      setPublishing(false);
    }
  };

  const unpublish = async () => {
    if (!confirm(t("লেখাটি আর কেউ দেখতে পাবে না, শুধু আপনার ড্রাফটে থাকবে। ঠিক আছে?", "Nobody else will see this post. It stays in your drafts. Continue?"))) return;
    setPublishing(true);
    try {
      const saved = await save("draft");
      localStorage.removeItem(backupKey(saved._id));
      setStatus(saved.status);
      setRestored(false);
    } catch (err) {
      setError(messageOf(err, notSaved()));
    } finally {
      setPublishing(false);
    }
  };

  const discard = () => {
    localStorage.removeItem(backupKey(post._id));
    latest.current = formOf(post);
    setForm(latest.current);
    setEditorKey((key) => key + 1);
    setRestored(false);
    setSaveState("saved");
  };

  const isDraft = status === "draft";
  const saveText = {
    new: "",
    saved: isDraft ? t("ড্রাফট সংরক্ষিত", "Draft saved") : "",
    changed: isDraft ? "" : t("পরিবর্তন এখনো প্রকাশ হয়নি", "Changes are not published yet"),
    saving: t("সংরক্ষণ হচ্ছে...", "Saving..."),
    failed: t("সংরক্ষণ হয়নি", "Not saved"),
  }[saveState];

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-semibold text-gray-900 mr-auto">
          {!isDraft ? t("লেখা এডিট", "Edit post") : post ? t("ড্রাফট", "Draft") : t("নতুন লেখা", "New post")}
        </h1>
        <span role="status" className="text-sm text-gray-600">{saveText}</span>
        {status === "published" && (
          <button type="button" onClick={unpublish} disabled={publishing} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-60">
            {t("ড্রাফটে ফেরান", "Back to draft")}
          </button>
        )}
        <button type="button" onClick={publish} disabled={publishing} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60">
          {isDraft ? t("প্রকাশ করুন", "Publish") : t("আপডেট করুন", "Update")}
        </button>
      </div>

      {status === "hidden" && (
        <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 p-4 rounded">
          {t("একজন মডারেটর এই লেখাটি লুকিয়ে রেখেছেন, তাই অন্য কেউ এটি দেখতে পায় না।", "A moderator has hidden this post, so nobody else can see it.")}{" "}
          <Link to="/contact" className="underline">{t("যোগাযোগ করুন", "Contact us")}</Link>
        </p>
      )}
      {restored && (
        <div className="flex flex-wrap items-center gap-3 text-sm text-blue-900 bg-blue-50 border border-blue-200 p-4 rounded">
          <span className="mr-auto">{t("আপনার আগের অপ্রকাশিত পরিবর্তন ফিরিয়ে আনা হয়েছে।", "Your earlier unpublished changes were restored.")}</span>
          <button type="button" onClick={discard} className="underline">{t("পরিবর্তন বাদ দিন", "Discard changes")}</button>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-red-700 bg-red-50 p-4 rounded">{error}</p>}

      <input
        value={form.title}
        onChange={(e) => change("title", e.target.value)}
        maxLength={200}
        placeholder={t("শিরোনাম", "Title")}
        aria-label={t("শিরোনাম", "Title")}
        className="w-full text-3xl font-bold text-gray-900 placeholder-gray-400 focus:outline-none"
      />
      <RichEditor key={editorKey} initial={form.content} onChange={(html) => change("content", html)} />

      <section className="space-y-4 border-t border-gray-200 pt-6" aria-label={t("প্রকাশের তথ্য", "Publishing details")}>
        <ImageField label={t("কভার ছবি", "Cover picture")} value={form.coverImage} onChange={(url) => change("coverImage", url)} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1 text-sm font-medium text-gray-700">
            <span>{t("ক্যাটেগরি", "Category")}</span>
            {categories.length ? (
              <select value={form.category} onChange={(e) => change("category", e.target.value)} className={`${fieldClass} bg-white`}>
                <option value="">{t("বেছে নিন", "Choose one")}</option>
                {/* A post keeps a category that is no longer on the list */}
                {[...new Set([...categories, form.category].filter(Boolean))].map((name) => <option key={name} value={name}>{categoryName(name)}</option>)}
              </select>
            ) : (
              <input value={form.category} maxLength={50} onChange={(e) => change("category", e.target.value)} className={fieldClass} />
            )}
          </label>
          <label className="block space-y-1 text-sm font-medium text-gray-700">
            <span>{t("ট্যাগ (কমা দিয়ে আলাদা করুন)", "Tags (separate with commas)")}</span>
            <input value={form.tags} onChange={(e) => change("tags", e.target.value)} className={fieldClass} />
          </label>
        </div>
        <label className="block space-y-1 text-sm font-medium text-gray-700">
          <span>{t("সিরিজ (ঐচ্ছিক, একই নামের লেখাগুলো একসাথে দেখাবে)", "Series (optional, posts with the same name are shown together)")}</span>
          <input value={form.series} maxLength={100} onChange={(e) => change("series", e.target.value)} className={fieldClass} />
        </label>
        <label className="block space-y-1 text-sm font-medium text-gray-700">
          <span>{t("সারাংশ (খালি রাখলে লেখার শুরু থেকে নেওয়া হবে)", "Summary (left empty, the start of the text is used)")}</span>
          <textarea value={form.excerpt} maxLength={500} rows={3} onChange={(e) => change("excerpt", e.target.value)} className={fieldClass} />
        </label>
      </section>
    </main>
  );
}
