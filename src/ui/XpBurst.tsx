// XpBurst — "+10 XP" pops out of an element, floats up and fades, with an
// optional confetti burst from the same spot.
import { AnimatePresence, motion } from "motion/react"
import confetti from "canvas-confetti"
import { useCallback, useRef, useState, type ReactNode } from "react"
import { cn } from "../lib/utils"

interface Pop { id: number; amount: number }

export interface XpBurstProps {
  children: (fire: (amount?: number) => void) => ReactNode
  confettiOnFire?: boolean
  className?: string
}

export function XpBurst({ children, confettiOnFire = true, className }: XpBurstProps) {
  const [pops, setPops] = useState<Pop[]>([])
  const ref = useRef<HTMLDivElement>(null)
  const fire = useCallback(
    (amount = 10) => {
      const id = Date.now() + Math.random()
      setPops((p) => [...p, { id, amount }])
      setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), 1300)
      if (confettiOnFire && ref.current) {
        const r = ref.current.getBoundingClientRect()
        confetti({
          particleCount: 50,
          spread: 70,
          startVelocity: 32,
          scalar: 0.9,
          origin: { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight },
          colors: ["#4cc417", "#22a7f0", "#ffc21a", "#ff4b5c", "#9b6bff"],
        })
      }
    },
    [confettiOnFire],
  )
  return (
    <div ref={ref} className={cn("relative inline-flex", className)}>
      {children(fire)}
      <AnimatePresence>
        {pops.map((p) => (
          <motion.span
            key={p.id}
            initial={{ opacity: 0, y: 0, scale: 0.5 }}
            animate={{ opacity: [0, 1, 1, 0], y: -70, scale: [0.5, 1.25, 1, 1] }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="font-pop pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap text-2xl font-extrabold text-pop-yellow [text-shadow:0_2px_0_#e39d00]"
          >
            +{p.amount} XP
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  )
}
