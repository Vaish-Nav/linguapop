// Hearts — lives left. Losing one makes the heart crack, drop and fade.
import { AnimatePresence, motion } from "motion/react"
import { Heart } from "lucide-react"
import { cn } from "../lib/utils"

export interface HeartsProps {
  value: number
  max?: number
  /** "row" shows every heart; "compact" shows one heart and a number. */
  layout?: "row" | "compact"
  className?: string
}

export function Hearts({ value, max = 5, layout = "row", className }: HeartsProps) {
  if (layout === "compact") {
    return (
      <div className={cn("font-pop inline-flex items-center gap-1.5 text-lg font-extrabold text-pop-red", className)}>
        <motion.span key={value} animate={{ scale: [1, 0.7, 1.2, 1] }} transition={{ duration: 0.45 }}>
          <Heart className="size-6 fill-pop-red" />
        </motion.span>
        {value}
      </div>
    )
  }
  return (
    <div className={cn("inline-flex gap-1.5", className)}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className="relative size-8">
          <Heart className="absolute inset-0 size-8 fill-pop-line text-pop-line" />
          <AnimatePresence>
            {i < value && (
              <motion.span
                className="absolute inset-0"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ y: 24, rotate: 25, opacity: 0, scale: 0.6 }}
                transition={{ type: "spring", stiffness: 500, damping: 18 }}
              >
                <Heart className="size-8 fill-pop-red text-pop-red-dark" />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      ))}
    </div>
  )
}
