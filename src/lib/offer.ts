import { estimateMonthlyInHand, parseSalary } from './salary'
import type { OfferBreakdown } from './types'

function extractLpa(text: string, label: RegExp): number | null {
  const m = new RegExp(
    label.source + '[^0-9]{0,25}?(\\d+(?:\\.\\d+)?)\\s*(?:lpa|lakh)',
    label.flags,
  ).exec(text)
  return m ? parseFloat(m[1]) : null
}

function extractPct(text: string, label: RegExp): number | null {
  const m = new RegExp(label.source + '[^0-9]{0,25}?(\\d+(?:\\.\\d+)?)\\s*%', label.flags).exec(
    text,
  )
  return m ? parseFloat(m[1]) : null
}

/**
 * Parse a CTC / offer-letter text into fixed / variable / gratuity / PF.
 * Handles "CTC ₹12 LPA", "Fixed: ₹9 LPA", "Variable pay 25%", "Gratuity
 * ₹50,000", "ESOPs" mentions. Anything it cannot find stays null and is
 * shown as "not stated" — never invented.
 */
export function parseOffer(text: string): OfferBreakdown {
  const raw = text.trim()
  const salary = parseSalary(raw)
  const ctcLpa = salary.lpaMax

  const fixedLpa = extractLpa(raw, /fixed(?:\s*pay|\s*component|\s*salary)?/i)
  let variableLpa = extractLpa(raw, /variable(?:\s*pay|\s*component)?/i)
  let variablePct = extractPct(raw, /variable(?:\s*pay|\s*component)?/i)
  if (variableLpa == null && variablePct != null && ctcLpa != null) {
    variableLpa = Math.round(((variablePct / 100) * ctcLpa) * 100) / 100
  }
  if (variablePct == null && variableLpa != null && ctcLpa != null && ctcLpa > 0) {
    variablePct = Math.round((variableLpa / ctcLpa) * 1000) / 10
  }

  const gratuityMatch = /gratuity[^0-9]{0,20}?₹?\s*([\d,]+)/i.exec(raw)
  const gratuityLpa =
    gratuityMatch != null
      ? Math.round((parseFloat(gratuityMatch[1].replace(/,/g, '')) / 100_000) * 100) / 100
      : null
  const pfMatch = /(?:employer\s*)?pf[^0-9]{0,20}?₹?\s*([\d,]+)/i.exec(raw)
  const pfLpa =
    pfMatch != null
      ? Math.round((parseFloat(pfMatch[1].replace(/,/g, '')) / 100_000) * 100) / 100
      : null
  const bonusMatch = /(?:joining|sign-?on|retention)\s*bonus[^0-9]{0,20}?₹?\s*([\d,]+)/i.exec(raw)
  const bonusLpa =
    bonusMatch != null
      ? Math.round((parseFloat(bonusMatch[1].replace(/,/g, '')) / 100_000) * 100) / 100
      : null
  const esopNote = /\b(esops?|rsus?|stock options|equity)\b/i.test(raw)
    ? 'Equity/ESOPs mentioned — ask for the vesting schedule and current valuation before counting it as pay.'
    : null

  const flags: string[] = []
  if (variablePct != null && variablePct > 30) {
    flags.push(
      `Variable pay is ${variablePct}% of CTC — over the 30% danger line. Most of that money is not guaranteed.`,
    )
  }
  if (fixedLpa != null && ctcLpa != null && fixedLpa < ctcLpa * 0.6) {
    flags.push(
      `Fixed pay is only ${Math.round((fixedLpa / ctcLpa) * 100)}% of CTC — the headline number overstates what lands in your account.`,
    )
  }
  if (/\bbond\b|service agreement/i.test(raw)) {
    flags.push('Bond / service agreement mentioned — get the amount and exit terms in writing.')
  }
  if (ctcLpa == null) {
    flags.push('No CTC figure found in the text — paste the full offer or salary section.')
  }

  const monthlyInHand =
    fixedLpa != null
      ? estimateMonthlyInHand(fixedLpa)
      : ctcLpa != null
        ? estimateMonthlyInHand(ctcLpa)
        : null

  return {
    ctcLpa,
    fixedLpa,
    variableLpa,
    variablePct,
    gratuityLpa,
    pfLpa,
    bonusLpa,
    esopNote,
    monthlyInHand,
    flags,
    raw,
  }
}

/** One-line verdict for an offer, for the compare view. */
export function offerVerdict(o: OfferBreakdown): string {
  if (o.ctcLpa == null) return 'No CTC found'
  if (o.variablePct != null && o.variablePct > 30) return 'Variable-heavy — negotiate fixed up'
  if (o.fixedLpa != null && o.ctcLpa > 0 && o.fixedLpa < o.ctcLpa * 0.6) {
    return 'Low fixed share — headline CTC is misleading'
  }
  return 'Clean structure — fixed dominates'
}
