// First run: pick a language, a daily goal and a name.
import { useState } from "react"
import { useNavigate } from "react-router"
import { motion } from "motion/react"
import { useGame } from "../store/useGame"
import { builtInCourses } from "../data/courses"
import { cn } from "../lib/utils"
import { ChunkyButton } from "../ui/ChunkyButton"
import { Bubble, Mascot } from "../components/Mascot"

const GOALS = [
  { xp: 10, label: "Casual", time: "5 min / day" },
  { xp: 20, label: "Regular", time: "10 min / day" },
  { xp: 30, label: "Serious", time: "15 min / day" },
  { xp: 50, label: "Intense", time: "20 min / day" },
]

export function Welcome() {
  const start = useGame((s) => s.start)
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [course, setCourse] = useState("es")
  const [goal, setGoal] = useState(20)
  const [name, setName] = useState("")

  if (step === 0) {
    return (
      <div className="mx-auto flex min-h-screen max-w-[980px] flex-col items-center justify-center gap-10 px-6 py-10 md:flex-row md:gap-16">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}>
          <Mascot mood="excited" size={240} />
        </motion.div>
        <div className="flex max-w-sm flex-col items-center gap-6 text-center md:items-start md:text-left">
          <h1 className="text-5xl font-black tracking-tight text-brand">linguapop</h1>
          <p className="text-2xl font-extrabold leading-snug">Learn a language with bite-sized, playful lessons.</p>
          <p className="text-pop-muted">Free, no account, no ads. Your progress stays on this device.</p>
          <ChunkyButton block size="lg" variant="super" onClick={() => setStep(1)}>Get started</ChunkyButton>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-[640px] flex-col gap-8 px-5 py-8">
      <div className="h-3 overflow-hidden rounded-full bg-pop-line">
        <motion.div className="h-full rounded-full bg-brand" animate={{ width: `${(step / 3) * 100}%` }} />
      </div>
      <div className="flex items-end gap-3">
        <Mascot size={90} />
        <Bubble>{["", "What do you want to learn?", "How much time a day?", "What should I call you?"][step]}</Bubble>
      </div>

      {step === 1 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {builtInCourses.map((c) => (
            <button key={c.id} onClick={() => setCourse(c.id)} className={cn("flex flex-col items-center gap-2 rounded-2xl border-2 border-b-[5px] p-5 text-lg font-extrabold", course === c.id ? "border-brand/60 bg-brand-soft text-brand-dark" : "border-pop-line hover:bg-neutral-50")}>
              <span className="text-5xl">{c.flag}</span>
              {c.language}
            </button>
          ))}
        </div>
      )}
      {step === 2 && (
        <div className="flex flex-col gap-3">
          {GOALS.map((g) => (
            <button key={g.xp} onClick={() => setGoal(g.xp)} className={cn("flex justify-between rounded-2xl border-2 border-b-[5px] px-5 py-4 text-lg font-extrabold", goal === g.xp ? "border-brand/60 bg-brand-soft text-brand-dark" : "border-pop-line hover:bg-neutral-50")}>
              <span>{g.label}</span>
              <span className="font-semibold text-pop-muted">{g.time}</span>
            </button>
          ))}
        </div>
      )}
      {step === 3 && (
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (start(name, course, goal), navigate("/learn"))}
          placeholder="Your name"
          maxLength={24}
          className="rounded-2xl border-2 border-pop-line bg-neutral-50 px-5 py-4 text-xl font-bold outline-none focus:border-brand"
          aria-label="Your name"
        />
      )}

      <div className="mt-auto flex gap-3">
        <ChunkyButton variant="outline" className="text-pop-muted" onClick={() => setStep(step - 1)}>Back</ChunkyButton>
        <ChunkyButton
          block
          variant="super"
          onClick={() => {
            if (step < 3) return setStep(step + 1)
            start(name, course, goal)
            navigate("/learn")
          }}
        >
          {step < 3 ? "Continue" : "Start learning"}
        </ChunkyButton>
      </div>
    </div>
  )
}
