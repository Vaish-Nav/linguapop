/** A word: target-language text, its English meaning (alternatives separated by "|"), an emoji picture. */
export interface Word {
  target: string
  english: string
  emoji?: string
}

/** A sentence: target-language text and English meaning (alternatives separated by "|"). */
export interface Sentence {
  target: string
  english: string
}

export interface LessonSpec {
  id: string
  title: string
  words: Word[]
  sentences: Sentence[]
}

export interface Unit {
  id: string
  title: string
  description: string
  color: "purple" | "blue" | "orange" | "green" | "pink"
  lessons: LessonSpec[]
}

export interface Course {
  id: string
  language: string
  flag: string
  /** BCP-47 code for text-to-speech, e.g. es-ES. */
  speech: string
  units: Unit[]
}

export type Challenge =
  | { kind: "picture"; id: string; prompt: string; answer: string; options: { text: string; emoji?: string }[] }
  | { kind: "choose"; id: string; prompt: string; speak?: string; answer: string; options: string[] }
  | { kind: "build"; id: string; prompt: string; speak?: string; direction: "toEnglish" | "toTarget"; answers: string[]; tiles: string[] }
  | { kind: "listen"; id: string; speak: string; answers: string[]; tiles: string[] }
  | { kind: "type"; id: string; prompt: string; speak?: string; direction: "toEnglish" | "toTarget"; answers: string[] }
  | { kind: "match"; id: string; pairs: { target: string; english: string }[] }
