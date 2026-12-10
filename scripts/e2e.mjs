// Plays the app end to end in a headless browser against the dev server:
// onboarding, a full lesson (every challenge answered correctly, one on purpose wrong),
// rewards, then visits every page. Saves screenshots to docs/screens/.
// Usage: node scripts/e2e.mjs
import { chromium } from "playwright"
import { createServer } from "vite"
import { mkdirSync } from "node:fs"

const root = new URL("..", import.meta.url).pathname
mkdirSync(root + "docs/screens", { recursive: true })
const server = await createServer({ root, server: { port: 5311 }, logLevel: "error" })
await server.listen()
const base = "http://localhost:5311/"

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
const errors = []
page.on("pageerror", (e) => errors.push(e.message))
page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
const shot = (name) => page.screenshot({ path: `${root}docs/screens/${name}.png` })
const norm = (s) => s.toLowerCase().replace(/[.,!?¿¡;:"“”'’()।…-]/g, " ").replace(/\s+/g, " ").trim()

await page.goto(base)
await page.getByRole("button", { name: "Get started" }).waitFor()
await page.waitForTimeout(1200)
await shot("01-welcome")
await page.getByRole("button", { name: "Get started" }).click()
await page.getByRole("button", { name: /Spanish/ }).click()
await shot("02-pick-language")
await page.getByRole("button", { name: "Continue" }).click()
await page.getByRole("button", { name: /Regular/ }).click()
await page.getByRole("button", { name: "Continue" }).click()
await page.getByLabel("Your name").fill("Maya")
await page.getByRole("button", { name: "Start learning" }).click()
await page.waitForURL(/learn/)
await page.waitForTimeout(800)
await shot("03-learn")

await page.getByRole("button", { name: "Greetings" }).click()
await page.getByRole("button", { name: /Start \+10 XP/ }).click()
await page.waitForURL(/lesson/)

const seen = new Set()
let madeMistake = false
let lastId = null
for (let step = 0; step < 40; step++) {
  if (await page.getByText(/Lesson complete!|Perfect lesson!/).isVisible().catch(() => false)) break
  // Wait for the previous card to finish animating out and a new one to be alone on screen.
  let c
  for (let t = 0; t < 50; t++) {
    const all = await page.locator("[data-challenge]").evaluateAll((els) => els.map((e) => e.getAttribute("data-challenge")))
    if (all.length === 1 && JSON.parse(all[0]).id !== lastId) { c = JSON.parse(all[0]); break }
    if (await page.getByText(/Lesson complete!|Perfect lesson!/).isVisible().catch(() => false)) break
    await page.waitForTimeout(100)
  }
  if (!c) break
  lastId = c.id
  await page.waitForTimeout(400)
  if (!seen.has(c.kind)) { seen.add(c.kind); await shot(`10-${c.kind}`) }

  if (!madeMistake && (c.kind === "choose" || c.kind === "picture")) {
    // Answer one wrong on purpose to exercise hearts and retries.
    const wrong = c.kind === "choose" ? c.options.find((o) => o !== c.answer) : c.options.find((o) => o.text !== c.answer).text
    await page.locator("main button", { hasText: wrong }).first().click()
    await page.getByRole("button", { name: "Check" }).click()
    await page.getByText("Correct solution:").waitFor()
    await page.waitForTimeout(500)
    await shot("20-wrong")
    await page.getByRole("button", { name: "Got it" }).click()
    madeMistake = true
    continue
  }

  if (c.kind === "picture" || c.kind === "choose") {
    await page.locator("main button", { hasText: c.answer }).first().click()
  } else if (c.kind === "build" || c.kind === "listen") {
    const words = norm(c.answers[0]).split(" ")
    const used = new Set()
    let i = 0
    while (i < words.length) {
      const idx = c.tiles.findIndex((t, k) => !used.has(k) && norm(t) === words.slice(i, i + norm(t).split(" ").length).join(" "))
      if (idx < 0) throw new Error(`cannot build "${c.answers[0]}" from ${c.tiles}`)
      used.add(idx)
      i += norm(c.tiles[idx]).split(" ").length
      // Bank tiles are rendered in order; the n-th bank slot holds tile n.
      await page.locator("main .flex-wrap.justify-center > span").nth(idx).locator("button").click()
    }
  } else if (c.kind === "type") {
    await page.getByLabel("Your answer").fill(c.answers[0])
  } else if (c.kind === "match") {
    for (const p of c.pairs) {
      const cols = page.locator("main .grid-cols-2 > div")
      await cols.nth(0).getByRole("button", { name: p.target, exact: true }).click()
      await cols.nth(1).getByRole("button", { name: p.english, exact: true }).click()
    }
  }
  if (c.kind !== "match") await page.getByRole("button", { name: "Check" }).click()
  const cont = page.getByRole("button", { name: /Continue|Got it/ }).last()
  await cont.waitFor()
  if (!seen.has("correct-banner")) { seen.add("correct-banner"); await page.waitForTimeout(500); await shot("21-correct") }
  if (await page.getByText("Correct solution:").isVisible()) throw new Error(`graded wrong: ${JSON.stringify(c)}`)
  await cont.click()
}
await page.getByText(/Lesson complete!|Perfect lesson!/).waitFor()
await page.waitForTimeout(1600)
await shot("30-complete")
for (let i = 0; i < 3; i++) {
  if (page.url().includes("/learn")) break
  await page.getByRole("button", { name: "Continue" }).click()
  await page.waitForTimeout(700)
  if (!page.url().includes("/learn")) await shot(`31-after-${i}`)
}
await page.waitForURL(/learn/)

for (const [path, name] of [["leaderboard", "40-leagues"], ["quests", "41-quests"], ["shop", "42-shop"], ["profile", "43-profile"], ["practice", "44-practice"], ["courses", "45-courses"], ["editor", "46-editor"]]) {
  await page.goto(base + "#/" + path)
  await page.waitForTimeout(700)
  await shot(name)
}
const state = await page.evaluate(() => JSON.parse(localStorage.getItem("linguapop")).state)
console.log("challenge kinds:", [...seen].join(", "))
console.log("after lesson:", { xp: state.xp, hearts: state.hearts, gems: state.gems, streak: state.streak.count, lessons: state.totalLessons, achievements: Object.keys(state.achievements) })

// Desktop layout.
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(base + "#/learn")
await page.waitForTimeout(900)
await shot("50-desktop-learn")
console.log(errors.length ? "ERRORS:\n" + errors.join("\n") : "no console errors")
await browser.close()
await server.close()
