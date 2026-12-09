import type { FitResult } from './fit-scorer'
import type { ParsedJD, UserProfile } from './types'
import { formatLpa } from './salary'

/**
 * Tailored follow-up / HR email draft generated from the JD + profile.
 * Template engine only — no LLM, no invented facts. The user edits
 * before sending; nothing is sent from the app.
 */
export function generateFollowUp(
  jd: ParsedJD,
  profile: UserProfile,
  fit: FitResult,
): { subject: string; body: string } {
  const role = jd.role ?? 'the role'
  const company = jd.company ?? 'your team'
  const held = jd.skills.filter((s) =>
    profile.skills.some((p) => p.toLowerCase() === s.skill.toLowerCase()),
  )
  const heldLine =
    held.length > 0
      ? `In my current role I work hands-on with ${held.map((h) => h.skill).join(', ')}, and I have ${profile.expYears} years of experience building and shipping with them.`
      : `I have ${profile.expYears} years of experience as a software developer, and I am building depth in the stack this role needs.`
  const gapLine =
    fit.gaps.length > 0
      ? `\n\nI am upfront about one gap: I have not used ${fit.gaps[0]} in production yet. I have started learning it and can speak to what I have built so far — happy to discuss how quickly I can close it.`
      : ''
  const salaryLine =
    jd.salary.found && jd.salary.lpaMax != null
      ? `\n\nOn compensation, I saw the range mentioned as ${formatLpa(jd.salary.lpaMin, jd.salary.lpaMax)}. Could you share how much of that is fixed pay?`
      : ''

  const subject = `Application for ${role} — ${profile.name}`
  const body = [
    `Hi ${company} hiring team,`,
    ``,
    `I am writing about the ${role} opening${jd.company ? ` at ${company}` : ''}. ${heldLine}${gapLine}`,
    ``,
    `What caught my eye is that this is a hands-on role, not a ticket queue — that is exactly where I do my best work. I would love a short conversation about what success looks like in the first 90 days.${salaryLine}`,
    ``,
    `Thank you for your time,`,
    `${profile.name}`,
  ].join('\n')
  return { subject, body }
}
