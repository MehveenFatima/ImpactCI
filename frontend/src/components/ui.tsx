import type { ReactNode } from 'react'
import type { TestStatus } from '../data/sampleData'

/** A number with a short caption. Used inside rows and strips, not as identical boxed cards. */
export function Figure({ value, label, tone = 'ink', size = 'md' }: { value: string; label: string; tone?: 'ink' | 'mint' | 'ember' | 'signal'; size?: 'md' | 'lg' }) {
  const tones = { ink: 'text-ink', mint: 'text-mint', ember: 'text-ember', signal: 'text-signal' }
  return (
    <div>
      <div className={`${size === 'lg' ? 'text-[32px]' : 'text-2xl'} num font-semibold leading-none tracking-tight ${tones[tone]}`}>{value}</div>
      <div className="mt-2 text-sm text-muted">{label}</div>
    </div>
  )
}

export function Panel({ title, description, action, children, className = '', flush = false }: { title?: string; description?: string; action?: ReactNode; children: ReactNode; className?: string; flush?: boolean }) {
  return (
    <section className={`panel ${className}`}>
      {title && (
        <header className="flex items-start justify-between gap-4 px-6 pt-5 pb-4">
          <div>
            <h2 className="text-[15px] font-semibold">{title}</h2>
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={flush ? '' : 'px-6 pb-6'}>{children}</div>
    </section>
  )
}

export function PageHeader({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight">{title}</h1>
        <p className="mt-1.5 max-w-2xl text-[15px] text-muted">{description}</p>
      </div>
      {action}
    </div>
  )
}

export function StatusBadge({ status }: { status: TestStatus | 'running' }) {
  const styles: Record<string, string> = {
    passed: 'bg-mint-soft text-[#0b7a6d]',
    failed: 'bg-signal-soft text-[#c0363b]',
    flaky: 'bg-amber-soft text-[#8f6204]',
    skipped: 'bg-paper text-muted',
    running: 'bg-cobalt-soft text-cobalt',
  }
  const dot: Record<string, string> = { passed: 'bg-mint', failed: 'bg-signal', flaky: 'bg-amber', skipped: 'bg-faint', running: 'bg-cobalt' }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[status]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot[status]}`} />
      {status}
    </span>
  )
}

export function RiskBar({ value }: { value: number }) {
  const color = value >= 0.75 ? 'bg-signal' : value >= 0.45 ? 'bg-ember' : 'bg-mint'
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-line">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value * 100}%` }} />
      </div>
      <span className="num w-8 text-xs font-medium text-muted">{value.toFixed(2)}</span>
    </div>
  )
}

/** The route the BFS took from a changed class to a test. */
export function PathChain({ path }: { path: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5 font-mono text-[11.5px] text-muted">
      {path.map((p, i) => (
        <span key={p} className="flex items-center gap-1">
          <span className={i === 0 ? 'font-medium text-signal' : i === path.length - 1 ? 'font-medium text-ember' : ''}>{p}</span>
          {i < path.length - 1 && (
            <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden>
              <path d="M0 4h10M7 1l3 3-3 3" stroke="#aab2bf" strokeWidth="1.2" fill="none" />
            </svg>
          )}
        </span>
      ))}
    </div>
  )
}

export function Mark({ className = 'h-7 w-7' }: { className?: string }) {
  return <img src="./favicon.svg" alt="" className={className} />
}

export function Wordmark({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Mark />
      <span className={`text-[17px] font-semibold tracking-tight ${dark ? 'text-white' : 'text-ink'}`}>ImpactCI</span>
    </span>
  )
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-lg border border-line bg-paper p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-md px-3 py-1.5 text-sm transition-colors ${value === o.value ? 'bg-white font-medium text-ink shadow-[0_1px_2px_rgba(19,26,42,.08)]' : 'text-muted hover:text-ink'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
