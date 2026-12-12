import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { STATUSES } from '../lib/constants'
import StatusBadge from '../components/StatusBadge'

const selectClass =
  'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500'

// Manager view: every use case from every employee, with author name,
// filters by status and department, and a status + comment editor per row.
// RLS lets only managers read all rows; the guard trigger lets a manager change
// only status and manager_comment on someone else's use case.
export default function Review() {
  const [useCases, setUseCases] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')

  useEffect(() => {
    let cancelled = false
    Promise.all([
      supabase
        .from('use_cases')
        .select(
          'id, title, problem, ai_tool, hours_saved_per_week, status, manager_comment, department_id, created_at, updated_at, author:profiles(full_name), department:departments(name)',
        )
        .order('created_at', { ascending: false }),
      supabase.from('departments').select('id, name').order('name'),
    ]).then(([cases, depts]) => {
      if (cancelled) return
      if (cases.error) setError(cases.error.message)
      if (depts.error) console.error('Could not load departments', depts.error)
      setUseCases(cases.data ?? [])
      setDepartments(depts.data ?? [])
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const visible = useMemo(
    () =>
      useCases.filter(
        (uc) =>
          (!statusFilter || uc.status === statusFilter) &&
          (!departmentFilter || uc.department_id === departmentFilter),
      ),
    [useCases, statusFilter, departmentFilter],
  )

  function replaceUseCase(updated) {
    setUseCases((list) => list.map((uc) => (uc.id === updated.id ? { ...uc, ...updated } : uc)))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Review</h1>
          <p className="mt-1 text-sm text-slate-500">All use cases from all employees.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="text-sm font-medium">
            <span className="mb-1 block">Status</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            <span className="mb-1 block">Department</span>
            <select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)} className={selectClass}>
              <option value="">All departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {loading && <p className="text-slate-500">Loading…</p>}
      {error && <p className="text-sm text-red-600">Could not load use cases: {error}</p>}

      {!loading && !error && (
        <p className="text-sm text-slate-500">
          Showing {visible.length} of {useCases.length} use cases
        </p>
      )}

      {!loading && !error && visible.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          No use cases match these filters.
        </p>
      )}

      <ul className="space-y-4">
        {visible.map((uc) => (
          <ReviewItem key={uc.id} useCase={uc} onSaved={replaceUseCase} />
        ))}
      </ul>
    </div>
  )
}

function ReviewItem({ useCase, onSaved }) {
  const [status, setStatus] = useState(useCase.status)
  const [comment, setComment] = useState(useCase.manager_comment ?? '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null) // { type: 'ok' | 'error', text }

  const dirty = status !== useCase.status || comment.trim() !== (useCase.manager_comment ?? '')

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    const { data, error } = await supabase
      .from('use_cases')
      .update({ status, manager_comment: comment.trim() || null })
      .eq('id', useCase.id)
      .select('id, status, manager_comment, updated_at')
      .single()
    setSaving(false)
    if (error) {
      setMessage({ type: 'error', text: error.message })
      return
    }
    setComment(data.manager_comment ?? '')
    onSaved(data)
    setMessage({ type: 'ok', text: 'Saved' })
  }

  return (
    <li className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">{useCase.title}</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            by <span className="font-medium text-slate-700">{useCase.author?.full_name || 'Unknown'}</span>
            {' · '}
            {useCase.department?.name ?? 'No department'}
            {' · '}
            {new Date(useCase.created_at).toLocaleDateString()}
          </p>
        </div>
        <StatusBadge status={useCase.status} />
      </div>

      <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{useCase.problem}</p>

      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="rounded bg-slate-100 px-2 py-1 font-medium text-slate-700">{useCase.ai_tool}</span>
        <span className="rounded bg-slate-100 px-2 py-1 font-medium text-slate-700">
          {Number(useCase.hours_saved_per_week)} h saved / week
        </span>
      </div>

      <form onSubmit={handleSave} className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[10rem_1fr_auto] sm:items-end">
        <label className="text-sm font-medium">
          <span className="mb-1 block">Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${selectClass} w-full`}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium">
          <span className="mb-1 block">Manager comment</span>
          <input
            value={comment}
            maxLength={500}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Short comment for the employee (optional)"
            className={`${selectClass} w-full`}
          />
        </label>
        <button
          type="submit"
          disabled={!dirty || saving}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </form>
      {message && (
        <p className={`mt-2 text-sm ${message.type === 'ok' ? 'text-green-700' : 'text-red-600'}`}>{message.text}</p>
      )}
    </li>
  )
}
