import type { SalaryParse } from './types'

/** INR per USD used for $/hr → ₹ LPA conversion. Stated in the UI. */
export const USD_TO_INR = 88
/** Assumed full-time hours for $/hr roles: 40 h/week × 52 weeks. */
export const HOURLY_USD_HOURS_PER_YEAR = 2080

const LAKH = 100_000

function num(s: string): number {
  return parseFloat(s.replace(/,/g, ''))
}

/**
 * Rough monthly in-hand estimate for an annual CTC in ₹ LPA.
 * New-regime FY 2026-27 slabs (approx): 0–4L nil, 4–8L 5%, 8–12L 10%,
 * 12–16L 15%, 16–20L 20%, 20–24L 25%, above 24L 30%, plus 4% cess,
 * ₹75,000 standard deduction. Employee PF assumed ₹1,800/mo (12% of a
 * 40%-of-CTC basic, capped), professional tax ₹200/mo. This is an
 * estimate, not tax advice — the UI says so.
 */
export function estimateMonthlyInHand(annualLpa: number): number {
  const annual = annualLpa * LAKH
  const taxable = Math.max(0, annual - 75_000)
  const slabs: Array<[number, number]> = [
    [400_000, 0],
    [800_000, 0.05],
    [1_200_000, 0.1],
    [1_600_000, 0.15],
    [2_000_000, 0.2],
    [2_400_000, 0.25],
    [Infinity, 0.3],
  ]
  let tax = 0
  let prev = 0
  for (const [limit, rate] of slabs) {
    if (taxable <= prev) break
    tax += (Math.min(taxable, limit) - prev) * rate
    prev = limit
  }
  tax *= 1.04 // 4% health & education cess
  const pfAnnual = 1800 * 12
  const ptAnnual = 200 * 12
  return Math.max(0, Math.round((annual - tax - pfAnnual - ptAnnual) / 12))
}

/**
 * Parse a salary mention out of free text and normalise it to ₹ LPA
 * plus a monthly in-hand estimate. Handles:
 * - "₹8 LPA", "CTC 6–9 LPA", "Rs 12 lakhs per annum"
 * - "₹45,000/month", "₹3,000/mo", "Rs. 25,000 per month", "₹30k/month"
 * - "$30/hr", "$25 per hour" (converted at ₹88/$, 2080 h/yr)
 * Returns `found: false` when no pay figure is present — which is itself
 * a signal (hidden pay) that the red-flag detector uses.
 */
export function parseSalary(text: string): SalaryParse {
  const empty: SalaryParse = {
    found: false,
    raw: null,
    lpaMin: null,
    lpaMax: null,
    monthlyInHandMin: null,
    monthlyInHandMax: null,
    kind: 'none',
    notes: [],
  }
  if (!text) return empty

  // 1) LPA / lakhs per annum — range first, then single value.
  const lpaRange =
    /(?:ctc|salary|pay|package|compensation)?[^0-9₹$]{0,30}?(\d+(?:\.\d+)?)\s*(?:–|-|to)\s*(\d+(?:\.\d+)?)\s*(?:lpa|lakh(?:s)?(?:\s*per\s*annum)?|lakhs?\s*p\.?\s*a\.?)/i.exec(
      text,
    )
  if (lpaRange) {
    const min = num(lpaRange[1])
    const max = num(lpaRange[2])
    return {
      found: true,
      raw: lpaRange[0].trim(),
      lpaMin: min,
      lpaMax: max,
      monthlyInHandMin: estimateMonthlyInHand(min),
      monthlyInHandMax: estimateMonthlyInHand(max),
      kind: 'lpa',
      notes: ['Range given as annual CTC in ₹ LPA.'],
    }
  }
  const lpaSingle =
    /(?:ctc|salary|pay|package|compensation|₹|rs\.?|inr)?[^0-9₹$]{0,20}?(\d+(?:\.\d+)?)\s*(?:lpa|lakh(?:s)?(?:\s*per\s*annum)?|lakhs?\s*p\.?\s*a\.?)/i.exec(
      text,
    )
  if (lpaSingle) {
    const v = num(lpaSingle[1])
    return {
      found: true,
      raw: lpaSingle[0].trim(),
      lpaMin: v,
      lpaMax: v,
      monthlyInHandMin: estimateMonthlyInHand(v),
      monthlyInHandMax: estimateMonthlyInHand(v),
      kind: 'lpa',
      notes: [],
    }
  }

  // 2) Monthly pay — "₹45,000/month", "₹3,000/mo", "₹30k/month".
  const monthly =
    /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)\s*k?\s*(?:\/\s*month|\/\s*mo|per\s*month|a\s*month|monthly)/i.exec(
      text,
    )
  if (monthly) {
    const rawNum = monthly[0]
    const hasK = /[\d,]+\s*k\s*(?:\/|per|a\s|monthly)/i.test(rawNum)
    let perMonth = num(monthly[1])
    if (hasK) perMonth *= 1000
    const lpa = (perMonth * 12) / LAKH
    return {
      found: true,
      raw: monthly[0].trim(),
      lpaMin: Math.round(lpa * 100) / 100,
      lpaMax: Math.round(lpa * 100) / 100,
      monthlyInHandMin: estimateMonthlyInHand(lpa),
      monthlyInHandMax: estimateMonthlyInHand(lpa),
      kind: 'monthly',
      notes: ['Monthly figure converted to annual ₹ LPA (× 12).'],
    }
  }

  // 3) Hourly USD — "$30/hr", "$25 per hour".
  const hourly = /\$\s*(\d+(?:\.\d+)?)\s*(?:\/\s*hr|per\s*hour|\/hour|an?\s*hour)/i.exec(text)
  if (hourly) {
    const rate = num(hourly[1])
    const annualUsd = rate * HOURLY_USD_HOURS_PER_YEAR
    const lpa = (annualUsd * USD_TO_INR) / LAKH
    return {
      found: true,
      raw: hourly[0].trim(),
      lpaMin: Math.round(lpa * 100) / 100,
      lpaMax: Math.round(lpa * 100) / 100,
      monthlyInHandMin: estimateMonthlyInHand(lpa),
      monthlyInHandMax: estimateMonthlyInHand(lpa),
      kind: 'hourly-usd',
      notes: [
        `Converted at ₹${USD_TO_INR}/$ and ${HOURLY_USD_HOURS_PER_YEAR} h/year (full-time). ` +
          `Contract rates vary — treat as a ceiling, not a guarantee.`,
      ],
    }
  }

  return empty
}

/** Format ₹ LPA for display, e.g. 8 → "₹8 LPA", range → "₹6–9 LPA". */
export function formatLpa(min: number | null, max: number | null): string {
  if (min == null && max == null) return 'Not disclosed'
  if (min != null && max != null && min !== max) return `₹${trimNum(min)}–${trimNum(max)} LPA`
  const v = min ?? max
  return `₹${trimNum(v as number)} LPA`
}

function trimNum(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100)
}

/** Format an INR amount Indian-style, e.g. 45000 → "₹45,000". */
export function formatInr(n: number): string {
  return '₹' + Math.round(n).toLocaleString('en-IN')
}
