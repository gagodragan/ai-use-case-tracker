import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [sessionChecked, setSessionChecked] = useState(false)
  // { userId, data } so we know which user the loaded profile belongs to
  const [profileState, setProfileState] = useState({ userId: null, data: null })

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setSessionChecked(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setSessionChecked(true)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase
      .from('profiles')
      .select('id, full_name, role, department_id')
      .eq('id', userId)
      .single()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) console.error('Could not load profile', error)
        setProfileState({ userId, data: data ?? null })
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  const profile = userId && profileState.userId === userId ? profileState.data : null
  const loading = !sessionChecked || (!!userId && profileState.userId !== userId)

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    isManager: profile?.role === 'manager',
    loading,
    signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
    signUp: (email, password, fullName, departmentId) =>
      supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, department_id: departmentId || null } },
      }),
    signOut: () => supabase.auth.signOut(),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
