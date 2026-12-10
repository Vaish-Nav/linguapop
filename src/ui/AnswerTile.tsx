// AnswerTile — a multiple-choice tile with idle, selected, correct and wrong
// states. Wrong answers wiggle; correct ones pop.
import { motion } from "motion/react"
import type { ReactNode } from "react"
import { cn } from "../lib/utils"

export type AnswerState = "idle" | "selected" | "correct" | "wrong" | "disabled"

export interface AnswerTileProps {
  children: ReactNode
  state?: AnswerState
  shortcut?: string | number
  image?: ReactNode
  onClick?: () => void
  className?: string
}

const styles: Record<AnswerState, string> = {
  idle: "border-pop-line bg-white text-pop-ink hover:bg-neutral-50",
  selected: "border-pop-blue/60 bg-pop-blue-soft text-pop-blue-dark",
  correct: "border-pop-green bg-pop-green-soft text-pop-green-dark",
  wrong: "border-pop-red bg-pop-red-soft text-pop-red-dark",
  disabled: "border-pop-line bg-white text-pop-line-dark",
}

export function AnswerTile({ children, state = "idle", shortcut, image, onClick, className }: AnswerTileProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={state === "disabled"}
      whileTap={{ y: 3 }}
      animate={
        state === "wrong" ? { x: [0, -8, 8, -5, 5, 0] } : state === "correct" ? { scale: [1, 1.06, 1] } : { x: 0, scale: 1 }
      }
      transition={{ duration: 0.4 }}
      className={cn(
        "font-pop flex w-full items-center gap-3 rounded-2xl border-2 border-b-[5px] px-4 py-3 text-left text-lg font-bold transition-colors",
        styles[state],
        className,
      )}
    >
      {image}
      {shortcut !== undefined && (
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border-2 border-current/30 text-sm opacity-70">{shortcut}</span>
      )}
      <span className="flex-1">{children}</span>
    </motion.button>
  )
}
