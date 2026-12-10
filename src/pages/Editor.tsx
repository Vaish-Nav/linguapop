// Course editor: change units and lessons, add your own, preview a lesson, and
// export/import a course as JSON. Changes are saved on this device.
import { useState } from "react"
import { useNavigate } from "react-router"
import { Download, Plus, RotateCcw, Trash2, Upload } from "lucide-react"
import type { Course, LessonSpec, Unit } from "../data/types"
import { useGame } from "../store/useGame"
import { builtInCourses } from "../data/courses"
import { generateLesson } from "../lib/generate"
import { ChunkyButton } from "../ui/ChunkyButton"

const wordsToText = (l: LessonSpec) => l.words.map((w) => [w.target, w.english, w.emoji ?? ""].join(" | ").replace(/ \| $/, "")).join("\n")
const sentencesToText = (l: LessonSpec) => l.sentences.map((x) => `${x.target} | ${x.english}`).join("\n")

function parseWords(text: string) {
  return text.split("\n").map((line) => line.split(" | ").map((x) => x.trim())).filter((p) => p[0] && p[1]).map(([target, english, emoji]) => ({ target, english, emoji: emoji || undefined }))
}
function parseSentences(text: string) {
  return text.split("\n").map((line) => {
    const i = line.indexOf(" | ")
    return i < 0 ? null : { target: line.slice(0, i).trim(), english: line.slice(i + 3).trim() }
  }).filter((x): x is { target: string; english: string } => !!x && !!x.target && !!x.english)
}

