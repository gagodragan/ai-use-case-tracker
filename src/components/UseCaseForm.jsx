import { useState } from 'react'
import { inputClass } from './AuthCard'
import { AI_TOOLS } from '../lib/constants'

// Create/edit form for an employee's own use case.
// Only the fields an employee may change are here: status and manager_comment
// are left out on purpose (the DB trigger would reject them anyway).
export default function UseCaseForm({ initial, departments, defaultDepartmentId, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [problem, setProblem] = useState(initial?.problem ?? '')
  const [aiTool, setAiTool] = useState(initial?.ai_tool ?? AI_TOOLS[0])
  const [departmentId, setDepartmentId] = useState(initial?.department_id ?? defaultDepartmentId ?? '')
  const [hours, setHours] = useState(initial?.hours_saved_per_week?.toString() ?? '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const hoursNumber = Number(hours)
    if (!title.trim() || !problem.trim()) return setError('Title and problem are required.')
    if (!departmentId) return setError('Choose a department.')
    if (hours === '' || Number.isNaN(hoursNumber) || hoursNumber < 0) {
      return setError('Hours saved per week must be 0 or more.')
    }
    setBusy(true)
    const { error } = await onSubmit({
      title: title.trim(),
      problem: problem.trim(),
      ai_tool: aiTool,
      department_id: departmentId,
      hours_saved_per_week: hoursNumber,
    })
    setBusy(false)
    if (error) setError(error.message)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold">{initial ? 'Edit use case' : 'New use case'}</h2>
      <label className="block text-sm font-medium">
        Title
        <input required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
      </label>
      <label className="block text-sm font-medium">
        Problem it solves
        <textarea required rows={4} value={problem} onChange={(e) => setProblem(e.target.value)} className={inputClass} />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm font-medium">
          AI tool
          <select value={aiTool} onChange={(e) => setAiTool(e.target.value)} className={inputClass}>
            {AI_TOOLS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Department
          <select required value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className={inputClass}>
            <option value="">Choose…</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Hours saved / week
          <input type="number" required min="0" step="0.5" value={hours}
            onChange={(e) => setHours(e.target.value)} className={inputClass} />
        </label>
      </div>
      {!initial && <p className="text-xs text-slate-500">New use cases start with status “Idea”. A manager reviews them.</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={busy}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
          {busy ? 'Saving…' : initial ? 'Save changes' : 'Add use case'}
        </button>
        <button type="button" onClick={onCancel}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm hover:bg-slate-100">
          Cancel
        </button>
      </div>
    </form>
  )
}
