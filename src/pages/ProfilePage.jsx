import { useState } from "react";
import AccountSettings from "../components/AccountSettings";
import ImageField from "../components/ImageField";
import { useAuth } from "../context/AuthContext";
import { t, useTitle } from "../utils/i18n";

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    avatar: user?.avatar || "",
    bio: user?.bio || "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  useTitle(t("আমার প্রোফাইল", "My profile"));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!form.name) return setError(t("নাম দিন।", "Name is required"));

    try {
      setLoading(true);
      await updateProfile(form);
      setMessage(t("প্রোফাইল আপডেট হয়েছে।", "Profile updated successfully!"));
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setError(err.message || t("আপডেট হয়নি। আবার চেষ্টা করুন।", "Failed to update profile"));
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">
              {t("আমার প্রোফাইল", "My profile")}
            </h1>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              {t("লগ আউট", "Sign out")}
            </button>
          </div>

          {error && (
            <div className="mb-4 text-sm text-red-700 bg-red-50 p-4 rounded">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-4 text-sm text-green-700 bg-green-50 p-4 rounded">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email (read-only) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("ইমেইল", "Email")}
              </label>
              <input
                type="email"
                value={user.email}
                disabled
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">
                {t("আপনার ইমেইল পরিবর্তন করা যাবে না", "Your email address cannot be changed")}
              </p>
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("নাম", "Name")}
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder={t("আপনার নাম", "Your name")}
              />
            </div>

            {/* Avatar */}
            <ImageField
              round
              label={t("প্রোফাইল ছবি", "Profile picture")}
              value={form.avatar}
              onChange={(avatar) => setForm({ ...form, avatar })}
            />

            {/* Bio */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("বায়োগ্রাফি", "About you")}
              </label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder={t("আপনার সংক্ষিপ্ত পরিচয়", "A short introduction")}
                rows={4}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? t("আপডেট হচ্ছে...", "Updating...") : t("প্রোফাইল আপডেট করুন", "Update profile")}
            </button>
          </form>
        </div>
        <AccountSettings />
      </div>
    </main>
  );
}
