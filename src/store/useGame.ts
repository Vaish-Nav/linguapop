// All learner state, saved in the browser (localStorage). No account needed.
import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Course } from "../data/types"
import { builtInCourses } from "../data/courses"
import { addDays, dayKey, daysBetween, weekKey } from "../lib/dates"
import { nextTier, rankOf, standings, weekProgress, weekXp } from "../lib/league"

export const MAX_HEARTS = 5
export const HEART_REFILL_MS = 30 * 60 * 1000
export const PRICES = { refill: 350, freeze: 200, boost: 100 } as const
export const MAX_FREEZES = 2

export interface LessonRecord { completions: number; bestAccuracy: number }

export interface LessonResult {
  courseId: string
  lessonId?: string
  practice: boolean
  total: number
  mistakes: number
  bestCombo: number
  seconds: number
}

export interface LessonReward { xp: number; gems: number; streak: number; streakExtended: boolean; newAchievements: string[] }

export interface GameState {
  name: string
  onboarded: boolean
  courseId: string
  dailyGoal: number
  startedCourses: string[]
  progress: Record<string, Record<string, LessonRecord>>
  xp: number
  gems: number
  hearts: number
  heartsUpdatedAt: number
  streak: { count: number; last: string | null; longest: number; freezes: number; frozeOn: string[] }
  xpByDay: Record<string, number>
  lessonsByDay: Record<string, number>
  today: { day: string; perfects: number; bestCombo: number; claimed: string[] }
  league: { week: string; tier: number; last?: { week: string; rank: number; from: number; to: number; seen: boolean } }
  achievements: Record<string, number>
  boostUntil: number
  purchases: number
  totalLessons: number
  perfectLessons: number
  settings: { sound: boolean; speech: boolean }
  customCourses: Record<string, Course>

  courses: () => Course[]
  course: () => Course
  start: (name: string, courseId: string, goal: number) => void
  setCourse: (courseId: string) => void
  setName: (name: string) => void
  setGoal: (goal: number) => void
  setSetting: (key: keyof GameState["settings"], value: boolean) => void
  tick: () => void
  loseHeart: () => void
  completeLesson: (r: LessonResult) => LessonReward
  claimQuest: (id: string, gems: number) => void
  buy: (item: keyof typeof PRICES) => boolean
  saveCourse: (course: Course) => void
  resetCourse: (courseId: string) => void
  resetAll: () => void
}

const initial = () => ({
  name: "",
  onboarded: false,
  courseId: "es",
  dailyGoal: 20,
  startedCourses: [] as string[],
  progress: {},
  xp: 0,
  gems: 500,
  hearts: MAX_HEARTS,
  heartsUpdatedAt: Date.now(),
  streak: { count: 0, last: null, longest: 0, freezes: 0, frozeOn: [] as string[] },
  xpByDay: {},
  lessonsByDay: {},
  today: { day: dayKey(), perfects: 0, bestCombo: 0, claimed: [] as string[] },
  league: { week: weekKey(), tier: 0 },
  achievements: {},
  boostUntil: 0,
  purchases: 0,
  totalLessons: 0,
  perfectLessons: 0,
  settings: { sound: true, speech: true },
  customCourses: {},
})

/** Streak after activity today, spending freezes on missed days when possible. */
export function advanceStreak(s: GameState["streak"], today: string): GameState["streak"] {
  if (s.last === today) return s
  if (!s.last) return { ...s, count: 1, last: today, longest: Math.max(s.longest, 1) }
  const gap = daysBetween(s.last, today)
  if (gap === 1) {
    const count = s.count + 1
    return { ...s, count, last: today, longest: Math.max(s.longest, count) }
  }
  const missed = gap - 1
  if (missed <= s.freezes) {
    const count = s.count + 1
    const frozeOn = Array.from({ length: missed }, (_, i) => addDays(s.last!, i + 1))
    return { ...s, count, last: today, freezes: s.freezes - missed, longest: Math.max(s.longest, count), frozeOn: [...s.frozeOn, ...frozeOn] }
  }
  return { ...s, count: 1, last: today }
}

/** The streak as it stands right now (0 if a day was missed and no freeze covers it). */
export function liveStreak(s: GameState["streak"], today = dayKey()) {
  if (!s.last) return 0
  const gap = daysBetween(s.last, today)
  return gap <= 1 + s.freezes ? s.count : 0
}

