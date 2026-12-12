import { useEffect, useState } from 'react'
import UseCaseForm from '../components/UseCaseForm'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const STATUS_STYLES = {
  Idea: 'bg-slate-100 text-slate-700',
  Testing: 'bg-amber-100 text-amber-800',
  'In use': 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-700',
}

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">My use cases</h1>
          <p className="text-sm text-slate-500">How you use AI at work. Newest first.</p>
        </div>
        {editing === null && (
          <button onClick={() => setEditing('new')}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            + New use case
          </button>
        )}
      </div>

      {editing !== null && (
        <UseCaseForm
          key={editing === 'new' ? 'new' : editing.id}
          initial={editing === 'new' ? null : editing}
          departments={departments}
          defaultDepartmentId={profile?.department_id}
          onSubmit={editing === 'new' ? handleCreate : handleUpdate}
          onCancel={() => setEditing(null)}
        />
      )}

      {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : useCases.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          You haven't added any use cases yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {useCases.map((uc) => (
            <li key={uc.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-semibold">{uc.title}</h2>
                  <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{uc.problem}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[uc.status] ?? ''}`}>
                  {uc.status}
                </span>
              </div>

              <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-500">
                <div><dt className="inline">Tool: </dt><dd className="inline text-slate-700">{uc.ai_tool}</dd></div>
                <div><dt className="inline">Department: </dt><dd className="inline text-slate-700">{uc.departments?.name ?? '—'}</dd></div>
                <div><dt className="inline">Hours saved/week: </dt><dd className="inline text-slate-700">{uc.hours_saved_per_week}</dd></div>
                <div><dt className="inline">Added: </dt><dd className="inline text-slate-700">{new Date(uc.created_at).toLocaleDateString()}</dd></div>
              </dl>

              {uc.manager_comment && (
                <p className="mt-3 rounded-md bg-indigo-50 p-3 text-sm text-indigo-900">
                  <span className="font-medium">Manager comment: </span>{uc.manager_comment}
                </p>
              )}

              <div className="mt-3 flex gap-2">
                <button onClick={() => setEditing(uc)}
                  className="rounded-md border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100">
                  Edit
                </button>
                <button onClick={() => handleDelete(uc)}
                  className="rounded-md border border-red-200 px-3 py-1 text-sm text-red-700 hover:bg-red-50">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
