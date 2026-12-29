import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  useEffect(() => {
    document.title = "Page not found - mkbs.media";
  }, []);

  return (
    <main className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Page not found</h1>
      <p className="text-gray-700">This address does not exist, or the page has moved.</p>
      <Link to="/" className="inline-block text-indigo-600 underline hover:text-indigo-500">
        Back to all posts
      </Link>
    </main>
  );
}
