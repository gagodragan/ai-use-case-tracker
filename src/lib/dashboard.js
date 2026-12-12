// Pure functions that turn a list of use cases into dashboard numbers.
// Each takes rows shaped like:
//   { status, ai_tool, hours_saved_per_week, department: { name } | null }
// Keep them pure (no Supabase calls) so every card reads from one query.
import { AI_TOOLS, STATUSES } from './constants'

export const IN_USE = 'In use'

const hours = (uc) => Number(uc.hours_saved_per_week) || 0
const round1 = (n) => Math.round(n * 10) / 10

// Total hours saved per week, counting only use cases with status "In use".
export function totalHoursInUse(useCases) {
  return round1(useCases.filter((uc) => uc.status === IN_USE).reduce((sum, uc) => sum + hours(uc), 0))
}

// [{ status, count }] for every status, including zeros, in STATUSES order.
export function countByStatus(useCases) {
  return STATUSES.map((status) => ({
    status,
    count: useCases.filter((uc) => uc.status === status).length,
  }))
}

// [{ department, hours, count }] for "In use" use cases, most hours first.
export function hoursByDepartment(useCases) {
  const map = new Map()
  for (const uc of useCases) {
    if (uc.status !== IN_USE) continue
    const name = uc.department?.name ?? 'No department'
    const row = map.get(name) ?? { department: name, hours: 0, count: 0 }
    row.hours += hours(uc)
    row.count += 1
    map.set(name, row)
  }
  return [...map.values()]
    .map((r) => ({ ...r, hours: round1(r.hours) }))
    .sort((a, b) => b.hours - a.hours || a.department.localeCompare(b.department))
}

// [{ tool, count, hoursInUse }] over all use cases (any status), most used first.
// Tools with no use cases are left out.
export function toolUsage(useCases) {
  return AI_TOOLS.map((tool) => {
    const rows = useCases.filter((uc) => uc.ai_tool === tool)
    return {
      tool,
      count: rows.length,
      hoursInUse: round1(rows.filter((uc) => uc.status === IN_USE).reduce((s, uc) => s + hours(uc), 0)),
    }
  })
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count || b.hoursInUse - a.hoursInUse)
}

// [{ department, count, inUse }] over all use cases (any status), most use cases first.
// Shows where AI is being tried, not only where it already saves time.
export function countByDepartment(useCases) {
  const map = new Map()
  for (const uc of useCases) {
    const name = uc.department?.name ?? 'No department'
    const row = map.get(name) ?? { department: name, count: 0, inUse: 0 }
    row.count += 1
    if (uc.status === IN_USE) row.inUse += 1
    map.set(name, row)
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.department.localeCompare(b.department))
}
