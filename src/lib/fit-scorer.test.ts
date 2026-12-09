import { describe, expect, it } from 'vitest'
import { parseJD } from './jd-parser'
import { DEFAULT_PROFILE, scoreFit } from './fit-scorer'

const GOOD_JD = `Junior DevOps Engineer
Company: CloudNine Systems
Location: Remote
Experience: 1-2 yrs
Salary: ₹8 LPA
Skills: Docker, Kubernetes, AWS, GitHub Actions, Linux`

const CEILING_JD = `Senior DevOps Engineer
Company: BigCorp
Location: Remote
Experience: 4-6 years
Salary: ₹18 LPA
Skills: Docker, Kubernetes, Terraform`

const OFFLIST_JD = `DevOps Engineer
Company: SmallTown IT
Location: Bhopal
Work from office
Experience: 1-2 yrs
Salary: ₹7 LPA
Skills: Docker, Linux`

describe('scoreFit', () => {
  it('scores a strong matching JD high and says Apply', () => {
    const fit = scoreFit(parseJD(GOOD_JD), DEFAULT_PROFILE)
    expect(fit.score).toBeGreaterThanOrEqual(80)
    expect(fit.verdict).toBe('apply')
    expect(fit.breakdown.skills).toBe(40)
    expect(fit.breakdown.experience).toBe(25)
    expect(fit.breakdown.location).toBe(15)
  })

  it('skips a JD above the experience ceiling', () => {
    const fit = scoreFit(parseJD(CEILING_JD), DEFAULT_PROFILE)
    expect(fit.verdict).toBe('skip')
    expect(fit.breakdown.experience).toBe(0)
    expect(fit.flags.some((f) => f.code === 'above-ceiling')).toBe(true)
  })

  it('skips an on-site role in an off-list city', () => {
    const fit = scoreFit(parseJD(OFFLIST_JD), DEFAULT_PROFILE)
    expect(fit.verdict).toBe('skip')
    expect(fit.flags.some((f) => f.code === 'off-list-city')).toBe(true)
  })

  it('lists missing skills as gaps', () => {
    const jd = parseJD(
      `DevOps Engineer\nRemote\nExperience: 1-2 yrs\nSalary: ₹9 LPA\nSkills: Docker, Terraform, Ansible, Helm`,
    )
    const fit = scoreFit(jd, DEFAULT_PROFILE)
    expect(fit.gaps).toContain('Terraform')
    expect(fit.gaps).toContain('Ansible')
    expect(fit.breakdown.skills).toBeLessThan(40)
  })

  it('penalises pay below the floor', () => {
    const jd = parseJD(
      `DevOps Engineer\nRemote\nExperience: 1-2 yrs\nSalary: ₹3 LPA\nSkills: Docker`,
    )
    const fit = scoreFit(jd, DEFAULT_PROFILE)
    expect(fit.breakdown.salary).toBeLessThanOrEqual(5)
    expect(fit.flags.some((f) => f.code === 'low-pay')).toBe(true)
  })

  it('gives a neutral score when the JD states no skills', () => {
    const jd = parseJD(`Software Developer\nRemote\nExperience: 1-2 yrs\nSalary: ₹8 LPA`)
    const fit = scoreFit(jd, DEFAULT_PROFILE)
    expect(fit.breakdown.skills).toBe(24)
  })

  it('always produces reasons and recruiter questions', () => {
    const fit = scoreFit(parseJD(GOOD_JD), DEFAULT_PROFILE)
    expect(fit.reasons.length).toBeGreaterThanOrEqual(2)
    expect(fit.questions.length).toBeGreaterThanOrEqual(1)
  })
})
