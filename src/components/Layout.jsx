import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { REPO_URL } from '../lib/constants'

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
  }`

export default function Layout() {
  const { session, profile, isManager, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span className="text-lg font-semibold text-indigo-700">AI Use-Case Tracker</span>
          {session && (
            <nav className="flex flex-wrap items-center gap-1">
              <NavLink to="/" end className={linkClass}>My use cases</NavLink>
              {isManager && <NavLink to="/review" className={linkClass}>Review</NavLink>}
              {isManager && <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>}
              <span className="ml-2 text-sm text-slate-500">
                {profile?.full_name}
                {profile?.role && <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs">{profile.role}</span>}
              </span>
              <button
                onClick={handleSignOut}
                className="ml-2 rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100"
              >
                Log out
              </button>
            </nav>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500">
        <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
          Source code on GitHub
        </a>
      </footer>
    </div>
  )
}
