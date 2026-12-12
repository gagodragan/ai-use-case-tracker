import { Bot, Brain, ChartColumn, Clock, Code, Lightbulb, MessageSquare, Rocket, Sparkles } from 'lucide-react'
import { BoxReveal, Ripple, TechOrbitDisplay } from '@/components/ui/modern-animated-sign-in'

// Two-column layout for Log in / Sign up: animated orbit of AI-work icons on the
// left (large screens only), the form on the right.

function OrbitIcon({ icon: Icon, label, className }) {
  return (
    <span title={label} className={`flex size-full items-center justify-center rounded-full shadow-sm ${className}`}>
      <Icon className="size-1/2" aria-hidden="true" />
    </span>
  )
}

const orbit = (icon, label, color, size, radius, extra = {}) => ({
  component: () => <OrbitIcon icon={icon} label={label} className={color} />,
  className: `${size} border-none bg-transparent`,
  duration: 20,
  path: false,
  radius,
  ...extra,
})

const iconsArray = [
  orbit(Sparkles, 'AI', 'bg-indigo-100 text-indigo-600', 'size-[30px]', 80, { delay: 20 }),
  orbit(Lightbulb, 'Ideas', 'bg-amber-100 text-amber-600', 'size-[30px]', 80, { delay: 10 }),
  orbit(Bot, 'Chat assistants', 'bg-sky-100 text-sky-600', 'size-[44px]', 130, { reverse: true, delay: 20 }),
  orbit(Clock, 'Hours saved', 'bg-emerald-100 text-emerald-600', 'size-[44px]', 130, { reverse: true, delay: 10 }),
  orbit(Brain, 'Models', 'bg-pink-100 text-pink-600', 'size-[50px]', 165, { delay: 0 }),
  orbit(ChartColumn, 'Dashboard', 'bg-violet-100 text-violet-600', 'size-[50px]', 165, { delay: 20 }),
  orbit(MessageSquare, 'Prompts', 'bg-teal-100 text-teal-600', 'size-[44px]', 205, { reverse: true, delay: 0 }),
  orbit(Code, 'Copilot', 'bg-slate-200 text-slate-700', 'size-[44px]', 205, { reverse: true, delay: 13 }),
  orbit(Rocket, 'In use', 'bg-orange-100 text-orange-600', 'size-[44px]', 205, { reverse: true, delay: 6 }),
]

export default function AuthSplit({ title, subtitle, children, below }) {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-2">
      <div className="relative hidden h-[560px] overflow-hidden rounded-2xl border border-slate-200 bg-white lg:block">
        <Ripple mainCircleSize={100} />
        <TechOrbitDisplay iconsArray={iconsArray} text={'AI Use-Case\nTracker'} />
      </div>

      <div className="mx-auto w-full max-w-sm space-y-6">
        <div className="space-y-2">
          <BoxReveal boxColor="var(--skeleton)" duration={0.3}>
            <h1 className="text-3xl font-bold text-neutral-800">{title}</h1>
          </BoxReveal>
          {subtitle && (
            <BoxReveal boxColor="var(--skeleton)" duration={0.3}>
              <p className="text-sm text-neutral-600">{subtitle}</p>
            </BoxReveal>
          )}
        </div>
        {children}
        {below}
      </div>
    </div>
  )
}

// One labelled field with the reveal animation, used by both forms.
export function RevealField({ label, htmlFor, children }) {
  return (
    <div className="flex flex-col gap-2">
      <BoxReveal boxColor="var(--skeleton)" duration={0.3}>
        <label htmlFor={htmlFor} className="text-sm leading-none font-medium">
          {label}
        </label>
      </BoxReveal>
      <BoxReveal width="100%" boxColor="var(--skeleton)" duration={0.3}>
        {children}
      </BoxReveal>
    </div>
  )
}
