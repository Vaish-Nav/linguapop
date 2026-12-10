import { Link } from "react-router"
import { useGame, currentStandings } from "../store/useGame"
import { DAILY_QUESTS, questGoal } from "../lib/quests"
import { TIERS, rankOf } from "../lib/league"
import { PopProgressBar } from "../ui/PopProgressBar"

export function Card({ title, link, children }: { title: string; link?: { to: string; label: string }; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border-2 border-pop-line p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-extrabold">{title}</h2>
        {link && <Link to={link.to} className="text-sm font-extrabold uppercase text-pop-blue">{link.label}</Link>}
      </div>
      {children}
    </section>
  )
}

export function SidePanel() {
  const s = useGame()
  const tier = TIERS[s.league.tier]
  const rank = rankOf(currentStandings(s))
  return (
    <>
      <Card title={`${tier.name} League`} link={{ to: "/leaderboard", label: "View" }}>
        <p className="text-pop-muted">
          You're ranked <strong className="text-pop-ink">#{rank}</strong> this week. Top 3 move up.
        </p>
      </Card>
      <Card title="Daily quests" link={{ to: "/quests", label: "View all" }}>
        <div className="flex flex-col gap-4">
          {DAILY_QUESTS.slice(0, 3).map((q) => {
            const goal = questGoal(q, s)
            const v = Math.min(goal, q.value(s))
            return (
              <div key={q.id} className="flex items-center gap-3">
                <span className="text-2xl">{q.emoji}</span>
                <div className="flex-1">
                  <p className="text-sm font-bold">{q.id === "xp" ? `Earn ${goal} XP` : q.title}</p>
                  <div className="-mt-5"><PopProgressBar value={v} max={goal} tone="yellow" /></div>
                </div>
                <span className="w-10 text-right text-sm font-bold text-pop-muted">{v}/{goal}</span>
              </div>
            )
          })}
        </div>
      </Card>
    </>
  )
}
