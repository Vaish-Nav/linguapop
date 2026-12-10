import type { Course } from "../data/types"
import type { LessonRecord } from "../store/useGame"

export type NodeState = "done" | "current" | "locked"

export interface PathNode { unit: number; lesson: number; id: string; title: string; state: NodeState; record?: LessonRecord }

/** Lessons unlock in order: everything done, then the next one is current, the rest locked. */
export function pathNodes(course: Course, progress: Record<string, LessonRecord> = {}): PathNode[][] {
  let foundCurrent = false
  return course.units.map((u, ui) =>
    u.lessons.map((l, li) => {
      const record = progress[l.id]
      let state: NodeState = "locked"
      if (record?.completions) state = "done"
      else if (!foundCurrent) {
        state = "current"
        foundCurrent = true
      }
      return { unit: ui, lesson: li, id: l.id, title: l.title, state, record }
    }),
  )
}

/** Highest unit index the learner has reached (for practice). */
export function reachedUnit(nodes: PathNode[][]) {
  let last = 0
  nodes.forEach((u, i) => {
    if (u.some((n) => n.state !== "locked")) last = i
  })
  return last
}
