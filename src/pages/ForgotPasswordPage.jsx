import ActionForm from "../components/ActionForm";
import AuthCard from "../components/AuthCard";
import { usersAPI } from "../services/api";

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="পাসওয়ার্ড ভুলে গেছেন?">
      <p className="text-sm text-gray-600">আপনার ইমেইল দিন। নতুন পাসওয়ার্ড দেওয়ার একটি লিংক পাঠানো হবে।</p>
      <ActionForm
        fields={[{ name: "email", type: "email", label: "ইমেইল", autoComplete: "email" }]}
        button="লিংক পাঠান"
        onSubmit={async ({ email }) => {
          await usersAPI.forgotPassword(email);
          return "এই ঠিকানায় অ্যাকাউন্ট থাকলে একটি ইমেইল যাবে। স্প্যাম ফোল্ডারও দেখুন।";
        }}
      />
    </AuthCard>
  );
}
