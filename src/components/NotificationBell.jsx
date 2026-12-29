import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { notificationsAPI } from "../services/api";
import { number } from "../utils/labels";
import { t } from "../utils/i18n";

const EVERY_MS = 60_000;

export default function NotificationBell() {
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const check = () => {
      if (document.hidden) return;
      notificationsAPI.countUnread().then(({ data }) => setUnread(data.unread), () => {});
    };
    const clear = () => setUnread(0);
    check();
    const timer = setInterval(check, EVERY_MS);
    window.addEventListener("notifications-read", clear);
    return () => {
      clearInterval(timer);
      window.removeEventListener("notifications-read", clear);
    };
  }, []);

  return (
    <Link to="/notifications" aria-label={unread ? t(`নোটিফিকেশন, ${number(unread)}টি নতুন`, `Notifications, ${number(unread)} new`) : t("নোটিফিকেশন", "Notifications")} className="relative p-2 rounded text-gray-700 hover:bg-gray-100">
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0a3 3 0 11-6 0" />
      </svg>
      {unread > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-red-600 text-white text-xs flex items-center justify-center">
          {unread > 99 ? t("৯৯+", "99+") : number(unread)}
        </span>
      )}
    </Link>
  );
}
