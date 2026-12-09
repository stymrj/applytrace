import { describe, expect, it } from 'vitest'
import { fingerprint, findSimilar, isDuplicate, isSimilar, normalizeCompany } from './dedupe'
import type { Application } from './types'

const APPS: Application[] = [
  {
    id: '1',
    company: 'Acme Technologies Pvt Ltd',
    role: 'Junior DevOps Engineer',
    source: 'LinkedIn',
    stage: 'Applied',
    appliedOn: '2026-11-20',
    lastActivityOn: '2026-11-20',
    salaryLpa: 8,
    stack: 'DevOps',
    notes: '',
  },
]

describe('dedupe', () => {
  it('normalises company suffixes away', () => {
    expect(normalizeCompany('Acme Technologies Pvt Ltd')).toBe('acme')
    expect(normalizeCompany('ACME')).toBe('acme')
    expect(normalizeCompany('Foo Bar Solutions')).toBe('foo bar')
  })

  it('gives the same fingerprint for the same role at the same company', () => {
    expect(fingerprint('Acme Technologies Pvt Ltd', 'Junior DevOps Engineer')).toBe(
      fingerprint('acme', 'junior devops engineer'),
    )
  })

  it('finds a duplicate across sources', () => {
    const dup = isDuplicate('Acme', 'Junior DevOps Engineer', APPS)
    expect(dup).not.toBe(null)
    expect(dup?.source).toBe('LinkedIn')
  })

  it('does not flag a different role at the same company', () => {
    expect(isDuplicate('Acme', 'MERN Stack Developer', APPS)).toBe(null)
  })

  it('does not flag the same role at a different company', () => {
    expect(isDuplicate('Beta Corp', 'Junior DevOps Engineer', APPS)).toBe(null)
  })

  it('catches near-duplicates like "DevOps Engineer (AWS)"', () => {
    expect(isSimilar('Acme', 'DevOps Engineer (AWS)', 'Acme Technologies', 'DevOps Engineer')).toBe(true)
    expect(findSimilar('Acme', 'DevOps Engineer (AWS)', APPS)).toBe(null) // different role text vs Junior
  })

  it('rejects near-duplicates at a different company', () => {
    expect(isSimilar('Acme', 'DevOps Engineer', 'Beta', 'DevOps Engineer')).toBe(false)
  })
})
