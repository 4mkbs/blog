import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { followsAPI } from "../services/api";
import { messageOf } from "../utils/messages";
import { t } from "../utils/i18n";

/** Follows an author (target is the id) or a tag (target is the name). */
export default function FollowButton({ type, target, onChange }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [follows, setFollows] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    let current = true;
    // Without the answer the button offers to follow, which does no harm
    followsAPI.getAll().then(({ data }) => current && setFollows(data), () => {});
    return () => {
      current = false;
    };
  }, [user]);

  if (type === "author" && user?._id === target) return null;
  const following = Boolean(user && follows?.[`${type}s`].includes(target));

  const toggle = async () => {
    if (!user) return navigate("/login");
    setBusy(true);
    try {
      const { data } = await (following ? followsAPI.remove : followsAPI.add)(type, target);
      setFollows(data);
      onChange?.();
    } catch (err) {
      alert(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={following}
      className={`px-3 py-1 rounded-full text-sm border disabled:opacity-60 ${
        following
          ? "bg-white border-gray-300 text-gray-700 hover:bg-gray-100"
          : "bg-blue-600 border-blue-600 text-white hover:bg-blue-700"
      }`}
    >
      {following ? t("অনুসরণ করছেন", "Following") : type === "tag" ? t("ট্যাগ অনুসরণ করুন", "Follow tag") : t("অনুসরণ করুন", "Follow")}
    </button>
  );
}