export function Editor() {
  const s = useGame()
  const navigate = useNavigate()
  const [courseId, setCourseId] = useState(s.courseId)
  const original = s.courses().find((c) => c.id === courseId)!
  const [draft, setDraft] = useState<Course>(() => structuredClone(original))
  const [sel, setSel] = useState<[number, number]>([0, 0])
  const [note, setNote] = useState<string | null>(null)
  const unit = draft.units[sel[0]]
  const lesson = unit?.lessons[sel[1]]
  const custom = !!s.customCourses[courseId]

  const flash = (m: string) => { setNote(m); setTimeout(() => setNote(null), 2500) }
  const update = (fn: (c: Course) => void) => setDraft((d) => { const n = structuredClone(d); fn(n); return n })
  const switchCourse = (id: string) => {
    setCourseId(id)
    setDraft(structuredClone(s.courses().find((c) => c.id === id)!))
    setSel([0, 0])
  }

  const preview = (() => {
    try { return lesson ? generateLesson(draft, sel[0], sel[1], { seed: "preview" }) : [] } catch { return [] }
  })()

  const save = () => {
    s.saveCourse(draft)
    flash("Saved. Your changes are live on the Learn page.")
  }
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" })
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `linguapop-${draft.id}.json` })
    a.click()
  }
  const importJson = (file: File) =>
    file.text().then((t) => {
      const c = JSON.parse(t) as Course
      if (c.id !== courseId || !Array.isArray(c.units)) throw new Error()
      setDraft(c)
      setSel([0, 0])
      flash("Imported. Press Save to use it.")
    }).catch(() => flash(`That file isn't a ${original.language} course export.`))

  return (
    <div className="flex flex-col gap-5 px-4 pt-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="flex-1 text-3xl font-extrabold">Course editor</h1>
        <select value={courseId} onChange={(e) => switchCourse(e.target.value)} className="rounded-xl border-2 border-pop-line bg-white px-3 py-2 font-bold" aria-label="Course">
          {s.courses().map((c) => <option key={c.id} value={c.id}>{c.flag} {c.language}</option>)}
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        {draft.units.map((u, ui) =>
          u.lessons.map((l, li) => (
            <button key={l.id} onClick={() => setSel([ui, li])} className={`rounded-xl border-2 px-3 py-1.5 text-sm font-bold ${sel[0] === ui && sel[1] === li ? "border-brand bg-brand-soft text-brand-dark" : "border-pop-line"}`}>
              {ui + 1}.{li + 1} {l.title}
            </button>
          )),
        )}
        <button
          onClick={() => update((c) => { const u = c.units[sel[0]]; u.lessons.push({ id: `${u.id}-l${Date.now()}`, title: "New lesson", words: [], sentences: [] }); setSel([sel[0], u.lessons.length - 1]) })}
          className="flex items-center gap-1 rounded-xl border-2 border-dashed border-pop-line px-3 py-1.5 text-sm font-bold text-pop-muted"
        >
          <Plus className="size-4" /> Lesson
        </button>
        <button
          onClick={() => update((c) => { const u: Unit = { id: `${c.id}-u${Date.now()}`, title: "New unit", description: "Describe this unit.", color: "green", lessons: [{ id: `${c.id}-l${Date.now()}`, title: "New lesson", words: [], sentences: [] }] }; c.units.push(u); setSel([c.units.length - 1, 0]) })}
          className="flex items-center gap-1 rounded-xl border-2 border-dashed border-pop-line px-3 py-1.5 text-sm font-bold text-pop-muted"
        >
          <Plus className="size-4" /> Unit
        </button>
      </div>

      {unit && lesson && (
        <div className="flex flex-col gap-4 rounded-2xl border-2 border-pop-line p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm font-bold">Unit title
              <input value={unit.title} onChange={(e) => update((c) => { c.units[sel[0]].title = e.target.value })} className="rounded-xl border-2 border-pop-line px-3 py-2 text-base" />
            </label>
            <label className="flex flex-col gap-1 text-sm font-bold">Lesson title
              <input value={lesson.title} onChange={(e) => update((c) => { c.units[sel[0]].lessons[sel[1]].title = e.target.value })} className="rounded-xl border-2 border-pop-line px-3 py-2 text-base" />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-sm font-bold">
            <span>Words: one per line, <code className="font-mono text-xs">{draft.language} | English | emoji</code>. Use <code className="font-mono text-xs">a|b</code> for alternative English answers.</span>
            <textarea
              key={`w-${lesson.id}`}
              defaultValue={wordsToText(lesson)}
              onBlur={(e) => update((c) => { c.units[sel[0]].lessons[sel[1]].words = parseWords(e.target.value) })}
              rows={6}
              className="rounded-xl border-2 border-pop-line p-3 font-mono text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-bold">
            <span>Sentences: one per line, <code className="font-mono text-xs">{draft.language} | English</code></span>
            <textarea
              key={`s-${lesson.id}`}
              defaultValue={sentencesToText(lesson)}
              onBlur={(e) => update((c) => { c.units[sel[0]].lessons[sel[1]].sentences = parseSentences(e.target.value) })}
              rows={5}
              className="rounded-xl border-2 border-pop-line p-3 font-mono text-sm"
            />
          </label>
          <p className="text-sm font-bold text-pop-muted">
            This lesson makes {preview.length} exercises: {[...new Set(preview.map((c) => c.kind))].join(", ") || "none yet, add words and sentences"}.
          </p>
          <button
            onClick={() => { if (unit.lessons.length > 1) update((c) => { c.units[sel[0]].lessons.splice(sel[1], 1); setSel([sel[0], 0]) }) }}
            disabled={unit.lessons.length <= 1}
            className="flex items-center gap-2 self-start text-sm font-extrabold uppercase text-pop-red disabled:opacity-40"
          >
            <Trash2 className="size-4" /> Delete lesson
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <ChunkyButton variant="super" onClick={save}>Save</ChunkyButton>
        <ChunkyButton variant="secondary" disabled={!preview.length} onClick={() => { save(); s.setCourse(courseId); navigate(`/lesson/${courseId}/${sel[0]}/${sel[1]}`) }}>Try lesson</ChunkyButton>
        <ChunkyButton variant="outline" onClick={exportJson}><Download className="size-4" /> Export</ChunkyButton>
        <label className="inline-flex">
          <input type="file" accept="application/json" className="sr-only" onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
          <span className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl border-2 border-b-[5px] border-pop-line bg-white px-6 text-sm font-extrabold uppercase text-pop-blue"><Upload className="size-4" /> Import</span>
        </label>
        {custom && (
          <ChunkyButton variant="ghost" className="text-pop-red" onClick={() => { s.resetCourse(courseId); setDraft(structuredClone(builtInCourses.find((c) => c.id === courseId)!)); flash("Restored the original course.") }}>
            <RotateCcw className="size-4" /> Restore original
          </ChunkyButton>
        )}
      </div>
      {note && <p role="status" className="rounded-2xl bg-brand-soft p-3 text-center font-bold text-brand-dark">{note}</p>}
    </div>
  )
}
