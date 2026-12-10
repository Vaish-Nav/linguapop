// The lesson player: a queue of challenges, hearts, combos, feedback, retries
// for mistakes, and the end-of-lesson rewards.
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useNavigate, useParams } from "react-router"
import { AnimatePresence, motion } from "motion/react"
import confetti from "canvas-confetti"
import { Clock, Heart, Target, X, Zap } from "lucide-react"
import type { Challenge } from "../data/types"
import { useGame, PRICES, type LessonReward } from "../store/useGame"
import { generateLesson, generatePractice } from "../lib/generate"
import { grade, primary } from "../lib/text"
import { sfx } from "../lib/audio"
import { ACHIEVEMENTS } from "../lib/achievements"
import { pathNodes, reachedUnit } from "../lib/path"
import { ChallengeView } from "../components/challenges"
import { Mascot } from "../components/Mascot"
import { ChunkyButton } from "../ui/ChunkyButton"
import { PopProgressBar } from "../ui/PopProgressBar"
import { FeedbackBanner } from "../ui/FeedbackBanner"
import { LessonComplete } from "../ui/LessonComplete"
import { StreakCounter } from "../ui/StreakCounter"

type Verdict = "correct" | "typo" | "wrong"

function solutionOf(c: Challenge) {
  switch (c.kind) {
    case "picture":
    case "choose":
      return c.answer
    case "build":
    case "listen":
    case "type":
      return c.answers[0]
    case "match":
      return ""
  }
}

function gradeChallenge(c: Challenge, value: string): Verdict {
  switch (c.kind) {
    case "picture":
    case "choose":
      return value === c.answer ? "correct" : "wrong"
    case "match":
      return "correct"
    default:
      return grade(value, c.answers)
  }
}

