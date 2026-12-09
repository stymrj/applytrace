import { ghostingStatus } from '../lib/ghosting'
import type { Application } from '../lib/types'
import { Card, EmptyState, SectionTitle } from './ui'

function pct(n: number, d: number): string {
  if (d === 0) return '—'
  return `${Math.round((n / d) * 100)}%`
}

function Bar({ label, value, total, suffix }: { label: string; value: number; total: number; suffix?: string }) {
  const width = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="text-slate-300">{label}</span>
        <span className="font-mono text-slate-200">
          {value}
          {suffix ? ` ${suffix}` : ''}
          <span className="text-slate-500"> · {width}%</span>
        </span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800">
        <div className="h-full rounded-full bg-sky-500" style={{ width: `${width}%` }} />
      </div>
    </div>
  )
}

export default function Analytics({ applications }: { applications: Application[] }) {
  const total = applications.length
  const responded = applications.filter((a) => a.stage !== 'Applied').length
  const ghosted = applications.filter((a) => ghostingStatus(a).ghosted)
  const active = applications.filter((a) => a.stage !== 'Rejected')
  const interviews = applications.filter(
    (a) => a.stage === 'Interview' || a.stage === 'Offer',
  ).length
  const offers = applications.filter((a) => a.stage === 'Offer').length

  const bySource = new Map<string, { total: number; responded: number }>()
  const byStack = new Map<string, { total: number; responded: number }>()
  for (const a of applications) {
    const s = bySource.get(a.source) ?? { total: 0, responded: 0 }
    s.total++
    if (a.stage !== 'Applied') s.responded++
    bySource.set(a.source, s)
    const st = byStack.get(a.stack) ?? { total: 0, responded: 0 }
    st.total++
    if (a.stage !== 'Applied') st.responded++
    byStack.set(a.stack, st)
  }

  const salaryBands = [
    { label: 'Under ₹6 LPA', test: (lpa: number) => lpa < 6 },
    { label: '₹6–10 LPA', test: (lpa: number) => lpa >= 6 && lpa < 10 },
    { label: '₹10+ LPA', test: (lpa: number) => lpa >= 10 },
  ]
  const bandCounts = salaryBands.map((b) => ({
    label: b.label,
    count: applications.filter((a) => a.salaryLpa != null && b.test(a.salaryLpa)).length,
  }))
  const withSalary = applications.filter((a) => a.salaryLpa != null).length

  if (total === 0) {
    return (
      <EmptyState
        title="No data yet — and that is the honest answer"
        body="Analytics here is computed from your real pipeline, never invented. Log applications or load the demo data from the header and the funnel, response rates and ghosting rate will appear."
      />
    )
  }

  return (
    <div className="space-y-5">
      {/* Headline stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Applications', value: String(total) },
          { label: 'Response rate', value: pct(responded, total) },
          { label: 'Reached interview', value: `${interviews} (${pct(interviews, total)})` },
          { label: 'Ghosting rate', value: pct(ghosted.length, active.length) },
        ].map((s) => (
          <Card key={s.label} className="p-4">
            <p className="text-sm text-slate-400">{s.label}</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-100">{s.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <SectionTitle>Funnel — applied → response → interview → offer</SectionTitle>
          <p className="mt-1 text-sm text-slate-400">
            "Response" means the application moved past Applied, or came back as a
            rejection — a no is still an answer.
          </p>
          <div className="mt-4 space-y-3">
            <Bar label="Applied" value={total} total={total} />
            <Bar label="Got any response" value={responded} total={total} />
            <Bar label="Reached interview" value={interviews} total={total} />
            <Bar label="Offers" value={offers} total={total} />
            <Bar label="Likely ghosted" value={ghosted.length} total={total} />
          </div>
        </Card>

        <Card>
          <SectionTitle>Response rate by source</SectionTitle>
          <div className="mt-4 space-y-3">
            {[...bySource.entries()].map(([source, v]) => (
              <Bar
                key={source}
                label={source}
                value={v.responded}
                total={v.total}
                suffix={`of ${v.total} responded`}
              />
            ))}
          </div>
          <h3 className="mt-6 text-base font-semibold text-slate-100">
            Response rate by stack
          </h3>
          <div className="mt-3 space-y-3">
            {[...byStack.entries()].map(([stack, v]) => (
              <Bar
                key={stack}
                label={stack}
                value={v.responded}
                total={v.total}
                suffix={`of ${v.total} responded`}
              />
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle>Applications by salary band</SectionTitle>
          <p className="mt-1 text-sm text-slate-400">
            {withSalary} of {total} applications state a salary. The rest are
            excluded, not guessed.
          </p>
          <div className="mt-4 space-y-3">
            {bandCounts.map((b) => (
              <Bar key={b.label} label={b.label} value={b.count} total={total} />
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle>Ghosted applications — follow up or let go</SectionTitle>
          {ghosted.length === 0 ? (
            <p className="mt-2 text-sm text-slate-400">
              Nothing is past its stage SLA right now. Every application is either
              fresh or already closed.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {ghosted.map((a) => {
                const g = ghostingStatus(a)
                return (
                  <li key={a.id} className="flex items-start justify-between gap-3 text-sm">
                    <span className="text-slate-300">
                      <span className="font-medium text-slate-100">{a.role}</span> · {a.company}{' '}
                      <span className="text-slate-500">({a.source})</span>
                    </span>
                    <span className="shrink-0 font-mono text-rose-300">
                      {g.daysSilent}d silent
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            SLAs: Applied 14 days, Screening 7, Interview 7, Offer 7. A follow-up
            email after the SLA is reasonable; after twice the SLA, the honest move
            is to move on and log the lesson.
          </p>
        </Card>
      </div>
    </div>
  )
}
