import type { Application, UserProfile } from './types'
import { DEFAULT_PROFILE } from './fit-scorer'

const APPS_KEY = 'applytrace:applications'
const PROFILE_KEY = 'applytrace:profile'
const SEEDED_KEY = 'applytrace:seeded'

export function loadApplications(): Application[] {
  try {
    const raw = localStorage.getItem(APPS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Application[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveApplications(apps: Application[]): void {
  localStorage.setItem(APPS_KEY, JSON.stringify(apps))
}

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    if (!raw) return DEFAULT_PROFILE
    return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<UserProfile>) }
  } catch {
    return DEFAULT_PROFILE
  }
}

export function saveProfile(profile: UserProfile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
}

export function isSeeded(): boolean {
  return localStorage.getItem(SEEDED_KEY) === '1'
}

export function markSeeded(): void {
  localStorage.setItem(SEEDED_KEY, '1')
}

export function clearAllData(): void {
  localStorage.removeItem(APPS_KEY)
  localStorage.removeItem(SEEDED_KEY)
}