export function Lesson({ practice = false }: { practice?: boolean }) {
  const params = useParams()
  const navigate = useNavigate()
  const s = useGame()
  const course = s.courses().find((c) => c.id === (params.courseId ?? s.courseId)) ?? s.course()
  const unit = Number(params.unit ?? 0)
  const lesson = Number(params.lesson ?? 0)
  const lessonSpec = course.units[unit]?.lessons[lesson]

  const initial = useMemo(() => {
    if (practice) return generatePractice(course, reachedUnit(pathNodes(course, s.progress[course.id])), { seed: `p-${Date.now()}` })
    if (!lessonSpec) return []
    const done = s.progress[course.id]?.[lessonSpec.id]?.completions ?? 0
    return generateLesson(course, unit, lesson, { seed: `${course.id}/${lessonSpec.id}/${done}` })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const [queue, setQueue] = useState<Challenge[]>(initial)
  const [index, setIndex] = useState(0)
  const [solved, setSolved] = useState(0)
  const [value, setValue] = useState<string | null>(null)
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [combo, setCombo] = useState(0)
  const [bestCombo, setBestCombo] = useState(0)
  const [quitting, setQuitting] = useState(false)
  const [reward, setReward] = useState<LessonReward | null>(null)
  const [step, setStep] = useState<"result" | "streak" | "achievements">("result")
  const started = useRef(Date.now())
  const seconds = useRef(0)

  const total = initial.length
  const challenge = queue[index]
  const outOfHearts = !practice && s.hearts === 0 && !reward && verdict === null

  const check = useCallback(() => {
    if (!challenge || value === null || verdict) return
    const v = gradeChallenge(challenge, value)
    setVerdict(v)
    if (v === "wrong") {
      sfx.wrong()
      setMistakes((m) => m + 1)
      setCombo(0)
      if (!practice) s.loseHeart()
      setQueue((q) => [...q, { ...challenge, id: challenge.id + "r" }])
    } else {
      if (s.settings.sound) sfx.correct()
      setSolved((n) => n + 1)
      setCombo((n) => {
        setBestCombo((b) => Math.max(b, n + 1))
        return n + 1
      })
    }
  }, [challenge, value, verdict, practice, s])

  const next = useCallback(() => {
    if (!verdict) return
    if (index + 1 >= queue.length) {
      seconds.current = Math.round((Date.now() - started.current) / 1000)
      const r = s.completeLesson({ courseId: course.id, lessonId: practice ? undefined : lessonSpec?.id, practice, total, mistakes, bestCombo, seconds: seconds.current })
      setReward(r)
      if (s.settings.sound) sfx.complete()
      confetti({ particleCount: 140, spread: 90, origin: { y: 0.4 }, colors: ["#8b5cf6", "#4cc417", "#22a7f0", "#ffc21a", "#ff6fb1"] })
      return
    }
    setIndex((i) => i + 1)
    setValue(null)
    setVerdict(null)
  }, [verdict, index, queue.length, s, course.id, practice, lessonSpec?.id, total, mistakes, bestCombo])

  // Match challenges grade themselves once every pair is found.
  useEffect(() => {
    if (challenge?.kind === "match" && value === "done" && !verdict) check()
  }, [challenge, value, verdict, check])

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || quitting || reward) return
      e.preventDefault()
      verdict ? next() : check()
    }
    window.addEventListener("keydown", h)
    return () => window.removeEventListener("keydown", h)
  }, [verdict, next, check, quitting, reward])

  if (!initial.length) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <Mascot mood="shocked" />
        <p className="text-xl font-extrabold">This lesson doesn't exist.</p>
        <ChunkyButton onClick={() => navigate("/learn")}>Back to learning</ChunkyButton>
      </div>
    )
  }

  if (reward) {
    return <Finished reward={reward} step={step} setStep={setStep} accuracy={Math.round(((total) / (total + mistakes)) * 100)} seconds={seconds.current} practice={practice} onDone={() => navigate(practice ? "/practice" : "/learn")} />
  }

  const ok = verdict === "correct" || verdict === "typo"
  return (
    <div className="mx-auto flex min-h-screen max-w-[640px] flex-col px-4">
      <header className="flex items-center gap-4 py-5">
        <button onClick={() => setQuitting(true)} aria-label="Quit lesson" className="text-pop-muted hover:text-pop-ink">
          <X className="size-7" strokeWidth={3} />
        </button>
        <div className="-mt-6 flex-1">
          <PopProgressBar value={solved} max={total} combo={combo} tone={practice ? "blue" : "green"} />
        </div>
        {practice ? (
          <span className="text-sm font-extrabold uppercase text-pop-blue">Practice</span>
        ) : (
          <span className="flex items-center gap-1 text-lg font-extrabold text-pop-red" aria-label={`${s.hearts} hearts`}>
            <motion.span key={s.hearts} animate={{ scale: [1, 0.6, 1.25, 1] }}>
              <Heart className="size-7 fill-pop-red" />
            </motion.span>
            {s.hearts}
          </span>
        )}
      </header>

      <main className="flex-1 pb-48 pt-4">
        <AnimatePresence mode="wait">
          <motion.div key={challenge.id} data-challenge={import.meta.env.DEV ? JSON.stringify(challenge) : undefined} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.2 }}>
            {challenge.id.endsWith("r") && <p className="mb-3 text-sm font-extrabold uppercase text-pop-orange">Previous mistake</p>}
            <ChallengeView c={challenge} course={course} checked={verdict === null ? null : ok ? "correct" : "wrong"} value={value} onChange={setValue} />
          </motion.div>
        </AnimatePresence>
      </main>

      {!verdict && (
        <footer className="fixed inset-x-0 bottom-0 border-t-2 border-pop-line bg-white">
          <div className="mx-auto flex max-w-[640px] items-center justify-between gap-4 px-4 py-5">
            {challenge.kind !== "match" ? (
              <ChunkyButton variant="outline" className="text-pop-muted" onClick={() => setValue("__skip__")} disabled={value !== null}>
                Skip
              </ChunkyButton>
            ) : <span />}
            <ChunkyButton disabled={value === null || challenge.kind === "match"} onClick={check} className="min-w-40">
              Check
            </ChunkyButton>
          </div>
        </footer>
      )}
      <SkipEffect value={value} check={check} />

      <FeedbackBanner
        className="fixed mx-auto max-w-[640px] sm:rounded-t-3xl"
        open={verdict !== null}
        status={ok ? "correct" : "wrong"}
        title={verdict === "typo" ? "Almost! Watch the spelling" : ok ? ["Nicely done!", "Great!", "Awesome!", "You got it!"][index % 4] : "Correct solution:"}
        solution={!ok ? primary(solutionOf(challenge)) : undefined}
        actionLabel={ok ? "Continue" : "Got it"}
        onAction={next}
      />

      <Modal open={quitting}>
        <Mascot mood="sad" size={100} />
        <p className="text-2xl font-extrabold">Wait, don't go!</p>
        <p className="text-pop-muted">You'll lose your progress if you quit now.</p>
        <ChunkyButton block variant="secondary" onClick={() => setQuitting(false)}>Keep learning</ChunkyButton>
        <ChunkyButton block variant="ghost" className="text-pop-red" onClick={() => navigate("/learn")}>End session</ChunkyButton>
      </Modal>

      <Modal open={outOfHearts}>
        <Heart className="size-20 fill-pop-line text-pop-line-dark" />
        <p className="text-2xl font-extrabold">You ran out of hearts!</p>
        <p className="text-pop-muted">Hearts refill one every 30 minutes. Practice earns a heart, or refill now.</p>
        <ChunkyButton block variant="secondary" onClick={() => navigate("/review")}>Practice to earn hearts</ChunkyButton>
        <ChunkyButton block variant="super" disabled={s.gems < PRICES.refill} onClick={() => s.buy("refill")}>
          Refill for {PRICES.refill} gems
        </ChunkyButton>
        <ChunkyButton block variant="ghost" className="text-pop-muted" onClick={() => navigate("/learn")}>No thanks</ChunkyButton>
      </Modal>
    </div>
  )
}

