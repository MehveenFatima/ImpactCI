import { useState } from 'react'
import { Bot, FileCode2, GitBranch, GitPullRequest, ShieldAlert } from 'lucide-react'
import { pullRequests, repository } from '../data/sampleData'
import { PageHeader, PathChain, RiskBar, StatusBadge } from '../components/ui'
import { formatDuration } from '../lib/impact'

export default function PullRequests() {
  const [activeId, setActiveId] = useState(pullRequests[0].id)
  const pr = pullRequests.find((p) => p.id === activeId)!
  const saved = repository.fullSuiteSeconds - pr.timeSeconds

  return (
    <div>
      <PageHeader title="Pull requests" description="Every pull request ImpactCI checked, with the tests it chose and why." />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <nav className="panel h-fit overflow-hidden" aria-label="Pull requests">
          {pullRequests.map((p) => (
            <button
              key={p.id}
              onClick={() => setActiveId(p.id)}
              aria-current={p.id === activeId}
              className={`relative block w-full border-b border-line px-5 py-4 text-left last:border-0 ${p.id === activeId ? 'bg-cobalt-soft/60' : 'hover:bg-paper'}`}
            >
              {p.id === activeId && <span className="absolute inset-y-0 left-0 w-[3px] bg-cobalt" />}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs text-muted">
                  <GitPullRequest size={13} /> #{p.id}
                </span>
                <StatusBadge status={p.status} />
              </div>
              <div className="mt-2 text-sm font-medium leading-snug">{p.title}</div>
              <div className="mt-1.5 text-xs text-muted">
                {p.author}, {p.opened.toLowerCase()}
              </div>
            </button>
          ))}
        </nav>

        <div className="min-w-0 space-y-6">
          <section className="panel">
            <div className="flex flex-wrap items-start justify-between gap-4 px-6 pt-6">
              <div>
                <h2 className="text-xl font-semibold">{pr.title}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                  <span className="flex items-center gap-1.5 font-mono text-[13px]"><GitBranch size={14} /> {pr.branch}</span>
                  <span>opened by {pr.author}</span>
                </div>
              </div>
              <StatusBadge status={pr.status} />
            </div>

            <div className="mt-6 grid grid-cols-2 border-y border-line md:grid-cols-4 md:divide-x md:divide-line">
              <Stat label="Tests run" value={`${pr.testsRun.toLocaleString()} / ${repository.totalTests.toLocaleString()}`} />
              <Stat label="Run time" value={formatDuration(pr.timeSeconds)} />
              <Stat label="Saved" value={pr.fullRun ? '–' : formatDuration(saved)} tone="text-mint" />
              <Stat label="Changed classes" value={pr.changedClasses.length ? pr.changedClasses.join(', ') : 'None'} mono />
            </div>

            <div className="px-6 py-5">
              <div className="text-sm font-medium">Files changed</div>
              <ul className="mt-2 space-y-1.5">
                {pr.changedFiles.map((f) => (
                  <li key={f.file} className="flex items-center justify-between gap-4 rounded-md bg-paper px-3 py-2 font-mono text-[12.5px]">
                    <span className="flex min-w-0 items-center gap-2">
                      <FileCode2 size={14} className="shrink-0 text-faint" /> <span className="truncate">{f.file}</span>
                    </span>
                    <span className="shrink-0">
                      <span className="text-mint">+{f.added}</span> <span className="text-signal">−{f.removed}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {pr.fullRun ? (
            <section className="flex gap-4 rounded-[10px] border border-[#f1dfb0] bg-amber-soft p-6">
              <ShieldAlert className="shrink-0 text-amber" />
              <div>
                <h3 className="font-semibold">Every test ran for this pull request</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  It changes <span className="code text-ink">pom.xml</span>, a build file. A build change can affect any test, so ImpactCI
                  skipped selection and ran all {repository.totalTests.toLocaleString()} tests. All of them passed.
                </p>
              </div>
            </section>
          ) : (
            <section className="panel">
              <header className="flex flex-wrap items-end justify-between gap-2 px-6 pt-5 pb-4">
                <div>
                  <h3 className="text-[15px] font-semibold">Selected tests, riskiest first</h3>
                  <p className="mt-1 text-sm text-muted">Top {pr.tests.length} of {pr.testsRun} tests, in the order they ran.</p>
                </div>
              </header>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-y border-line bg-paper text-left text-xs text-muted">
                      <th className="w-10 px-6 py-2.5 font-medium">#</th>
                      <th className="px-3 py-2.5 font-medium">Test and the path that selected it</th>
                      <th className="px-3 py-2.5 font-medium">Risk</th>
                      <th className="px-3 py-2.5 font-medium">Time</th>
                      <th className="px-6 py-2.5 font-medium">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pr.tests.map((t, i) => (
                      <tr key={t.name} className={`border-b border-line last:border-0 ${t.status === 'failed' ? 'bg-signal-soft/50' : ''}`}>
                        <td className="num px-6 py-3 text-faint">{i + 1}</td>
                        <td className="px-3 py-3">
                          <div className="font-mono text-[12.5px]">
                            <span className="text-muted">{t.testClass}.</span>
                            <span className="font-medium">{t.name}</span>
                          </div>
                          <div className="mt-1"><PathChain path={t.path} /></div>
                        </td>
                        <td className="px-3 py-3"><RiskBar value={t.risk} /></td>
                        <td className="num px-3 py-3 text-muted">{t.durationMs} ms</td>
                        <td className="px-6 py-3"><StatusBadge status={t.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="px-6 py-4 text-xs text-faint">Flaky tests are reported but do not fail the build.</p>
            </section>
          )}

          {pr.aiExplanation && (
            <section className="panel overflow-hidden">
              <header className="flex flex-wrap items-center gap-2 border-b border-line bg-paper px-6 py-3 text-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-white"><Bot size={15} /></span>
                <span className="font-medium">impactci-bot</span>
                <span className="text-muted">commented on #{pr.id}</span>
                <span className="ml-auto text-xs text-muted">Confidence {Math.round(pr.aiExplanation.confidence * 100)}%</span>
              </header>
              <div className="space-y-5 px-6 py-5 text-[15px] leading-relaxed">
                <div>
                  <div className="font-mono text-[13px] font-medium text-signal">{pr.aiExplanation.test} failed</div>
                  <p className="mt-1.5">{pr.aiExplanation.summary}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold">Likely cause</h4>
                  <p className="mt-1 text-muted">{pr.aiExplanation.rootCause}</p>
                  <span className="mt-2 inline-block rounded-md bg-paper px-2 py-1 font-mono text-xs">{pr.aiExplanation.location}</span>
                </div>
                <div>
                  <h4 className="text-sm font-semibold">Suggested fix</h4>
                  <p className="mt-1 text-muted">{pr.aiExplanation.suggestion}</p>
                </div>
                <p className="border-t border-line pt-4 text-sm text-muted">
                  ImpactCI ran {pr.testsRun} of {repository.totalTests.toLocaleString()} tests and saved {formatDuration(saved)} on this pull request.
                </p>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, tone = '', mono }: { label: string; value: string; tone?: string; mono?: boolean }) {
  return (
    <div className="px-6 py-4">
      <div className="text-xs text-muted">{label}</div>
      <div className={`num mt-1 font-semibold ${tone} ${mono ? 'font-mono text-sm' : 'text-lg'}`}>{value}</div>
    </div>
  )
}
