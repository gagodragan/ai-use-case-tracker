import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import {
  countByStatus,
  hoursByDepartment,
  toolUsage,
  totalHoursInUse,
  countByDepartment,
} from '../lib/dashboard'
import StatusBadge from '../components/StatusBadge'
import { motion } from 'motion/react'
import { Bot, ChartColumn, Clock, Layers } from 'lucide-react'
import { Card, ErrorNote, FadeIn, Loading, PageHeader } from '../components/Theme'

// Dashboard rules (see src/lib/dashboard.js and .claude/skills/new-dashboard-card):
//  - Hours saved count only use cases with status "In use" (total and per department).
//  - Counts per status, per AI tool and per department include every use case, whatever its status.
//  - One query loads all use cases (RLS lets only managers see them all);
//    every number is computed from that list.
export default function Dashboard() {
  const [useCases, setUseCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    supabase
      .from('use_cases')
      .select('id, status, ai_tool, hours_saved_per_week, department:departments(name)')
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) setError(error.message)
        setUseCases(data ?? [])
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const totalHours = useMemo(() => totalHoursInUse(useCases), [useCases])
  const statusCounts = useMemo(() => countByStatus(useCases), [useCases])
  const departments = useMemo(() => hoursByDepartment(useCases), [useCases])
  const tools = useMemo(() => toolUsage(useCases), [useCases])
  const deptCounts = useMemo(() => countByDepartment(useCases), [useCases])
  const inUseCount = statusCounts.find((s) => s.status === 'In use')?.count ?? 0

  if (loading) return <Loading label="Loading dashboard…" />
  if (error) return <ErrorNote>Could not load the dashboard: {error}</ErrorNote>

  const maxDeptHours = Math.max(1, ...departments.map((d) => d.hours))
  const maxToolCount = Math.max(1, ...tools.map((t) => t.count))
  const maxDeptCount = Math.max(1, ...deptCounts.map((d) => d.count))

  return (
    <div className="space-y-8">
      <PageHeader icon={ChartColumn} title="Dashboard" subtitle="How much time AI saves the company each week." />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          index={0}
          icon={Clock}
          label="Hours saved per week"
          value={totalHours}
          hint={`From ${inUseCount} use case${inUseCount === 1 ? '' : 's'} with status In use`}
          highlight
        />
        <StatCard index={1} icon={Layers} label="Use cases logged" value={useCases.length} hint="All statuses" />
        <StatCard
          index={2}
          icon={Bot}
          label="Most used AI tool"
          value={tools[0]?.tool ?? '–'}
          hint={tools[0] ? `${tools[0].count} use case${tools[0].count === 1 ? '' : 's'}` : 'No data yet'}
        />
      </div>

      <Panel index={3} title="Use cases per status">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {statusCounts.map(({ status, count }) => (
            <div key={status} className="rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-100">
              <StatusBadge status={status} />
              <p className="mt-2 text-2xl font-semibold">{count}</p>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel index={4} title="Hours saved per week by department" subtitle="In use only">
          <BreakdownTable
            columns={['Department', 'Use cases', 'Hours / week']}
            rows={departments.map((d) => ({
              key: d.department,
              label: d.department,
              values: [d.count, d.hours],
              bar: d.hours / maxDeptHours,
            }))}
          />
        </Panel>

        <Panel index={5} title="Most used AI tools" subtitle="Use cases per tool, all statuses">
          <BreakdownTable
            columns={['AI tool', 'Use cases', 'Hours / week (In use)']}
            rows={tools.map((t) => ({
              key: t.tool,
              label: t.tool,
              values: [t.count, t.hoursInUse],
              bar: t.count / maxToolCount,
            }))}
          />
        </Panel>
      </div>

      <Panel index={6} title="Use cases per department" subtitle="All statuses, with how many are already In use">
        <BreakdownTable
          columns={['Department', 'Use cases', 'In use']}
          rows={deptCounts.map((d) => ({
            key: d.department,
            label: d.department,
            values: [d.count, d.inUse],
            bar: d.count / maxDeptCount,
          }))}
        />
      </Panel>
    </div>
  )
}

function StatCard({ label, value, hint, icon: Icon, index = 0, highlight = false }) {
  return (
    <FadeIn index={index} className="h-full">
      {highlight ? (
        // Highlight card: dark look of the liquid metal button, with a metallic edge.
        <div className="relative h-full overflow-hidden rounded-2xl bg-gradient-to-b from-neutral-800 to-black p-5 text-white shadow-lg shadow-neutral-900/20 ring-1 ring-white/10">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" />
          <div aria-hidden="true" className="absolute -top-16 -right-16 size-40 rounded-full bg-indigo-500/30 blur-3xl" />
          <StatBody Icon={Icon} label={label} value={value} hint={hint} dark />
        </div>
      ) : (
        <Card hover className="h-full p-5">
          <StatBody Icon={Icon} label={label} value={value} hint={hint} />
        </Card>
      )}
    </FadeIn>
  )
}

function StatBody({ Icon, label, value, hint, dark = false }) {
  return (
    <div className="relative">
      <div className="flex items-center justify-between gap-2">
        <p className={`text-sm font-medium ${dark ? 'text-neutral-300' : 'text-slate-500'}`}>{label}</p>
        {Icon && (
          <span className={`flex size-8 items-center justify-center rounded-lg ${dark ? 'bg-white/10 text-cyan-300' : 'bg-indigo-50 text-indigo-600'}`}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-2 text-4xl font-bold tracking-tight">{value}</p>
      {hint && <p className={`mt-1 text-xs ${dark ? 'text-neutral-400' : 'text-slate-500'}`}>{hint}</p>}
    </div>
  )
}

function Panel({ title, subtitle, index = 0, children }) {
  return (
    <FadeIn as="section" index={index}>
      <Card className="p-5">
        <h2 className="font-semibold text-neutral-900">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        <div className="mt-4">{children}</div>
      </Card>
    </FadeIn>
  )
}

// rows: [{ key, label, values: [number, ...], bar: 0..1 }]
function BreakdownTable({ columns, rows }) {
  if (rows.length === 0) return <p className="text-sm text-slate-500">No data yet.</p>
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
          {columns.map((c, i) => (
            <th key={c} className={`pb-2 font-medium ${i > 0 ? 'text-right' : ''}`}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className="border-b border-slate-100 last:border-0">
            <td className="py-2 pr-2">
              <div className="font-medium">{r.label}</div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.round(r.bar * 100)}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                />
              </div>
            </td>
            {r.values.map((v, i) => (
              <td key={i} className="py-2 pl-2 text-right tabular-nums">{v}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
