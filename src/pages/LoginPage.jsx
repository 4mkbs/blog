import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { t, useTitle } from "../utils/i18n";

export default function LoginPage() {
  useTitle(t("লগইন", "Sign in"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!email || !password)
      return setError(t("ইমেইল ও পাসওয়ার্ড দিন।", "Please provide email and password."));
    try {
      setLoading(true);
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.message || t("লগইন হয়নি। আবার চেষ্টা করুন।", "Login failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-md p-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">{t("লগইন", "Sign in")}</h1>
        <p className="text-sm text-gray-500 mb-6">
          {t("আপনার ইমেল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন", "Enter your email address and password")}
        </p>

        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 p-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="text-sm text-gray-600">{t("ইমেইল", "Email")}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-200 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm text-gray-600">{t("পাসওয়ার্ড", "Password")}</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-200 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
              placeholder={t("আপনার পাসওয়ার্ড", "Your password")}
              required
            />
          </label>

          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-60"
            disabled={loading}
          >
            {loading ? t("অপেক্ষা করুন...", "Processing...") : t("লগইন", "Sign in")}
          </button>
        </form>

        <Link to="/forgot-password" className="block mt-4 text-sm text-blue-600 hover:underline">
          {t("পাসওয়ার্ড ভুলে গেছেন?", "Forgot your password?")}
        </Link>
        <div className="mt-4 text-sm text-gray-600">
          {t("নতুন ব্যবহারকারী?", "New here?")}{" "}
          <Link to="/register" className="text-blue-600 hover:underline">
            {t("রেজিস্টার করুন", "Register")}
          </Link>
        </div>
      </div>
    </main>
  );
}
