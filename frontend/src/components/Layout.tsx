import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Network,
  GitPullRequest,
  Bug,
  BarChart3,
  FolderGit2,
  GitBranch,
  Search,
  Bell,
  ChevronsUpDown,
  BookOpen,
  Menu,
  X,
} from 'lucide-react'
import { repository } from '../data/sampleData'
import { Wordmark } from './ui'

const main = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard },
  { to: '/app/graph', label: 'Dependency graph', icon: Network },
  { to: '/app/pulls', label: 'Pull requests', icon: GitPullRequest },
  { to: '/app/flaky', label: 'Flaky tests', icon: Bug },
  { to: '/app/insights', label: 'Insights', icon: BarChart3 },
]

const linkClass = (isActive: boolean) =>
  `relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
    isActive ? 'bg-cobalt-soft font-medium text-cobalt' : 'text-muted hover:bg-paper hover:text-ink'
  }`

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <Link to="/" className="flex h-16 shrink-0 items-center px-5" onClick={onNavigate}>
        <Wordmark />
      </Link>

      <button className="mx-3 flex items-center gap-3 rounded-lg border border-line px-3 py-2.5 text-left hover:bg-paper">
        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-ink font-mono text-xs font-medium text-white">js</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{repository.name}</span>
          <span className="flex items-center gap-1 font-mono text-[11px] text-muted">
            <GitBranch size={11} /> {repository.branch}
          </span>
        </span>
        <ChevronsUpDown size={14} className="text-muted" />
      </button>

      <nav className="mt-5 flex flex-col gap-0.5 px-3" aria-label="Main">
        {main.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/app'} className={({ isActive }) => linkClass(isActive)} onClick={onNavigate}>
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute -left-3 top-1.5 bottom-1.5 w-[3px] rounded-r bg-ember" />}
                <Icon size={17} strokeWidth={1.8} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-6 px-6 text-xs font-medium text-faint">Settings</div>
      <nav className="mt-2 flex flex-col gap-0.5 px-3" aria-label="Settings">
        <NavLink to="/app/connect" className={({ isActive }) => linkClass(isActive)} onClick={onNavigate}>
          <FolderGit2 size={17} strokeWidth={1.8} /> Repositories
        </NavLink>
        <a href="https://github.com/MehveenFatima/ImpactCI" target="_blank" rel="noreferrer" className={linkClass(false)}>
          <BookOpen size={17} strokeWidth={1.8} /> Documentation
        </a>
      </nav>

      <div className="mt-auto border-t border-line p-4">
        <div className="flex items-center gap-2 text-xs text-muted">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-mint" />
          </span>
          Listening for pull requests
        </div>
        <div className="mt-1.5 text-xs text-faint">Graph updated {repository.lastScan}</div>
      </div>
    </>
  )
}

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  return (
    <div className="flex h-full">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white lg:flex">
        <Sidebar />
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <aside className="relative flex h-full w-72 flex-col bg-white">
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute right-3 top-4 rounded-lg p-2 text-muted hover:bg-paper">
              <X size={18} />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-4 border-b border-line bg-white px-4 sm:px-8">
          <button aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-lg p-2 text-muted hover:bg-paper lg:hidden">
            <Menu size={20} />
          </button>
          <label className="hidden w-80 items-center gap-2 rounded-lg border border-line bg-paper px-3 py-2 text-sm text-muted md:flex">
            <Search size={15} />
            <input className="w-full bg-transparent outline-none placeholder:text-faint" placeholder="Search tests, classes, pull requests" />
            <kbd className="whitespace-nowrap rounded border border-line bg-white px-1.5 font-mono text-[10px]">Ctrl K</kbd>
          </label>
          <div className="ml-auto flex items-center gap-4">
            <button aria-label="Notifications" className="relative rounded-lg p-2 text-muted hover:bg-paper">
              <Bell size={18} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-white bg-signal" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">MF</div>
              <div className="hidden text-sm leading-tight sm:block">
                <div className="font-medium">Mehveen Fatima</div>
                <div className="text-xs text-muted">Owner</div>
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-auto">
          <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
