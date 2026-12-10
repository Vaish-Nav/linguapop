# LinguaPop: notes for Claude

- Static React + Vite app, no backend. All state is in `src/store/useGame.ts` (Zustand persist, key `linguapop`). Do not add servers, accounts or analytics.
- Course content is plain data in `src/data/*.ts`. Exercises are generated in `src/lib/generate.ts`; keep `src/__tests__/content.test.ts` passing, since it proves every exercise is answerable.
- Before finishing a change: `npm test`, `npm run build`, and for UI changes `npm run e2e`, then look at `docs/screens/`.
- Keep the brand original: no other app's names, mascots, logos, fonts or sounds.
- Deploys to GitHub Pages from `main` via `.github/workflows/pages.yml` (uses HashRouter, `base: "./"`).
