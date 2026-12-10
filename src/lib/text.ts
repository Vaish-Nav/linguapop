// Answer checking: forgiving about case, punctuation, extra spaces and (when typing) accents.

const PUNCT = /[.,!?¿¡;:"“”'’()।…-]/g

export function normalize(s: string, { accents = true } = {}) {
  let out = s.toLowerCase().replace(PUNCT, " ").replace(/\s+/g, " ").trim()
  if (!accents) out = out.normalize("NFD").replace(/[̀-ͯ]/g, "")
  return out
}

/** "Hello|Hi" -> ["Hello", "Hi"] */
export const alternatives = (s: string) => s.split("|").map((x) => x.trim()).filter(Boolean)

/** The first alternative is the one shown to learners. */
export const primary = (s: string) => alternatives(s)[0] ?? s

export const tokens = (s: string) => normalize(s).split(" ").filter(Boolean)

export type Verdict = "correct" | "typo" | "wrong"

/** Grades an answer against accepted answers. "typo" = right apart from accents or one small slip. */
export function grade(given: string, answers: string[]): Verdict {
  const g = normalize(given)
  if (!g) return "wrong"
  if (answers.some((a) => normalize(a) === g)) return "correct"
  const ga = normalize(given, { accents: false })
  if (answers.some((a) => normalize(a, { accents: false }) === ga)) return "typo"
  if (answers.some((a) => ga.length > 4 && distance(normalize(a, { accents: false }), ga) <= 1)) return "typo"
  return "wrong"
}

function distance(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return dp[a.length][b.length]
}
