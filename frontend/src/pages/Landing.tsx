import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Bot, GitPullRequest, Network, ListOrdered, Bug, ArrowUpRight } from 'lucide-react'
import ImpactMap from '../components/ImpactMap'
import { Wordmark, PathChain, RiskBar } from '../components/ui'
import { evaluation, repository, testClasses } from '../data/sampleData'
import { buildUsedByGraph, findImpact, formatDuration } from '../lib/impact'

const scenarios = [
  { changed: ['Tokeniser'], file: 'Tokeniser.java' },
  { changed: ['Safelist'], file: 'Safelist.java' },
  { changed: ['QueryParser'], file: 'QueryParser.java' },
  { changed: ['CharacterReader'], file: 'CharacterReader.java' },
]

const usedBy = buildUsedByGraph()
const perTest = repository.fullSuiteSeconds / repository.totalTests

function runFor(changed: string[]) {
  const impact = findImpact(changed, usedBy)
  const selected = testClasses.filter((t) => impact.affectedTests.has(t.name))
  const tests = selected.reduce((s, t) => s + t.tests, 0)
  return { selected, tests, seconds: tests * perTest }
}

const steps = [
  { title: 'Read the change', text: 'A pull request arrives through a GitHub webhook. JGit reads the diff and lists the classes that changed.', tech: 'GitHub webhooks, JGit' },
  { title: 'Follow the graph', text: 'JavaParser maps which class uses which. A reverse breadth-first search walks from the change to every test it can reach.', tech: 'JavaParser, BFS' },
  { title: 'Rank by risk', text: 'A model trained on past runs orders the selected tests, so the ones most likely to fail run first.', tech: 'FastAPI, scikit-learn' },
  { title: 'Run and watch', text: 'JUnit runs only the selected tests in GitHub Actions. Tests that flip between pass and fail are flagged as flaky.', tech: 'JUnit 5, GitHub Actions' },
  { title: 'Explain the result', text: 'An LLM reads the stack trace with the diff and posts the likely root cause on the pull request.', tech: 'Gemini or Groq API' },
]

const stack = [
  ['Core engine', 'Java 21, Spring Boot 3, Maven'],
  ['Code analysis', 'JavaParser, JGit'],
  ['Risk model', 'Python, FastAPI, scikit-learn'],
  ['Explanations', 'Gemini or Groq API'],
  ['Storage', 'PostgreSQL'],
  ['Dashboard', 'React, TypeScript, React Flow, Recharts'],
  ['CI', 'GitHub Actions and webhooks'],
  ['Evaluation', 'JUnit 5, PIT mutation testing'],
  ['Deployment', 'Docker Compose'],
]

