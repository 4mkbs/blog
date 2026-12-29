import { useRef, useState } from "react";
import { uploadPicture } from "../utils/upload";

/** A picture that can be uploaded or given as a web address. */
export default function ImageField({ label, value, onChange, round = false }) {
  const input = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const choose = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // so the same file can be chosen again
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      onChange(await uploadPicture(file));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium text-gray-700">{label}</span>
      {value && (
        <img
          src={value}
          alt=""
          className={
            round
              ? "h-20 w-20 rounded-full object-cover border border-gray-300"
              : "max-h-64 w-full rounded-lg object-cover border border-gray-200"
          }
        />
      )}
      <div className="flex flex-wrap gap-2">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={choose} aria-label={`${label} আপলোড`} />
        <button
          type="button"
          onClick={() => input.current.click()}
          disabled={uploading}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-60"
        >
          {uploading ? "আপলোড হচ্ছে..." : value ? "ছবি বদলান" : "ছবি আপলোড করুন"}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="px-3 py-2 text-sm text-red-700 rounded-lg hover:bg-red-50"
          >
            সরান
          </button>
        )}
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="অথবা ছবির লিংক দিন"
          aria-label={`${label} লিংক`}
          className="flex-1 min-w-48 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
