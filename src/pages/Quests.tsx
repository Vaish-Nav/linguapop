import { Gem } from "lucide-react"
import { useGame } from "../store/useGame"
import { DAILY_QUESTS, questGoal } from "../lib/quests"
import { PopProgressBar } from "../ui/PopProgressBar"
import { ChunkyButton } from "../ui/ChunkyButton"
import { XpBurst } from "../ui/XpBurst"
import { Bubble, Mascot } from "../components/Mascot"

export function Quests() {
  const s = useGame()
  const hours = 24 - new Date().getHours()
  return (
    <div className="flex flex-col gap-6 px-4 pt-6">
      <div className="flex items-end gap-3 rounded-2xl bg-brand p-5 text-white">
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold">Daily quests</h1>
          <p className="font-bold opacity-90">New quests in {hours} hour{hours === 1 ? "" : "s"}</p>
        </div>
        <Mascot mood="lovestruck" size={90} />
      </div>
      <div className="flex flex-col divide-y-2 divide-pop-line rounded-2xl border-2 border-pop-line">
        {DAILY_QUESTS.map((q) => {
          const goal = questGoal(q, s)
          const v = Math.min(goal, q.value(s))
          const claimed = s.today.claimed.includes(q.id)
          return (
            <div key={q.id} className="flex items-center gap-4 p-4">
              <span className="text-3xl">{q.emoji}</span>
              <div className="flex-1">
                <p className="font-extrabold">{q.id === "xp" ? `Earn ${goal} XP` : q.title}</p>
                <div className="-mt-5"><PopProgressBar value={v} max={goal} tone="yellow" /></div>
                <p className="mt-1 text-sm font-bold text-pop-muted">{v} / {goal}</p>
              </div>
              {claimed ? (
                <span className="text-sm font-extrabold uppercase text-pop-muted">Claimed</span>
              ) : (
                <XpBurst>
                  {(fire) => (
                    <ChunkyButton size="sm" variant="gold" disabled={v < goal} onClick={() => { s.claimQuest(q.id, q.gems); fire(q.gems) }}>
                      <Gem className="size-4" /> {q.gems}
                    </ChunkyButton>
                  )}
                </XpBurst>
              )}
            </div>
          )
        })}
      </div>
      <div className="flex items-end gap-3">
        <Mascot size={70} />
        <Bubble className="text-base">Finish quests to earn gems, then spend them in the shop.</Bubble>
      </div>
    </div>
  )
}
