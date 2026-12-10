// A weekly league of practice rivals. Rivals are simulated locally (seeded by
// week and tier) so the app works with no server; their XP grows through the week.
import { rng } from "./random"
import { fromKey, weekDays } from "./dates"

export const TIERS = [
  { name: "Bronze", color: "#cd7f32" },
  { name: "Silver", color: "#a8b2bd" },
  { name: "Gold", color: "#ffc21a" },
  { name: "Sapphire", color: "#2f6df6" },
  { name: "Ruby", color: "#e0283b" },
  { name: "Emerald", color: "#18a865" },
  { name: "Diamond", color: "#8f6bff" },
] as const

export const PROMOTE = 3
export const DEMOTE_FROM = 13

const NAMES = ["Aarav", "Mia", "Kenji", "Sofia", "Leo", "Zara", "Mateo", "Priya", "Noah", "Ines", "Omar", "Chloe", "Ravi", "Lena", "Yuki", "Diego", "Anaya", "Tom", "Nadia", "Felix"]
const AVATARS = ["🦊", "🐼", "🐯", "🐸", "🐙", "🦄", "🐨", "🐧", "🦁", "🐵", "🐰", "🐻", "🐮", "🐷", "🐹", "🐳"]

export interface Racer { id: string; name: string; avatar: string; xp: number; you?: boolean }

/** Fraction of the week elapsed at `now` (0..1). */
export function weekProgress(week: string, now = new Date()) {
  const start = fromKey(week).getTime()
  return Math.max(0, Math.min(1, (now.getTime() - start) / (7 * 86400000)))
}

export function rivals(week: string, tier: number, progress: number): Racer[] {
  const rand = rng(`${week}-${tier}`)
  const names = [...NAMES].sort(() => rand() - 0.5).slice(0, 14)
  return names.map((name, i) => {
    // About a third of each league barely plays, so a regular learner can climb.
    const target = Math.round((rand() < 0.35 ? rand() * 30 : 25 + rand() * 260) * (1 + tier * 0.35))
    const pace = 0.6 + rand() * 0.8
    const xp = Math.round(target * Math.min(1, Math.pow(progress, pace)))
    return { id: `bot-${i}`, name, avatar: AVATARS[Math.floor(rand() * AVATARS.length)], xp }
  })
}

export function weekXp(xpByDay: Record<string, number>, week: string) {
  return weekDays(week).reduce((sum, d) => sum + (xpByDay[d] ?? 0), 0)
}

export function standings(week: string, tier: number, youXp: number, youName: string, progress: number): Racer[] {
  return [...rivals(week, tier, progress), { id: "you", name: youName, avatar: "⭐", xp: youXp, you: true }].sort(
    (a, b) => b.xp - a.xp || (a.you ? -1 : 1),
  )
}

export function rankOf(list: Racer[]) {
  return list.findIndex((r) => r.you) + 1
}

/** New tier after a finished week. */
export function nextTier(tier: number, rank: number) {
  if (rank <= PROMOTE) return Math.min(TIERS.length - 1, tier + 1)
  if (rank >= DEMOTE_FROM) return Math.max(0, tier - 1)
  return tier
}
