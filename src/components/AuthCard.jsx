/** The frame around the password and email pages. */
export default function AuthCard({ title, children }) {
  return (
    <main className="min-h-[70vh] flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-md p-8 space-y-4">
        <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
        {children}
      </div>
    </main>
  );
}
