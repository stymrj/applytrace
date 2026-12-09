import { describe, expect, it } from 'vitest'
import { offerVerdict, parseOffer } from './offer'

describe('parseOffer', () => {
  it('splits CTC into fixed and variable', () => {
    const o = parseOffer(
      'CTC ₹12 LPA. Fixed pay ₹9 LPA. Variable pay ₹3 LPA. Gratuity ₹50,000.',
    )
    expect(o.ctcLpa).toBe(12)
    expect(o.fixedLpa).toBe(9)
    expect(o.variableLpa).toBe(3)
    expect(o.variablePct).toBe(25)
    expect(o.gratuityLpa).toBe(0.5)
  })

  it('derives variable LPA from a percentage', () => {
    const o = parseOffer('CTC ₹10 LPA. Fixed ₹6 LPA. Variable pay 40%.')
    expect(o.variablePct).toBe(40)
    expect(o.variableLpa).toBe(4)
  })

  it('flags variable pay above 30%', () => {
    const o = parseOffer('CTC ₹10 LPA. Fixed ₹6 LPA. Variable pay 40%.')
    expect(o.flags.some((f) => f.includes('40%'))).toBe(true)
    expect(offerVerdict(o)).toContain('Variable-heavy')
  })

  it('flags a low fixed share of CTC', () => {
    const o = parseOffer('CTC ₹20 LPA. Fixed ₹10 LPA. Variable ₹10 LPA.')
    expect(o.flags.some((f) => f.includes('Fixed pay is only 50%'))).toBe(true)
  })

  it('calls a clean offer clean', () => {
    const o = parseOffer('CTC ₹9 LPA. Fixed ₹8.5 LPA. Variable ₹0.5 LPA.')
    expect(offerVerdict(o)).toBe('Clean structure — fixed dominates')
    expect(o.flags).toHaveLength(0)
  })

  it('notes ESOPs instead of counting them as pay', () => {
    const o = parseOffer('CTC ₹12 LPA. Fixed ₹11 LPA. ESOPs worth ₹4 LPA vest over 4 years.')
    expect(o.esopNote).not.toBe(null)
  })

  it('reports no CTC when none is present', () => {
    const o = parseOffer('Great team, fast growth, free lunch.')
    expect(o.ctcLpa).toBe(null)
    expect(o.flags.length).toBeGreaterThan(0)
  })
})
