import { useState } from "react";
import { messageOf } from "../utils/messages";
import { t } from "../utils/i18n";

/** A small form: `onSubmit` gets the fields and returns the text to show when it worked. */
export default function ActionForm({ fields, button, danger = false, onSubmit }) {
  const [state, setState] = useState({ busy: false, done: null, error: null });

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    setState({ busy: true, done: null, error: null });
    try {
      const done = await onSubmit(Object.fromEntries(new FormData(form)));
      setState({ busy: false, done, error: null });
      form.reset();
    } catch (err) {
      setState({ busy: false, done: null, error: messageOf(err) });
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {fields.map(({ label, ...input }) => (
        <label key={input.name} className="block space-y-1 text-sm text-gray-700">
          <span>{label}</span>
          <input required {...input} className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300" />
        </label>
      ))}
      {state.error && <p role="alert" className="text-sm text-red-700 bg-red-50 p-3 rounded">{state.error}</p>}
      {state.done && <p role="status" className="text-sm text-green-700 bg-green-50 p-3 rounded">{state.done}</p>}
      <button disabled={state.busy} className={`px-4 py-2 rounded-lg text-white disabled:opacity-60 ${danger ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"}`}>
        {state.busy ? t("অপেক্ষা করুন...", "Please wait...") : button}
      </button>
    </form>
  );
}
