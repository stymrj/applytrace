import type { ParsedJD, RedFlag, UserProfile } from './types'
import { DEFAULT_PROFILE_SKILLS } from './taxonomy'

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Satyam Raj',
  expYears: 1.5,
  expCeiling: 2,
  skills: DEFAULT_PROFILE_SKILLS,
  certs: [],
  locations: ['Gurugram', 'Delhi', 'Noida', 'Ghaziabad', 'Faridabad'],
  minSalaryLpa: 6,
  openToRemote: true,
}

export interface FitBreakdown {
  skills: number
  experience: number
  location: number
  salary: number
  type: number
  total: number
}

export type Verdict = 'apply' | 'caution' | 'skip'

export interface FitResult {
  score: number
  breakdown: FitBreakdown
  verdict: Verdict
  reasons: string[]
  gaps: string[]
  questions: string[]
  flags: RedFlag[]
}

const WEIGHTS = { skills: 40, experience: 25, location: 15, salary: 10, type: 10 }

const CERT_PATTERNS: Array<{ re: RegExp; name: string }> = [
  { re: /aws certified|aws solutions architect|aws sysops/i, name: 'AWS certification' },
  { re: /\bcka\b|certified kubernetes administrator/i, name: 'CKA (Kubernetes Admin)' },
  { re: /\bckad\b|certified kubernetes application developer/i, name: 'CKAD' },
  { re: /azure administrator associate|az-104/i, name: 'Azure Administrator Associate' },
  { re: /hashicorp certified|terraform associate/i, name: 'HashiCorp Terraform Associate' },
]

function scoreSkills(jd: ParsedJD, profile: UserProfile): { points: number; gaps: string[] } {
  if (jd.skills.length === 0) {
    return { points: Math.round(WEIGHTS.skills * 0.6), gaps: [] }
  }
  const held = new Set(profile.skills.map((s) => s.toLowerCase()))
  const missing = jd.skills.filter((s) => !held.has(s.skill.toLowerCase()))
  const ratio = (jd.skills.length - missing.length) / jd.skills.length
  return { points: Math.round(WEIGHTS.skills * ratio), gaps: missing.map((m) => m.skill) }
}

function scoreExperience(jd: ParsedJD, profile: UserProfile): { points: number; flags: RedFlag[] } {
  const flags: RedFlag[] = []
  if (jd.expMin == null && jd.expMax == null) {
    return { points: 15, flags }
  }
  if (jd.expMin != null && jd.expMin > profile.expCeiling) {
    flags.push({
      code: 'above-ceiling',
      severity: 'high',
      message: `Asks for ${jd.expMin}+ years — above your ${profile.expCeiling}-year ceiling. Applying anyway has repeatedly led nowhere.`,
    })
    return { points: 0, flags }
  }
  if (jd.expMax != null && jd.expMax > profile.expCeiling && jd.expMin != null && jd.expMin > profile.expYears) {
    flags.push({
      code: 'above-ceiling',
      severity: 'high',
      message: `Range goes up to ${jd.expMax} years — above your ${profile.expCeiling}-year ceiling, and the floor (${jd.expMin} yrs) is already above your experience.`,
    })
    return { points: 0, flags }
  }
  if (jd.expMin != null && jd.expMin <= profile.expYears) return { points: 25, flags }
  return { points: 20, flags }
}

function scoreLocation(jd: ParsedJD, profile: UserProfile): { points: number; flags: RedFlag[] } {
  const flags: RedFlag[] = []
  if (jd.mode === 'remote') {
    return { points: profile.openToRemote ? 15 : 8, flags }
  }
  if (jd.city) {
    const onList = profile.locations.some(
      (c) => c.toLowerCase() === jd.city?.toLowerCase(),
    )
    if (onList) return { points: 15, flags }
    if (jd.mode === 'onsite') {
      flags.push({
        code: 'off-list-city',
        severity: 'high',
        message: `${jd.city} is on-site and not on your relocation list (${profile.locations.join(', ')}).`,
      })
      return { points: 0, flags }
    }
    return { points: 5, flags }
  }
  return { points: 9, flags } // location not stated — neutral
}

function scoreSalary(jd: ParsedJD, profile: UserProfile): { points: number; flags: RedFlag[] } {
  const flags: RedFlag[] = []
  const s = jd.salary
  if (!s.found || s.lpaMax == null) return { points: 6, flags }
  if (s.lpaMax >= profile.minSalaryLpa) return { points: 10, flags }
  if (s.lpaMin != null && s.lpaMin >= profile.minSalaryLpa) return { points: 8, flags }
  if (s.lpaMax < profile.minSalaryLpa * 0.6) {
    flags.push({
      code: 'low-pay',
      severity: 'medium',
      message: `Top of the range (${s.lpaMax} LPA) is well below your ${profile.minSalaryLpa} LPA floor.`,
    })
    return { points: 2, flags }
  }
  return { points: 5, flags }
}

