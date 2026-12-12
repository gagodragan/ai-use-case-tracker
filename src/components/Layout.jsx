import { LogOut, Sparkles } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { REPO_URL } from '../lib/constants'
import { PillButton } from './Theme'

const linkClass = ({ isActive }) =>
  `rounded-full px-4 py-1.5 text-sm font-medium transition ${
    isActive
      ? 'bg-neutral-900 text-white shadow-md shadow-neutral-900/20'
      : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-input'
  }`

export default function Layout() {
  const { session, profile, isManager, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-slate-50 text-slate-800">
      {/* Soft background glow and rings, echoing the sign-in page */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[480px] overflow-hidden">
        <div className="absolute -top-40 left-1/2 size-[640px] -translate-x-1/2 rounded-full bg-gradient-to-br from-indigo-200/50 via-cyan-100/40 to-transparent blur-3xl" />
        {[260, 420, 580].map((s) => (
          <div key={s} className="absolute top-[-120px] left-1/2 -translate-x-1/2 rounded-full border border-slate-900/5" style={{ width: s, height: s }} />
        ))}
      </div>

      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span className="flex items-center gap-2 text-lg font-semibold text-neutral-900">
            <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-md shadow-indigo-500/30">
              <Sparkles className="size-4" aria-hidden="true" />
            </span>
            AI Use-Case Tracker
          </span>
          {session && (
            <nav className="flex flex-wrap items-center gap-1">
              <NavLink to="/" end className={linkClass}>My use cases</NavLink>
              {isManager && <NavLink to="/review" className={linkClass}>Review</NavLink>}
              {isManager && <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>}
              <span className="ml-2 flex items-center gap-2 text-sm text-slate-600">
                <span className="flex size-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700" aria-hidden="true">
                  {profile?.full_name?.trim()?.[0]?.toUpperCase() ?? '?'}
                </span>
                {profile?.full_name}
                {profile?.role && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">{profile.role}</span>
                )}
              </span>
              <PillButton onClick={handleSignOut} className="ml-2">
                <LogOut className="size-3.5" aria-hidden="true" />
                Log out
              </PillButton>
            </nav>
          )}
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <Outlet />
      </main>

      <footer className="relative z-10 border-t border-slate-200/70 bg-white/70 py-5 text-center text-sm text-slate-500 backdrop-blur-md">
        <span>Made by <span className="font-medium text-slate-700">Dragan Pavlovski</span> · Brainster AI Implementers Academy · </span>
        <a href={REPO_URL} target="_blank" rel="noreferrer" className="font-medium text-indigo-600 hover:underline">
          Source code on GitHub
        </a>
      </footer>
    </div>
  )
}
