import { useState } from "react"
import { Link } from "react-router"
import { Flame, Gem, Pencil, Trophy, Zap } from "lucide-react"
import { useGame, liveStreak } from "../store/useGame"
import { ACHIEVEMENTS } from "../lib/achievements"
import { TIERS } from "../lib/league"
import { addDays, dayKey } from "../lib/dates"
import { cn } from "../lib/utils"
import { Mascot } from "../components/Mascot"
import { ChunkyButton } from "../ui/ChunkyButton"

export function Profile() {
  const s = useGame()
  const [confirm, setConfirm] = useState(false)
  const today = dayKey()
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const max = Math.max(s.dailyGoal, ...week.map((d) => s.xpByDay[d] ?? 0))

  return (
    <div className="flex flex-col gap-6 px-4 pt-6">
      <div className="flex items-center gap-5">
        <div className="flex size-24 items-center justify-center rounded-full bg-brand-soft"><Mascot size={72} bounce={false} /></div>
        <div className="flex-1">
          <input value={s.name} onChange={(e) => s.setName(e.target.value)} aria-label="Your name" className="w-full bg-transparent text-3xl font-extrabold outline-none focus:underline" />
          <p className="font-bold text-pop-muted">Learning {s.startedCourses.map((id) => s.courses().find((c) => c.id === id)?.flag).join(" ")}</p>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-xl font-extrabold">Statistics</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: <Flame className="size-7 fill-pop-orange text-pop-orange" />, v: liveStreak(s.streak), l: "Day streak" },
            { icon: <Zap className="size-7 fill-pop-yellow text-pop-yellow-dark" />, v: s.xp, l: "Total XP" },
            { icon: <Trophy className="size-7" style={{ color: TIERS[s.league.tier].color }} />, v: TIERS[s.league.tier].name, l: "League" },
            { icon: <Gem className="size-7 fill-pop-blue/30 text-pop-blue" />, v: s.totalLessons, l: "Lessons" },
          ].map((x) => (
            <div key={x.l} className="flex items-center gap-3 rounded-2xl border-2 border-pop-line p-4">
              {x.icon}
              <div>
                <p className="text-xl font-extrabold">{x.v}</p>
                <p className="text-sm font-bold text-pop-muted">{x.l}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-extrabold">Last 7 days</h2>
        <div className="flex h-40 items-end gap-2 rounded-2xl border-2 border-pop-line p-4" role="img" aria-label="XP earned per day over the last 7 days">
          {week.map((d) => {
            const v = s.xpByDay[d] ?? 0
            return (
              <div key={d} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs font-bold text-pop-muted">{v || ""}</span>
                <div className={cn("w-full rounded-lg", v >= s.dailyGoal ? "bg-pop-green" : "bg-brand/70")} style={{ height: `${Math.max(4, (v / max) * 88)}px` }} />
                <span className="text-xs font-bold text-pop-muted">{"SMTWTFS"[new Date(d + "T12:00").getDay()]}</span>
              </div>
            )
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-extrabold">Achievements · {Object.keys(s.achievements).length}/{ACHIEVEMENTS.length}</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {ACHIEVEMENTS.map((a) => {
            const got = !!s.achievements[a.id]
            return (
              <div key={a.id} title={a.description} className={cn("flex flex-col items-center gap-1 rounded-2xl border-2 p-3 text-center", got ? "border-pop-yellow bg-yellow-50" : "border-pop-line opacity-50 grayscale")}>
                <span className="text-3xl">{a.emoji}</span>
                <span className="text-xs font-extrabold">{a.title}</span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-extrabold">Settings</h2>
        <label className="flex items-center justify-between rounded-2xl border-2 border-pop-line p-4 font-bold">
          Daily goal
          <select value={s.dailyGoal} onChange={(e) => s.setGoal(Number(e.target.value))} className="rounded-xl border-2 border-pop-line bg-white px-3 py-1.5 font-bold">
            {[10, 20, 30, 50].map((g) => <option key={g} value={g}>{g} XP</option>)}
          </select>
        </label>
        {(["sound", "speech"] as const).map((k) => (
          <label key={k} className="flex items-center justify-between rounded-2xl border-2 border-pop-line p-4 font-bold">
            {k === "sound" ? "Sound effects" : "Read words aloud automatically"}
            <input type="checkbox" checked={s.settings[k]} onChange={(e) => s.setSetting(k, e.target.checked)} className="size-6 accent-[var(--color-brand)]" />
          </label>
        ))}
        <Link to="/editor" className="flex items-center gap-3 rounded-2xl border-2 border-pop-line p-4 font-bold hover:bg-neutral-50">
          <Pencil className="size-5 text-brand" /> Course editor
          <span className="ml-auto text-sm text-pop-muted">add or change lessons</span>
        </Link>
        {confirm ? (
          <div className="flex gap-3">
            <ChunkyButton block variant="danger" onClick={() => { s.resetAll(); location.hash = "#/" }}>Yes, reset everything</ChunkyButton>
            <ChunkyButton block variant="outline" onClick={() => setConfirm(false)}>Cancel</ChunkyButton>
          </div>
        ) : (
          <button onClick={() => setConfirm(true)} className="py-2 text-sm font-extrabold uppercase text-pop-red">Reset all progress</button>
        )}
      </section>
    </div>
  )
}
