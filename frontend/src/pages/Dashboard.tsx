import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ShieldCheck } from 'lucide-react'
import { Figure, PageHeader, Panel, Segmented, StatusBadge } from '../components/ui'
import { pullRequests, weeklyCiTime, repository, flakyTests } from '../data/sampleData'
import { formatDuration } from '../lib/impact'

const pipeline = [
  ['Read the diff', 'Tokeniser.java changed'],
  ['Searched the graph', '3 of 11 test classes reachable'],
  ['Ranked by risk', 'Riskiest test scored 0.94'],
  ['Ran 358 tests', 'First failure after 41 ms'],
  ['Explained the failure', 'Root cause posted on the pull request'],
]

export default function Dashboard() {
  const [range, setRange] = useState<'week' | 'month'>('week')
  const fullMinutes = weeklyCiTime.reduce((s, d) => s + d.full, 0)
  const impactMinutes = weeklyCiTime.reduce((s, d) => s + d.impactci, 0)
  const savedHours = ((fullMinutes - impactMinutes) / 60).toFixed(1)
  const latest = pullRequests[0]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description={`How ImpactCI handled pull requests on ${repository.name}.`}
        action={
          <Segmented
            value={range}
            onChange={setRange}
            options={[
              { value: 'week', label: 'This week' },
              { value: 'month', label: 'Last 30 days' },
            ]}
          />
        }
      />

      {/* Latest run */}
      <section className="panel-dark overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-4 px-7 pt-6">
          <div>
            <div className="text-sm text-[#8b93a7]">Latest pull request, #{latest.id}</div>
            <h2 className="mt-1 text-xl font-semibold">{latest.title}</h2>
          </div>
          <Link to="/app/pulls" className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-cobalt-soft">
            View pull request
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-px bg-ink-3 md:grid-cols-4">
          {[
            [`${latest.testsRun} / ${repository.totalTests.toLocaleString()}`, 'tests run', ''],
            [formatDuration(latest.timeSeconds), 'run time', ''],
            [formatDuration(repository.fullSuiteSeconds - latest.timeSeconds), 'saved against a full run', 'text-ember'],
            ['1 failure', 'explained on the pull request', 'text-[#ff8a8d]'],
          ].map(([v, l, c]) => (
            <div key={l} className="bg-ink px-7 py-5">
              <div className={`num text-2xl font-semibold ${c}`}>{v}</div>
              <div className="mt-1 text-sm text-[#8b93a7]">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Key figures */}
      <section className="panel grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-line">
        <div className="p-6">
          <Figure value="27%" label="of tests run per pull request" />
          <p className="mt-3 text-xs text-faint">Down from 100% in week one</p>
        </div>
        <div className="p-6">
          <Figure value={`${savedHours} h`} label="CI time saved" tone="mint" />
          <p className="mt-3 text-xs text-faint">{fullMinutes} min would have run, {impactMinutes} min did</p>
        </div>
        <div className="p-6">
          <Figure value="99.4%" label="of injected bugs still caught" />
          <p className="mt-3 flex items-center gap-1 text-xs text-faint">
            <ShieldCheck size={12} /> Full run for build file changes
          </p>
        </div>
        <div className="p-6">
          <Figure value={String(flakyTests.length)} label="flaky tests found" tone="ember" />
          <p className="mt-3 text-xs text-faint">{flakyTests.filter((f) => f.quarantined).length} quarantined, 23 reruns avoided</p>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="CI minutes per day" description="Full test suite compared with the tests ImpactCI selected" className="xl:col-span-2">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyCiTime} barGap={3} barCategoryGap="28%">
                <CartesianGrid strokeDasharray="2 4" vertical={false} stroke="#e2e6ee" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} tick={{ fill: '#5b6478' }} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} tick={{ fill: '#5b6478' }} width={32} />
                <Tooltip cursor={{ fill: '#f4f6fa' }} contentStyle={{ borderRadius: 8, border: '1px solid #e2e6ee', fontSize: 13 }} />
                <Bar dataKey="full" name="Full test suite" fill="#cfd5e1" radius={[3, 3, 0, 0]} />
                <Bar dataKey="impactci" name="With ImpactCI" fill="#f26b1d" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-5 text-xs text-muted">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#cfd5e1]" /> Full test suite</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-ember" /> With ImpactCI</span>
            <span className="ml-auto">Sunday is the nightly full run, so both bars match.</span>
          </div>
        </Panel>

        <Panel title={`What happened on #${latest.id}`} description="Every pull request goes through the same five steps">
          <ol className="relative space-y-5 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-line">
            {pipeline.map(([t, d], i) => (
              <li key={t} className="relative flex gap-3.5">
                <span className={`z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${i === 3 ? 'bg-signal' : 'bg-ink'}`}>{i + 1}</span>
                <div>
                  <div className="text-sm font-medium">{t}</div>
                  <div className="text-sm text-muted">{d}</div>
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <Panel title="Recent pull requests" action={<Link to="/app/pulls" className="text-sm font-medium text-cobalt hover:underline">View all</Link>} flush>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-y border-line bg-paper text-left text-xs text-muted">
                <th className="px-6 py-2.5 font-medium">Pull request</th>
                <th className="px-3 py-2.5 font-medium">Author</th>
                <th className="px-3 py-2.5 font-medium">Tests run</th>
                <th className="px-3 py-2.5 font-medium">Run time</th>
                <th className="px-3 py-2.5 font-medium">Saved</th>
                <th className="px-6 py-2.5 font-medium">Result</th>
              </tr>
            </thead>
            <tbody>
              {pullRequests.map((pr) => (
                <tr key={pr.id} className="border-b border-line last:border-0 hover:bg-paper/60">
                  <td className="px-6 py-3.5">
                    <Link to="/app/pulls" className="font-medium hover:text-cobalt">
                      <span className="text-muted">#{pr.id}</span> {pr.title}
                    </Link>
                    {pr.fullRun && <div className="mt-0.5 text-xs text-amber">Build file changed, so every test ran</div>}
                  </td>
                  <td className="px-3 py-3.5 text-muted">{pr.author}</td>
                  <td className="num px-3 py-3.5">
                    {pr.testsRun.toLocaleString()} <span className="text-faint">/ {repository.totalTests.toLocaleString()}</span>
                  </td>
                  <td className="num px-3 py-3.5">{formatDuration(pr.timeSeconds)}</td>
                  <td className="num px-3 py-3.5 font-medium text-mint">{pr.fullRun ? '–' : formatDuration(repository.fullSuiteSeconds - pr.timeSeconds)}</td>
                  <td className="px-6 py-3.5"><StatusBadge status={pr.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
