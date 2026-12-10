// PopProgressBar — a thick rounded bar that springs forward, with a glossy
// highlight strip and an optional "N in a row" combo pop above it.
import { AnimatePresence, motion } from "motion/react"
import { cn } from "../lib/utils"

export interface PopProgressBarProps {
  value: number
  max?: number
  combo?: number
  tone?: "green" | "blue" | "yellow" | "purple"
  className?: string
}

const fill = { green: "bg-pop-green", blue: "bg-pop-blue", yellow: "bg-pop-yellow", purple: "bg-pop-purple" }

export function PopProgressBar({ value, max = 100, combo = 0, tone = "green", className }: PopProgressBarProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className={cn("font-pop relative w-full pt-6", className)}>
      <AnimatePresence>
        {combo >= 2 && (
          <motion.span
            key={combo}
            initial={{ opacity: 0, y: 8, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: "spring", stiffness: 500, damping: 15 }}
            className="absolute top-0 text-xs font-extrabold uppercase text-pop-orange"
            style={{ left: `calc(${pct}% - 40px)` }}
          >
            {combo} in a row!
          </motion.span>
        )}
      </AnimatePresence>
      <div className="h-4 w-full overflow-hidden rounded-full bg-pop-line">
        <motion.div
          className={cn("relative h-full rounded-full", fill[tone])}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 140, damping: 16 }}
        >
          <span className="absolute left-2 right-2 top-[3px] h-[4px] rounded-full bg-white/35" />
        </motion.div>
      </div>
    </div>
  )
}
