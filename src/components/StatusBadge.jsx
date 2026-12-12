const STATUS_STYLES = {
  Idea: 'bg-slate-100 text-slate-700 ring-slate-200',
  Testing: 'bg-amber-50 text-amber-800 ring-amber-200',
  'In use': 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Rejected: 'bg-red-50 text-red-700 ring-red-200',
}

const DOT_STYLES = {
  Idea: 'bg-slate-400',
  Testing: 'bg-amber-500',
  'In use': 'bg-emerald-500',
  Rejected: 'bg-red-500',
}

// Coloured pill for a use case status. Shared by the employee and manager pages.
export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${STATUS_STYLES[status] ?? STATUS_STYLES.Idea}`}>
      <span className={`size-1.5 rounded-full ${DOT_STYLES[status] ?? DOT_STYLES.Idea}`} aria-hidden="true" />
      {status}
    </span>
  )
}
