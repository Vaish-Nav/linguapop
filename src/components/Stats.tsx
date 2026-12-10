import { Gem, Heart, Zap } from "lucide-react"
import { Link } from "react-router"
import { useGame, liveStreak, MAX_HEARTS } from "../store/useGame"
import { StreakCounter } from "../ui/StreakCounter"
import { dayKey } from "../lib/dates"

export function Stats() {
  const s = useGame()
  const course = s.course()
  const boosted = s.boostUntil > Date.now()
  return (
    <div className="flex items-center justify-between gap-2 text-[15px] font-extrabold">
      <Link to="/courses" className="flex items-center gap-1.5 rounded-xl px-2 py-1 hover:bg-neutral-100" aria-label={`Course: ${course.language}. Change course`}>
        <span className="text-2xl">{course.flag}</span>
      </Link>
      <Link to="/profile" className="rounded-xl px-2 py-1 hover:bg-neutral-100" aria-label="Streak">
        <StreakCounter count={liveStreak(s.streak)} active={s.streak.last === dayKey()} />
      </Link>
      <Link to="/shop" className="flex items-center gap-1 rounded-xl px-2 py-1 text-pop-blue hover:bg-neutral-100" aria-label={`${s.gems} gems`}>
        <Gem className="size-5 fill-pop-blue/30" strokeWidth={2.5} /> {s.gems}
      </Link>
      <Link to="/shop" className="flex items-center gap-1 rounded-xl px-2 py-1 text-pop-red hover:bg-neutral-100" aria-label={`${s.hearts} of ${MAX_HEARTS} hearts`}>
        <Heart className="size-5 fill-pop-red" /> {s.hearts}
      </Link>
      {boosted && (
        <span className="flex items-center gap-1 rounded-xl bg-pop-yellow/20 px-2 py-1 text-pop-yellow-dark" title="Double XP active">
          <Zap className="size-4 fill-pop-yellow" /> 2×
        </span>
      )}
    </div>
  )
}
