import { describe, expect, it } from "vitest"
import { advanceStreak, liveStreak } from "../store/useGame"
import { nextTier, rankOf, standings, weekXp } from "../lib/league"
import { addDays, weekKey } from "../lib/dates"

const s0 = { count: 0, last: null, longest: 0, freezes: 0, frozeOn: [] as string[] }

describe("streaks", () => {
  it("starts at 1 and grows on consecutive days", () => {
    let s = advanceStreak(s0, "2026-01-01")
    expect(s.count).toBe(1)
    s = advanceStreak(s, "2026-01-01")
    expect(s.count).toBe(1)
    s = advanceStreak(s, "2026-01-02")
    expect(s.count).toBe(2)
    expect(s.longest).toBe(2)
  })
  it("resets after a missed day without a freeze", () => {
    const s = advanceStreak({ ...s0, count: 5, last: "2026-01-01", longest: 5 }, "2026-01-03")
    expect(s.count).toBe(1)
    expect(s.longest).toBe(5)
  })
  it("spends a freeze to cover a missed day", () => {
    const s = advanceStreak({ ...s0, count: 5, last: "2026-01-01", longest: 5, freezes: 1 }, "2026-01-03")
    expect(s.count).toBe(6)
    expect(s.freezes).toBe(0)
    expect(s.frozeOn).toEqual(["2026-01-02"])
  })
  it("shows 0 live once the streak has lapsed", () => {
    expect(liveStreak({ ...s0, count: 4, last: "2026-01-01" }, "2026-01-02")).toBe(4)
    expect(liveStreak({ ...s0, count: 4, last: "2026-01-01" }, "2026-01-03")).toBe(0)
  })
})

describe("league", () => {
  const week = weekKey(new Date(2026, 0, 7))
  it("weeks start on Monday", () => {
    expect(new Date(week + "T12:00").getDay()).toBe(1)
  })
  it("sums XP within the week only", () => {
    expect(weekXp({ [week]: 10, [addDays(week, 6)]: 5, [addDays(week, 7)]: 99 }, week)).toBe(15)
  })
  it("has 15 racers, sorted, deterministic", () => {
    const a = standings(week, 2, 120, "Me", 0.5)
    const b = standings(week, 2, 120, "Me", 0.5)
    expect(a).toHaveLength(15)
    expect(a).toEqual(b)
    expect([...a].sort((x, y) => y.xp - x.xp).map((r) => r.xp)).toEqual(a.map((r) => r.xp))
  })
  it("a huge week puts you first and promotes you", () => {
    const rank = rankOf(standings(week, 0, 99999, "Me", 1))
    expect(rank).toBe(1)
    expect(nextTier(0, rank)).toBe(1)
  })
  it("a zero week demotes from the bottom (not below Bronze)", () => {
    expect(nextTier(2, 15)).toBe(1)
    expect(nextTier(0, 15)).toBe(0)
  })
})
