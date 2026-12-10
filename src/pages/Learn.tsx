import { useState } from "react"
import { useNavigate } from "react-router"
import { AnimatePresence, motion } from "motion/react"
import { BookOpen, Check, Crown, Lock, Star, Volume2 } from "lucide-react"
import { useGame } from "../store/useGame"
import { pathNodes, type PathNode } from "../lib/path"
import { cn } from "../lib/utils"
import { primary } from "../lib/text"
import { speak } from "../lib/audio"
import { ChunkyButton } from "../ui/ChunkyButton"
import { Mascot } from "../components/Mascot"

const UNIT_COLORS = {
  purple: { bg: "bg-brand", border: "border-brand-dark", text: "text-brand", soft: "bg-brand-soft" },
  blue: { bg: "bg-pop-blue", border: "border-pop-blue-dark", text: "text-pop-blue", soft: "bg-pop-blue-soft" },
  orange: { bg: "bg-pop-orange", border: "border-pop-orange-dark", text: "text-pop-orange", soft: "bg-orange-50" },
  green: { bg: "bg-pop-green", border: "border-pop-green-dark", text: "text-pop-green", soft: "bg-pop-green-soft" },
  pink: { bg: "bg-pop-pink", border: "border-pop-pink-dark", text: "text-pop-pink", soft: "bg-pink-50" },
}
const SWING = [0, 1, 1.5, 1, 0, -1, -1.5, -1]

export function Learn() {
  const s = useGame()
  const course = s.course()
  const nodes = pathNodes(course, s.progress[course.id])
  const [open, setOpen] = useState<string | null>(null)
  const [guide, setGuide] = useState<string | null>(null)
  const navigate = useNavigate()

  return (
    <div className="flex flex-col gap-10 px-4 pt-6">
      {course.units.map((unit, ui) => {
        const c = UNIT_COLORS[unit.color]
        const done = nodes[ui].filter((n) => n.state === "done").length
        return (
          <section key={unit.id} aria-label={`Unit ${ui + 1}: ${unit.title}`}>
            <div className={cn("flex items-center justify-between gap-3 rounded-2xl border-b-[5px] p-4 text-white", c.bg, c.border)}>
              <div>
                <p className="text-sm font-extrabold uppercase opacity-80">Unit {ui + 1} · {done}/{unit.lessons.length}</p>
                <h2 className="text-xl font-extrabold">{unit.title}</h2>
                <p className="text-sm font-semibold opacity-90">{unit.description}</p>
              </div>
              <button
                onClick={() => setGuide(guide === unit.id ? null : unit.id)}
                className={cn("flex shrink-0 items-center gap-2 rounded-xl border-2 border-white/40 px-3 py-2 text-sm font-extrabold uppercase", guide === unit.id && "bg-white/20")}
                aria-expanded={guide === unit.id}
              >
                <BookOpen className="size-5" /> <span className="hidden sm:inline">Guide</span>
              </button>
            </div>

            <AnimatePresence>
              {guide === unit.id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="mt-3 grid gap-2 rounded-2xl border-2 border-pop-line p-4 sm:grid-cols-2">
                    {unit.lessons.flatMap((l) => [...l.words, ...l.sentences]).map((w) => (
                      <button key={w.target} onClick={() => speak(w.target, course.speech)} className="flex items-center gap-3 rounded-xl p-2 text-left hover:bg-neutral-50">
                        <Volume2 className={cn("size-5 shrink-0", c.text)} />
                        <span>
                          <span className="block font-bold">{w.target}</span>
                          <span className="block text-sm text-pop-muted">{primary(w.english)}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative flex flex-col items-center gap-6 py-8">
              {nodes[ui].map((node, i) => (
                <LessonNode
                  key={node.id}
                  node={node}
                  x={SWING[i % SWING.length] * 52}
                  last={i === nodes[ui].length - 1}
                  color={c}
                  total={unit.lessons.length}
                  open={open === node.id}
                  onToggle={() => setOpen(open === node.id ? null : node.id)}
                  onStart={() => navigate(`/lesson/${course.id}/${node.unit}/${node.lesson}`)}
                />
              ))}
              {ui === 0 && (
                <div className="pointer-events-none absolute right-2 top-16 hidden sm:block">
                  <Mascot mood={done === unit.lessons.length ? "excited" : "happy"} size={110} />
                </div>
              )}
            </div>
          </section>
        )
      })}
      <p className="pb-6 text-center text-sm font-bold text-pop-muted">More units coming soon. Add your own in the course editor.</p>
    </div>
  )
}

function LessonNode({ node, x, last, color, total, open, onToggle, onStart }: {
  node: PathNode; x: number; last: boolean; color: (typeof UNIT_COLORS)["purple"]; total: number; open: boolean; onToggle: () => void; onStart: () => void
}) {
  const current = node.state === "current"
  const Icon = last ? Crown : node.state === "done" ? Check : node.state === "locked" ? Lock : Star
  return (
    <div className={cn("relative flex flex-col items-center", current && "mt-8")} style={{ transform: `translateX(${x}px)` }}>
      {current && !open && (
        <motion.div
          className={cn("absolute -top-11 z-10 whitespace-nowrap rounded-xl border-2 border-pop-line bg-white px-3 py-1.5 text-sm font-extrabold uppercase", color.text)}
          animate={{ y: [0, -5, 0] }}
          transition={{ repeat: Infinity, duration: 1.4 }}
        >
          Start
          <span className="absolute -bottom-[7px] left-1/2 size-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-pop-line bg-white" />
        </motion.div>
      )}
      <motion.button
        onClick={onToggle}
        whileTap={{ scale: 0.92, y: 4 }}
        aria-label={`${node.title}${node.state === "locked" ? " (locked)" : node.state === "done" ? " (completed)" : ""}`}
        className={cn(
          "relative flex size-[72px] items-center justify-center rounded-full border-b-[7px] text-white",
          node.state === "done" && "border-pop-yellow-dark bg-pop-yellow",
          current && cn(color.bg, color.border),
          node.state === "locked" && "border-pop-line-dark bg-pop-line text-pop-muted",
        )}
      >
        {current && (
          <motion.span className="absolute inset-[-9px] rounded-full border-[6px] border-current opacity-20" animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1.8 }} />
        )}
        <Icon className="size-8" strokeWidth={3} />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            className={cn("absolute top-[88px] z-20 w-64 rounded-2xl p-4", node.state === "locked" ? "border-2 border-pop-line bg-white" : cn(color.bg, "text-white"))}
          >
            <p className="text-lg font-extrabold">{node.title}</p>
            <p className="mb-3 text-sm font-bold opacity-80">
              {node.state === "locked" ? "Finish the lessons before this to unlock it." : `Lesson ${node.lesson + 1} of ${total}`}
              {node.record && ` · best ${node.record.bestAccuracy}%`}
            </p>
            {node.state !== "locked" && (
              <ChunkyButton block variant="outline" className={color.text} onClick={onStart}>
                {node.state === "done" ? "Practice again +10 XP" : "Start +10 XP"}
              </ChunkyButton>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
