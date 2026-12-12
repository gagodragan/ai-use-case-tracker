import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthCard, { inputClass } from '../components/AuthCard'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { LiquidMetalButton } from '@/components/ui/liquid-metal-button'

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
    <AuthCard title="Sign up">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-medium">
          Full name
          <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputClass} />
        </label>
        <label className="block text-sm font-medium">
          Department
          <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className={inputClass}>
            <option value="">Choose…</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Email
          <input type="email" required autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input type="password" required minLength={6} autoComplete="new-password" value={password}
            onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {info && <p className="text-sm text-green-700">{info}</p>}
        <LiquidMetalButton type="submit" disabled={busy} fullWidth>
          {busy ? 'Creating account…' : 'Sign up'}
        </LiquidMetalButton>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">
        Already have an account? <Link to="/login" className="text-indigo-600 hover:underline">Log in</Link>
      </p>
    </AuthCard>
  )
}
