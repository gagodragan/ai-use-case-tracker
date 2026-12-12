import { forwardRef, memo, useEffect, useRef, useState } from 'react'
import { motion, useAnimation, useInView, useMotionTemplate, useMotionValue } from 'motion/react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

// JavaScript port of the 21st.dev "Modern Animated Sign In" building blocks.
// Ported pieces: Input (with hover glow), Select and Textarea (same glow, added
// here for the app's dropdowns and long text), PasswordInput (show/hide), BoxReveal, Ripple,
// OrbitingCircles, TechOrbitDisplay, Label, BottomGradient.
// Left out on purpose: AnimatedForm/AuthTabs (fixed fields, fake Google login,
// console.log submit). The Login and Sign up pages build their real Supabase
// forms from the pieces below instead. Next.js <Image> is not used.
// Theme tokens (animate-orbit, animate-ripple, shadow-input, colours) live in src/index.css.

// ==================== Hover glow wrapper (shared by Input and Select) ====================

function HoverGlow({ children, radius = 100 }) {
  const [visible, setVisible] = useState(false)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const size = useMotionValue('0px')

  useEffect(() => {
    size.set(visible ? `${radius}px` : '0px')
  }, [visible, radius, size])

  function handleMouseMove({ currentTarget, clientX, clientY }) {
    const { left, top } = currentTarget.getBoundingClientRect()
    mouseX.set(clientX - left)
    mouseY.set(clientY - top)
  }

  const background = useMotionTemplate`radial-gradient(${size} circle at ${mouseX}px ${mouseY}px, #6366f1, transparent 80%)`

  return (
    <motion.div
      style={{ background }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      className="group/input rounded-lg p-[2px] transition duration-300"
    >
      {children}
    </motion.div>
  )
}

const fieldClass =
  'shadow-input flex h-10 w-full rounded-md border-none bg-gray-50 px-3 py-2 text-sm text-black transition duration-400 group-hover/input:shadow-none placeholder:text-neutral-400 focus-visible:ring-[2px] focus-visible:ring-indigo-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50'

// ==================== Input ====================

export const Input = memo(
  forwardRef(function Input({ className, type, ...props }, ref) {
    return (
      <HoverGlow>
        <input type={type} className={cn(fieldClass, className)} ref={ref} {...props} />
      </HoverGlow>
    )
  }),
)

// ==================== Select ====================

export const Select = memo(
  forwardRef(function Select({ className, children, ...props }, ref) {
    return (
      <HoverGlow>
        <select className={cn(fieldClass, 'appearance-auto', className)} ref={ref} {...props}>
          {children}
        </select>
      </HoverGlow>
    )
  }),
)

// ==================== Textarea ====================

export const Textarea = memo(
  forwardRef(function Textarea({ className, ...props }, ref) {
    return (
      <HoverGlow>
        <textarea className={cn(fieldClass, 'h-auto min-h-24', className)} ref={ref} {...props} />
      </HoverGlow>
    )
  }),
)

// ==================== PasswordInput (show / hide toggle) ====================

export const PasswordInput = memo(
  forwardRef(function PasswordInput({ className, ...props }, ref) {
    const [visible, setVisible] = useState(false)
    return (
      <div className="relative">
        <Input ref={ref} type={visible ? 'text' : 'password'} className={cn('pr-10', className)} {...props} />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex items-center rounded-md pr-3 text-neutral-500 hover:text-neutral-800 focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          {visible ? <Eye className="h-5 w-5" aria-hidden="true" /> : <EyeOff className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
    )
  }),
)

// ==================== Label ====================

export const Label = memo(function Label({ className, ...props }) {
  return (
    <label
      className={cn('text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70', className)}
      {...props}
    />
  )
})

// ==================== BoxReveal ====================

export const BoxReveal = memo(function BoxReveal({
  children,
  width = 'fit-content',
  boxColor,
  duration,
  overflow = 'hidden',
  position = 'relative',
  className,
}) {
  const mainControls = useAnimation()
  const slideControls = useAnimation()
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  useEffect(() => {
    if (isInView) {
      slideControls.start('visible')
      mainControls.start('visible')
    } else {
      slideControls.start('hidden')
      mainControls.start('hidden')
    }
  }, [isInView, mainControls, slideControls])

  return (
    <section ref={ref} style={{ position, width, overflow }} className={className}>
      <motion.div
        variants={{ hidden: { opacity: 0, y: 75 }, visible: { opacity: 1, y: 0 } }}
        initial="hidden"
        animate={mainControls}
        transition={{ duration: duration ?? 0.5, delay: 0.25 }}
      >
        {children}
      </motion.div>
      <motion.div
        aria-hidden="true"
        variants={{ hidden: { left: 0 }, visible: { left: '100%' } }}
        initial="hidden"
        animate={slideControls}
        transition={{ duration: duration ?? 0.5, ease: 'easeIn' }}
        style={{
          position: 'absolute',
          top: 4,
          bottom: 4,
          left: 0,
          right: 0,
          zIndex: 20,
          background: boxColor ?? '#5046e6',
          borderRadius: 4,
          pointerEvents: 'none',
        }}
      />
    </section>
  )
})

// ==================== Ripple ====================

export const Ripple = memo(function Ripple({ mainCircleSize = 210, mainCircleOpacity = 0.24, numCircles = 11, className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 flex items-center justify-center [mask-image:linear-gradient(to_bottom,black,transparent)]',
        className,
      )}
    >
      {Array.from({ length: numCircles }, (_, i) => (
        <span
          key={i}
          className="absolute animate-ripple rounded-full border bg-foreground/15 motion-reduce:animate-none"
          style={{
            width: `${mainCircleSize + i * 70}px`,
            height: `${mainCircleSize + i * 70}px`,
            opacity: mainCircleOpacity - i * 0.03,
            animationDelay: `${i * 0.06}s`,
            borderStyle: i === numCircles - 1 ? 'dashed' : 'solid',
            borderWidth: '1px',
            borderColor: `color-mix(in srgb, var(--foreground) ${5 + i * 5}%, transparent)`,
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
    </div>
  )
})

// ==================== OrbitingCircles ====================

export const OrbitingCircles = memo(function OrbitingCircles({
  className,
  children,
  reverse = false,
  duration = 20,
  delay = 10,
  radius = 50,
  path = true,
}) {
  return (
    <>
      {path && (
        <svg xmlns="http://www.w3.org/2000/svg" version="1.1" className="pointer-events-none absolute inset-0 size-full">
          <circle className="stroke-black/10 stroke-1" cx="50%" cy="50%" r={radius} fill="none" />
        </svg>
      )}
      <div
        style={{ '--duration': duration, '--radius': radius, '--delay': -delay }}
        className={cn(
          'absolute flex size-full transform-gpu animate-orbit items-center justify-center rounded-full border bg-black/10 [animation-delay:calc(var(--delay)*1000ms)] motion-reduce:animate-none',
          reverse && '[animation-direction:reverse]',
          className,
        )}
      >
        {children}
      </div>
    </>
  )
})

// ==================== TechOrbitDisplay ====================

export const TechOrbitDisplay = memo(function TechOrbitDisplay({ iconsArray, text = 'Animated Login', className }) {
  return (
    <div className={cn('relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-lg', className)}>
      <span className="pointer-events-none whitespace-pre-wrap bg-gradient-to-b from-black to-gray-300/80 bg-clip-text text-center text-5xl leading-none font-semibold text-transparent">
        {text}
      </span>
      {iconsArray.map((icon, index) => (
        <OrbitingCircles
          key={index}
          className={icon.className}
          duration={icon.duration}
          delay={icon.delay}
          radius={icon.radius}
          path={icon.path}
          reverse={icon.reverse}
        >
          {icon.component()}
        </OrbitingCircles>
      ))}
    </div>
  )
})

// ==================== BottomGradient (hover underline for buttons) ====================

export function BottomGradient() {
  return (
    <>
      <span className="absolute inset-x-0 -bottom-px block h-px w-full bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-0 transition duration-500 group-hover/btn:opacity-100" />
      <span className="absolute inset-x-10 -bottom-px mx-auto block h-px w-1/2 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 blur-sm transition duration-500 group-hover/btn:opacity-100" />
    </>
  )
}
