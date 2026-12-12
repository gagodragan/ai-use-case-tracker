import { motion } from 'motion/react'
import { BottomGradient, BoxReveal } from '@/components/ui/modern-animated-sign-in'
import { cn } from '@/lib/utils'

// Shared look for the pages after login, matching the animated sign-in:
// revealed headings, soft glassy cards, pill buttons with the gradient underline,
// and list items that fade up one after another.

export function PageHeader({ title, subtitle, icon: Icon, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-center gap-4">
        {Icon && (
          <span className="hidden size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/20 sm:flex">
            <Icon className="size-6" aria-hidden="true" />
          </span>
        )}
        <div className="space-y-1">
          <BoxReveal boxColor="var(--skeleton)" duration={0.3}>
            <h1 className="text-3xl font-bold text-neutral-800">{title}</h1>
          </BoxReveal>
          {subtitle && (
            <BoxReveal boxColor="var(--skeleton)" duration={0.3}>
              <p className="text-sm text-neutral-600">{subtitle}</p>
            </BoxReveal>
          )}
        </div>
      </div>
      {action && (
        <BoxReveal overflow="visible" boxColor="var(--skeleton)" duration={0.3}>
          {action}
        </BoxReveal>
      )}
    </div>
  )
}

export const cardClass =
  'rounded-2xl border border-slate-200/80 bg-white/80 shadow-sm backdrop-blur-sm transition duration-300'

export function Card({ as: Tag = 'div', className, hover = false, ...props }) {
  return <Tag className={cn(cardClass, hover && 'hover:-translate-y-0.5 hover:shadow-md', className)} {...props} />
}

// Fades and slides an item up; `index` staggers a list.
export function FadeIn({ as = 'div', index = 0, className, children, ...props }) {
  const Tag = motion[as]
  return (
    <Tag
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 10) * 0.05, ease: 'easeOut' }}
      className={className}
      {...props}
    >
      {children}
    </Tag>
  )
}

const pillVariants = {
  default: 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
  danger: 'border-red-200 bg-white text-red-700 hover:bg-red-50',
}

// Secondary button: rounded pill with the sign-in page's gradient underline on hover.
export function PillButton({ variant = 'default', className, children, type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={cn(
        'group/btn relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border px-4 py-1.5 text-sm font-medium shadow-input transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-50',
        pillVariants[variant],
        className,
      )}
      {...props}
    >
      {children}
      <BottomGradient />
    </button>
  )
}

export function Chip({ icon: Icon, children, className }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700', className)}>
      {Icon && <Icon className="size-3.5 text-slate-500" aria-hidden="true" />}
      {children}
    </span>
  )
}

export function EmptyState({ icon: Icon, children }) {
  return (
    <Card className="flex flex-col items-center gap-3 border-dashed p-10 text-center text-slate-500">
      {Icon && (
        <span className="flex size-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
          <Icon className="size-6" aria-hidden="true" />
        </span>
      )}
      {children}
    </Card>
  )
}

export function Loading({ label = 'Loading…' }) {
  return (
    <div role="status" className="flex items-center gap-3 py-8 text-slate-500">
      <span className="size-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-500 motion-reduce:animate-none" aria-hidden="true" />
      {label}
    </div>
  )
}

export function ErrorNote({ children }) {
  return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{children}</p>
}
