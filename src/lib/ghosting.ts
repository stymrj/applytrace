import type { Application, Stage } from './types'

/**
 * Stage SLAs — how long a stage may stay silent before the application
 * is flagged "Likely ghosted". Applied 14 days, Screening 7, Interview 7,
 * Offer 7. Rejected is terminal and never ghosted.
 */
export const STAGE_SLA_DAYS: Record<Stage, number> = {
  Applied: 14,
  Screening: 7,
  Interview: 7,
  Offer: 7,
  Rejected: Number.POSITIVE_INFINITY,
}

function toDay(d: Date): number {
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
}

/** Whole days between an ISO date (yyyy-mm-dd) and `now` (default: today). */
export function daysSince(dateISO: string, now: Date = new Date()): number {
  const then = new Date(`${dateISO}T00:00:00Z`)
  if (Number.isNaN(then.getTime())) return 0
  return Math.max(0, Math.floor((toDay(now) - toDay(then)) / 86_400_000))
}

export interface GhostingStatus {
  ghosted: boolean
  daysSilent: number
  sla: number
  label: string
}

export function ghostingStatus(app: Application, now: Date = new Date()): GhostingStatus {
  const sla = STAGE_SLA_DAYS[app.stage]
  const daysSilent = daysSince(app.lastActivityOn, now)
  if (app.stage === 'Rejected' || !Number.isFinite(sla)) {
    return { ghosted: false, daysSilent, sla, label: 'Closed — rejected' }
  }
  if (daysSilent > sla) {
    return {
      ghosted: true,
      daysSilent,
      sla,
      label: `Likely ghosted — ${daysSilent} days silent in ${app.stage} (SLA ${sla}d)`,
    }
  }
  const left = sla - daysSilent
  return {
    ghosted: false,
    daysSilent,
    sla,
    label: left === 0 ? 'SLA expires today' : `${left} day${left === 1 ? '' : 's'} of SLA left`,
  }
}
