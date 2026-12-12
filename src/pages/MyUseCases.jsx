import { useEffect, useState } from 'react'
import { Bot, Building2, CalendarDays, ClipboardList, Clock, Lightbulb, MessageSquare, Pencil, Trash2 } from 'lucide-react'
import UseCaseForm from '../components/UseCaseForm'
import StatusBadge from '../components/StatusBadge'
import { Card, Chip, EmptyState, ErrorNote, FadeIn, Loading, PageHeader, PillButton } from '../components/Theme'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { LiquidMetalButton } from '@/components/ui/liquid-metal-button'

const SELECT = 'id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment, created_at, updated_at, departments(name)'

// The employee's own use cases, newest first. Managers see only their own here too;
// everyone's use cases are on the Review page.
export default function MyUseCases() {
  const { user, profile } = useAuth()
  const [useCases, setUseCases] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // null = no form, 'new' = create form, otherwise the use case being edited
  const [editing, setEditing] = useState(null)

  const userId = user?.id

  // Bump to re-fetch the list after a create, edit or delete.
  const [reloadKey, setReloadKey] = useState(0)
  const reload = () => setReloadKey((k) => k + 1)

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase
      .from('use_cases')
      .select(SELECT)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) setError(error.message)
        else setUseCases(data ?? [])
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [userId, reloadKey])

  useEffect(() => {
    supabase
      .from('departments')
      .select('id, name')
      .order('name')
      .then(({ data, error }) => {
        if (error) console.error('Could not load departments', error)
        setDepartments(data ?? [])
      })
  }, [])

  async function handleCreate(values) {
    // user_id defaults to auth.uid() and status to 'Idea' in the database.
    const { error } = await supabase.from('use_cases').insert(values)
    if (!error) {
      setEditing(null)
      reload()
    }
    return { error }
  }

  async function handleUpdate(values) {
    const { error } = await supabase.from('use_cases').update(values).eq('id', editing.id)
    if (!error) {
      setEditing(null)
      reload()
    }
    return { error }
  }

  async function handleDelete(useCase) {
    if (!window.confirm(`Delete “${useCase.title}”? This cannot be undone.`)) return
    setError('')
    const { error } = await supabase.from('use_cases').delete().eq('id', useCase.id)
    if (error) return setError(error.message)
    if (editing?.id === useCase.id) setEditing(null)
    reload()
  }

  return (
    <div className="space-y-8">
      <PageHeader
        icon={ClipboardList}
        title="My use cases"
        subtitle="How you use AI at work. Newest first."
        action={editing === null && (
          <LiquidMetalButton onClick={() => setEditing('new')}>
            + New use case
          </LiquidMetalButton>
        )}
      />

      {editing !== null && (
        <FadeIn>
          <UseCaseForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? null : editing}
            departments={departments}
            defaultDepartmentId={profile?.department_id}
            onSubmit={editing === 'new' ? handleCreate : handleUpdate}
            onCancel={() => setEditing(null)}
          />
        </FadeIn>
      )}

      {error && <ErrorNote>{error}</ErrorNote>}

      {loading ? (
        <Loading />
      ) : useCases.length === 0 ? (
        <EmptyState icon={Lightbulb}>
          <p>You haven't added any use cases yet.</p>
          <p className="text-sm">Click “+ New use case” to log the first way you use AI.</p>
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {useCases.map((uc, i) => (
            <FadeIn as="li" key={uc.id} index={i}>
              <Card hover className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold text-neutral-900">{uc.title}</h2>
                    <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{uc.problem}</p>
                  </div>
                  <StatusBadge status={uc.status} />
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Chip icon={Bot}><span className="sr-only">Tool: </span>{uc.ai_tool}</Chip>
                  <Chip icon={Building2}><span className="sr-only">Department: </span>{uc.departments?.name ?? '—'}</Chip>
                  <Chip icon={Clock}>{uc.hours_saved_per_week} h saved / week</Chip>
                  <Chip icon={CalendarDays}><span className="sr-only">Added: </span>{new Date(uc.created_at).toLocaleDateString()}</Chip>
                </div>

                {uc.manager_comment && (
                  <p className="mt-4 flex gap-2 rounded-xl bg-indigo-50/80 p-3 text-sm text-indigo-900 ring-1 ring-indigo-100">
                    <MessageSquare className="mt-0.5 size-4 shrink-0 text-indigo-500" aria-hidden="true" />
                    <span><span className="font-medium">Manager comment: </span>{uc.manager_comment}</span>
                  </p>
                )}

                <div className="mt-4 flex gap-2">
                  <PillButton onClick={() => setEditing(uc)}>
                    <Pencil className="size-3.5" aria-hidden="true" /> Edit
                  </PillButton>
                  <PillButton variant="danger" onClick={() => handleDelete(uc)}>
                    <Trash2 className="size-3.5" aria-hidden="true" /> Delete
                  </PillButton>
                </div>
              </Card>
            </FadeIn>
          ))}
        </ul>
      )}
    </div>
  )
}
