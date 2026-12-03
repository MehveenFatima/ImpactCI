import { useState } from 'react'
import { flakyTests as initial } from '../data/sampleData'
import { Figure, PageHeader, Panel } from '../components/ui'

export default function FlakyTests() {
  const [tests, setTests] = useState(initial)
  const toggle = (name: string) => setTests((ts) => ts.map((t) => (t.name === name ? { ...t, quarantined: !t.quarantined } : t)))
  const quarantined = tests.filter((t) => t.quarantined).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Flaky tests"
        description="A test is flaky when it passes and fails on the same code. ImpactCI counts those flips across runs and scores each test from 0 to 100."
      />

      <section className="panel grid grid-cols-1 sm:grid-cols-3 sm:divide-x sm:divide-line">
        <div className="p-6"><Figure value={String(tests.length)} label="flaky tests in the last 40 runs" tone="ember" /></div>
        <div className="p-6"><Figure value={String(quarantined)} label="quarantined, still run but never block a merge" /></div>
        <div className="p-6"><Figure value="23" label="pipeline reruns avoided this month" tone="mint" /></div>
      </section>

      <Panel title="Flaky test report" description="Highest score first. Each dot is one run on unchanged code." flush>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-sm">
            <thead>
              <tr className="border-y border-line bg-paper text-left text-xs text-muted">
                <th className="px-6 py-2.5 font-medium">Test</th>
                <th className="px-3 py-2.5 font-medium">Score</th>
                <th className="px-3 py-2.5 font-medium">Last 12 runs</th>
                <th className="px-3 py-2.5 font-medium">Likely cause</th>
                <th className="px-3 py-2.5 font-medium">Last flip</th>
                <th className="px-6 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {tests.map((t) => (
                <tr key={t.name} className="border-b border-line last:border-0">
                  <td className="px-6 py-4">
                    <div className="font-mono text-[12.5px] font-medium">{t.name}</div>
                    <div className="mt-0.5 text-xs text-muted">
                      {t.testClass}, {t.flips} flips in {t.runs} runs
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-line">
                        <div className={`h-full rounded-full ${t.score >= 60 ? 'bg-signal' : t.score >= 30 ? 'bg-ember' : 'bg-amber'}`} style={{ width: `${t.score}%` }} />
                      </div>
                      <span className="num font-semibold">{t.score}</span>
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex gap-1" aria-label={`${t.history.filter((h) => h === 'F').length} failures in the last 12 runs`}>
                      {t.history.map((h, i) => (
                        <span key={i} className={`h-3 w-3 rounded-full ${h === 'P' ? 'bg-mint' : 'bg-signal'}`} />
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-4 text-muted">{t.cause}</td>
                  <td className="px-3 py-4 text-muted">{t.lastSeen}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => toggle(t.name)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                        t.quarantined ? 'bg-ink text-white hover:bg-ink-2' : 'border border-line text-ink hover:bg-paper'
                      }`}
                    >
                      {t.quarantined ? 'Quarantined' : 'Quarantine'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
