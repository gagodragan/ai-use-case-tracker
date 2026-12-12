import { liquidMetalFragmentShader, ShaderMount } from '@paper-design/shaders'
import { Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

// JavaScript port of the 21st.dev "Liquid Metal Button".
// Changes from the original so it works as a real form button:
// - passes type, disabled, aria-* and other props through to the <button>
// - children (or label) is the visible text, so screen readers read it normally
// - width can stretch (fullWidth) instead of a fixed 142px
// - visible keyboard focus ring, disabled look, and no animation if the user
//   asked their system for reduced motion
// - lighter label colour so the text is readable on the black pill

const IDLE_SPEED = 0.6
const HOVER_SPEED = 1
const CLICK_SPEED = 2.4
const HEIGHT = 46

const STYLE_ID = 'liquid-metal-button-style'
const STYLES = `
  .liquid-metal-shader canvas {
    width: 100% !important;
    height: 100% !important;
    display: block !important;
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    border-radius: 100px !important;
  }
  @keyframes liquid-metal-ripple {
    0% { transform: translate(-50%, -50%) scale(0); opacity: 0.6; }
    100% { transform: translate(-50%, -50%) scale(4); opacity: 0; }
  }
`

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

export function LiquidMetalButton({
  label = 'Get Started',
  children,
  onClick,
  viewMode = 'text',
  type = 'button',
  disabled = false,
  fullWidth = false,
  className,
  ...buttonProps
}) {
  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  const [ripples, setRipples] = useState([])
  const shaderRef = useRef(null)
  const shaderMount = useRef(null)
  const buttonRef = useRef(null)
  const rippleId = useRef(0)
  const hoveredRef = useRef(false)

  const isIcon = viewMode === 'icon'
  const text = children ?? label

  useEffect(() => {
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement('style')
      style.id = STYLE_ID
      style.textContent = STYLES
      document.head.appendChild(style)
    }

    if (!shaderRef.current) return
    try {
      shaderMount.current = new ShaderMount(
        shaderRef.current,
        liquidMetalFragmentShader,
        {
          u_colorBack: [0, 0, 0, 0],
          u_colorTint: [1, 1, 1, 1],
          u_repetition: 4,
          u_softness: 0.5,
          u_shiftRed: 0.3,
          u_shiftBlue: 0.3,
          u_distortion: 0,
          u_contour: 0,
          u_angle: 45,
          u_shape: 0,
          u_isImage: false,
          u_fit: 0,
          u_scale: 8,
          u_rotation: 0,
          u_offsetX: 0.1,
          u_offsetY: -0.1,
          u_originX: 0.5,
          u_originY: 0.5,
          u_worldWidth: 0,
          u_worldHeight: 0,
        },
        undefined,
        prefersReducedMotion() ? 0 : IDLE_SPEED,
      )
    } catch (error) {
      // No WebGL: the button still works, it just has no metal rim.
      console.error('Liquid metal shader failed to load:', error)
    }

    return () => {
      shaderMount.current?.dispose?.()
      shaderMount.current = null
    }
  }, [])

  function setSpeed(speed) {
    if (prefersReducedMotion()) return
    shaderMount.current?.setSpeed?.(speed)
  }

  function handleMouseEnter() {
    hoveredRef.current = true
    setIsHovered(true)
    setSpeed(HOVER_SPEED)
  }

  function handleMouseLeave() {
    hoveredRef.current = false
    setIsHovered(false)
    setIsPressed(false)
    setSpeed(IDLE_SPEED)
  }

  function handleClick(e) {
    setSpeed(CLICK_SPEED)
    setTimeout(() => setSpeed(hoveredRef.current ? HOVER_SPEED : IDLE_SPEED), 300)

    if (buttonRef.current && !prefersReducedMotion()) {
      const rect = buttonRef.current.getBoundingClientRect()
      // Keyboard clicks have no pointer position; start the ripple in the middle.
      const fromKeyboard = e.detail === 0
      const ripple = {
        x: fromKeyboard ? rect.width / 2 : e.clientX - rect.left,
        y: fromKeyboard ? rect.height / 2 : e.clientY - rect.top,
        id: rippleId.current++,
      }
      setRipples((prev) => [...prev, ripple])
      setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== ripple.id)), 600)
    }

    onClick?.(e)
  }

  const pressTransform = isPressed ? 'translateY(1px) scale(0.98)' : 'translateY(0) scale(1)'
  const shadow = isPressed
    ? '0px 0px 0px 1px rgba(0, 0, 0, 0.5), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)'
    : isHovered
      ? '0px 0px 0px 1px rgba(0, 0, 0, 0.4), 0px 12px 6px 0px rgba(0, 0, 0, 0.05), 0px 8px 5px 0px rgba(0, 0, 0, 0.1), 0px 4px 4px 0px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.2)'
      : '0px 0px 0px 1px rgba(0, 0, 0, 0.3), 0px 36px 14px 0px rgba(0, 0, 0, 0.02), 0px 20px 12px 0px rgba(0, 0, 0, 0.08), 0px 9px 9px 0px rgba(0, 0, 0, 0.12), 0px 2px 5px 0px rgba(0, 0, 0, 0.15)'
  const spring = 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)'

  return (
    <div
      className={cn('relative inline-block align-middle', fullWidth && !isIcon && 'w-full', disabled && 'opacity-50', className)}
      style={{ width: isIcon ? HEIGHT : fullWidth ? undefined : 142, height: HEIGHT, perspective: '1000px' }}
    >
      {/* Metal rim (the shader) */}
      <div
        className="absolute inset-0 rounded-full"
        style={{ boxShadow: shadow, transform: `translateZ(0px) ${pressTransform}`, transition: `${spring}, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)` }}
      >
        <div ref={shaderRef} className="liquid-metal-shader relative h-full w-full overflow-hidden rounded-full" />
      </div>

      {/* Black inner pill */}
      <div
        className="absolute inset-[2px] rounded-full"
        style={{
          background: 'linear-gradient(180deg, #202020 0%, #000000 100%)',
          boxShadow: isPressed ? 'inset 0px 2px 4px rgba(0, 0, 0, 0.4), inset 0px 1px 2px rgba(0, 0, 0, 0.3)' : 'none',
          transform: `translateZ(10px) ${pressTransform}`,
          transition: `${spring}, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)`,
        }}
      />

      {/* The real button sits on top and holds the label */}
      <button
        ref={buttonRef}
        type={type}
        disabled={disabled}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        aria-label={isIcon ? (buttonProps['aria-label'] ?? (typeof text === 'string' ? text : undefined)) : undefined}
        className="absolute inset-0 flex cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-full border-0 bg-transparent px-5 text-sm whitespace-nowrap text-neutral-200 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed"
        style={{ textShadow: '0px 1px 2px rgba(0, 0, 0, 0.5)', transform: 'translateZ(25px)' }}
        {...buttonProps}
      >
        {isIcon ? <Sparkles size={16} aria-hidden="true" style={{ filter: 'drop-shadow(0px 1px 2px rgba(0, 0, 0, 0.5))' }} /> : <span className="relative z-10">{text}</span>}
        {ripples.map((ripple) => (
          <span
            key={ripple.id}
            aria-hidden="true"
            className="pointer-events-none absolute h-5 w-5 rounded-full"
            style={{
              left: ripple.x,
              top: ripple.y,
              background: 'radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 70%)',
              animation: 'liquid-metal-ripple 0.6s ease-out',
            }}
          />
        ))}
      </button>
    </div>
  )
}

export default LiquidMetalButton
