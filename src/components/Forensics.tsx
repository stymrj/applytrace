import { useState } from 'react'
import { generateFollowUp } from '../lib/draft'
import { findSimilar, isDuplicate } from '../lib/dedupe'
import { scoreFit } from '../lib/fit-scorer'
import type { FitResult } from '../lib/fit-scorer'
import { parseJD } from '../lib/jd-parser'
import { formatInr, formatLpa } from '../lib/salary'
import { DEMO_JDS } from '../lib/seed'
import type { Application, ParsedJD, UserProfile } from '../lib/types'
import { Badge, Card, ScoreBar, SectionTitle } from './ui'

interface Analysis {
  jd: ParsedJD
  fit: FitResult
}

const VERDICT_STYLE = {
  apply: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    title: 'Apply — this one is worth your time',
  },
  caution: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    title: 'Apply with caution — check the flags first',
  },
  skip: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
    title: 'Skip — the numbers say no',
  },
} as const

export default function Forensics({
  profile,
  onProfileChange,
  applications,
  onAddApplication,
}: {
  profile: UserProfile
  onProfileChange: (p: UserProfile) => void
  applications: Application[]
  onAddApplication: (a: Application) => void
}) {
  const [jdText, setJdText] = useState('')
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [draftCopied, setDraftCopied] = useState(false)
  const [added, setAdded] = useState(false)

  const analyse = (text: string) => {
    if (!text.trim()) return
    const jd = parseJD(text)
    const fit = scoreFit(jd, profile)
    setAnalysis({ jd, fit })
    setDraftCopied(false)
    setAdded(false)
  }

  const loadDemo = (id: string) => {
    const demo = DEMO_JDS.find((d) => d.id === id)
    if (!demo) return
    setJdText(demo.text)
    analyse(demo.text)
  }

  const draft = analysis
    ? generateFollowUp(analysis.jd, profile, analysis.fit)
    : null

  const duplicate =
    analysis?.jd.company && analysis?.jd.role
      ? isDuplicate(analysis.jd.company, analysis.jd.role, applications)
      : null
  const similar =
    !duplicate && analysis?.jd.company && analysis?.jd.role
      ? findSimilar(analysis.jd.company, analysis.jd.role, applications)
      : null

  const copyDraft = async () => {
    if (!draft) return
    const text = `${draft.subject}\n\n${draft.body}`
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setDraftCopied(true)
  }

  const addToPipeline = () => {
    if (!analysis) return
    const { jd } = analysis
    const devopsCount = jd.skills.filter((s) => s.category === 'devops').length
    const mernCount = jd.skills.filter((s) => s.category === 'mern').length
    const stack =
      devopsCount > mernCount ? 'DevOps' : mernCount > devopsCount ? 'MERN' : 'Other'
    const today = new Date().toISOString().slice(0, 10)
    onAddApplication({
      id: `app-${Date.now()}`,
      company: jd.company ?? 'Unknown company',
      role: jd.role ?? 'Unknown role',
      source: 'LinkedIn',
      stage: 'Applied',
      appliedOn: today,
      lastActivityOn: today,
      salaryLpa: jd.salary.lpaMax,
      stack: stack as Application['stack'],
      notes: `Added from JD Forensics — fit score ${analysis.fit.score}/100, verdict ${analysis.fit.verdict}.`,
    })
    setAdded(true)
  }

  const held = new Set(profile.skills.map((s) => s.toLowerCase()))

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      {/* Input column */}
      <div className="space-y-5 lg:col-span-2">
        <Card>
          <SectionTitle>Paste a job description</SectionTitle>
          <p className="mt-1 text-sm text-slate-400">
            Any LinkedIn, Naukri or Indeed posting. Nothing leaves your browser —
            the analysis runs entirely on this page.
          </p>
          <label htmlFor="jd-text" className="sr-only">
            Job description text
          </label>
          <textarea
            id="jd-text"
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            rows={14}
            placeholder={'Junior DevOps Engineer\nCompany: …\nLocation: …\nExperience: 1-2 yrs\nSalary: ₹8 LPA\nSkills: Docker, Kubernetes…'}
            className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-sm text-slate-200 placeholder:text-slate-600"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => analyse(jdText)}
              disabled={!jdText.trim()}
              className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Analyse this JD
            </button>
            <button
              type="button"
              onClick={() => {
                setJdText('')
                setAnalysis(null)
              }}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Clear
            </button>
          </div>
          <div className="mt-4">
            <label htmlFor="demo-jd" className="text-sm font-medium text-slate-300">
              Or try a sample posting
            </label>
            <select
              id="demo-jd"
              defaultValue=""
              onChange={(e) => e.target.value && loadDemo(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"
            >
              <option value="" disabled>
                Choose a sample JD…
              </option>
              {DEMO_JDS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
        </Card>

        {/* Profile */}
        <details className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
          <summary className="cursor-pointer text-base font-semibold text-slate-100">
            Your profile — what the score is measured against
          </summary>
          <p className="mt-1 text-sm text-slate-400">
            The fit score compares every JD against this. Edit it once; it is saved
            in your browser.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <label className="block">
              <span className="text-slate-400">Experience (years)</span>
              <input
                type="number"
                min={0}
                step={0.5}
                value={profile.expYears}
                onChange={(e) =>
                  onProfileChange({ ...profile, expYears: Number(e.target.value) || 0 })
                }
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              />
            </label>
            <label className="block">
              <span className="text-slate-400">Experience ceiling (years)</span>
              <input
                type="number"
                min={0}
                step={0.5}
                value={profile.expCeiling}
                onChange={(e) =>
                  onProfileChange({ ...profile, expCeiling: Number(e.target.value) || 0 })
                }
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              />
            </label>
            <label className="block">
              <span className="text-slate-400">Minimum salary (₹ LPA)</span>
              <input
                type="number"
                min={0}
                step={0.5}
                value={profile.minSalaryLpa}
                onChange={(e) =>
                  onProfileChange({ ...profile, minSalaryLpa: Number(e.target.value) || 0 })
                }
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              />
            </label>
            <label className="flex items-end gap-2 pb-2">
              <input
                type="checkbox"
                checked={profile.openToRemote}
                onChange={(e) =>
                  onProfileChange({ ...profile, openToRemote: e.target.checked })
                }
                className="h-4 w-4 accent-sky-500"
              />
              <span className="text-slate-400">Open to remote</span>
            </label>
            <label className="col-span-2 block">
              <span className="text-slate-400">Acceptable on-site cities (comma-separated)</span>
              <input
                type="text"
                value={profile.locations.join(', ')}
                onChange={(e) =>
                  onProfileChange({
                    ...profile,
                    locations: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              />
            </label>
            <label className="col-span-2 block">
              <span className="text-slate-400">Your skills (comma-separated)</span>
              <textarea
                rows={3}
                value={profile.skills.join(', ')}
                onChange={(e) =>
                  onProfileChange({
                    ...profile,
                    skills: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              />
            </label>
          </div>
        </details>
      </div>

      {/* Results column */}
      <div className="space-y-5 lg:col-span-3">
        {!analysis ? (
          <Card>
            <SectionTitle>Your forensics report will appear here</SectionTitle>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Paste a JD and ApplyTrace will pull out the role, company, location,
              experience range and pay — then score it against your profile, flag
              the traps (bonds, hidden pay, above-ceiling asks, off-list cities),
              and draft the follow-up email for you.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Built from a real hunt: 728 LinkedIn + 272 Naukri + 506 Indeed
              applications, most of them answered with silence. This tool exists so
              the next 100 applications go to roles worth applying to.
            </p>
          </Card>
        ) : (
          <>
            {/* Verdict */}
            <Card
              className={`border ${VERDICT_STYLE[analysis.fit.verdict].badge.split(' ').slice(2).join(' ')}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span
                    className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide ${VERDICT_STYLE[analysis.fit.verdict].badge}`}
                  >
                    {analysis.fit.verdict === 'apply'
                      ? '✓ Apply'
                      : analysis.fit.verdict === 'caution'
                        ? '! Apply with caution'
                        : '✕ Skip'}
                  </span>
                  <h2 className="mt-2 text-lg font-semibold text-slate-100">
                    {VERDICT_STYLE[analysis.fit.verdict].title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {analysis.jd.role ?? 'Unknown role'}
                    {analysis.jd.company ? ` · ${analysis.jd.company}` : ''}
                    {analysis.jd.location ? ` · ${analysis.jd.location}` : ''}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-4xl font-bold text-slate-100">
                    {analysis.fit.score}
                    <span className="text-lg text-slate-500">/100</span>
                  </p>
                  <p className="text-xs text-slate-500">explainable fit score</p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <ScoreBar label="Skills" points={analysis.fit.breakdown.skills} max={40} hint="40%" />
                <ScoreBar label="Experience" points={analysis.fit.breakdown.experience} max={25} hint="25%" />
                <ScoreBar label="Location / mode" points={analysis.fit.breakdown.location} max={15} hint="15%" />
                <ScoreBar label="Salary" points={analysis.fit.breakdown.salary} max={10} hint="10%" />
                <ScoreBar label="Type / certs" points={analysis.fit.breakdown.type} max={10} hint="10%" />
              </div>
            </Card>

            {/* Duplicate warning */}
            {duplicate && (
              <div className="rounded-xl border border-rose-500/50 bg-rose-500/10 p-4">
                <p className="font-semibold text-rose-300">
                  Already applied — do not apply again
                </p>
                <p className="mt-1 text-sm text-rose-200/80">
                  {duplicate.company} — {duplicate.role} is already in your pipeline
                  ({duplicate.source}, {duplicate.stage} since {duplicate.appliedOn}).
                  Re-applying to the same role is how duplicates happen.
                </p>
              </div>
            )}
            {similar && (
              <div className="rounded-xl border border-amber-500/50 bg-amber-500/10 p-4">
                <p className="font-semibold text-amber-300">Looks very similar to an existing application</p>
                <p className="mt-1 text-sm text-amber-200/80">
                  {similar.company} — {similar.role} ({similar.source}, {similar.stage}).
                  Check whether this is the same posting re-listed under a new title.
                </p>
              </div>
            )}

            {/* Parsed fields */}
            <Card>
              <SectionTitle>What the JD actually says</SectionTitle>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-slate-500">Role</dt>
                  <dd className="text-slate-200">{analysis.jd.role ?? 'Not stated'}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Company</dt>
                  <dd className="text-slate-200">{analysis.jd.company ?? 'Not stated'}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Location</dt>
                  <dd className="text-slate-200">
                    {analysis.jd.location ?? 'Not stated'} ·{' '}
                    {analysis.jd.mode === 'remote'
                      ? 'Remote'
                      : analysis.jd.mode === 'hybrid'
                        ? 'Hybrid'
                        : analysis.jd.mode === 'onsite'
                          ? 'On-site'
                          : 'Mode not stated'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Experience</dt>
                  <dd className="text-slate-200">
                    {analysis.jd.expMin != null || analysis.jd.expMax != null
                      ? analysis.jd.expMin != null && analysis.jd.expMax != null
                        ? `${analysis.jd.expMin}–${analysis.jd.expMax} years`
                        : analysis.jd.expMin != null
                          ? `${analysis.jd.expMin}+ years`
                          : `Up to ${analysis.jd.expMax} years`
                      : 'Not stated'}
                    {analysis.jd.fresherFriendly ? ' · Fresher-friendly' : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Pay</dt>
                  <dd className="text-slate-200">
                    {analysis.jd.salary.found
                      ? formatLpa(analysis.jd.salary.lpaMin, analysis.jd.salary.lpaMax)
                      : 'Not disclosed'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Est. in-hand / month</dt>
                  <dd className="text-slate-200">
                    {analysis.jd.salary.monthlyInHandMin != null
                      ? analysis.jd.salary.monthlyInHandMin === analysis.jd.salary.monthlyInHandMax
                        ? formatInr(analysis.jd.salary.monthlyInHandMin)
                        : `${formatInr(analysis.jd.salary.monthlyInHandMin)} – ${formatInr(analysis.jd.salary.monthlyInHandMax as number)}`
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Employment type</dt>
                  <dd className="text-slate-200 capitalize">{analysis.jd.type}</dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-slate-500">
                In-hand is an estimate (new-regime tax slabs, PF ₹1,800/mo, professional
                tax ₹200/mo) — not tax advice. $/hr roles are converted at ₹88/$,
                2,080 h/year.
              </p>
            </Card>

            {/* Skills */}
            <Card>
              <SectionTitle>Skills in this JD</SectionTitle>
              {analysis.jd.skills.length === 0 ? (
                <p className="mt-2 text-sm text-slate-400">
                  No recognised skills listed — the score leans on experience and
                  location instead.
                </p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  {analysis.jd.skills.map((s) => (
                    <Badge
                      key={s.skill}
                      tone={held.has(s.skill.toLowerCase()) ? 'emerald' : 'rose'}
                    >
                      {held.has(s.skill.toLowerCase()) ? '✓ ' : '✕ '}
                      {s.skill}
                    </Badge>
                  ))}
                </div>
              )}
              {analysis.fit.gaps.length > 0 && (
                <p className="mt-3 text-sm text-slate-300">
                  <span className="font-medium text-slate-100">Gap list: </span>
                  you are missing {analysis.fit.gaps.join(', ')} — highlight your
                  closest adjacent skills instead of claiming these.
                </p>
              )}
            </Card>

            {/* Red flags */}
            <Card>
              <SectionTitle>
                Red flags {analysis.fit.flags.length > 0 ? `(${analysis.fit.flags.length})` : ''}
              </SectionTitle>
              {analysis.fit.flags.length === 0 ? (
                <p className="mt-2 text-sm text-slate-400">
                  None detected. That does not mean the role is perfect — it means
                  nothing in the text tripped the detector.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {analysis.fit.flags.map((f) => (
                    <li key={f.code} className="flex gap-2 text-sm">
                      <Badge tone={f.severity === 'high' ? 'rose' : f.severity === 'medium' ? 'amber' : 'slate'}>
                        {f.severity}
                      </Badge>
                      <span className="text-slate-300">{f.message}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* Reasons + questions */}
            <Card>
              <SectionTitle>Why this verdict</SectionTitle>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-300">
                {analysis.fit.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
              <h3 className="mt-4 text-sm font-semibold text-slate-200">
                Ask the recruiter
              </h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-300">
                {analysis.fit.questions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </Card>

            {/* Draft + add */}
            {draft && (
              <Card>
                <SectionTitle>Tailored follow-up draft</SectionTitle>
                <p className="mt-1 text-sm text-slate-400">
                  Generated from the JD and your profile. Edit before sending —
                  nothing is sent from this app.
                </p>
                <p className="mt-3 text-sm font-medium text-slate-200">
                  Subject: {draft.subject}
                </p>
                <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-950 p-3 font-sans text-sm leading-relaxed text-slate-300">
                  {draft.body}
                </pre>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={copyDraft}
                    className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400"
                  >
                    {draftCopied ? 'Copied ✓' : 'Copy draft'}
                  </button>
                  <button
                    type="button"
                    onClick={addToPipeline}
                    disabled={added || !!duplicate}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {added
                      ? 'Added to pipeline ✓'
                      : duplicate
                        ? 'Already in pipeline'
                        : 'Add to pipeline'}
                  </button>
                </div>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  )
}
