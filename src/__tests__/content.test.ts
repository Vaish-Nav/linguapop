import { describe, expect, it } from "vitest"
import { builtInCourses } from "../data/courses"
import { generateLesson, generatePractice } from "../lib/generate"
import { grade, normalize } from "../lib/text"

const canBuild = (tiles: string[], answer: string) => {
  const bag = tiles.flatMap((t) => normalize(t).split(" "))
  return normalize(answer).split(" ").every((w) => {
    const i = bag.indexOf(w)
    if (i < 0) return false
    bag.splice(i, 1)
    return true
  })
}

describe("every lesson in every course", () => {
  for (const course of builtInCourses) {
    course.units.forEach((unit, ui) =>
      unit.lessons.forEach((lesson, li) => {
        it(`${course.id} ${lesson.id} generates answerable challenges`, () => {
          for (const seed of ["a", "b", "c"]) {
            const challenges = generateLesson(course, ui, li, { seed })
            expect(challenges.length).toBeGreaterThanOrEqual(6)
            for (const c of challenges) {
              if (c.kind === "picture") {
                expect(c.options.map((o) => o.text)).toContain(c.answer)
                expect(new Set(c.options.map((o) => o.text)).size).toBe(c.options.length)
              }
              if (c.kind === "choose") expect(normalize(c.prompt)).not.toBe(normalize(c.answer))
              if (c.kind === "choose") {
                expect(c.options).toContain(c.answer)
                expect(new Set(c.options).size).toBe(c.options.length)
              }
              if (c.kind === "build" || c.kind === "listen") {
                expect(canBuild(c.tiles, c.answers[0])).toBe(true)
                expect(grade(c.answers[0], c.answers)).toBe("correct")
              }
              if (c.kind === "match") {
                expect(c.pairs.length).toBeGreaterThanOrEqual(4)
                expect(new Set(c.pairs.map((p) => p.target)).size).toBe(c.pairs.length)
                expect(new Set(c.pairs.map((p) => p.english)).size).toBe(c.pairs.length)
                for (const p of c.pairs) expect(normalize(p.target)).not.toBe(normalize(p.english))
              }
            }
          }
        })
      }),
    )
    it(`${course.id} practice works`, () => {
      expect(generatePractice(course, course.units.length - 1, { seed: "x" }).length).toBeGreaterThanOrEqual(6)
    })
  }
})

describe("grading", () => {
  it("ignores case and punctuation", () => {
    expect(grade("hello how are you", ["Hello, how are you?"])).toBe("correct")
  })
  it("accepts alternatives", () => {
    expect(grade("I'm a boy", ["I am a boy.", "I'm a boy."])).toBe("correct")
  })
  it("treats missing accents as a typo", () => {
    expect(grade("adios", ["adiós"])).toBe("typo")
  })
  it("treats a one-letter slip in a long answer as a typo", () => {
    expect(grade("I drnk water", ["I drink water."])).toBe("typo")
  })
  it("rejects wrong answers and empty ones", () => {
    expect(grade("I eat bread", ["I drink water."])).toBe("wrong")
    expect(grade("", ["hola"])).toBe("wrong")
  })
  it("handles Hindi", () => {
    expect(grade("मैं ठीक हूँ", ["मैं ठीक हूँ।"])).toBe("correct")
  })
})
