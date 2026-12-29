import { useState } from "react";
import { Link } from "react-router-dom";
import ActionForm from "../components/ActionForm";
import AuthCard from "../components/AuthCard";
import { useAuth } from "../context/AuthContext";
import { usersAPI } from "../services/api";
import { t } from "../utils/i18n";

export default function ResetPasswordPage() {
  const { clear } = useAuth();
  const [done, setDone] = useState(false);
  return (
    <AuthCard title={t("নতুন পাসওয়ার্ড", "New password")}>
      {done ? (
        <p role="status" className="text-gray-700">
          {t("পাসওয়ার্ড বদলানো হয়েছে।", "Your password was changed.")} <Link to="/login" className="text-blue-700 underline">{t("এখন লগইন করুন", "Sign in now")}</Link>
        </p>
      ) : (
        <ActionForm
          fields={[{ name: "password", type: "password", label: t("নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)", "New password (at least 8 characters)"), minLength: 8, autoComplete: "new-password" }]}
          button={t("পাসওয়ার্ড বদলান", "Change password")}
          onSubmit={async ({ password }) => {
            await usersAPI.resetPassword(window.location.hash.slice(1), password);
            clear(); // every device was signed out, this one too
            setDone(true);
          }}
        />
      )}
      <Link to="/forgot-password" className="block text-sm text-blue-700 underline">{t("নতুন লিংক নিন", "Get a new link")}</Link>
    </AuthCard>
  );
}
