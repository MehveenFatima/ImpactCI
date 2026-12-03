import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { PageHeader, Panel } from '../components/ui'
import { evaluation, prTimeComparison, weeklyTrend } from '../data/sampleData'

const axis = { tickLine: false, axisLine: false, fontSize: 12, tick: { fill: '#5b6478' } }
const tooltip = { contentStyle: { borderRadius: 8, border: '1px solid #e2e6ee', fontSize: 13 } }

function Legend({ items }: { items: [string, string][] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-5 text-xs text-muted">
      {items.map(([color, label]) => (
        <span key={label} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: color }} /> {label}
        </span>
      ))}
    </div>
  )
}

export default function Insights() {
  return (
    <div className="space-y-6">
      <PageHeader title="Insights" description="Whether ImpactCI is saving time without letting bugs through." />

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Tests run and bugs caught" description="Percent per week. Week one runs everything while the model learns.">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 4" vertical={false} stroke="#e2e6ee" />
                <XAxis dataKey="week" {...axis} />
                <YAxis domain={[0, 100]} {...axis} width={32} />
                <Tooltip {...tooltip} />
                <Line type="monotone" dataKey="caught" name="Bugs caught" stroke="#12a594" strokeWidth={2.5} dot={{ r: 3.5 }} />
                <Line type="monotone" dataKey="run" name="Tests run" stroke="#f26b1d" strokeWidth={2.5} dot={{ r: 3.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <Legend items={[['#12a594', 'Bugs caught'], ['#f26b1d', 'Tests run']]} />
        </Panel>

        <Panel title="Minutes per pull request" description="The full suite always takes about 18.7 minutes.">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={prTimeComparison} barGap={3} barCategoryGap="26%" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 4" vertical={false} stroke="#e2e6ee" />
                <XAxis dataKey="pr" {...axis} />
                <YAxis {...axis} width={32} />
                <Tooltip cursor={{ fill: '#f4f6fa' }} {...tooltip} />
                <Bar dataKey="full" name="Full test suite" fill="#cfd5e1" radius={[3, 3, 0, 0]} />
                <Bar dataKey="impactci" name="With ImpactCI" fill="#f26b1d" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <Legend items={[['#cfd5e1', 'Full test suite'], ['#f26b1d', 'With ImpactCI']]} />
        </Panel>
      </div>

      <Panel
        title="Evaluation targets"
        description="We replay real commits from open-source Java projects and inject bugs with PIT mutation testing. These are the results we are aiming for."
        flush
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-y border-line bg-paper text-left text-xs text-muted">
                <th className="px-6 py-2.5 font-medium">Project</th>
                <th className="px-3 py-2.5 font-medium">Commits replayed</th>
                <th className="px-3 py-2.5 font-medium">Injected bugs</th>
                <th className="px-3 py-2.5 font-medium">Tests run</th>
                <th className="px-3 py-2.5 font-medium">Bugs caught</th>
                <th className="px-6 py-2.5 font-medium">CI time saved</th>
              </tr>
            </thead>
            <tbody>
              {evaluation.map((e) => (
                <tr key={e.project} className="num border-b border-line last:border-0">
                  <td className="px-6 py-3.5 font-medium">{e.project}</td>
                  <td className="px-3 py-3.5">{e.commits}</td>
                  <td className="px-3 py-3.5">{e.mutants.toLocaleString()}</td>
                  <td className="px-3 py-3.5">{e.testsRun}</td>
                  <td className="px-3 py-3.5 font-semibold text-mint">{e.faultsCaught}</td>
                  <td className="px-6 py-3.5 font-semibold text-ember">{e.timeSaved}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
