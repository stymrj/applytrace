import { useState } from 'react'
import { offerVerdict, parseOffer } from '../lib/offer'
import { formatInr } from '../lib/salary'
import type { OfferBreakdown } from '../lib/types'
import { Badge, Card, EmptyState, SectionTitle } from './ui'

const SAMPLE_A = `Offer — UrbanNest
CTC ₹12 LPA
Fixed pay ₹9 LPA
Variable pay ₹3 LPA (25%)
Gratuity ₹50,000
ESOPs worth ₹4 LPA vest over 4 years`

const SAMPLE_B = `Offer — PaySprint
CTC ₹10 LPA
Fixed pay ₹8.5 LPA
Variable pay ₹1.5 LPA (15%)
Joining bonus ₹1,00,000`

function OfferCard({ title, offer }: { title: string; offer: OfferBreakdown }) {
  const row = (label: string, value: string) => (
    <div className="flex items-baseline justify-between gap-3 border-b border-slate-800/70 py-2 text-sm last:border-0">
      <span className="text-slate-400">{label}</span>
      <span className="font-mono text-slate-100">{value}</span>
    </div>
  )
  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <SectionTitle>{title}</SectionTitle>
        <Badge tone={offer.ctcLpa == null ? 'slate' : offer.flags.length > 0 ? 'amber' : 'emerald'}>
          {offerVerdict(offer)}
        </Badge>
      </div>
      {offer.ctcLpa == null ? (
        <p className="mt-2 text-sm text-slate-400">
          No CTC figure found — paste the salary section of the offer letter.
        </p>
      ) : (
        <div className="mt-2">
          {row('CTC', `₹${offer.ctcLpa} LPA`)}
          {row('Fixed pay', offer.fixedLpa != null ? `₹${offer.fixedLpa} LPA` : 'Not stated')}
          {row(
            'Variable pay',
            offer.variableLpa != null
              ? `₹${offer.variableLpa} LPA${offer.variablePct != null ? ` (${offer.variablePct}%)` : ''}`
              : 'Not stated',
          )}
          {row(
            'Fixed share of CTC',
            offer.fixedLpa != null
              ? `${Math.round((offer.fixedLpa / offer.ctcLpa) * 100)}%`
              : 'Not stated',
          )}
          {row('Gratuity', offer.gratuityLpa != null ? `₹${offer.gratuityLpa} LPA` : 'Not stated')}
          {row('Employer PF', offer.pfLpa != null ? `₹${offer.pfLpa} LPA` : 'Not stated')}
          {row('Joining / retention bonus', offer.bonusLpa != null ? `₹${offer.bonusLpa} LPA` : 'Not stated')}
          {row(
            'Est. in-hand / month',
            offer.monthlyInHand != null ? formatInr(offer.monthlyInHand) : '—',
          )}
        </div>
      )}
      {offer.esopNote && (
        <p className="mt-2 text-xs leading-relaxed text-slate-400">{offer.esopNote}</p>
      )}
      {offer.flags.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {offer.flags.map((f, i) => (
            <li key={i} className="flex gap-2 text-sm text-amber-200/90">
              <span aria-hidden>⚠</span>
              <span>{f}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default function OfferDecoder() {
  const [textA, setTextA] = useState('')
  const [textB, setTextB] = useState('')
  const [offerA, setOfferA] = useState<OfferBreakdown | null>(null)
  const [offerB, setOfferB] = useState<OfferBreakdown | null>(null)

  const decode = () => {
    if (textA.trim()) setOfferA(parseOffer(textA))
    if (textB.trim()) setOfferB(parseOffer(textB))
  }

  const comparison =
    offerA && offerB && offerA.monthlyInHand != null && offerB.monthlyInHand != null ? (
      <Card className="border-sky-500/40">
        <SectionTitle>Head-to-head</SectionTitle>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          {offerA.monthlyInHand > offerB.monthlyInHand ? (
            <>
              Offer A puts about{' '}
              <strong className="text-slate-100">
                {formatInr(offerA.monthlyInHand - offerB.monthlyInHand)} more in hand every
                month
              </strong>{' '}
              than Offer B.
            </>
          ) : offerB.monthlyInHand > offerA.monthlyInHand ? (
            <>
              Offer B puts about{' '}
              <strong className="text-slate-100">
                {formatInr(offerB.monthlyInHand - offerA.monthlyInHand)} more in hand every
                month
              </strong>{' '}
              than Offer A.
            </>
          ) : (
            'Both offers land about the same in hand each month.'
          )}{' '}
          Judge on fixed pay and in-hand, not the headline CTC
          {offerA.variablePct != null && offerA.variablePct > 30
            ? ' — Offer A is variable-heavy, so its headline overstates reality.'
            : ''}
          {offerB.variablePct != null && offerB.variablePct > 30
            ? ' — Offer B is variable-heavy, so its headline overstates reality.'
            : ''}
          .
        </p>
      </Card>
    ) : null

  return (
    <div className="space-y-5">
      <Card>
        <SectionTitle>Paste up to two offers — see what actually lands in hand</SectionTitle>
        <p className="mt-1 text-sm text-slate-400">
          CTC is a headline, not a salary. The decoder splits fixed, variable,
          gratuity, PF and bonus, estimates monthly in-hand, and flags any offer
          where more than 30% of pay is variable.
        </p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div>
            <label htmlFor="offer-a" className="text-sm font-medium text-slate-300">
              Offer A
            </label>
            <textarea
              id="offer-a"
              value={textA}
              onChange={(e) => setTextA(e.target.value)}
              rows={7}
              placeholder="CTC ₹12 LPA. Fixed pay ₹9 LPA. Variable pay ₹3 LPA…"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-sm text-slate-200 placeholder:text-slate-600"
            />
          </div>
          <div>
            <label htmlFor="offer-b" className="text-sm font-medium text-slate-300">
              Offer B (optional — for comparison)
            </label>
            <textarea
              id="offer-b"
              value={textB}
              onChange={(e) => setTextB(e.target.value)}
              rows={7}
              placeholder="CTC ₹10 LPA. Fixed pay ₹8.5 LPA…"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-sm text-slate-200 placeholder:text-slate-600"
            />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={decode}
            disabled={!textA.trim() && !textB.trim()}
            className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Decode
          </button>
          <button
            type="button"
            onClick={() => {
              setTextA(SAMPLE_A)
              setTextB(SAMPLE_B)
              setOfferA(parseOffer(SAMPLE_A))
              setOfferB(parseOffer(SAMPLE_B))
            }}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            Try two sample offers
          </button>
        </div>
      </Card>

      {!offerA && !offerB ? (
        <EmptyState
          title="No offer decoded yet"
          body="Paste an offer letter's salary section above — or try the two samples to see a ₹12 LPA offer lose to a ₹10 LPA one on fixed pay."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {offerA && <OfferCard title="Offer A" offer={offerA} />}
          {offerB && <OfferCard title="Offer B" offer={offerB} />}
        </div>
      )}
      {comparison}
      <p className="text-xs text-slate-500">
        In-hand is an estimate (new-regime tax slabs, PF ₹1,800/mo, professional
        tax ₹200/mo) — not tax advice. ESOPs are never counted as pay.
      </p>
    </div>
  )
}
