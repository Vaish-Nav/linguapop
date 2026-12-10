import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Gem, Heart, Snowflake, Zap } from "lucide-react"
import { useGame, MAX_HEARTS, MAX_FREEZES, PRICES, HEART_REFILL_MS } from "../store/useGame"
import { ChunkyButton } from "../ui/ChunkyButton"

export function Shop() {
  const s = useGame()
  const [msg, setMsg] = useState<string | null>(null)
  const [, force] = useState(0)
  useEffect(() => {
    const t = setInterval(() => force((n) => n + 1), 1000)
    return () => clearInterval(t)
  }, [])
  const nextHeart = s.hearts < MAX_HEARTS ? Math.max(0, HEART_REFILL_MS - (Date.now() - s.heartsUpdatedAt)) : 0
  const boostLeft = Math.max(0, s.boostUntil - Date.now())
  const fmt = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, "0")}`

  const buy = (item: keyof typeof PRICES, ok: string) => {
    setMsg(s.buy(item) ? ok : "Not enough gems yet. Finish lessons and quests to earn more!")
    setTimeout(() => setMsg(null), 2500)
  }

  const items = [
    {
      key: "refill" as const, icon: <Heart className="size-10 fill-pop-red text-pop-red" />, title: "Refill hearts",
      text: s.hearts >= MAX_HEARTS ? "Your hearts are full." : `Get all ${MAX_HEARTS} hearts back. Next free heart in ${fmt(nextHeart)}.`,
      disabled: s.hearts >= MAX_HEARTS, ok: "Hearts refilled!",
    },
    {
      key: "freeze" as const, icon: <Snowflake className="size-10 text-pop-blue" />, title: "Streak freeze",
      text: `Keeps your streak safe for one missed day. You have ${s.streak.freezes}/${MAX_FREEZES}.`,
      disabled: s.streak.freezes >= MAX_FREEZES, ok: "Streak freeze equipped!",
    },
    {
      key: "boost" as const, icon: <Zap className="size-10 fill-pop-yellow text-pop-yellow-dark" />, title: "Double XP",
      text: boostLeft ? `Active: ${fmt(boostLeft)} left. Buy again to add 15 minutes.` : "Earn twice the XP for the next 15 minutes.",
      disabled: false, ok: "Double XP is on!",
    },
  ]

  return (
    <div className="flex flex-col gap-6 px-4 pt-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold">Shop</h1>
        <span className="flex items-center gap-2 text-xl font-extrabold text-pop-blue"><Gem className="size-6 fill-pop-blue/30" /> {s.gems}</span>
      </div>
      <div className="flex flex-col divide-y-2 divide-pop-line rounded-2xl border-2 border-pop-line">
        {items.map((it) => (
          <div key={it.key} className="flex items-center gap-4 p-4">
            <span className="flex size-16 shrink-0 items-center justify-center">{it.icon}</span>
            <div className="flex-1">
              <p className="text-lg font-extrabold">{it.title}</p>
              <p className="text-sm font-semibold text-pop-muted">{it.text}</p>
            </div>
            <ChunkyButton size="sm" variant="outline" disabled={it.disabled} onClick={() => buy(it.key, it.ok)}>
              <Gem className="size-4" /> {PRICES[it.key]}
            </ChunkyButton>
          </div>
        ))}
      </div>
      <AnimatePresence>
        {msg && (
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status" className="rounded-2xl bg-brand-soft p-4 text-center font-bold text-brand-dark">
            {msg}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
