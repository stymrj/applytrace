import { describe, expect, it } from 'vitest'
import { estimateMonthlyInHand, parseSalary } from './salary'

describe('parseSalary', () => {
  it('parses a single ₹ LPA figure', () => {
    const s = parseSalary('Salary: ₹8 LPA')
    expect(s.found).toBe(true)
    expect(s.lpaMin).toBe(8)
    expect(s.lpaMax).toBe(8)
    expect(s.kind).toBe('lpa')
  })

  it('parses an LPA range with an en dash', () => {
    const s = parseSalary('CTC 6–9 LPA')
    expect(s.lpaMin).toBe(6)
    expect(s.lpaMax).toBe(9)
  })

  it('parses an LPA range with a hyphen and "to"', () => {
    expect(parseSalary('Pay: 5-7 LPA').lpaMax).toBe(7)
    expect(parseSalary('Compensation 10 to 14 LPA').lpaMin).toBe(10)
  })

  it('parses "Rs 12 lakhs per annum"', () => {
    const s = parseSalary('Rs 12 lakhs per annum')
    expect(s.lpaMin).toBe(12)
    expect(s.kind).toBe('lpa')
  })

  it('converts ₹45,000/month to 5.4 LPA', () => {
    const s = parseSalary('Salary: ₹45,000/month')
    expect(s.found).toBe(true)
    expect(s.lpaMin).toBe(5.4)
    expect(s.kind).toBe('monthly')
  })

  it('converts ₹3,000/mo to 0.36 LPA', () => {
    const s = parseSalary('Stipend: ₹3,000/mo')
    expect(s.lpaMin).toBe(0.36)
    expect(s.kind).toBe('monthly')
  })

  it('converts $30/hr to LPA at ₹88/$ and 2080 h/yr', () => {
    const s = parseSalary('Pay: $30/hr, remote contract')
    expect(s.found).toBe(true)
    expect(s.lpaMin).toBeCloseTo(54.91, 2)
    expect(s.kind).toBe('hourly-usd')
  })

  it('returns found:false when pay is not disclosed', () => {
    const s = parseSalary('Salary: Not disclosed. Great team, fast growth.')
    expect(s.found).toBe(false)
    expect(s.kind).toBe('none')
  })
})

describe('estimateMonthlyInHand', () => {
  it('estimates ~₹63,258/month in-hand on ₹8 LPA', () => {
    expect(estimateMonthlyInHand(8)).toBe(63258)
  })

  it('is below gross monthly and grows with CTC', () => {
    const six = estimateMonthlyInHand(6)
    const twelve = estimateMonthlyInHand(12)
    expect(six).toBeLessThan(50_000)
    expect(twelve).toBeGreaterThan(six)
  })
})