function scoreType(jd: ParsedJD, profile: UserProfile): { points: number; gaps: string[]; flags: RedFlag[] } {
  const gaps: string[] = []
  const flags: RedFlag[] = []
  let points = 7 // unknown type: neutral
  if (jd.type === 'full-time') points = 10
  if (jd.type === 'contract') points = 6
  if (jd.type === 'internship') points = 4
  if (jd.type === 'part-time') {
    points = 2
    flags.push({
      code: 'part-time',
      severity: 'medium',
      message: 'Part-time role — usually a poor fit for a full-time job switch.',
    })
  }
  for (const cert of CERT_PATTERNS) {
    if (cert.re.test(jd.raw) && !profile.certs.some((c) => cert.re.test(c))) {
      gaps.push(cert.name)
      points = Math.max(0, points - 3)
    }
  }
  return { points, gaps, flags }
}

/**
 * Explainable fit score: weighted breakdown, never a black box.
 * Skills 40%, experience 25%, location/mode 15%, salary 10%, type/cert 10%.
 */
export function scoreFit(jd: ParsedJD, profile: UserProfile): FitResult {
  const skills = scoreSkills(jd, profile)
  const exp = scoreExperience(jd, profile)
  const loc = scoreLocation(jd, profile)
  const sal = scoreSalary(jd, profile)
  const typ = scoreType(jd, profile)

  const breakdown: FitBreakdown = {
    skills: skills.points,
    experience: exp.points,
    location: loc.points,
    salary: sal.points,
    type: typ.points,
    total: skills.points + exp.points + loc.points + sal.points + typ.points,
  }

  const flags: RedFlag[] = [
    ...jd.textFlags,
    ...exp.flags,
    ...loc.flags,
    ...sal.flags,
    ...typ.flags,
  ]
  const gaps = [...skills.gaps, ...typ.gaps]

  const reasons: string[] = []
  const held = jd.skills.filter((s) =>
    profile.skills.some((p) => p.toLowerCase() === s.skill.toLowerCase()),
  )
  if (held.length > 0 && jd.skills.length > 0) {
    reasons.push(
      `You hold ${held.length} of ${jd.skills.length} listed skills (${held.map((h) => h.skill).join(', ')}).`,
    )
  } else if (jd.skills.length === 0) {
    reasons.push('No specific skills listed in the JD — judged on experience and location instead.')
  }
  if (jd.expMin != null || jd.expMax != null) {
    const range =
      jd.expMin != null && jd.expMax != null
        ? `${jd.expMin}–${jd.expMax} years`
        : jd.expMin != null
          ? `${jd.expMin}+ years`
          : `up to ${jd.expMax} years`
    reasons.push(
      `Experience ask is ${range}; you have ${profile.expYears} years (ceiling ${profile.expCeiling}).`,
    )
  }
  if (jd.salary.found && jd.salary.lpaMax != null) {
    reasons.push(
      `Pay tops out at ${jd.salary.lpaMax} LPA against your ${profile.minSalaryLpa} LPA floor.`,
    )
  }
  if (jd.mode === 'remote') reasons.push('Remote — no relocation needed.')
  if (jd.city && jd.mode !== 'remote') reasons.push(`On-site in ${jd.city}.`)
  if (gaps.length > 0) {
    reasons.push(`Gaps to cover: ${gaps.slice(0, 4).join(', ')}.`)
  }

  const questions: string[] = []
  if (jd.salary.found) {
    questions.push('How much of the CTC is fixed vs variable pay?')
  } else {
    questions.push('What is the salary range for this role?')
  }
  if (flags.some((f) => f.code === 'bond')) {
    questions.push('What is the bond amount and duration, and what happens if I leave early?')
  }
  if (gaps.length > 0) {
    questions.push(`I have not used ${gaps[0]} in production — is hands-on exposure enough, or is certification required?`)
  }
  if (jd.mode === 'unknown') {
    questions.push('Is this role remote, hybrid, or work-from-office?')
  }
  if (jd.mode === 'hybrid') {
    questions.push('How many days a week are in-office, and which office?')
  }

  const hasHigh = flags.some((f) => f.severity === 'high')
  const hasMedium = flags.some((f) => f.severity === 'medium')
  let verdict: Verdict = 'apply'
  if (hasHigh || breakdown.total < 45) verdict = 'skip'
  else if (hasMedium || breakdown.total < 65) verdict = 'caution'

  return { score: breakdown.total, breakdown, verdict, reasons: reasons.slice(0, 4), gaps, questions, flags }
}
