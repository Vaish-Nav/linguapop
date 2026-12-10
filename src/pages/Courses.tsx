import { useNavigate } from "react-router"
import { Check } from "lucide-react"
import { useGame } from "../store/useGame"
import { cn } from "../lib/utils"

export function Courses() {
  const s = useGame()
  const navigate = useNavigate()
  return (
    <div className="flex flex-col gap-6 px-4 pt-6">
      <h1 className="text-3xl font-extrabold">Language courses</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {s.courses().map((c) => {
          const lessons = c.units.flatMap((u) => u.lessons)
          const done = lessons.filter((l) => s.progress[c.id]?.[l.id]?.completions).length
          const active = c.id === s.courseId
          return (
            <button
              key={c.id}
              onClick={() => (s.setCourse(c.id), navigate("/learn"))}
              className={cn("relative flex flex-col items-center gap-2 rounded-2xl border-2 border-b-[5px] p-5", active ? "border-brand/60 bg-brand-soft" : "border-pop-line hover:bg-neutral-50")}
            >
              {active && <Check className="absolute right-3 top-3 size-6 rounded-full bg-brand p-1 text-white" />}
              <span className="text-6xl">{c.flag}</span>
              <span className="text-lg font-extrabold">{c.language}</span>
              <span className="text-sm font-bold text-pop-muted">{done}/{lessons.length} lessons</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
