# LinguaPop

**Learn a language with bite-sized, playful lessons.** LinguaPop is an open-source language-learning app in the style of today's gamified learning apps, with its own brand, mascot and content. It runs entirely in the browser: no account, no server, no ads. Progress is saved on your device.

**Try it:** https://vaish-nav.github.io/linguapop/

![LinguaPop screens](docs/hero.png)

## What's inside

| | |
|---|---|
| **3 courses** | Spanish 🇪🇸, French 🇫🇷 and Hindi 🇮🇳 (Devanagari), 23 lessons in 7 units |
| **6 exercise types** | picture choice, "what does this mean?", build the sentence from tiles, listen and tap, type the answer, match the pairs |
| **Learning path** | units with a winding lesson path, locked/current/done states, a word guide per unit with audio |
| **Hearts** | a wrong answer costs a heart; they refill one every 30 minutes, through practice, or with gems |
| **Smart checking** | ignores case and punctuation, accepts alternative answers, and calls a missing accent or one-letter slip a typo instead of wrong |
| **Retry mistakes** | wrong answers come back at the end of the lesson |
| **XP, combos, gems** | bonus XP for perfect lessons and combos, and a Double XP boost |
| **Streaks** | a daily streak with streak freezes |
| **Daily quests** | four quests a day that pay out gems |
| **Leagues** | weekly leaderboard from Bronze to Diamond; the top 3 move up and the bottom 3 move down (rivals are simulated on your device, so it works offline) |
| **Shop** | heart refills, streak freezes, Double XP |
| **Profile** | stats, a 7-day XP chart, 12 achievements, settings |
| **Course editor** | edit or add units and lessons (`word \| English \| emoji` per line), try them instantly, and export/import courses as JSON |
| **Audio** | words and sentences are spoken with the browser's speech engine, and sound effects are synthesised, so there are no audio files |
| **Keyboard** | `1`–`4` pick an answer, `Enter` checks and continues |

Layout: a bottom tab bar on phones, and a sidebar plus side panel on desktop. Add it to your home screen to use it like an app.

![Desktop](docs/desktop.png)

## Run it

```bash
npm install
npm run dev      # http://localhost:5310
npm test         # unit tests: every lesson in every course is checked to be answerable
npm run e2e      # plays a full lesson in a headless browser and saves screenshots to docs/screens/
npm run build    # static site in dist/
```

## Add a language

Copy `src/data/french.ts`, translate the words and sentences, and add it to `src/data/courses.ts`. Each lesson is just a list of words (with an optional emoji) and sentences. The exercises are generated from them. `npm test` checks every generated exercise. You can also build a course in the in-app editor and export it as JSON.

## How it's built

React 19, TypeScript, Vite, Tailwind CSS v4, Motion, Zustand (saved to localStorage), React Router, Vitest and Playwright.

```
src/
  data/         courses (plain data) and types
  lib/          exercise generator, answer checking, streaks, leagues, quests, achievements, audio
  store/        game state (one Zustand store, saved locally)
  ui/           playful UI kit (from Open Mobile UI)
  components/   app shell, mascot, the six exercise types
  pages/        Learn, Lesson, Practice, Leagues, Quests, Shop, Profile, Courses, Editor, Welcome
```

The playful UI components come from [Open Mobile UI](https://github.com/Vaish-Nav/open-mobile-ui). The mascot, Pip, uses [react-kawaii](https://github.com/elizabetdev/react-kawaii) (MIT).

## Not affiliated

LinguaPop is an independent project inspired by the gamified language-learning genre. It is not affiliated with or endorsed by any language-learning company, and uses none of their names, characters, art, sounds or content.

## License

[MIT](LICENSE)
