import { useEffect } from "react"
import { HashRouter, Navigate, Route, Routes } from "react-router"
import { useGame } from "./store/useGame"
import { Shell } from "./components/Shell"
import { Welcome } from "./pages/Welcome"
import { Learn } from "./pages/Learn"
import { Lesson } from "./pages/Lesson"
import { Practice } from "./pages/Practice"
import { Leaderboard } from "./pages/Leaderboard"
import { Quests } from "./pages/Quests"
import { Shop } from "./pages/Shop"
import { Profile } from "./pages/Profile"
import { Courses } from "./pages/Courses"
import { Editor } from "./pages/Editor"

export function App() {
  const onboarded = useGame((s) => s.onboarded)
  const tick = useGame((s) => s.tick)
  useEffect(() => {
    tick()
    const t = setInterval(tick, 30_000)
    return () => clearInterval(t)
  }, [tick])

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={onboarded ? <Navigate to="/learn" replace /> : <Welcome />} />
        {onboarded ? (
          <>
            <Route path="/lesson/:courseId/:unit/:lesson" element={<Lesson />} />
            <Route path="/review" element={<Lesson practice />} />
            <Route element={<Shell />}>
              <Route path="/learn" element={<Learn />} />
              <Route path="/practice" element={<Practice />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/quests" element={<Quests />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/editor" element={<Editor />} />
            </Route>
            <Route path="*" element={<Navigate to="/learn" replace />} />
          </>
        ) : (
          <Route path="*" element={<Navigate to="/" replace />} />
        )}
      </Routes>
    </HashRouter>
  )
}
