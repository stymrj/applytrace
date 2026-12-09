import { useEffect, useState } from 'react'
import Analytics from './components/Analytics'
import Forensics from './components/Forensics'
import OfferDecoder from './components/OfferDecoder'
import Pipeline from './components/Pipeline'
import { DEMO_APPLICATIONS } from './lib/seed'
import {
  clearAllData,
  isSeeded,
  loadApplications,
  loadProfile,
  markSeeded,
  saveApplications,
  saveProfile,
} from './lib/storage'
import type { Application, UserProfile } from './lib/types'

type Tab = 'forensics' | 'pipeline' | 'offers' | 'analytics'

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'forensics', label: 'JD Forensics' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'offers', label: 'Offer Decoder' },
  { id: 'analytics', label: 'Analytics' },
]

export default function App() {
  const [tab, setTab] = useState<Tab>('forensics')
  const [applications, setApplications] = useState<Application[]>(() => loadApplications())
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile())
  const [seeded, setSeeded] = useState(() => isSeeded())
  const [notice, setNotice] = useState('')

  useEffect(() => {
    saveApplications(applications)
  }, [applications])

  useEffect(() => {
    saveProfile(profile)
  }, [profile])

  const loadDemo = () => {
    setApplications(DEMO_APPLICATIONS)
    markSeeded()
    setSeeded(true)
    setNotice('Demo data loaded — 8 pipeline entries, 4 of them past their ghosting SLA.')
  }

  const clearData = () => {
    clearAllData()
    setApplications([])
    setSeeded(false)
    setNotice('All data cleared. Your pipeline is empty — add applications or load the demo data again.')
  }

  const addApplication = (a: Application) => {
    setApplications((prev) => [a, ...prev])
    setTab('pipeline')
  }

  return (
    <div className="min-h-screen bg-[#0b0f14] text-slate-200">
      <header className="border-b border-slate-800 bg-slate-950/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">
              ApplyTrace <span className="font-normal text-sky-400">— Know why you got ghosted.</span>
            </h1>
            <p className="mt-0.5 text-sm text-slate-400">
              Job-application forensics for early-career DevOps &amp; MERN developers in India.
              No signup. No server. Your data stays in this browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!seeded || applications.length === 0 ? (
              <button
                type="button"
                onClick={loadDemo}
                className="rounded-lg border border-sky-500/50 bg-sky-500/10 px-3 py-2 text-sm font-medium text-sky-300 hover:bg-sky-500/20"
              >
                Load demo data
              </button>
            ) : null}
            <button
              type="button"
              onClick={clearData}
              disabled={applications.length === 0}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear data
            </button>
          </div>
        </div>
        <nav aria-label="Sections" className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex gap-1 overflow-x-auto pb-px" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`whitespace-nowrap rounded-t-lg border-b-2 px-4 py-2.5 text-sm font-medium ${
                  tab === t.id
                    ? 'border-sky-400 text-slate-50'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.label}
                {t.id === 'pipeline' && applications.length > 0 && (
                  <span className="ml-2 rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                    {applications.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </nav>
      </header>

      {notice && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6" role="status">
          <div className="flex items-start justify-between gap-3 rounded-lg border border-sky-500/40 bg-sky-500/10 px-4 py-3 text-sm text-sky-200">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Dismiss notice"
              className="shrink-0 text-sky-300 hover:text-sky-100"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {tab === 'forensics' && (
          <Forensics
            profile={profile}
            onProfileChange={setProfile}
            applications={applications}
            onAddApplication={addApplication}
          />
        )}
        {tab === 'pipeline' && <Pipeline applications={applications} onChange={setApplications} />}
        {tab === 'offers' && <OfferDecoder />}
        {tab === 'analytics' && <Analytics applications={applications} />}
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <p className="border-t border-slate-800 pt-4 text-xs leading-relaxed text-slate-500">
          ApplyTrace is an entry for the AWS Builder Center “Amplify Your Ideas”
          hackathon (#workplace-efficiency). The forensics engine is deterministic
          and runs entirely in your browser — no backend, no tracking, no account.
          Salary in-hand figures are estimates, not tax advice. Demo data is
          fictional; the 729 LinkedIn + 282 Naukri + 506 Indeed applications behind
          this product are real.
        </p>
      </footer>
    </div>
  )
}
