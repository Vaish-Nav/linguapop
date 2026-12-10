// StreakCounter — a flame and a number. When the count goes up the flame pops
// and the digits roll up into place.
import { AnimatePresence, motion } from "motion/react"
import { Flame } from "lucide-react"
import { cn } from "../lib/utils"

export interface StreakCounterProps {
  count: number
  active?: boolean
  size?: "sm" | "lg"
  className?: string
}

export function StreakCounter({ count, active = true, size = "sm", className }: StreakCounterProps) {
  const big = size === "lg"
  return (
    <div className={cn("font-pop inline-flex items-center gap-1.5 font-extrabold", big ? "text-5xl" : "text-lg", className)}>
      <motion.span
        key={count}
        initial={{ scale: 0.4, rotate: -20 }}
        animate={{ scale: [0.4, 1.35, 1], rotate: [-20, 10, 0] }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="inline-flex"
      >
        <Flame
          className={cn(big ? "size-16" : "size-6", active ? "fill-pop-orange text-pop-orange" : "fill-pop-line text-pop-line-dark")}
          strokeWidth={2.5}
        />
      </motion.span>
      <span className="relative inline-flex overflow-hidden tabular-nums">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={count}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            className={active ? "text-pop-orange" : "text-pop-muted"}
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </span>
    </div>
  )
}
