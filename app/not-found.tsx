import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center pt-14">
      <div className="text-center">
        <p className="text-sm font-medium text-blue-600 mb-3">404</p>
        <h1 className="text-2xl font-semibold text-slate-900 mb-3">Page not found</h1>
        <p className="text-slate-500 mb-8">This article doesn&apos;t exist or hasn&apos;t been published yet.</p>
        <Link
          href="/docs"
          className="inline-flex items-center gap-2 bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Browse documentation
        </Link>
      </div>
    </div>
  );
}
