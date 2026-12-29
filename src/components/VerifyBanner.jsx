import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { usersAPI } from "../services/api";
import { messageOf } from "../utils/messages";
import { t } from "../utils/i18n";

export default function VerifyBanner() {
  const { user } = useAuth();
  const [result, setResult] = useState(null);
  if (!user || user.emailVerified) return null;

  const resend = async () => {
    try {
      await usersAPI.resendVerification();
      setResult(t("ইমেইল পাঠানো হয়েছে। স্প্যাম ফোল্ডারও দেখুন।", "The email was sent. Look in your spam folder too."));
    } catch (err) {
      setResult(messageOf(err));
    }
  };

  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-sm px-4 py-3 text-center">
      {t(`প্রকাশ ও মন্তব্য করতে ${user.email} ঠিকানায় পাঠানো লিংক থেকে ইমেইল নিশ্চিত করুন।`, `To publish and comment, confirm your email with the link we sent to ${user.email}.`)}{" "}
      {result ? <span role="status">{result}</span> : <button type="button" onClick={resend} className="underline">{t("আবার পাঠান", "Send again")}</button>}
    </div>
  );
}
