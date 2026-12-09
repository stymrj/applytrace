import { describe, expect, it } from 'vitest'
import { daysSince, ghostingStatus } from './ghosting'
import type { Application } from './types'

const NOW = new Date('2026-12-09T12:00:00Z')

function app(stage: Application['stage'], lastActivityOn: string): Application {
  return {
    id: 'x',
    company: 'Acme',
    role: 'DevOps Engineer',
    source: 'LinkedIn',
    stage,
    appliedOn: '2026-11-20',
    lastActivityOn,
    salaryLpa: 8,
    stack: 'DevOps',
    notes: '',
  }
}

describe('ghosting', () => {
  it('counts whole days since a date', () => {
    expect(daysSince('2026-12-01', NOW)).toBe(8)
    expect(daysSince('2026-12-09', NOW)).toBe(0)
  })

  it('flags an Applied application silent for 20 days (SLA 14)', () => {
    const s = ghostingStatus(app('Applied', '2026-11-19'), NOW)
    expect(s.ghosted).toBe(true)
    expect(s.daysSilent).toBe(20)
    expect(s.label).toContain('Likely ghosted')
  })

  it('does not flag an Applied application silent for 5 days', () => {
    const s = ghostingStatus(app('Applied', '2026-12-04'), NOW)
    expect(s.ghosted).toBe(false)
    expect(s.label).toContain('9 days of SLA left')
  })

  it('flags a Screening application silent for 10 days (SLA 7)', () => {
    const s = ghostingStatus(app('Screening', '2026-11-29'), NOW)
    expect(s.ghosted).toBe(true)
  })

  it('flags an Interview application silent for 8 days (SLA 7)', () => {
    const s = ghostingStatus(app('Interview', '2026-12-01'), NOW)
    expect(s.ghosted).toBe(true)
  })

  it('treats exactly SLA days as "expires today", not ghosted', () => {
    const s = ghostingStatus(app('Interview', '2026-12-02'), NOW)
    expect(s.ghosted).toBe(false)
    expect(s.label).toBe('SLA expires today')
  })

  it('never flags a Rejected application', () => {
    const s = ghostingStatus(app('Rejected', '2026-10-01'), NOW)
    expect(s.ghosted).toBe(false)
  })
})
