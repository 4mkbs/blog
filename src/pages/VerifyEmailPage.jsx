import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { useAuth } from "../context/AuthContext";
import { usersAPI } from "../services/api";
import { messageOf } from "../utils/messages";

export default function VerifyEmailPage() {
  const { user, loading, reloadUser } = useAuth();
  const [state, setState] = useState({ busy: false, done: false, error: null });

  // A button, because some mail programs open links by themselves and would use it up
  const verify = async () => {
    setState({ busy: true, done: false, error: null });
    try {
      await usersAPI.verifyEmail(window.location.hash.slice(1));
      if (user) await reloadUser().catch(() => {});
      setState({ busy: false, done: true, error: null });
    } catch (err) {
      setState({ busy: false, done: false, error: messageOf(err) });
    }
  };

  return (
    <AuthCard title="ইমেইল নিশ্চিত করুন">
      {state.done ? (
        <p role="status" className="text-gray-700">
          ধন্যবাদ, আপনার ইমেইল নিশ্চিত হয়েছে। <Link to={user ? "/write" : "/login"} className="text-blue-700 underline">{user ? "লেখা শুরু করুন" : "লগইন করুন"}</Link>
        </p>
      ) : (
        <button type="button" onClick={verify} disabled={state.busy || loading} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60">
          {state.busy ? "অপেক্ষা করুন..." : "নিশ্চিত করুন"}
        </button>
      )}
      {state.error && <p role="alert" className="text-sm text-red-700 bg-red-50 p-3 rounded">{state.error}</p>}
    </AuthCard>
  );
}
