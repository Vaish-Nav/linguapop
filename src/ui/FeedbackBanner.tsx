// FeedbackBanner — the panel that slides up from the bottom after an answer is
// checked: green for correct, red with the right solution for wrong.
import { AnimatePresence, motion } from "motion/react"
import { CircleCheck, CircleX } from "lucide-react"
import { cn } from "../lib/utils"
import { ChunkyButton } from "./ChunkyButton"

export interface FeedbackBannerProps {
  open: boolean
  status: "correct" | "wrong"
  title?: string
  solution?: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export function FeedbackBanner({ open, status, title, solution, actionLabel = "Continue", onAction, className }: FeedbackBannerProps) {
  const ok = status === "correct"
  const Icon = ok ? CircleCheck : CircleX
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className={cn(
            "font-pop absolute inset-x-0 bottom-0 z-20 flex flex-col gap-4 p-5 pb-8",
            ok ? "bg-pop-green-soft text-pop-green-dark" : "bg-pop-red-soft text-pop-red-dark",
            className,
          )}
        >
          <div className="flex items-center gap-3">
            <motion.span initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 14, delay: 0.1 }}>
              <Icon className="size-9 fill-white" strokeWidth={2.5} />
            </motion.span>
            <p className="text-2xl font-extrabold">{title ?? (ok ? "Nicely done!" : "Correct solution:")}</p>
          </div>
          {!ok && solution && <p className="-mt-2 text-lg font-semibold">{solution}</p>}
          <ChunkyButton block size="lg" variant={ok ? "primary" : "danger"} onClick={onAction}>
            {actionLabel}
          </ChunkyButton>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