export default function Landing() {
  const [idx, setIdx] = useState(0)
  const [auto, setAuto] = useState(true)
  useEffect(() => {
    if (!auto) return
    const t = setInterval(() => setIdx((i) => (i + 1) % scenarios.length), 5200)
    return () => clearInterval(t)
  }, [auto])
  const scenario = scenarios[idx]
  const run = useMemo(() => runFor(scenario.changed), [scenario])
  const tokeniser = useMemo(() => runFor(['Tokeniser']), [])
  const pct = (s: number) => `${(s / repository.fullSuiteSeconds) * 100}%`

  return (
    <div className="min-h-full bg-white">
      {/* Hero */}
      <section className="bg-ink text-white">
        <nav className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
          <Wordmark dark />
          <div className="hidden items-center gap-8 text-sm text-[#c8cfdd] md:flex">
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#capabilities" className="hover:text-white">Capabilities</a>
            <a href="#evaluation" className="hover:text-white">Evaluation</a>
            <a href="#stack" className="hover:text-white">Stack</a>
          </div>
          <div className="flex items-center gap-3">
            <a href="https://github.com/MehveenFatima/ImpactCI" target="_blank" rel="noreferrer" className="hidden text-sm text-[#c8cfdd] hover:text-white sm:block">
              GitHub
            </a>
            <Link to="/app" className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-[#e8edfd]">
              Open dashboard
            </Link>
          </div>
        </nav>

        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-6 pb-16 pt-10 lg:grid-cols-[0.9fr_1.15fr] lg:pb-20 lg:pt-14">
          <div>
            <h1 className="text-[40px] font-semibold leading-[1.05] tracking-[-0.025em] sm:text-[56px]">
              Run the tests your change can reach. Skip the rest.
            </h1>
            <p className="mt-6 max-w-[34rem] text-[17px] leading-relaxed text-[#c8cfdd]">
              ImpactCI follows your Java code’s dependency graph from each pull request to the tests it can affect, runs the riskiest
              ones first and explains every failure in plain English.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/app" className="rounded-lg bg-cobalt px-5 py-3 text-sm font-medium text-white hover:bg-[#2445d0]">
                Open dashboard
              </Link>
              <a href="#how" className="rounded-lg border border-ink-3 px-5 py-3 text-sm font-medium text-white hover:bg-ink-2">
                See how it works
              </a>
            </div>

            <div className="mt-12 max-w-[34rem] border-t border-ink-3 pt-5" aria-live="polite">
              <div className="text-sm text-[#8b93a7]">
                Change in <span className="font-mono text-[13px] text-white">{scenario.file}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-6 gap-y-2">
                <span>
                  <span className="num text-2xl font-semibold">{run.selected.length}</span>
                  <span className="text-[#8b93a7]"> of {testClasses.length} test classes</span>
                </span>
                <span>
                  <span className="num text-2xl font-semibold">{run.tests}</span>
                  <span className="text-[#8b93a7]"> of {repository.totalTests.toLocaleString()} tests</span>
                </span>
                <span>
                  <span className="num text-2xl font-semibold text-ember">{formatDuration(run.seconds)}</span>
                  <span className="text-[#8b93a7]"> instead of {formatDuration(repository.fullSuiteSeconds)}</span>
                </span>
              </div>
            </div>
          </div>

          <div>
            <ImpactMap changed={scenario.changed} dark className="mx-auto w-full max-w-[680px]" />
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              {scenarios.map((s, i) => (
                <button
                  key={s.file}
                  onClick={() => {
                    setIdx(i)
                    setAuto(false)
                  }}
                  aria-pressed={i === idx}
                  className={`rounded-full px-3 py-1.5 font-mono text-xs transition-colors ${
                    i === idx ? 'bg-white text-ink' : 'text-[#8b93a7] hover:bg-ink-2 hover:text-white'
                  }`}
                >
                  {s.file}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-[#8b93a7]">
              <Key color="#e5484d" label="Changed class" />
              <Key color="#ffffff" label="Impacted class" />
              <Key color="#f26b1d" label="Test that runs" />
              <Key color="transparent" ring="#4a5578" label="Test skipped" />
            </div>
          </div>
        </div>
      </section>

      {/* Timeline comparison */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <h2 className="max-w-3xl text-[32px] font-semibold leading-tight tracking-tight">One changed class should not cost a full test run.</h2>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-muted">
            A one-line fix in <span className="code text-ink">Tokeniser.java</span> on jsoup. The full suite runs every test. ImpactCI runs the
            ones that can reach the change, riskiest first, so the failure shows up in the first second.
          </p>

          <div className="mt-12 space-y-8">
            <TimelineRow
              title="Full test suite"
              detail={`${repository.totalTests.toLocaleString()} tests`}
              time={formatDuration(repository.fullSuiteSeconds)}
              width="100%"
              color="bg-[#cfd5e1]"
              failAt="61%"
              failLabel="Failure found after 11m 24s"
            />
            <TimelineRow
              title="With ImpactCI"
              detail={`${tokeniser.tests} tests`}
              time={formatDuration(tokeniser.seconds)}
              width={pct(tokeniser.seconds)}
              color="bg-ember"
              failAt="0.4%"
              failLabel="Failure found in the first second"
            />
            <div className="flex justify-between pl-0 font-mono text-xs text-faint sm:pl-[200px]">
              <span>0 min</span>
              <span>5</span>
              <span>10</span>
              <span>15</span>
              <span>18.7</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-paper">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <h2 className="text-[32px] font-semibold tracking-tight">How it works</h2>
          <p className="mt-3 max-w-2xl text-[17px] text-muted">Five steps run on every pull request, in this order.</p>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-[10px] border border-line bg-line md:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.title} className="bg-white p-6">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">{i + 1}</div>
                <h3 className="mt-5 font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
                <p className="mt-4 text-xs text-faint">{s.tech}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <h2 className="text-[32px] font-semibold tracking-tight">What you get on every pull request</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <Capability icon={Network} title="Only the tests that matter" text="Each selected test comes with the path that connects it to your change, so the selection is easy to trust.">
              <div className="space-y-3">
                {[
                  ['Tokeniser', 'TokeniserTest'],
                  ['Tokeniser', 'HtmlTreeBuilder', 'Parser', 'HtmlParserTest'],
                  ['Tokeniser', 'HtmlTreeBuilder', 'Parser', 'HttpConnection', 'HttpConnectionTest'],
                ].map((p) => (
                  <PathChain key={p.join()} path={p} />
                ))}
              </div>
            </Capability>
            <Capability icon={ListOrdered} title="Riskiest tests first" text="A model trained on test history scores every selected test. Likely failures run in the first seconds.">
              <div className="space-y-2.5">
                {[
                  ['handlesUnclosedTemplateTag', 0.94],
                  ['parsesNestedTemplates', 0.88],
                  ['readsCharacterReferences', 0.71],
                  ['fetchesAndParsesPage', 0.31],
                ].map(([n, r]) => (
                  <div key={n as string} className="flex items-center justify-between gap-4">
                    <span className="truncate font-mono text-[12.5px]">{n}</span>
                    <RiskBar value={r as number} />
                  </div>
                ))}
              </div>
            </Capability>
            <Capability icon={Bug} title="Flaky tests caught early" text="Tests that pass and fail on the same code get a flakiness score and can be quarantined so they stop blocking merges.">
              <div className="space-y-3">
                {[
                  ['handlesSlowResponse', 'PFPPFPFPPFPP', 78],
                  ['followsRedirects', 'PPFPPPFPPPFP', 54],
                ].map(([n, h, s]) => (
                  <div key={n as string} className="flex items-center justify-between gap-4">
                    <span className="truncate font-mono text-[12.5px]">{n}</span>
                    <span className="flex items-center gap-3">
                      <span className="flex gap-1">
                        {(h as string).split('').map((c, i) => (
                          <span key={i} className={`h-2.5 w-2.5 rounded-full ${c === 'P' ? 'bg-mint' : 'bg-signal'}`} />
                        ))}
                      </span>
                      <span className="num w-6 text-right text-sm font-semibold">{s}</span>
                    </span>
                  </div>
                ))}
              </div>
            </Capability>
            <Capability icon={Bot} title="Failures explained in plain English" text="An LLM reads the stack trace next to your diff and comments with the likely cause and a suggested fix.">
              <div className="rounded-lg border border-line bg-paper p-4 text-sm leading-relaxed">
                <div className="flex items-center gap-2 text-xs text-muted">
                  <GitPullRequest size={13} /> impactci-bot commented
                </div>
                <p className="mt-2">
                  <span className="code">TokeniserTest.handlesUnclosedTemplateTag</span> failed because the new end-of-file check in{' '}
                  <span className="code">Tokeniser.java</span> returns before the pending tag is emitted.
                </p>
              </div>
            </Capability>
          </div>
        </div>
      </section>

      {/* Evaluation */}
      <section id="evaluation" className="bg-ink text-white">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <h2 className="max-w-2xl text-[32px] font-semibold tracking-tight">How we will prove it</h2>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#c8cfdd]">
            We replay real commits from open-source Java projects and inject bugs with PIT mutation testing. ImpactCI passes when it runs far
            fewer tests and still catches almost every injected bug. These are our targets.
          </p>
          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-[#8b93a7]">
                <tr className="border-b border-ink-3">
                  <th className="py-3 font-medium">Project</th>
                  <th className="py-3 font-medium">Commits replayed</th>
                  <th className="py-3 font-medium">Injected bugs</th>
                  <th className="py-3 font-medium">Tests run</th>
                  <th className="py-3 font-medium">Bugs caught</th>
                  <th className="py-3 font-medium">CI time saved</th>
                </tr>
              </thead>
              <tbody>
                {evaluation.map((e) => (
                  <tr key={e.project} className="num border-b border-ink-2">
                    <td className="py-4 font-medium">{e.project}</td>
                    <td className="py-4 text-[#c8cfdd]">{e.commits}</td>
                    <td className="py-4 text-[#c8cfdd]">{e.mutants.toLocaleString()}</td>
                    <td className="py-4 text-[#c8cfdd]">{e.testsRun}</td>
                    <td className="py-4 font-semibold text-[#5fd3c4]">{e.faultsCaught}</td>
                    <td className="py-4 font-semibold text-ember">{e.timeSaved}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Stack */}
      <section id="stack">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-6 py-20 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-[32px] font-semibold tracking-tight">Built with</h2>
            <p className="mt-3 text-[17px] text-muted">Open tools that any Java team already knows.</p>
          </div>
          <dl className="grid gap-x-10 sm:grid-cols-2">
            {stack.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 border-b border-line py-3.5 text-sm">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line bg-paper">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-6 py-10 text-sm text-muted md:flex-row md:items-end md:justify-between">
          <div>
            <Wordmark />
            <p className="mt-4">Smart test selection, risk ranking and failure explanations for Java CI pipelines.</p>
          </div>
          <a href="https://github.com/MehveenFatima/ImpactCI" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 font-medium text-ink hover:text-cobalt">
            Source on GitHub <ArrowUpRight size={15} />
          </a>
        </div>
      </footer>
    </div>
  )
}

function Key({ color, ring, label }: { color: string; ring?: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color, border: ring ? `1.5px solid ${ring}` : undefined }} />
      {label}
    </span>
  )
}

function TimelineRow({ title, detail, time, width, color, failAt, failLabel }: { title: string; detail: string; time: string; width: string; color: string; failAt: string; failLabel: string }) {
  return (
    <div className="grid items-center gap-3 sm:grid-cols-[200px_1fr]">
      <div>
        <div className="font-semibold">{title}</div>
        <div className="text-sm text-muted">
          {detail}, {time}
        </div>
      </div>
      <div className="relative h-11 rounded-md bg-paper">
        <div className={`h-full rounded-md ${color}`} style={{ width }} />
        <div className="absolute top-0 h-full w-[3px] rounded bg-signal" style={{ left: failAt }} />
        <div className="absolute -bottom-6 whitespace-nowrap text-xs font-medium text-signal" style={{ left: failAt }}>
          {failLabel}
        </div>
      </div>
    </div>
  )
}

function Capability({ icon: Icon, title, text, children }: { icon: typeof Network; title: string; text: string; children: ReactNode }) {
  return (
    <div className="panel flex flex-col p-7">
      <Icon size={20} className="text-cobalt" strokeWidth={1.8} />
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted">{text}</p>
      <div className="mt-6 border-t border-line pt-5">{children}</div>
    </div>
  )
}
