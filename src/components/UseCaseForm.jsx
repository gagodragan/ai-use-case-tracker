import { useState } from 'react'
import { Lightbulb, Pencil } from 'lucide-react'
import { Card, ErrorNote, PillButton } from './Theme'
import { AI_TOOLS } from '../lib/constants'
import { LiquidMetalButton } from '@/components/ui/liquid-metal-button'
import { Input, Select, Textarea } from '@/components/ui/modern-animated-sign-in'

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

  const id = (name) => `uc-${initial?.id ?? 'new'}-${name}`

  return (
    <Card as="form" onSubmit={handleSubmit} className="space-y-5 p-6 ring-1 ring-indigo-100">
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          {initial ? <Pencil className="size-4" aria-hidden="true" /> : <Lightbulb className="size-4" aria-hidden="true" />}
        </span>
        <h2 className="text-lg font-semibold">{initial ? 'Edit use case' : 'New use case'}</h2>
      </div>
      <Field label="Title" htmlFor={id('title')}>
        <Input id={id('title')} required maxLength={200} placeholder="e.g. Summarising customer emails"
          value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>
      <Field label="Problem it solves" htmlFor={id('problem')}>
        <Textarea id={id('problem')} required rows={4} placeholder="What took time before, and how AI helps now"
          value={problem} onChange={(e) => setProblem(e.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="AI tool" htmlFor={id('tool')}>
          <Select id={id('tool')} value={aiTool} onChange={(e) => setAiTool(e.target.value)}>
            {AI_TOOLS.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
        </Field>
        <Field label="Department" htmlFor={id('department')}>
          <Select id={id('department')} required value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
            <option value="">Choose…</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
        </Field>
        <Field label="Hours saved / week" htmlFor={id('hours')}>
          <Input id={id('hours')} type="number" required min="0" step="0.5"
            value={hours} onChange={(e) => setHours(e.target.value)} />
        </Field>
      </div>
      {!initial && <p className="text-xs text-slate-500">New use cases start with status “Idea”. A manager reviews them.</p>}
      {error && <ErrorNote>{error}</ErrorNote>}
      <div className="flex flex-wrap items-center gap-3">
        <LiquidMetalButton type="submit" disabled={busy}>
          {busy ? 'Saving…' : initial ? 'Save changes' : 'Add use case'}
        </LiquidMetalButton>
        <PillButton onClick={onCancel} className="py-2.5">Cancel</PillButton>
      </div>
    </Card>
  )
}

function Field({ label, htmlFor, children }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-sm leading-none font-medium">{label}</label>
      {children}
    </div>
  )
}
