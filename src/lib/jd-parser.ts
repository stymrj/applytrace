import { parseSalary } from './salary'
import { matchSkills } from './taxonomy'
import type {
  EmploymentType,
  ParsedJD,
  RedFlag,
  WorkMode,
} from './types'

const INDIAN_CITIES = [
  'Bengaluru',
  'Bangalore',
  'Hyderabad',
  'Pune',
  'Mumbai',
  'Delhi',
  'New Delhi',
  'Gurugram',
  'Gurgaon',
  'Noida',
  'Chennai',
  'Kolkata',
  'Kochi',
  'Jaipur',
  'Ahmedabad',
  'Indore',
  'Bhopal',
  'Lucknow',
  'Nagpur',
  'Coimbatore',
  'Thiruvananthapuram',
  'Bhubaneswar',
  'Mysuru',
  'Mysore',
  'Chandigarh',
  'Mohali',
  'Dehradun',
  'Patna',
  'Raipur',
  'Surat',
  'Vadodara',
  'Visakhapatnam',
  'Remote',
]

const ROLE_TITLES = [
  'DevOps Engineer',
  'Junior DevOps Engineer',
  'DevOps Intern',
  'SRE',
  'Site Reliability Engineer',
  'Cloud Engineer',
  'Platform Engineer',
  'MERN Stack Developer',
  'Full Stack Developer',
  'Full-Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Software Developer',
  'Software Engineer',
  'React Developer',
  'Node.js Developer',
  'AWS Administrator',
  'System Administrator',
  'QA Engineer',
  'Data Engineer',
]

function firstLine(text: string): string {
  return (text.split(/\r?\n/).find((l) => l.trim().length > 0) ?? '').trim()
}

