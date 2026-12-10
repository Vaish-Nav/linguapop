// The six challenge types. Each one reports the learner's current answer through
// onChange; the lesson player grades it when they press Check.
import { useEffect, useMemo, useState } from "react"
import { motion } from "motion/react"
import { Snail, Volume2 } from "lucide-react"
import type { Challenge, Course } from "../data/types"
import { cn } from "../lib/utils"
import { sfx, speak } from "../lib/audio"
import { useGame } from "../store/useGame"
import { rng, shuffle } from "../lib/random"
import { AnswerTile, type AnswerState } from "../ui/AnswerTile"
import { WordBank } from "../ui/WordBank"
import { Bubble, Mascot } from "./Mascot"

export interface ChallengeProps<K extends Challenge["kind"]> {
  c: Extract<Challenge, { kind: K }>
  course: Course
  /** null while answering; the verdict after Check. */
  checked: null | "correct" | "wrong"
  value: string | null
  onChange: (value: string | null) => void
}

const Title = ({ children }: { children: React.ReactNode }) => <h1 className="text-2xl font-extrabold sm:text-3xl">{children}</h1>

function useNumberKeys(count: number, onPick: (i: number) => void, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "TEXTAREA" || (e.target as HTMLElement)?.tagName === "INPUT") return
      const n = Number(e.key)
      if (n >= 1 && n <= count) onPick(n - 1)
    }
    window.addEventListener("keydown", h)
    return () => window.removeEventListener("keydown", h)
  }, [count, onPick, enabled])
}

export function SpeakButton({ text, course, slow, big }: { text: string; course: Course; slow?: boolean; big?: boolean }) {
  const Icon = slow ? Snail : Volume2
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9, y: 3 }}
      onClick={() => speak(text, course.speech, slow)}
      aria-label={slow ? "Play slowly" : "Play audio"}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-2xl border-b-[5px] border-pop-blue-dark bg-pop-blue text-white",
        big ? (slow ? "size-20" : "size-28") : "size-11 rounded-xl border-b-4",
      )}
    >
      <Icon className={big ? (slow ? "size-9" : "size-12") : "size-6"} strokeWidth={2.4} />
    </motion.button>
  )
}

