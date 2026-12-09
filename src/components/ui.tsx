import type { ReactNode } from 'react'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 ${className}`}>
      {children}
    </div>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-base font-semibold text-slate-100">{children}</h2>
}

export function Badge({
  children,
  tone = 'slate',
}: {
  children: ReactNode
  tone?: 'slate' | 'sky' | 'emerald' | 'amber' | 'rose' | 'violet'
}) {
  const tones: Record<string, string> = {
    slate: 'bg-slate-800 text-slate-300',
    sky: 'bg-sky-500/15 text-sky-300',
    emerald: 'bg-emerald-500/15 text-emerald-300',
    amber: 'bg-amber-500/15 text-amber-300',
    rose: 'bg-rose-500/15 text-rose-300',
    violet: 'bg-violet-500/15 text-violet-300',
  }
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  )
}

export function ScoreBar({
  label,
  points,
  max,
  hint,
}: {
  label: string
  points: number
  max: number
  hint?: string
}) {
  const pct = max > 0 ? Math.round((points / max) * 100) : 0
  const color =
    pct >= 75 ? 'bg-emerald-500' : pct >= 45 ? 'bg-amber-500' : 'bg-rose-500'
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="text-slate-300">
          {label}
          {hint ? <span className="ml-2 text-xs text-slate-500">{hint}</span> : null}
        </span>
        <span className="font-mono text-slate-200">
          {points}
          <span className="text-slate-500">/{max}</span>
        </span>
      </div>
      <div
        className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800"
        role="progressbar"
        aria-valuenow={points}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={`${label} score`}
      >
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 p-6 text-center">
      <p className="font-medium text-slate-200">{title}</p>
      <p className="mt-1 text-sm text-slate-400">{body}</p>
    </div>
  )
}
