import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthSplit, { RevealField } from '../components/AuthSplit'
import { useAuth } from '../context/AuthContext'
import { DEMO_MANAGER } from '../lib/constants'
import { LiquidMetalButton } from '@/components/ui/liquid-metal-button'
import { BoxReveal, Input, PasswordInput } from '@/components/ui/modern-animated-sign-in'

export default function Login() {
  const { session, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (session) return <Navigate to={location.state?.from ?? '/'} replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error } = await signIn(email, password)
    setBusy(false)
    if (error) return setError(error.message)
    navigate(location.state?.from ?? '/', { replace: true })
  }

  return (
    <AuthSplit
      title="Welcome back"
      subtitle="Log in to log and review how your team uses AI."
      below={
        <BoxReveal width="100%" boxColor="var(--skeleton)" duration={0.3}>
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm">
            <p className="font-medium text-amber-800">Demo manager account</p>
            <p className="mt-1 text-amber-900">Email: <code>{DEMO_MANAGER.email}</code></p>
            <p className="text-amber-900">Password: <code>{DEMO_MANAGER.password}</code></p>
          </div>
        </BoxReveal>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <RevealField label="Email" htmlFor="login-email">
          <Input id="login-email" type="email" required autoComplete="email" placeholder="you@company.com"
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </RevealField>
        <RevealField label="Password" htmlFor="login-password">
          <PasswordInput id="login-password" required autoComplete="current-password" placeholder="Your password"
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </RevealField>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <BoxReveal width="100%" overflow="visible" boxColor="var(--skeleton)" duration={0.3}>
          <LiquidMetalButton type="submit" disabled={busy} fullWidth>
            {busy ? 'Logging in…' : 'Log in'}
          </LiquidMetalButton>
        </BoxReveal>
        <BoxReveal boxColor="var(--skeleton)" duration={0.3}>
          <p className="text-sm text-slate-600">
            No account? <Link to="/signup" className="text-indigo-600 hover:underline">Sign up</Link>
          </p>
        </BoxReveal>
      </form>
    </AuthSplit>
  )
}
