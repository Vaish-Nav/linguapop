// LessonComplete — the end-of-lesson screen: a bouncing title and stat cards
// that drop in one by one and count up.
import { animate, motion, useMotionValue, useTransform } from "motion/react"
import { useEffect, type ReactNode } from "react"
import { Clock, Target, Zap } from "lucide-react"
import { cn } from "../lib/utils"

function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const v = useMotionValue(0)
  const text = useTransform(v, (n) => `${Math.round(n)}${suffix}`)
  useEffect(() => {
    const c = animate(v, to, { duration: 1.1, ease: "easeOut", delay: 0.5 })
    return () => c.stop()
  }, [to, v])
  return <motion.span>{text}</motion.span>
}

export interface LessonStat {
  label: string
  value: number
  suffix?: string
  tone: "yellow" | "green" | "blue"
  icon?: ReactNode
}

const tone = {
  yellow: "border-pop-yellow bg-pop-yellow text-pop-yellow-dark",
  green: "border-pop-green bg-pop-green text-pop-green-dark",
  blue: "border-pop-blue bg-pop-blue text-pop-blue-dark",
}

export interface LessonCompleteProps {
  title?: string
  stats?: LessonStat[]
  hero?: ReactNode
  className?: string
}

const defaults: LessonStat[] = [
  { label: "Total XP", value: 25, tone: "yellow", icon: <Zap className="size-5" /> },
  { label: "Accurate", value: 93, suffix: "%", tone: "green", icon: <Target className="size-5" /> },
  { label: "Minutes", value: 4, tone: "blue", icon: <Clock className="size-5" /> },
]

export function LessonComplete({ title = "Lesson complete!", stats = defaults, hero, className }: LessonCompleteProps) {
  return (
    <div className={cn("font-pop flex w-full flex-col items-center gap-6 text-center", className)}>
      {hero}
      <motion.h2
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 12 }}
        className="text-3xl font-extrabold text-pop-yellow-dark"
      >
        {title}
      </motion.h2>
      <div className="grid w-full grid-cols-3 gap-3">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ y: -30, opacity: 0, rotate: -6 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 14, delay: 0.25 + i * 0.15 }}
            className={cn("overflow-hidden rounded-2xl border-2", tone[s.tone])}
          >
            <p className="py-1 text-xs font-extrabold uppercase text-white">{s.label}</p>
            <p className="flex items-center justify-center gap-1 rounded-t-xl bg-white py-3 text-xl font-extrabold">
              {s.icon}
              <CountUp to={s.value} suffix={s.suffix} />
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
