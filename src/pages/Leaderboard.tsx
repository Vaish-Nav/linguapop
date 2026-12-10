import { useEffect } from "react"
import { motion } from "motion/react"
import { Shield } from "lucide-react"
import { useGame, currentStandings } from "../store/useGame"
import { TIERS, PROMOTE, DEMOTE_FROM, rankOf } from "../lib/league"
import { addDays, dayKey, daysBetween } from "../lib/dates"
import { cn } from "../lib/utils"

export function Leaderboard() {
  const s = useGame()
  const list = currentStandings(s)
  const rank = rankOf(list)
  const daysLeft = Math.max(0, daysBetween(dayKey(), addDays(s.league.week, 7)))
  const last = s.league.last

  useEffect(() => {
    if (last && !last.seen) useGame.setState({ league: { ...s.league, last: { ...last, seen: true } } })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col gap-5 px-4 pt-6">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TIERS.map((t, i) => (
          <Shield
            key={t.name}
            className={cn("size-12 shrink-0", i === s.league.tier ? "scale-110" : "opacity-30")}
            style={{ color: t.color, fill: i <= s.league.tier ? t.color : "transparent" }}
            aria-label={t.name}
          />
        ))}
      </div>
      <div className="text-center">
        <h1 className="text-3xl font-extrabold">{TIERS[s.league.tier].name} League</h1>
        <p className="font-bold text-pop-muted">Top {PROMOTE} advance to the next league · {daysLeft} day{daysLeft === 1 ? "" : "s"} left</p>
        {last && (
          <p className="mt-2 rounded-xl bg-brand-soft px-3 py-2 text-sm font-bold text-brand-dark">
            Last week you finished #{last.rank}
            {last.to > last.from ? ` and moved up to ${TIERS[last.to].name}!` : last.to < last.from ? ` and moved down to ${TIERS[last.to].name}.` : "."}
          </p>
        )}
      </div>
      <ol className="flex flex-col">
        {list.map((r, i) => (
          <motion.li
            key={r.id}
            layout
            className={cn(
              "flex items-center gap-4 rounded-2xl px-3 py-2.5",
              r.you && "bg-brand-soft",
              i + 1 === PROMOTE && "mb-3 border-b-2 border-dashed border-pop-green pb-4",
              i + 1 === DEMOTE_FROM - 1 && "mb-3 border-b-2 border-dashed border-pop-red pb-4",
            )}
          >
            <span className={cn("w-7 text-center text-lg font-extrabold", i < PROMOTE ? "text-pop-green" : i + 1 >= DEMOTE_FROM ? "text-pop-red" : "text-pop-muted")}>{i + 1}</span>
            <span className="flex size-11 items-center justify-center rounded-full bg-neutral-100 text-2xl">{r.avatar}</span>
            <span className={cn("flex-1 font-bold", r.you && "text-brand-dark")}>{r.you ? `${r.name} (you)` : r.name}</span>
            <span className="font-bold text-pop-muted">{r.xp} XP</span>
          </motion.li>
        ))}
      </ol>
      <p className="pb-4 text-center text-xs font-semibold text-pop-muted">
        You're #{rank}. Rivals are practice opponents simulated on your device, so the league works offline with no account.
      </p>
    </div>
  )
}
