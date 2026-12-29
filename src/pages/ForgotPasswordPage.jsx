import ActionForm from "../components/ActionForm";
import AuthCard from "../components/AuthCard";
import { usersAPI } from "../services/api";
import { t } from "../utils/i18n";

export default function ForgotPasswordPage() {
  return (
    <AuthCard title={t("পাসওয়ার্ড ভুলে গেছেন?", "Forgot your password?")}>
      <p className="text-sm text-gray-600">{t("আপনার ইমেইল দিন। নতুন পাসওয়ার্ড দেওয়ার একটি লিংক পাঠানো হবে।", "Enter your email address. We will send a link to choose a new password.")}</p>
      <ActionForm
        fields={[{ name: "email", type: "email", label: t("ইমেইল", "Email"), autoComplete: "email" }]}
        button={t("লিংক পাঠান", "Send link")}
        onSubmit={async ({ email }) => {
          await usersAPI.forgotPassword(email);
          return t("এই ঠিকানায় অ্যাকাউন্ট থাকলে একটি ইমেইল যাবে। স্প্যাম ফোল্ডারও দেখুন।", "If there is an account with this address, an email is on its way. Look in your spam folder too.");
        }}
      />
    </AuthCard>
  );
}