export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      ...initial(),

      courses: () => builtInCourses.map((c) => get().customCourses[c.id] ?? c),
      course: () => get().courses().find((c) => c.id === get().courseId) ?? get().courses()[0],

      start: (name, courseId, goal) =>
        set((s) => ({ name: name.trim() || "Learner", courseId, dailyGoal: goal, onboarded: true, startedCourses: [...new Set([...s.startedCourses, courseId])] })),
      setCourse: (courseId) => set((s) => ({ courseId, startedCourses: [...new Set([...s.startedCourses, courseId])] })),
      setName: (name) => set({ name }),
      setGoal: (dailyGoal) => set({ dailyGoal }),
      setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),

      tick: () => {
        const s = get()
        const now = Date.now()
        const patch: Partial<GameState> = {}
        if (s.hearts < MAX_HEARTS) {
          const gained = Math.floor((now - s.heartsUpdatedAt) / HEART_REFILL_MS)
          if (gained > 0) {
            patch.hearts = Math.min(MAX_HEARTS, s.hearts + gained)
            patch.heartsUpdatedAt = patch.hearts === MAX_HEARTS ? now : s.heartsUpdatedAt + gained * HEART_REFILL_MS
          }
        } else if (now - s.heartsUpdatedAt > HEART_REFILL_MS) {
          patch.heartsUpdatedAt = now
        }
        const today = dayKey()
        if (s.today.day !== today) patch.today = { day: today, perfects: 0, bestCombo: 0, claimed: [] }
        const week = weekKey()
        if (s.league.week !== week) {
          const finished = standings(s.league.week, s.league.tier, weekXp(s.xpByDay, s.league.week), s.name, 1)
          const rank = rankOf(finished)
          const played = weekXp(s.xpByDay, s.league.week) > 0
          const to = played ? nextTier(s.league.tier, rank) : s.league.tier
          patch.league = { week, tier: to, last: played ? { week: s.league.week, rank, from: s.league.tier, to, seen: false } : undefined }
        }
        if (Object.keys(patch).length) set(patch)
      },

      loseHeart: () =>
        set((s) => ({ hearts: Math.max(0, s.hearts - 1), heartsUpdatedAt: s.hearts === MAX_HEARTS ? Date.now() : s.heartsUpdatedAt })),

      completeLesson: (r) => {
        const s = get()
        const today = dayKey()
        const perfect = r.mistakes === 0
        let xp = r.practice ? 10 : 10 + (perfect ? 5 : 0) + (r.bestCombo >= 5 ? 2 : 0)
        if (s.boostUntil > Date.now()) xp *= 2
        const gems = perfect ? 10 : 5
        const streak = advanceStreak(s.streak, today)
        const progress = { ...s.progress }
        if (r.lessonId) {
          const course = { ...(progress[r.courseId] ?? {}) }
          const prev = course[r.lessonId] ?? { completions: 0, bestAccuracy: 0 }
          const accuracy = Math.round(((r.total - r.mistakes) / Math.max(1, r.total)) * 100)
          course[r.lessonId] = { completions: prev.completions + 1, bestAccuracy: Math.max(prev.bestAccuracy, accuracy) }
          progress[r.courseId] = course
        }
        const base = s.today.day === today ? s.today : { day: today, perfects: 0, bestCombo: 0, claimed: [] }
        set({
          xp: s.xp + xp,
          gems: s.gems + gems,
          hearts: r.practice ? Math.min(MAX_HEARTS, s.hearts + 1) : s.hearts,
          streak,
          progress,
          xpByDay: { ...s.xpByDay, [today]: (s.xpByDay[today] ?? 0) + xp },
          lessonsByDay: { ...s.lessonsByDay, [today]: (s.lessonsByDay[today] ?? 0) + 1 },
          today: { ...base, perfects: base.perfects + (perfect ? 1 : 0), bestCombo: Math.max(base.bestCombo, r.bestCombo) },
          totalLessons: s.totalLessons + 1,
          perfectLessons: s.perfectLessons + (perfect ? 1 : 0),
          startedCourses: [...new Set([...s.startedCourses, r.courseId])],
        })
        const newAchievements = unlockAchievements()
        return { xp, gems, streak: streak.count, streakExtended: streak.count !== s.streak.count || s.streak.last !== today, newAchievements }
      },

      claimQuest: (id, gems) =>
        set((s) => (s.today.claimed.includes(id) ? s : { gems: s.gems + gems, today: { ...s.today, claimed: [...s.today.claimed, id] } })),

      buy: (item) => {
        const s = get()
        const price = PRICES[item]
        if (s.gems < price) return false
        if (item === "refill" && s.hearts >= MAX_HEARTS) return false
        if (item === "freeze" && s.streak.freezes >= MAX_FREEZES) return false
        set({
          gems: s.gems - price,
          purchases: s.purchases + 1,
          ...(item === "refill" && { hearts: MAX_HEARTS, heartsUpdatedAt: Date.now() }),
          ...(item === "freeze" && { streak: { ...s.streak, freezes: s.streak.freezes + 1 } }),
          ...(item === "boost" && { boostUntil: Math.max(Date.now(), s.boostUntil) + 15 * 60 * 1000 }),
        })
        unlockAchievements()
        return true
      },

      saveCourse: (course) => set((s) => ({ customCourses: { ...s.customCourses, [course.id]: course } })),
      resetCourse: (courseId) =>
        set((s) => {
          const next = { ...s.customCourses }
          delete next[courseId]
          return { customCourses: next }
        }),
      resetAll: () => set({ ...initial() }),
    }),
    { name: "linguapop", version: 1, partialize: (s) => Object.fromEntries(Object.entries(s).filter(([, v]) => typeof v !== "function")) as Partial<GameState> },
  ),
)

// Achievements live in their own module but write into this store.
import { ACHIEVEMENTS } from "../lib/achievements"

function unlockAchievements(): string[] {
  const s = useGame.getState()
  const fresh = ACHIEVEMENTS.filter((a) => !s.achievements[a.id] && a.check(s)).map((a) => a.id)
  if (fresh.length) useGame.setState({ achievements: { ...s.achievements, ...Object.fromEntries(fresh.map((id) => [id, Date.now()])) } })
  return fresh
}

export const currentStandings = (s: GameState) =>
  standings(s.league.week, s.league.tier, weekXp(s.xpByDay, s.league.week), s.name || "You", weekProgress(s.league.week))
