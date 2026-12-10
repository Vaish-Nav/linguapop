import type { GameState } from "../store/useGame"
import { builtInCourses } from "../data/courses"

export interface Achievement {
  id: string
  title: string
  description: string
  emoji: string
  check: (s: GameState) => boolean
}

const unitDone = (s: GameState) =>
  builtInCourses.some((c) => c.units.some((u) => u.lessons.every((l) => (s.progress[c.id]?.[l.id]?.completions ?? 0) > 0)))

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-lesson", title: "First steps", description: "Finish your first lesson", emoji: "🐣", check: (s) => s.totalLessons >= 1 },
  { id: "ten-lessons", title: "Regular", description: "Finish 10 lessons", emoji: "📚", check: (s) => s.totalLessons >= 10 },
  { id: "perfect", title: "Flawless", description: "Finish a lesson with no mistakes", emoji: "💎", check: (s) => s.perfectLessons >= 1 },
  { id: "perfect-5", title: "Sharpshooter", description: "Finish 5 perfect lessons", emoji: "🎯", check: (s) => s.perfectLessons >= 5 },
  { id: "streak-3", title: "On fire", description: "Reach a 3-day streak", emoji: "🔥", check: (s) => s.streak.longest >= 3 },
  { id: "streak-7", title: "Week warrior", description: "Reach a 7-day streak", emoji: "🗓️", check: (s) => s.streak.longest >= 7 },
  { id: "streak-30", title: "Unstoppable", description: "Reach a 30-day streak", emoji: "🏆", check: (s) => s.streak.longest >= 30 },
  { id: "xp-100", title: "Centurion", description: "Earn 100 XP", emoji: "⚡", check: (s) => s.xp >= 100 },
  { id: "xp-1000", title: "XP machine", description: "Earn 1,000 XP", emoji: "🚀", check: (s) => s.xp >= 1000 },
  { id: "unit", title: "Unit complete", description: "Finish every lesson in a unit", emoji: "🏅", check: unitDone },
  { id: "shopper", title: "Treat yourself", description: "Buy something in the shop", emoji: "🛍️", check: (s) => s.purchases >= 1 },
  { id: "polyglot", title: "Polyglot", description: "Practise two different languages", emoji: "🌍", check: (s) => Object.keys(s.progress).filter((k) => Object.keys(s.progress[k] ?? {}).length).length >= 2 },
]
