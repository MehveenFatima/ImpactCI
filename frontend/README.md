# ImpactCI Frontend

React 19, TypeScript, Vite, Tailwind CSS 4, React Flow, Recharts

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Pages

| Route | Page | What it shows |
|---|---|---|
| `/` | Home | What ImpactCI does, with a live impact map of a code change |
| `/app` | Overview | Latest pull request, tests run, CI time saved, bugs caught, flaky tests |
| `/app/graph` | Dependency graph | Impact map and full class graph; pick a change to see which tests run and why |
| `/app/pulls` | Pull requests | Risk-ranked selected tests, the path that selected each test, AI failure explanation |
| `/app/flaky` | Flaky tests | Flakiness score, pass/fail history, quarantine |
| `/app/insights` | Insights | Time saved per pull request, tests run vs bugs caught, evaluation targets |
| `/app/connect` | Repositories | Repository scan and the GitHub Actions workflow |

## Design system

Tokens live in `src/index.css`: ink, paper, cobalt, ember (impact), signal (changes and failures), mint (passed and saved). Text uses IBM Plex Sans and code names use IBM Plex Mono, both bundled so the site works offline. Shared components are in `src/components/ui.tsx`.

Data comes from `src/data/sampleData.ts` until the backend API is connected. The impact analysis in `src/lib/impact.ts` is real: it builds the reverse dependency graph and runs BFS in the browser.