function useAutoSpeak(text: string | undefined, course: Course, id: string) {
  const enabled = useGame((s) => s.settings.speech)
  useEffect(() => {
    if (text && enabled) {
      const t = setTimeout(() => speak(text, course.speech), 250)
      return () => clearTimeout(t)
    }
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps
}

const tileState = (checked: ChallengeProps<"choose">["checked"], selected: boolean, isAnswer: boolean): AnswerState => {
  if (!checked) return selected ? "selected" : "idle"
  if (isAnswer) return "correct"
  return selected ? "wrong" : "disabled"
}

export function PictureChallenge({ c, checked, value, onChange }: ChallengeProps<"picture">) {
  useNumberKeys(c.options.length, (i) => onChange(c.options[i].text), !checked)
  return (
    <div className="flex flex-col gap-6">
      <Title>{c.prompt}</Title>
      <div className="grid grid-cols-2 gap-3">
        {c.options.map((o, i) => {
          const state = tileState(checked, value === o.text, o.text === c.answer)
          return (
            <motion.button
              key={o.text}
              type="button"
              onClick={() => !checked && (sfx.tap(), onChange(o.text))}
              whileTap={{ y: 3 }}
              animate={state === "wrong" ? { x: [0, -8, 8, -5, 5, 0] } : state === "correct" ? { scale: [1, 1.05, 1] } : {}}
              className={cn(
                "flex flex-col items-center gap-3 rounded-2xl border-2 border-b-[5px] p-4 transition-colors",
                state === "idle" && "border-pop-line hover:bg-neutral-50",
                state === "selected" && "border-pop-blue/60 bg-pop-blue-soft text-pop-blue-dark",
                state === "correct" && "border-pop-green bg-pop-green-soft text-pop-green-dark",
                state === "wrong" && "border-pop-red bg-pop-red-soft text-pop-red-dark",
                state === "disabled" && "border-pop-line opacity-50",
              )}
            >
              <span className="text-6xl sm:text-7xl" aria-hidden>{o.emoji}</span>
              <span className="flex w-full items-center justify-between text-lg font-bold">
                {o.text}
                <span className="rounded-lg border-2 border-current/25 px-2 text-sm opacity-60">{i + 1}</span>
              </span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

export function ChooseChallenge({ c, course, checked, value, onChange }: ChallengeProps<"choose">) {
  useAutoSpeak(c.speak, course, c.id)
  useNumberKeys(c.options.length, (i) => onChange(c.options[i]), !checked)
  return (
    <div className="flex flex-col gap-6">
      <Title>What does this mean?</Title>
      <div className="flex items-end gap-3">
        <Mascot size={84} />
        <Bubble className="flex items-center gap-3">
          {c.speak && <SpeakButton text={c.speak} course={course} />}
          {c.prompt}
        </Bubble>
      </div>
      <div className="flex flex-col gap-3">
        {c.options.map((o, i) => (
          <AnswerTile key={o} shortcut={i + 1} state={tileState(checked, value === o, o === c.answer)} onClick={() => !checked && (sfx.tap(), onChange(o))}>
            {o}
          </AnswerTile>
        ))}
      </div>
    </div>
  )
}

function TileBuilder({ tiles, value, onChange, disabled }: { tiles: string[]; value: string | null; onChange: (v: string | null) => void; disabled: boolean }) {
  const [picked, setPicked] = useState<number[]>([])
  useEffect(() => {
    if (value === null && picked.length) setPicked([])
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <WordBank
      words={tiles}
      value={picked}
      disabled={disabled}
      onChange={(v) => {
        sfx.tap()
        setPicked(v)
        onChange(v.length ? v.map((i) => tiles[i]).join(" ") : null)
      }}
    />
  )
}

export function BuildChallenge({ c, course, checked, value, onChange }: ChallengeProps<"build">) {
  useAutoSpeak(c.direction === "toEnglish" ? c.speak : undefined, course, c.id)
  return (
    <div className="flex flex-col gap-6">
      <Title>{c.direction === "toEnglish" ? "Write this in English" : `Write this in ${course.language}`}</Title>
      <div className="flex items-end gap-3">
        <Mascot size={84} />
        <Bubble className="flex items-center gap-3">
          {c.direction === "toEnglish" && c.speak && <SpeakButton text={c.speak} course={course} />}
          {c.prompt}
        </Bubble>
      </div>
      <TileBuilder key={c.id} tiles={c.tiles} value={value} onChange={onChange} disabled={!!checked} />
    </div>
  )
}

export function ListenChallenge({ c, course, checked, value, onChange }: ChallengeProps<"listen">) {
  useAutoSpeak(c.speak, course, c.id)
  return (
    <div className="flex flex-col gap-6">
      <Title>Tap what you hear</Title>
      <div className="flex items-end justify-center gap-4 py-2">
        <SpeakButton text={c.speak} course={course} big />
        <SpeakButton text={c.speak} course={course} big slow />
      </div>
      <TileBuilder key={c.id} tiles={c.tiles} value={value} onChange={onChange} disabled={!!checked} />
    </div>
  )
}

export function TypeChallenge({ c, course, checked, value, onChange }: ChallengeProps<"type">) {
  useAutoSpeak(c.direction === "toEnglish" ? c.speak : undefined, course, c.id)
  return (
    <div className="flex flex-col gap-6">
      <Title>Type this in {c.direction === "toEnglish" ? "English" : course.language}</Title>
      <div className="flex items-end gap-3">
        <Mascot size={84} />
        <Bubble className="flex items-center gap-3">
          {c.speak && <SpeakButton text={c.speak} course={course} />}
          {c.prompt}
        </Bubble>
      </div>
      <textarea
        autoFocus
        value={value ?? ""}
        disabled={!!checked}
        onChange={(e) => onChange(e.target.value || null)}
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
        placeholder={`Type in ${c.direction === "toEnglish" ? "English" : course.language}`}
        rows={3}
        className="w-full resize-none rounded-2xl border-2 border-pop-line bg-neutral-50 p-4 text-lg font-semibold outline-none focus:border-pop-blue"
        aria-label="Your answer"
      />
    </div>
  )
}

export function MatchChallenge({ c, course, onChange }: ChallengeProps<"match">) {
  const left = useMemo(() => c.pairs.map((p) => p.target), [c])
  const right = useMemo(() => shuffle(c.pairs.map((p) => p.english), rng(c.pairs.map((p) => p.target).join())), [c])
  const [sel, setSel] = useState<{ side: "l" | "r"; text: string } | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [bad, setBad] = useState<string[]>([])

  const tap = (side: "l" | "r", text: string) => {
    if (done.includes(text)) return
    if (side === "l") speak(text, course.speech)
    if (!sel || sel.side === side) {
      sfx.tap()
      return setSel({ side, text })
    }
    const target = side === "l" ? text : sel.text
    const english = side === "r" ? text : sel.text
    if (c.pairs.some((p) => p.target === target && p.english === english)) {
      sfx.correct()
      const next = [...done, target, english]
      setDone(next)
      if (next.length === c.pairs.length * 2) onChange("done")
    } else {
      sfx.wrong()
      setBad([target, english])
      setTimeout(() => setBad([]), 500)
    }
    setSel(null)
  }

  const cell = (side: "l" | "r", text: string) => {
    const isDone = done.includes(text)
    const isSel = sel?.side === side && sel.text === text
    const isBad = bad.includes(text)
    return (
      <motion.button
        key={side + text}
        type="button"
        onClick={() => tap(side, text)}
        disabled={isDone}
        whileTap={{ y: 3 }}
        animate={isBad ? { x: [0, -6, 6, -4, 4, 0] } : isDone ? { scale: [1, 1.06, 1] } : {}}
        className={cn(
          "min-h-14 rounded-2xl border-2 border-b-[5px] px-3 py-2 text-lg font-bold transition-colors",
          isDone && "border-pop-line text-pop-line-dark",
          !isDone && !isSel && !isBad && "border-pop-line hover:bg-neutral-50",
          isSel && "border-pop-blue/60 bg-pop-blue-soft text-pop-blue-dark",
          isBad && "border-pop-red bg-pop-red-soft text-pop-red-dark",
        )}
      >
        {text}
      </motion.button>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <Title>Tap the matching pairs</Title>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-3">{left.map((t) => cell("l", t))}</div>
        <div className="flex flex-col gap-3">{right.map((t) => cell("r", t))}</div>
      </div>
    </div>
  )
}

export function ChallengeView(props: ChallengeProps<Challenge["kind"]>) {
  const { c } = props
  switch (c.kind) {
    case "picture": return <PictureChallenge {...(props as ChallengeProps<"picture">)} />
    case "choose": return <ChooseChallenge {...(props as ChallengeProps<"choose">)} />
    case "build": return <BuildChallenge {...(props as ChallengeProps<"build">)} />
    case "listen": return <ListenChallenge {...(props as ChallengeProps<"listen">)} />
    case "type": return <TypeChallenge {...(props as ChallengeProps<"type">)} />
    case "match": return <MatchChallenge {...(props as ChallengeProps<"match">)} />
  }
}
