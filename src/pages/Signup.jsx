import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthSplit, { RevealField } from '../components/AuthSplit'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { LiquidMetalButton } from '@/components/ui/liquid-metal-button'
import { BoxReveal, Input, PasswordInput, Select } from '@/components/ui/modern-animated-sign-in'

export default function Signup() {
  const { session, signUp } = useAuth()
  const navigate = useNavigate()
  const [departments, setDepartments] = useState([])
  const [fullName, setFullName] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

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

  if (session) return <Navigate to="/" replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    setBusy(true)
    const { data, error } = await signUp(email, password, fullName.trim(), departmentId)
    setBusy(false)
    if (error) return setError(error.message)
    if (data.session) {
      navigate('/', { replace: true })
    } else {
      // Only happens if email confirmation is still on in Supabase.
      setInfo('Account created. Check your email to confirm it, then log in.')
    }
  }

  return (
    <AuthSplit title="Create your account" subtitle="New accounts start as employees. A manager reviews your use cases.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <RevealField label="Full name" htmlFor="signup-name">
          <Input id="signup-name" required autoComplete="name" placeholder="Jane Doe"
            value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </RevealField>
        <RevealField label="Department" htmlFor="signup-department">
          <Select id="signup-department" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
            <option value="">Choose…</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </Select>
        </RevealField>
        <RevealField label="Email" htmlFor="signup-email">
          <Input id="signup-email" type="email" required autoComplete="email" placeholder="you@company.com"
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </RevealField>
        <RevealField label="Password" htmlFor="signup-password">
          <PasswordInput id="signup-password" required minLength={6} autoComplete="new-password" placeholder="At least 6 characters"
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </RevealField>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        {info && <p role="status" className="text-sm text-green-700">{info}</p>}
        <BoxReveal width="100%" overflow="visible" boxColor="var(--skeleton)" duration={0.3}>
          <LiquidMetalButton type="submit" disabled={busy} fullWidth>
            {busy ? 'Creating account…' : 'Sign up'}
          </LiquidMetalButton>
        </BoxReveal>
        <BoxReveal boxColor="var(--skeleton)" duration={0.3}>
          <p className="text-sm text-slate-600">
            Already have an account? <Link to="/login" className="text-indigo-600 hover:underline">Log in</Link>
          </p>
        </BoxReveal>
      </form>
    </AuthSplit>
  )
}
