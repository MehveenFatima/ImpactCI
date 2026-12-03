import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Link2, Loader2 } from 'lucide-react'
import { PageHeader, Panel } from '../components/ui'
import { repository, testClasses, classDependencies } from '../data/sampleData'
import { buildUsedByGraph } from '../lib/impact'

const edgeCount = Object.values(buildUsedByGraph()).reduce((s, e) => s + e.length, 0)
const classCount = Object.keys(classDependencies).length

const steps = [
  { title: 'Clone the repository', detail: 'JGit cloned jhy/jsoup on master' },
  { title: 'Parse the source code', detail: `JavaParser read ${classCount} classes and ${testClasses.length} test classes` },
  { title: 'Build the dependency graph', detail: `${classCount + testClasses.length} nodes and ${edgeCount} “used by” links saved` },
  { title: 'Import test history', detail: '40 past CI runs loaded for risk ranking and flaky detection' },
  { title: 'Connect to GitHub', detail: 'Webhook added and the ImpactCI workflow committed' },
]

const workflow = `name: ImpactCI
on: [pull_request]
jobs:
  selected-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21
      - name: Ask ImpactCI which tests to run
        run: ./impactci select --pr > tests.txt
      - name: Run only the selected tests
        run: mvn test -Dtest=$(cat tests.txt)`

export default function ConnectRepo() {
  const [url, setUrl] = useState(repository.url)
  const [step, setStep] = useState(-1)

  useEffect(() => {
    if (step < 0 || step >= steps.length) return
    const t = setTimeout(() => setStep((s) => s + 1), 900)
    return () => clearTimeout(t)
  }, [step])

  const done = step >= steps.length
  const running = step >= 0 && !done

  return (
    <div>
      <PageHeader title="Repositories" description="Connect a Java project once. ImpactCI maps its code and then checks every new pull request on its own." />

      <div className="grid gap-6 xl:grid-cols-[1fr_440px]">
        <div className="space-y-6">
          <Panel title="Connect a GitHub repository" description="Any public Maven project works.">
            <form
              className="flex flex-col gap-3 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault()
                setStep(0)
              }}
            >
              <label className="flex flex-1 items-center gap-2 rounded-lg border border-line px-3 focus-within:border-cobalt focus-within:ring-2 focus-within:ring-cobalt-soft">
                <Link2 size={16} className="text-faint" />
                <span className="sr-only">Repository URL</span>
                <input value={url} onChange={(e) => setUrl(e.target.value)} className="w-full py-2.5 font-mono text-sm outline-none" placeholder="https://github.com/owner/repo" />
              </label>
              <button disabled={running} className="rounded-lg bg-cobalt px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2445d0] disabled:opacity-60">
                {done ? 'Scan again' : running ? 'Scanning' : 'Scan repository'}
              </button>
            </form>
          </Panel>

          <Panel title="Scan progress">
            <ol className="space-y-5">
              {steps.map((s, i) => {
                const state = step > i ? 'done' : step === i ? 'running' : 'waiting'
                return (
                  <li key={s.title} className="flex gap-3.5">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        state === 'done' ? 'bg-mint text-white' : state === 'running' ? 'bg-cobalt-soft text-cobalt' : 'border border-line text-faint'
                      }`}
                    >
                      {state === 'done' && <Check size={14} strokeWidth={2.5} />}
                      {state === 'running' && <Loader2 size={14} className="animate-spin" />}
                      {state === 'waiting' && <span className="text-xs">{i + 1}</span>}
                    </span>
                    <div>
                      <div className={`text-sm font-medium ${state === 'waiting' ? 'text-faint' : ''}`}>{s.title}</div>
                      {state === 'done' && <div className="mt-0.5 text-sm text-muted">{s.detail}</div>}
                    </div>
                  </li>
                )
              })}
            </ol>
            {step < 0 && <p className="mt-6 text-sm text-muted">Paste a repository link and scan it to start.</p>}
            {done && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-mint-soft px-4 py-3">
                <span className="text-sm font-medium text-[#0b7a6d]">{repository.name} is ready</span>
                <Link to="/app/graph" className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-2">
                  View dependency graph
                </Link>
              </div>
            )}
          </Panel>
        </div>

        <Panel title="Workflow added to the repository" description="On every pull request, GitHub Actions asks ImpactCI which tests to run and runs only those.">
          <div className="font-mono text-xs text-muted">.github/workflows/impactci.yml</div>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-ink p-4 font-mono text-[12px] leading-relaxed text-[#dfe4ee]">{workflow}</pre>
        </Panel>
      </div>
    </div>
  )
}
