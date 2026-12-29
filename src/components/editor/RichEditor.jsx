import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import { uploadPicture } from "../../utils/upload";
import { t } from "../../utils/i18n";

const isPicture = (file) => file.type.startsWith("image/");

const extensions = [
  StarterKit.configure({ link: { openOnClick: false, defaultProtocol: "https" } }),
  Image,
  Placeholder.configure({ placeholder: () => t("এখানে লিখুন...", "Write here...") }),
];

// [name for isActive, its options, label, what is shown, command]
const buttons = () => [
  ["heading", { level: 2 }, t("বড় শিরোনাম", "Large heading"), "H2", (c) => c.toggleHeading({ level: 2 })],
  ["heading", { level: 3 }, t("ছোট শিরোনাম", "Small heading"), "H3", (c) => c.toggleHeading({ level: 3 })],
  ["bold", {}, t("বোল্ড", "Bold"), <b key="b">B</b>, (c) => c.toggleBold()],
  ["italic", {}, t("ইটালিক", "Italic"), <i key="i">I</i>, (c) => c.toggleItalic()],
  ["bulletList", {}, t("বুলেট তালিকা", "Bullet list"), "•", (c) => c.toggleBulletList()],
  ["orderedList", {}, t("নম্বর তালিকা", "Numbered list"), "1.", (c) => c.toggleOrderedList()],
  ["blockquote", {}, t("উদ্ধৃতি", "Quote"), "❝", (c) => c.toggleBlockquote()],
  ["codeBlock", {}, t("কোড", "Code"), "</>", (c) => c.toggleCodeBlock()],
];

const buttonClass = (active) =>
  `min-w-9 h-9 px-2 rounded text-sm disabled:opacity-40 ${
    active ? "bg-blue-100 text-blue-800" : "text-gray-700 hover:bg-gray-100"
  }`;

/** Starts with `initial` and reports the HTML of every change, "" when empty. */
export default function RichEditor({ initial, onChange }) {
  const fileInput = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const addPictures = async (view, files, at) => {
    setError(null);
    setUploading(true);
    try {
      for (const file of files) {
        const src = await uploadPicture(file);
        if (view.isDestroyed) return;
        const position = Math.min(at ?? view.state.selection.to, view.state.doc.content.size);
        view.dispatch(view.state.tr.insert(position, view.state.schema.nodes.image.create({ src })));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  // Pasted or dropped picture files are uploaded, everything else works as usual
  const takeFiles = (view, list, at) => {
    const files = [...(list ?? [])].filter(isPicture);
    if (!files.length) return false;
    addPictures(view, files, at);
    return true;
  };

  const editor = useEditor({
    extensions,
    content: initial,
    editorProps: {
      attributes: () => ({
        class: "prose max-w-none min-h-72 p-4 break-words focus:outline-none",
        "aria-label": t("মূল লেখা", "Post text"),
        role: "textbox",
        "aria-multiline": "true",
      }),
      handlePaste: (view, event) =>
        // Copies from Word contain both text and a picture of the text
        !event.clipboardData?.types.includes("text/html") &&
        takeFiles(view, event.clipboardData?.files),
      handleDrop: (view, event, slice, moved) =>
        !moved &&
        takeFiles(
          view,
          event.dataTransfer?.files,
          view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos
        ),
    },
    onUpdate: ({ editor: current }) => onChange(current.isEmpty ? "" : current.getHTML()),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      active: buttons().map(([name, options]) => current.isActive(name, options)),
      link: current.isActive("link"),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });

  const setLink = () => {
    const url = prompt(t("লিংক (খালি রাখলে লিংক সরে যাবে)", "Link (leave empty to remove it)"), editor.getAttributes("link").href ?? "https://");
    if (url === null) return;
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!url.trim() || url.trim() === "https://") chain.unsetLink().run();
    else if (editor.state.selection.empty && !editor.isActive("link")) {
      chain.insertContent({ type: "text", text: url.trim(), marks: [{ type: "link", attrs: { href: url.trim() } }] }).run();
    } else chain.setLink({ href: url.trim() }).run();
  };

  return (
    <div className="border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-blue-300">
      <div
        role="toolbar"
        aria-label={t("লেখার টুল", "Text tools")}
        // The cursor stays in the text, so typing can go on right after a click
        onMouseDown={(e) => e.preventDefault()}
        className="sticky top-16 z-10 flex flex-wrap gap-1 p-2 bg-white border-b border-gray-200 rounded-t-lg"
      >
        {buttons().map(([, , label, shown, command], i) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={state.active[i]}
            className={buttonClass(state.active[i])}
            onClick={() => command(editor.chain().focus()).run()}
          >
            {shown}
          </button>
        ))}
        <button type="button" aria-pressed={state.link} className={buttonClass(state.link)} onClick={setLink}>
          {t("লিংক", "Link")}
        </button>
        <button type="button" className={buttonClass(false)} disabled={uploading} onClick={() => fileInput.current.click()}>
          {uploading ? t("আপলোড হচ্ছে...", "Uploading...") : t("ছবি", "Picture")}
        </button>
        <input
          ref={fileInput}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          aria-label={t("লেখায় ছবি যোগ", "Add pictures to the text")}
          onChange={(e) => {
            takeFiles(editor.view, e.target.files);
            e.target.value = "";
          }}
        />
        <button type="button" aria-label={t("আগের অবস্থা", "Undo")} title={t("আগের অবস্থা", "Undo")} className={buttonClass(false)} disabled={!state.canUndo} onClick={() => editor.chain().focus().undo().run()}>
          ↶
        </button>
        <button type="button" aria-label={t("আবার করুন", "Redo")} title={t("আবার করুন", "Redo")} className={buttonClass(false)} disabled={!state.canRedo} onClick={() => editor.chain().focus().redo().run()}>
          ↷
        </button>
      </div>
      {error && <p role="alert" className="px-4 pt-3 text-sm text-red-700">{error}</p>}
      <EditorContent editor={editor} />
    </div>
  );
}