function extractRole(text: string): string | null {
  const labeled =
    /(?:role|position|job title|opening for|hiring(?: for)?|we are looking for(?: a| an)?|vacancy for)\s*:?\s*([A-Za-z][A-Za-z0-9 +/#&.,-]{3,70})/i.exec(
      text,
    )
  if (labeled) return cleanRole(labeled[1])
  // Longest titles first: 'Junior DevOps Engineer' must win over the
  // 'DevOps Engineer' substring inside it.
  const titlesByLength = [...ROLE_TITLES].sort((a, b) => b.length - a.length)
  for (const title of titlesByLength) {
    if (new RegExp(`\\b${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)) {
      return title
    }
  }
  const head = firstLine(text)
  if (head.length > 3 && head.length < 80 && /(engineer|developer|intern|analyst|administrator|consultant)/i.test(head)) {
    return cleanRole(head)
  }
  return null
}

function cleanRole(s: string): string {
  return s
    .replace(/[–—|•·]+.*$/, '')
    .replace(/\s+at\s+.*$/i, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/[.,;:]+$/, '')
    .trim()
}

function extractCompany(text: string): string | null {
  const patterns = [
    /(?:company|organisation|organization)\s*(?:name)?\s*:\s*([A-Za-z0-9][A-Za-z0-9 &.,'-]{1,60})/i,
    /about\s+([A-Z][A-Za-z0-9 &.'-]{1,50})/,
    /\b(?:at|with|join)\s+([A-Z][A-Za-z0-9 &.'-]{1,50}?)(?:\s*[|,–—]|\s+is\s|\s+in\s|\s*$)/,
  ]
  for (const p of patterns) {
    const m = p.exec(text)
    if (m) {
      const name = m[1].replace(/[.,;:|]+$/, '').trim()
      if (name.length >= 2 && name.length <= 60 && !/^(the|a|an|our|we|this)\b/i.test(name)) {
        return name
      }
    }
  }
  return null
}

function extractCity(text: string): string | null {
  for (const city of INDIAN_CITIES) {
    if (new RegExp(`\\b${city}\\b`, 'i').test(text)) return city
  }
  return null
}

function extractMode(text: string): WorkMode {
  if (/\bremote\b|work from home|\bwfh\b|work-from-home|fully remote|work remotely/i.test(text)) {
    return 'remote'
  }
  if (/\bhybrid\b/i.test(text)) return 'hybrid'
  if (/\bon-?site\b|work from office|\bwfo\b|in-?office|office-based/i.test(text)) {
    return 'onsite'
  }
  return 'unknown'
}

function extractType(text: string): EmploymentType {
  if (/\binternship\b|\bintern\b/i.test(text)) return 'internship'
  if (/\bpart-?time\b/i.test(text)) return 'part-time'
  if (/\bcontract(?:ual)?\b/i.test(text)) return 'contract'
  if (/\bfull-?time\b/i.test(text)) return 'full-time'
  return 'unknown'
}

interface ExpRange {
  min: number | null
  max: number | null
  fresherFriendly: boolean
}

function extractExperience(text: string): ExpRange {
  const out: ExpRange = { min: null, max: null, fresherFriendly: false }
  if (/\bfresher(s)?\b/i.test(text)) {
    out.fresherFriendly = true
    out.min = 0
    out.max = 1
    return out
  }
  const range =
    /(?:experience|exp\.?)\s*:?\s*(\d+(?:\.\d+)?)\s*(?:–|-|to)\s*(\d+(?:\.\d+)?)\s*(?:yrs?|years?)/i.exec(
      text,
    ) ??
    /(\d+(?:\.\d+)?)\s*(?:–|-|to)\s*(\d+(?:\.\d+)?)\s*(?:yrs?|years?)(?:\s+of)?\s+experience/i.exec(text)
  if (range) {
    out.min = parseFloat(range[1])
    out.max = parseFloat(range[2])
    return out
  }
  const plus = /(\d+(?:\.\d+)?)\s*\+\s*(?:yrs?|years?)/i.exec(text)
  if (plus) {
    out.min = parseFloat(plus[1])
    return out
  }
  const minimum =
    /(?:minimum|at least|min\.?)\s*(?:of\s*)?(\d+(?:\.\d+)?)\s*(?:yrs?|years?)/i.exec(text)
  if (minimum) {
    out.min = parseFloat(minimum[1])
    return out
  }
  const upTo = /up\s*to\s*(\d+(?:\.\d+)?)\s*(?:yrs?|years?)/i.exec(text)
  if (upTo) {
    out.max = parseFloat(upTo[1])
    out.min = 0
    return out
  }
  const single = /(\d+(?:\.\d+)?)\s*(?:yrs?|years?)(?:\s+of)?\s+experience/i.exec(text)
  if (single) {
    out.min = parseFloat(single[1])
    return out
  }
  return out
}

/**
 * Red flags detectable from the JD text alone — no profile needed.
 * Profile-dependent flags (above-ceiling experience, off-list city,
 * duplicate apply) are added by the fit scorer / pipeline.
 */
export function detectTextFlags(jd: ParsedJD): RedFlag[] {
  const flags: RedFlag[] = []
  const t = jd.raw

  if (/\bbond\b|service agreement|minimum commitment/i.test(t)) {
    flags.push({
      code: 'bond',
      severity: 'high',
      message: 'Mentions a service bond or minimum-commitment agreement — ask for the amount and duration before applying.',
    })
  }
  if (/buy ?out|notice period buy/i.test(t)) {
    flags.push({
      code: 'notice-buyout',
      severity: 'medium',
      message: 'Notice-period buyout mentioned — the employer may expect you to pay to leave early.',
    })
  }
  if (/\bunpaid\b/i.test(t)) {
    flags.push({
      code: 'unpaid',
      severity: 'high',
      message: 'Role is unpaid. No pay for real work is a hard skip unless it is a short, clearly-labelled learning stint.',
    })
  }
  if (
    /salary\s*:\s*(not disclosed|competitive|as per (industry|market)|best in (the )?industry|negotiable)/i.test(t) ||
    (!jd.salary.found && /\b(salary|pay|compensation|ctc|stipend)\b/i.test(t))
  ) {
    flags.push({
      code: 'vague-pay',
      severity: 'medium',
      message: 'Pay is mentioned but no figure is given — ask for the range before you invest time in interviews.',
    })
  }
  if (jd.mode === 'onsite' && !jd.city) {
    flags.push({
      code: 'wfo-no-city',
      severity: 'medium',
      message: 'Work-from-office with no city named — confirm the location before applying.',
    })
  }
  if (
    jd.type === 'part-time' &&
    jd.salary.lpaMax != null &&
    jd.salary.lpaMax < 1.2
  ) {
    flags.push({
      code: 'part-time-low-pay',
      severity: 'high',
      message: `Part-time at ${jd.salary.lpaMax} LPA is very low pay — below ₹10,000/month.`,
    })
  }
  if (/\b6\s*days?\s*(a\s*week|working)\b|monday to saturday/i.test(t)) {
    flags.push({
      code: 'six-day-week',
      severity: 'low',
      message: 'Six-day working week — fine if you know it going in, worth confirming.',
    })
  }
  return flags
}

/**
 * Parse a pasted job description into structured fields. Deterministic
 * and pure: same text in, same report out. Everything the scorer and
 * the UI need comes from here.
 */
export function parseJD(text: string): ParsedJD {
  const raw = text.trim()
  const exp = extractExperience(raw)
  const salary = parseSalary(raw)
  const mode = extractMode(raw)
  const city = extractCity(raw)
  const type = extractType(raw)
  const jd: ParsedJD = {
    role: extractRole(raw),
    company: extractCompany(raw),
    location: city ?? (mode === 'remote' ? 'Remote' : null),
    city,
    mode,
    type,
    expMin: exp.min,
    expMax: exp.max,
    fresherFriendly: exp.fresherFriendly,
    salary,
    skills: matchSkills(raw),
    textFlags: [],
    raw,
  }
  jd.textFlags = detectTextFlags(jd)
  return jd
}
