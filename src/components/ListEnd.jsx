import { t } from "../utils/i18n";
import LoadMore from "./LoadMore";

/**
 * What stands under a list: loading, an error, "nothing here" or a way to get
 * more: a button, or with `auto` by scrolling.
 */
export default function ListEnd({ list, empty, auto = false }) {
  const { items, error, loading, loadingMore, hasMore, loadMore } = list;
  return (
    <>
      {loading && <p className="text-gray-600">{t("লোড হচ্ছে...", "Loading...")}</p>}
      {error && <p role="alert" className="text-sm text-red-700 bg-red-50 p-4 rounded">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <p className="bg-white border border-gray-200 rounded-lg p-8 text-center text-gray-600">{empty}</p>
      )}
      {auto && <LoadMore list={list} />}
      {hasMore && !auto && (
        <div className="text-center">
          <button type="button" onClick={loadMore} disabled={loadingMore} className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-100 disabled:opacity-60">
            {loadingMore ? t("লোড হচ্ছে...", "Loading...") : t("আরও দেখুন", "Show more")}
          </button>
        </div>
      )}
    </>
  );
}
