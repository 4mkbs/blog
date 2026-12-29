import { useEffect, useEffectEvent, useRef } from "react";
import { t } from "../utils/i18n";

/**
 * Loads the next page when the end of the list comes near, with moving dots
 * meanwhile. After an error it waits for a click instead of trying again and again.
 */
export default function LoadMore({ list }) {
  const { hasMore, loadingMore, error, loadMore } = list;
  const end = useRef(null);
  const load = useEffectEvent(loadMore);
  const waiting = hasMore && !loadingMore && !error;

  // Watches again after every page, because the end can still be on the screen
  useEffect(() => {
    if (!waiting) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && load(), { rootMargin: "150px" });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [waiting]);

  if (!hasMore) return null;
  return (
    <div ref={end} className="flex min-h-20 items-center justify-center pt-4">
      {error && !loadingMore ? (
        <button type="button" onClick={loadMore} className="px-5 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-100">
          {t("আবার চেষ্টা করুন", "Try again")}
        </button>
      ) : (
        <div role="status" className="flex items-center gap-2">
          {[0, 150, 300].map((delay) => (
            <span key={delay} style={{ animationDelay: `${delay}ms` }} className="h-3 w-3 rounded-full bg-blue-600 animate-bounce motion-reduce:animate-pulse" />
          ))}
          <span className="sr-only">{t("আরও লেখা আসছে...", "Loading more posts...")}</span>
        </div>
      )}
    </div>
  );
}
