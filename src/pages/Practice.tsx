import { useNavigate } from "react-router"
import { Dumbbell, Heart } from "lucide-react"
import { useGame, MAX_HEARTS } from "../store/useGame"
import { ChunkyButton } from "../ui/ChunkyButton"
import { Bubble, Mascot } from "../components/Mascot"

export function Practice() {
  const s = useGame()
  const navigate = useNavigate()
  const course = s.course()
  const started = Object.keys(s.progress[course.id] ?? {}).length > 0
  return (
    <div className="flex flex-col gap-6 px-4 pt-6">
      <h1 className="text-3xl font-extrabold">Practice</h1>
      <div className="flex items-end gap-3">
        <Mascot mood="blissful" size={100} />
        <Bubble>{started ? "Review what you've learned. Practice never costs hearts, and each session earns one back!" : "Finish your first lesson, then come back here to review it."}</Bubble>
      </div>
      <div className="flex items-center gap-4 rounded-2xl border-2 border-pop-line p-5">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-pop-blue-soft text-pop-blue"><Dumbbell className="size-8" /></span>
        <div className="flex-1">
          <p className="text-lg font-extrabold">Mixed review · {course.language}</p>
          <p className="text-sm font-bold text-pop-muted">10 exercises from every unit you've reached · +10 XP</p>
        </div>
      </div>
      <div className="flex items-center gap-2 font-bold text-pop-muted">
        <Heart className="size-5 fill-pop-red text-pop-red" /> {s.hearts}/{MAX_HEARTS} hearts
      </div>
      <ChunkyButton block size="lg" variant="secondary" disabled={!started} onClick={() => navigate("/review")}>Start practice</ChunkyButton>
    </div>
  )
}
