import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { STATUSES } from '../lib/constants'
import StatusBadge from '../components/StatusBadge'
import { Bot, Clock, Filter, ListChecks, SearchX } from 'lucide-react'
import { Card, Chip, EmptyState, ErrorNote, FadeIn, Loading, PageHeader } from '../components/Theme'
import { LiquidMetalButton } from '@/components/ui/liquid-metal-button'
import { Input, Select } from '@/components/ui/modern-animated-sign-in'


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
    <div className="space-y-8">
      <PageHeader icon={ListChecks} title="Review" subtitle="All use cases from all employees." />

      <FadeIn>
        <Card className="flex flex-wrap items-end gap-4 p-4">
          <span className="flex items-center gap-2 self-center text-sm font-medium text-slate-500">
            <Filter className="size-4" aria-hidden="true" /> Filters
          </span>
          <div className="flex min-w-44 flex-col gap-2">
            <label htmlFor="filter-status" className="text-sm leading-none font-medium">Status</label>
            <Select id="filter-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </div>
          <div className="flex min-w-44 flex-col gap-2">
            <label htmlFor="filter-department" className="text-sm leading-none font-medium">Department</label>
            <Select id="filter-department" value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
              <option value="">All departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </Select>
          </div>
          {!loading && !error && (
            <p className="ml-auto self-center text-sm text-slate-500" aria-live="polite">
              Showing <span className="font-semibold text-slate-800">{visible.length}</span> of {useCases.length} use cases
            </p>
          )}
        </Card>
      </FadeIn>

      {loading && <Loading />}
      {error && <ErrorNote>Could not load use cases: {error}</ErrorNote>}

      {!loading && !error && visible.length === 0 && (
        <EmptyState icon={SearchX}>No use cases match these filters.</EmptyState>
      )}

      <ul className="space-y-4">
        {visible.map((uc, i) => (
          <FadeIn as="li" key={uc.id} index={i}>
            <ReviewItem useCase={uc} onSaved={replaceUseCase} />
          </FadeIn>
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
    <Card hover className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-neutral-900">{useCase.title}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-slate-500">
            <span className="flex size-5 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700" aria-hidden="true">
              {useCase.author?.full_name?.trim()?.[0]?.toUpperCase() ?? '?'}
            </span>
            <span>by <span className="font-medium text-slate-700">{useCase.author?.full_name || 'Unknown'}</span></span>
            <span aria-hidden="true">·</span>
            <span>{useCase.department?.name ?? 'No department'}</span>
            <span aria-hidden="true">·</span>
            <span>{new Date(useCase.created_at).toLocaleDateString()}</span>
          </p>
        </div>
        <StatusBadge status={useCase.status} />
      </div>

      <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{useCase.problem}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        <Chip icon={Bot}>{useCase.ai_tool}</Chip>
        <Chip icon={Clock}>{Number(useCase.hours_saved_per_week)} h saved / week</Chip>
      </div>

      <form onSubmit={handleSave} className="mt-5 grid gap-4 rounded-xl bg-slate-50/80 p-4 ring-1 ring-slate-100 sm:grid-cols-[11rem_1fr_auto] sm:items-end">
        <div className="flex flex-col gap-2">
          <label htmlFor={`status-${useCase.id}`} className="text-sm leading-none font-medium">Status</label>
          <Select id={`status-${useCase.id}`} value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={`comment-${useCase.id}`} className="text-sm leading-none font-medium">Manager comment</label>
          <Input
            id={`comment-${useCase.id}`}
            value={comment}
            maxLength={500}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Short comment for the employee (optional)"
          />
        </div>
        <LiquidMetalButton type="submit" disabled={!dirty || saving} className="sm:mb-[-3px]">
          {saving ? 'Saving…' : 'Save'}
        </LiquidMetalButton>
      </form>
      {message && (
        <p role="status" className={`mt-2 text-sm ${message.type === 'ok' ? 'text-emerald-700' : 'text-red-600'}`}>{message.text}</p>
      )}
    </Card>
  )
}
