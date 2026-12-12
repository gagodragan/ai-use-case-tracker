// Shown instead of the app when the Supabase environment variables are missing or invalid.
export default function ConfigError({ message }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="max-w-md rounded-lg border border-amber-300 bg-white p-6 shadow-sm">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-700">Setup needed</p>
        <h1 className="mb-3 text-xl font-semibold text-slate-900">AI Use-Case Tracker</h1>
        <p className="mb-3 text-sm text-slate-700">The site can't reach its Supabase database.</p>
        <p className="mb-3 rounded bg-slate-100 p-2 font-mono text-xs text-slate-800">{message}</p>
        <p className="text-sm text-slate-700">
          Fix VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the hosting environment variables, then
          deploy again.
        </p>
      </div>
    </div>
  )
}
