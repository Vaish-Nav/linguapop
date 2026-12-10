// WordBank — build a sentence by tapping word tiles. Tiles fly between the bank
// and the answer line with shared-layout animation; their slot stays behind as a
// grey placeholder so the bank never reflows.
import { LayoutGroup, motion } from "motion/react"
import { cn } from "../lib/utils"

export interface WordBankProps {
  words: string[]
  /** Indexes into `words`, in answer order. */
  value: number[]
  onChange: (value: number[]) => void
  disabled?: boolean
  className?: string
}

function Tile({ id, word, onClick, disabled }: { id: string; word: string; onClick: () => void; disabled?: boolean }) {
  return (
    <motion.button
      layoutId={id}
      type="button"
      disabled={disabled}
      onClick={onClick}
      whileTap={{ y: 3 }}
      transition={{ type: "spring", stiffness: 520, damping: 34 }}
      className="font-pop rounded-xl border-2 border-b-[4px] border-pop-line bg-white px-3 py-2 text-lg font-semibold text-pop-ink"
    >
      {word}
    </motion.button>
  )
}

export function WordBank({ words, value, onChange, disabled, className }: WordBankProps) {
  return (
    <LayoutGroup>
      <div className={cn("flex w-full flex-col gap-8", className)}>
        <div className="flex min-h-[112px] flex-wrap content-start gap-2 border-y-2 border-pop-line py-3 [background:repeating-linear-gradient(transparent_0_52px,var(--color-pop-line)_52px_54px)]">
          {value.map((i) => (
            <Tile key={i} id={`w${i}`} word={words[i]} disabled={disabled} onClick={() => onChange(value.filter((x) => x !== i))} />
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {words.map((w, i) => (
            <span key={i} className="relative rounded-xl bg-pop-line">
              <span className="invisible block border-2 border-b-[4px] px-3 py-2 text-lg font-semibold">{w}</span>
              {!value.includes(i) && (
                <span className="absolute inset-0">
                  <Tile id={`w${i}`} word={w} disabled={disabled} onClick={() => onChange([...value, i])} />
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    </LayoutGroup>
  )
}
