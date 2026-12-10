// App layout: sidebar on wide screens, bottom tab bar on phones, stats on top.
import { NavLink, Outlet } from "react-router"
import { House, Dumbbell, Trophy, Target, Store, User } from "lucide-react"
import { cn } from "../lib/utils"
import { Stats } from "./Stats"
import { SidePanel } from "./SidePanel"

const NAV = [
  { to: "/learn", label: "Learn", icon: House },
  { to: "/practice", label: "Practice", icon: Dumbbell },
  { to: "/leaderboard", label: "Leagues", icon: Trophy },
  { to: "/quests", label: "Quests", icon: Target },
  { to: "/shop", label: "Shop", icon: Store },
  { to: "/profile", label: "Profile", icon: User },
]

export function Shell() {
  return (
    <div className="min-h-full lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[240px] shrink-0 flex-col gap-1 border-r-2 border-pop-line px-4 py-6 lg:flex">
        <NavLink to="/learn" className="mb-6 px-3 text-3xl font-black tracking-tight text-brand">linguapop</NavLink>
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-4 rounded-2xl border-2 px-4 py-2.5 text-[15px] font-extrabold uppercase tracking-wide",
                isActive ? "border-brand/40 bg-brand-soft text-brand-dark" : "border-transparent text-pop-muted hover:bg-neutral-100",
              )
            }
          >
            <Icon className="size-6" strokeWidth={2.4} /> {label}
          </NavLink>
        ))}
      </aside>

      <div className="flex min-w-0 flex-1 justify-center gap-12 lg:px-8">
        <main className="w-full max-w-[600px] pb-28 lg:pb-10">
          <header className="sticky top-0 z-20 border-b-2 border-pop-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
            <Stats />
          </header>
          <Outlet />
        </main>
        <div className="sticky top-0 hidden h-screen w-[340px] shrink-0 flex-col gap-5 overflow-y-auto py-6 xl:flex">
          <Stats />
          <SidePanel />
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t-2 border-pop-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Main">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
            className={({ isActive }) =>
              cn("flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-extrabold uppercase", isActive ? "text-brand" : "text-pop-muted")
            }
          >
            {({ isActive }) => (
              <>
                <span className={cn("rounded-xl border-2 p-1.5", isActive ? "border-brand/40 bg-brand-soft" : "border-transparent")}>
                  <Icon className="size-6" strokeWidth={2.4} />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
