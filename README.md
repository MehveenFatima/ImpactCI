# ImpactCI

**AI-driven test impact analysis and flaky test detection for Java CI pipelines.**

In most software teams, every code change runs the *entire* test suite, which can mean thousands of tests and 30–60 minutes of waiting, even when only one class changed. Flaky tests, which pass or fail at random, add reruns and make developers stop trusting results.

ImpactCI runs **only the tests a code change can affect**, runs the **riskiest tests first**, detects **flaky tests**, and uses an **LLM to explain why a test failed**, right on the pull request.

![ImpactCI architecture](docs/architecture.png)

## How it works

1. **Code change**: a developer pushes code or opens a pull request; a GitHub webhook triggers ImpactCI.
2. **Find affected tests**: JGit reads the diff, JavaParser builds a class-level dependency graph, and a reverse BFS finds only the tests the change can reach.
3. **Rank and run tests**: an ML model ranks the selected tests by failure risk; JUnit 5 runs them in GitHub Actions. A safety net runs the full suite for build/config changes and every night.
4. **Analyze results**: the flaky test detector quarantines unstable tests; an LLM reads the stack trace and the diff and explains the root cause.
5. **Show results**: a comment on the pull request and a React dashboard.

## Tech stack

| Layer | Technology |
|---|---|
| Core engine | Java 21, Spring Boot 3, Maven |
| Code analysis | JavaParser, JGit |
| ML service | Python, FastAPI, scikit-learn |
| AI explanations | Gemini / Groq API |
| Database | PostgreSQL |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Flow, Recharts |
| CI integration | GitHub Actions, GitHub Webhooks |
| Testing and evaluation | JUnit 5, PIT Mutation Testing |
| Deployment | Docker, Docker Compose |

## Project structure

```
ImpactCI/
├── frontend/      Website and dashboard (React)
├── backend/       Spring Boot core engine
├── ml-service/    Python FastAPI risk ranker
└── docs/          Architecture diagrams and screenshots
```

## Run the frontend

Requires Node.js 20 or later.

```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173. The home page explains ImpactCI; **Open dashboard** goes to the app. Until the backend is connected, the dashboard shows sample data modelled on the open-source [jsoup](https://github.com/jhy/jsoup) library.

### Screens

| Home page | Overview |
|---|---|
| ![Home page](docs/screenshot-home.png) | ![Overview](docs/screenshot-dashboard.png) |

| Dependency graph | Pull request |
|---|---|
| ![Dependency graph](docs/screenshot-graph.png) | ![Pull request](docs/screenshot-pull-request.png) |
