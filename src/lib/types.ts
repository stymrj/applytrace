export type WorkMode = 'remote' | 'hybrid' | 'onsite' | 'unknown'
export type EmploymentType =
  | 'full-time'
  | 'part-time'
  | 'internship'
  | 'contract'
  | 'unknown'
export type Source =
  | 'LinkedIn'
  | 'Naukri'
  | 'Indeed'
  | 'Referral'
  | 'Company site'
export type Stage = 'Applied' | 'Screening' | 'Interview' | 'Offer' | 'Rejected'

export interface SkillMatch {
  skill: string
  category: 'devops' | 'mern' | 'general'
  foundAs: string
}

export interface SalaryParse {
  found: boolean
  raw: string | null
  /** Annual CTC in ₹ lakhs per annum. */
  lpaMin: number | null
  lpaMax: number | null
  monthlyInHandMin: number | null
  monthlyInHandMax: number | null
  kind: 'lpa' | 'monthly' | 'hourly-usd' | 'none'
  notes: string[]
}

export interface RedFlag {
  code: string
  severity: 'high' | 'medium' | 'low'
  message: string
}

export interface ParsedJD {
  role: string | null
  company: string | null
  location: string | null
  city: string | null
  mode: WorkMode
  type: EmploymentType
  expMin: number | null
  expMax: number | null
  fresherFriendly: boolean
  salary: SalaryParse
  skills: SkillMatch[]
  /** Red flags detectable from the JD text alone (no profile needed). */
  textFlags: RedFlag[]
  raw: string
}

export interface UserProfile {
  name: string
  /** Years of experience the user actually has. */
  expYears: number
  /** Hard ceiling: never apply above this many years asked. */
  expCeiling: number
  skills: string[]
  certs: string[]
  locations: string[]
  minSalaryLpa: number
  openToRemote: boolean
}

export interface Application {
  id: string
  company: string
  role: string
  source: Source
  stage: Stage
  appliedOn: string // ISO date, yyyy-mm-dd
  lastActivityOn: string // ISO date, yyyy-mm-dd
  salaryLpa: number | null
  stack: 'DevOps' | 'MERN' | 'Full-stack' | 'Other'
  notes: string
}

export interface OfferBreakdown {
  ctcLpa: number | null
  fixedLpa: number | null
  variableLpa: number | null
  variablePct: number | null
  gratuityLpa: number | null
  pfLpa: number | null
  bonusLpa: number | null
  esopNote: string | null
  monthlyInHand: number | null
  flags: string[]
  raw: string
}
