/** Local-date helpers. Days are "YYYY-MM-DD" strings in the learner's own timezone. */
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

export const fromKey = (k: string) => {
  const [y, m, d] = k.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export const addDays = (k: string, n: number) => {
  const d = fromKey(k)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}

export const daysBetween = (a: string, b: string) => Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 86400000)

/** Monday of the week containing the date. */
export const weekKey = (d = new Date()) => {
  const k = dayKey(d)
  const dow = (fromKey(k).getDay() + 6) % 7
  return addDays(k, -dow)
}

export const weekDays = (week: string) => Array.from({ length: 7 }, (_, i) => addDays(week, i))
