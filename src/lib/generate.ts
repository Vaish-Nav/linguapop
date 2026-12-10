// Turns a lesson's words and sentences into a varied list of challenges.
import type { Challenge, Course, Sentence, Word } from "../data/types"
import { alternatives, normalize, primary } from "./text"
import { pick, rng, shuffle } from "./random"

const clean = (s: string) => s.replace(/[.,!?¿¡;:"“”()।…]/g, "").trim()
const tileWords = (s: string) => clean(s).split(/\s+/).filter(Boolean)

function distractorTiles(answer: string, pool: string[], n: number, rand: () => number) {
  const used = new Set(tileWords(answer).map((t) => t.toLowerCase()))
  const candidates = [...new Set(pool.flatMap(tileWords))].filter((t) => !used.has(t.toLowerCase()))
  return pick(candidates, n, rand)
}

export function courseWords(course: Course): Word[] {
  return course.units.flatMap((u) => u.lessons.flatMap((l) => l.words))
}
export function courseSentences(course: Course): Sentence[] {
  return course.units.flatMap((u) => u.lessons.flatMap((l) => l.sentences))
}

export interface GenerateOptions {
  seed?: string
  /** Max number of challenges. */
  size?: number
}

/** Challenges for one lesson. */
export function generateLesson(course: Course, unitIndex: number, lessonIndex: number, opts: GenerateOptions = {}): Challenge[] {
  const unit = course.units[unitIndex]
  const lesson = unit.lessons[lessonIndex]
  const earlier = unit.lessons.slice(0, lessonIndex + 1).flatMap((l) => l.words)
  return generateFrom(course, lesson.words, lesson.sentences, earlier, { seed: `${course.id}/${lesson.id}`, ...opts })
}

/** Practice: a mixed review of everything up to and including the given unit. */
export function generatePractice(course: Course, upToUnit: number, opts: GenerateOptions = {}): Challenge[] {
  const rand = rng(opts.seed ?? `practice-${Date.now()}`)
  const lessons = course.units.slice(0, upToUnit + 1).flatMap((u) => u.lessons)
  const words = pick(lessons.flatMap((l) => l.words), 6, rand)
  const sentences = pick(lessons.flatMap((l) => l.sentences), 4, rand)
  return generateFrom(course, words, sentences, lessons.flatMap((l) => l.words), { size: 10, ...opts })
}

/** Words spelled the same in both languages ("no" = "no") make trivial word questions and ambiguous match pairs. */
const distinct = (w: Word) => normalize(w.target) !== normalize(primary(w.english))

function generateFrom(course: Course, words: Word[], sentences: Sentence[], wordPool: Word[], opts: GenerateOptions): Challenge[] {
  const rand = rng(opts.seed ?? "seed")
  const allWords = courseWords(course)
  const allSentences = courseSentences(course)
  const out: Challenge[] = []
  let n = 0
  const id = () => `c${n++}`

  // 1. Words: pictures and "what does this mean?"
  shuffle(words.filter(distinct), rand).slice(0, 4).forEach((w, i) => {
    const pictured = allWords.filter((x) => x.emoji && x.target !== w.target)
    if (w.emoji && pictured.length >= 3 && i % 2 === 0) {
      const options = shuffle([w, ...pick(pictured, 3, rand)], rand).map((x) => ({ text: x.target, emoji: x.emoji }))
      out.push({ kind: "picture", id: id(), prompt: `Which one is “${primary(w.english)}”?`, answer: w.target, options })
    } else {
      const others = pick(allWords.filter((x) => x.target !== w.target && primary(x.english) !== primary(w.english)), 2, rand)
      out.push({
        kind: "choose",
        id: id(),
        prompt: w.target,
        speak: w.target,
        answer: primary(w.english),
        options: shuffle([primary(w.english), ...others.map((x) => primary(x.english))], rand),
      })
    }
  })

  // 2. Match pairs.
  const byEnglish = new Map<string, Word>()
  for (const w of [...words, ...shuffle(wordPool, rand)].filter(distinct)) {
    const e = normalize(primary(w.english))
    if (![...byEnglish.values()].some((x) => x.target === w.target) && !byEnglish.has(e)) byEnglish.set(e, w)
  }
  const pairPool = [...byEnglish.values()]
  if (pairPool.length >= 4) {
    out.push({ kind: "match", id: id(), pairs: pairPool.slice(0, 5).map((w) => ({ target: w.target, english: primary(w.english) })) })
  }

  // 3. Sentences: build, listen, type.
  const otherEnglish = allSentences.map((s) => primary(s.english))
  const otherTarget = allSentences.map((s) => s.target)
  shuffle(sentences, rand).forEach((s, i) => {
    const mode = i % 4
    if (mode === 0 || mode === 3) {
      const answer = primary(s.english)
      out.push({
        kind: "build",
        id: id(),
        prompt: s.target,
        speak: s.target,
        direction: "toEnglish",
        answers: alternatives(s.english),
        tiles: shuffle([...tileWords(answer), ...distractorTiles(answer, otherEnglish, 3, rand)], rand),
      })
    } else if (mode === 1) {
      out.push({
        kind: "listen",
        id: id(),
        speak: s.target,
        answers: [s.target],
        tiles: shuffle([...tileWords(s.target), ...distractorTiles(s.target, otherTarget, 3, rand)], rand),
      })
    } else {
      out.push({
        kind: "build",
        id: id(),
        prompt: primary(s.english),
        direction: "toTarget",
        answers: [s.target],
        tiles: shuffle([...tileWords(s.target), ...distractorTiles(s.target, otherTarget, 3, rand)], rand),
      })
    }
  })
  if (sentences.length) {
    const s = sentences[Math.floor(rand() * sentences.length)]
    out.push({ kind: "type", id: id(), prompt: s.target, speak: s.target, direction: "toEnglish", answers: alternatives(s.english) })
  }

  return out.slice(0, opts.size ?? 12)
}
