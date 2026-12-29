import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usersAPI } from "../services/api";
import ActionForm from "./ActionForm";
import { t } from "../utils/i18n";

export default function AccountSettings() {
  const { clear } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <section className="bg-white rounded-lg shadow-md p-8 mt-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">{t("পাসওয়ার্ড বদলান", "Change password")}</h2>
        <ActionForm
          fields={[
            { name: "currentPassword", type: "password", label: t("বর্তমান পাসওয়ার্ড", "Current password"), autoComplete: "current-password" },
            { name: "password", type: "password", label: t("নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)", "New password (at least 8 characters)"), minLength: 8, autoComplete: "new-password" },
          ]}
          button={t("পাসওয়ার্ড বদলান", "Change password")}
          onSubmit={async (data) => {
            await usersAPI.changePassword(data);
            return t("পাসওয়ার্ড বদলানো হয়েছে। অন্য সব ডিভাইস থেকে লগ আউট হয়েছে।", "Your password was changed. All other devices were signed out.");
          }}
        />
      </section>
      <section className="bg-white rounded-lg shadow-md p-8 mt-6 space-y-4 border border-red-200">
        <h2 className="text-lg font-semibold text-gray-900">{t("অ্যাকাউন্ট মুছুন", "Delete account")}</h2>
        <p className="text-sm text-gray-700">{t("আপনার সব লেখা, মন্তব্য ও তথ্য মুছে যাবে। এগুলো আর ফেরত আনা যাবে না।", "All your posts, comments and details will be deleted. They cannot be brought back.")}</p>
        <ActionForm
          danger
          fields={[{ name: "password", type: "password", label: t("নিশ্চিত করতে পাসওয়ার্ড দিন", "Enter your password to confirm"), autoComplete: "current-password" }]}
          button={t("চিরতরে মুছুন", "Delete forever")}
          onSubmit={async ({ password }) => {
            if (!confirm(t("শেষবার জিজ্ঞাসা: অ্যাকাউন্ট ও সব লেখা মুছে ফেলবেন?", "Last question: delete your account and all your posts?"))) return null;
            await usersAPI.deleteAccount(password);
            clear();
            navigate("/");
          }}
        />
      </section>
    </>
  );
}
