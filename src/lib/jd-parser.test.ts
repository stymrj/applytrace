import { describe, expect, it } from 'vitest'
import { parseJD } from './jd-parser'

const BASE = (body: string) => `Junior DevOps Engineer
Company: Acme Technologies Pvt Ltd
Location: Gurugram
${body}`

describe('parseJD — experience ranges', () => {
  it('parses "1-2 yrs"', () => {
    const jd = parseJD(BASE('Experience: 1-2 yrs'))
    expect(jd.expMin).toBe(1)
    expect(jd.expMax).toBe(2)
  })

  it('parses "2–4 years of experience" (en dash)', () => {
    const jd = parseJD(BASE('2–4 years of experience required'))
    expect(jd.expMin).toBe(2)
    expect(jd.expMax).toBe(4)
  })

  it('parses "0–1 years" and marks it fresher-friendly only when stated', () => {
    const jd = parseJD(BASE('Experience: 0–1 years'))
    expect(jd.expMin).toBe(0)
    expect(jd.expMax).toBe(1)
  })

  it('treats "Fresher" as 0–1 years', () => {
    const jd = parseJD(BASE('Freshers can apply'))
    expect(jd.fresherFriendly).toBe(true)
    expect(jd.expMin).toBe(0)
    expect(jd.expMax).toBe(1)
  })

  it('parses "3+ years" as a floor', () => {
    const jd = parseJD(BASE('Experience: 3+ years in DevOps'))
    expect(jd.expMin).toBe(3)
    expect(jd.expMax).toBe(null)
  })

  it('parses "minimum 2 years"', () => {
    const jd = parseJD(BASE('Minimum 2 years of experience'))
    expect(jd.expMin).toBe(2)
  })
})

describe('parseJD — fields', () => {
  it('extracts role, company and city', () => {
    const jd = parseJD(BASE('Skills: Docker, Kubernetes'))
    expect(jd.role).toBe('Junior DevOps Engineer')
    expect(jd.company).toBe('Acme Technologies Pvt Ltd')
    expect(jd.city).toBe('Gurugram')
  })

  it('detects remote / hybrid / on-site modes', () => {
    expect(parseJD('DevOps Engineer\nWork from home').mode).toBe('remote')
    expect(parseJD('DevOps Engineer\nHybrid — 3 days in office, Pune').mode).toBe('hybrid')
    expect(parseJD('DevOps Engineer\nWork from office, Mumbai').mode).toBe('onsite')
  })

  it('detects internship and part-time types', () => {
    expect(parseJD('DevOps Intern\nInternship, 6 months').type).toBe('internship')
    expect(parseJD('Support Engineer\nPart-time, weekends').type).toBe('part-time')
  })

  it('matches skills and resolves synonyms', () => {
    const jd = parseJD(BASE('Must know Docker, K8s, Terraform (TF) and GitHub Actions.'))
    const names = jd.skills.map((s) => s.skill)
    expect(names).toContain('Docker')
    expect(names).toContain('Kubernetes')
    expect(names).toContain('Terraform')
    expect(names).toContain('GitHub Actions')
    // Each skill appears once even when two aliases match (K8s + TF).
    expect(names.filter((n) => n === 'Kubernetes')).toHaveLength(1)
    expect(names.filter((n) => n === 'Terraform')).toHaveLength(1)
  })

  it('flags a bond and vague pay', () => {
    const jd = parseJD(
      BASE('2 year bond applicable. Salary: Not disclosed. Skills: Docker.'),
    )
    expect(jd.textFlags.some((f) => f.code === 'bond')).toBe(true)
    expect(jd.textFlags.some((f) => f.code === 'vague-pay')).toBe(true)
  })

  it('flags work-from-office with no city', () => {
    const jd = parseJD('DevOps Engineer\nWork from office. Skills: Linux.')
    expect(jd.textFlags.some((f) => f.code === 'wfo-no-city')).toBe(true)
  })
})
