import { useState } from 'react'
import type { FormEvent } from 'react'
import { findSimilar, isDuplicate } from '../lib/dedupe'
import { ghostingStatus } from '../lib/ghosting'
import type { Application, Source, Stage } from '../lib/types'
import { Badge, Card, EmptyState, SectionTitle } from './ui'

const STAGES: Stage[] = ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected']
const SOURCES: Source[] = ['LinkedIn', 'Naukri', 'Indeed', 'Referral', 'Company site']
const STACKS = ['DevOps', 'MERN', 'Full-stack', 'Other'] as const

const SOURCE_TONE: Record<Source, 'sky' | 'violet' | 'emerald' | 'amber' | 'slate'> = {
  LinkedIn: 'sky',
  Naukri: 'violet',
  Indeed: 'emerald',
  Referral: 'amber',
  'Company site': 'slate',
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

export default function Pipeline({
  applications,
  onChange,
}: {
  applications: Application[]
  onChange: (apps: Application[]) => void
}) {
  const [showForm, setShowForm] = useState(false)
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [source, setSource] = useState<Source>('LinkedIn')
  const [stage, setStage] = useState<Stage>('Applied')
  const [appliedOn, setAppliedOn] = useState(todayISO())
  const [salary, setSalary] = useState('')
  const [stack, setStack] = useState<(typeof STACKS)[number]>('DevOps')
  const [acknowledgeDup, setAcknowledgeDup] = useState(false)
  const [formError, setFormError] = useState('')

  const duplicate =
    company.trim() && role.trim() ? isDuplicate(company, role, applications) : null
  const similar =
    !duplicate && company.trim() && role.trim()
      ? findSimilar(company, role, applications)
      : null

  const moveStage = (id: string, next: Stage) => {
    onChange(
      applications.map((a) =>
        a.id === id
          ? { ...a, stage: next, lastActivityOn: next === a.stage ? a.lastActivityOn : todayISO() }
          : a,
      ),
    )
  }

  const remove = (id: string) => {
    onChange(applications.filter((a) => a.id !== id))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!company.trim() || !role.trim()) {
      setFormError('Company and role are both required.')
      return
    }
    if (duplicate && !acknowledgeDup) {
      setFormError('This role is already in your pipeline — tick the acknowledgement to add it anyway.')
      return
    }
    const salaryLpa = salary.trim() ? Number(salary) || null : null
    onChange([
      {
        id: `app-${Date.now()}`,
        company: company.trim(),
        role: role.trim(),
        source,
        stage,
        appliedOn: appliedOn || todayISO(),
        lastActivityOn: appliedOn || todayISO(),
        salaryLpa,
        stack,
        notes: '',
      },
      ...applications,
    ])
    setCompany('')
    setRole('')
    setSalary('')
    setAcknowledgeDup(false)
    setFormError('')
    setShowForm(false)
  }

  const ghostedCount = applications.filter(
    (a) => ghostingStatus(a).ghosted,
  ).length

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">Pipeline</h2>
          <p className="text-sm text-slate-400">
            {applications.length} application{applications.length === 1 ? '' : 's'}
            {ghostedCount > 0 && (
              <>
                {' · '}
                <span className="font-medium text-rose-300">
                  {ghostedCount} likely ghosted
                </span>
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400"
        >
          {showForm ? 'Close form' : '+ Log an application'}
        </button>
      </div>

      {showForm && (
        <Card>
          <SectionTitle>Log an application</SectionTitle>
          <form onSubmit={submit} className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block text-sm">
              <span className="text-slate-400">Company *</span>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Nimbus Cloud"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-400">Role *</span>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Junior DevOps Engineer"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-400">Source</span>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as Source)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              >
                {SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-slate-400">Stage</span>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as Stage)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-slate-400">Applied on</span>
              <input
                type="date"
                value={appliedOn}
                onChange={(e) => setAppliedOn(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-400">Salary (₹ LPA, if known)</span>
              <input
                type="number"
                min={0}
                step={0.5}
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                placeholder="8"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-400">Stack</span>
              <select
                value={stack}
                onChange={(e) => setStack(e.target.value as (typeof STACKS)[number])}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              >
                {STACKS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <div className="sm:col-span-2 lg:col-span-3">
              {duplicate && (
                <div className="rounded-lg border border-rose-500/50 bg-rose-500/10 p-3 text-sm">
                  <p className="font-semibold text-rose-300">
                    Duplicate — {duplicate.company} · {duplicate.role} is already here
                    ({duplicate.source}, {duplicate.stage}).
                  </p>
                  <label className="mt-2 flex items-start gap-2 text-rose-200/90">
                    <input
                      type="checkbox"
                      checked={acknowledgeDup}
                      onChange={(e) => setAcknowledgeDup(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-rose-500"
                    />
                    <span>
                      I understand this is a duplicate and I still want to add it (for
                      example, a genuine re-posting).
                    </span>
                  </label>
                </div>
              )}
              {similar && (
                <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-3 text-sm text-amber-200/90">
                  Very similar to {similar.company} — {similar.role} ({similar.source},{' '}
                  {similar.stage}). Make sure this is not the same posting re-listed.
                </div>
              )}
              {formError && <p className="mt-2 text-sm text-rose-300">{formError}</p>}
              <button
                type="submit"
                className="mt-3 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400"
              >
                Add to pipeline
              </button>
            </div>
          </form>
        </Card>
      )}

      {applications.length === 0 ? (
        <EmptyState
          title="No applications yet"
          body="Log your first application above, add one from JD Forensics, or load the demo data from the header to see the pipeline with real ghosting."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {STAGES.map((s) => {
            const cards = applications.filter((a) => a.stage === s)
            return (
              <section
                key={s}
                aria-label={`${s} stage`}
                className="rounded-xl border border-slate-800 bg-slate-900/40 p-3"
              >
                <h3 className="flex items-center justify-between px-1 text-sm font-semibold text-slate-200">
                  {s}
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
                    {cards.length}
                  </span>
                </h3>
                <div className="mt-3 space-y-3">
                  {cards.map((a) => {
                    const g = ghostingStatus(a)
                    return (
                      <article
                        key={a.id}
                        className={`rounded-lg border p-3 ${
                          g.ghosted
                            ? 'border-rose-500/50 bg-rose-500/5'
                            : 'border-slate-800 bg-slate-900/70'
                        }`}
                      >
                        <p className="text-sm font-medium leading-snug text-slate-100">
                          {a.role}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-400">{a.company}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <Badge tone={SOURCE_TONE[a.source]}>{a.source}</Badge>
                          <Badge>{a.stack}</Badge>
                          {a.salaryLpa != null && <Badge>₹{a.salaryLpa} LPA</Badge>}
                        </div>
                        <p className="mt-2 text-xs text-slate-500">
                          Applied {a.appliedOn} · last activity {a.lastActivityOn}
                        </p>
                        <p
                          className={`mt-1 text-xs font-medium ${
                            g.ghosted ? 'text-rose-300' : 'text-slate-400'
                          }`}
                        >
                          {g.ghosted ? '⚠ ' : ''}
                          {g.label}
                        </p>
                        {a.notes && (
                          <p className="mt-1 text-xs leading-relaxed text-slate-500">{a.notes}</p>
                        )}
                        <div className="mt-2 flex gap-2">
                          <label className="sr-only" htmlFor={`stage-${a.id}`}>
                            Move {a.role} to stage
                          </label>
                          <select
                            id={`stage-${a.id}`}
                            value={a.stage}
                            onChange={(e) => moveStage(a.id, e.target.value as Stage)}
                            className="flex-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200"
                          >
                            {STAGES.map((st) => (
                              <option key={st} value={st}>
                                Move to {st}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => remove(a.id)}
                            aria-label={`Remove ${a.role} at ${a.company}`}
                            className="rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-rose-300"
                          >
                            Remove
                          </button>
                        </div>
                      </article>
                    )
                  })}
                  {cards.length === 0 && (
                    <p className="px-1 py-2 text-xs text-slate-600">Nothing here yet.</p>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
