// Pip, LinguaPop's mascot: a speech bubble with feelings (react-kawaii, MIT).
import { motion } from "motion/react"
import { SpeechBubble } from "react-kawaii"

export type Mood = "happy" | "excited" | "blissful" | "sad" | "shocked" | "lovestruck" | "ko"

export function Mascot({ mood = "happy", size = 96, bounce = true }: { mood?: Mood; size?: number; bounce?: boolean }) {
  return (
    <motion.div
      key={mood}
      initial={{ scale: 0.85 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 12 }}
      className="inline-flex"
    >
      <motion.div
        animate={bounce ? { y: [0, -5, 0] } : undefined}
        transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
      >
        <SpeechBubble size={size} mood={mood} color="#9b6dff" />
      </motion.div>
    </motion.div>
  )
}

export function Bubble({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-2xl border-2 border-pop-line bg-white px-4 py-3 text-lg font-bold ${className}`}>
      <span className="absolute -left-[9px] bottom-5 size-4 rotate-45 border-b-2 border-l-2 border-pop-line bg-white" />
      {children}
    </div>
  )
}
