import type { GameState } from "../store/useGame"
import { dayKey } from "./dates"

export interface Quest { id: string; title: string; emoji: string; goal: number; gems: number; value: (s: GameState) => number }

export const DAILY_QUESTS: Quest[] = [
  { id: "xp", title: "Earn your daily goal XP", emoji: "⚡", goal: 0, gems: 10, value: (s) => s.xpByDay[dayKey()] ?? 0 },
  { id: "lessons", title: "Complete 2 lessons", emoji: "📘", goal: 2, gems: 10, value: (s) => s.lessonsByDay[dayKey()] ?? 0 },
  { id: "combo", title: "Get 5 in a row", emoji: "🎯", goal: 5, gems: 10, value: (s) => (s.today.day === dayKey() ? s.today.bestCombo : 0) },
  { id: "perfect", title: "Finish a perfect lesson", emoji: "💎", goal: 1, gems: 15, value: (s) => (s.today.day === dayKey() ? s.today.perfects : 0) },
]

export const questGoal = (q: Quest, s: GameState) => (q.id === "xp" ? s.dailyGoal : q.goal)