/** "Skip" submits an empty answer so it counts as a mistake and is retried later. */
function SkipEffect({ value, check }: { value: string | null; check: () => void }) {
  useEffect(() => {
    if (value === "__skip__") check()
  }, [value, check])
  return null
}

function Modal({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            role="dialog"
            aria-modal
            initial={{ y: 60, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 60 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="flex w-full max-w-md flex-col items-center gap-3 rounded-t-3xl bg-white p-6 pb-8 text-center sm:rounded-3xl"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Finished({ reward, step, setStep, accuracy, seconds, practice, onDone }: {
  reward: LessonReward; step: "result" | "streak" | "achievements"; setStep: (s: "result" | "streak" | "achievements") => void
  accuracy: number; seconds: number; practice: boolean; onDone: () => void
}) {
  const unlocked = ACHIEVEMENTS.filter((a) => reward.newAchievements.includes(a.id))
  const advance = () => {
    if (step === "result" && reward.streakExtended) return setStep("streak")
    if (step !== "achievements" && unlocked.length) return setStep("achievements")
    onDone()
  }
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Enter" && advance()
    window.addEventListener("keydown", h)
    return () => window.removeEventListener("keydown", h)
  })
  return (
    <div className="mx-auto flex min-h-screen max-w-[560px] flex-col items-center justify-center gap-8 px-6 py-10 text-center">
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex w-full flex-col items-center gap-6">
          {step === "result" && (
            <LessonComplete
              title={practice ? "Practice complete!" : accuracy === 100 ? "Perfect lesson!" : "Lesson complete!"}
              hero={<Mascot mood="excited" size={150} />}
              stats={[
                { label: "Total XP", value: reward.xp, tone: "yellow", icon: <Zap className="size-5" /> },
                { label: "Accurate", value: accuracy, suffix: "%", tone: "green", icon: <Target className="size-5" /> },
                { label: seconds >= 60 ? "Minutes" : "Seconds", value: seconds >= 60 ? Math.round(seconds / 60) : seconds, tone: "blue", icon: <Clock className="size-5" /> },
              ]}
            />
          )}
          {step === "streak" && (
            <>
              <StreakCounter count={reward.streak} size="lg" />
              <p className="text-3xl font-extrabold text-pop-orange">day streak!</p>
              <p className="max-w-xs text-pop-muted">
                {reward.streak === 1 ? "You started a streak. Come back tomorrow to keep it going!" : "You're on fire. Practice every day to keep it growing."}
              </p>
            </>
          )}
          {step === "achievements" && (
            <>
              <p className="text-3xl font-extrabold text-brand">Achievement unlocked!</p>
              <div className="flex w-full flex-col gap-3">
                {unlocked.map((a, i) => (
                  <motion.div key={a.id} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.15 * i, type: "spring", stiffness: 400, damping: 14 }} className="flex items-center gap-4 rounded-2xl border-2 border-pop-line p-4 text-left">
                    <span className="text-4xl">{a.emoji}</span>
                    <span>
                      <span className="block text-lg font-extrabold">{a.title}</span>
                      <span className="block text-pop-muted">{a.description}</span>
                    </span>
                  </motion.div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <p className="text-sm font-bold text-pop-blue">+{reward.gems} gems{!practice ? "" : " · +1 heart"}</p>
      <ChunkyButton block size="lg" onClick={advance}>Continue</ChunkyButton>
    </div>
  )
}

