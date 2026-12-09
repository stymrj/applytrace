import type { Application } from './types'

/** Company-name suffixes that do not distinguish one employer from another. */
const COMPANY_SUFFIXES = [
  'pvt',
  'ltd',
  'private limited',
  'technologies',
  'technology',
  'tech',
  'solutions',
  'systems',
  'labs',
  'infotech',
  'consulting',
  'services',
  'group',
  'india',
  'inc',
  'llc',
  'llp',
  'co',
  'corp',
  'corporation',
]

export function normalizeCompany(name: string): string {
  let n = name.toLowerCase()
  n = n.replace(/[^a-z0-9 ]/g, ' ')
  const words = n.split(/\s+/).filter((w) => w.length > 0 && !COMPANY_SUFFIXES.includes(w))
  return words.join(' ')
}

export function normalizeRole(role: string): string {
  let r = role.toLowerCase()
  r = r.replace(/[^a-z0-9 ]/g, ' ')
  r = r.replace(/\s+/g, ' ').trim()
  return r
}

/**
 * Normalised `company + role` fingerprint. "Acme Technologies Pvt Ltd" +
 * "Junior DevOps Engineer" and "acme" + "junior devops engineer" hash to
 * the same value, so a re-apply across LinkedIn / Naukri / Indeed is
 * caught before it is submitted.
 */
export function fingerprint(company: string, role: string): string {
  return `${normalizeCompany(company)}|${normalizeRole(role)}`
}

export function isDuplicate(
  company: string,
  role: string,
  apps: Application[],
): Application | null {
  const fp = fingerprint(company, role)
  return apps.find((a) => fingerprint(a.company, a.role) === fp) ?? null
}

function tokenSet(s: string): Set<string> {
  return new Set(s.split(' ').filter((w) => w.length > 2))
}

/**
 * Near-duplicate check for sloppy re-posts: same company and either ≥80%
 * token overlap on the role, or one role's tokens are a subset of the
 * other's (e.g. "DevOps Engineer" vs "DevOps Engineer (AWS)").
 */
export function isSimilar(
  companyA: string,
  roleA: string,
  companyB: string,
  roleB: string,
): boolean {
  if (normalizeCompany(companyA) !== normalizeCompany(companyB)) return false
  const a = tokenSet(normalizeRole(roleA))
  const b = tokenSet(normalizeRole(roleB))
  if (a.size === 0 || b.size === 0) return false
  const smaller = a.size <= b.size ? a : b
  const larger = a.size <= b.size ? b : a
  if (smaller.size >= 2 && [...smaller].every((t) => larger.has(t))) return true
  let overlap = 0
  for (const t of a) if (b.has(t)) overlap++
  const jaccard = overlap / (a.size + b.size - overlap)
  return jaccard >= 0.8
}

export function findSimilar(
  company: string,
  role: string,
  apps: Application[],
): Application | null {
  return apps.find((a) => isSimilar(company, role, a.company, a.role)) ?? null
}
