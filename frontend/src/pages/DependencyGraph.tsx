import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import {
  Background,
  Controls,
  MarkerType,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
} from '@xyflow/react'
import { RotateCcw } from 'lucide-react'
import { classDependencies, repository, testClasses } from '../data/sampleData'
import { buildUsedByGraph, findImpact, formatDuration, pathTo } from '../lib/impact'
import { Figure, PageHeader, PathChain, Segmented } from '../components/ui'
import ImpactMap from '../components/ImpactMap'

const presets = [
  { label: '#2187 Tokeniser', changed: ['Tokeniser'] },
  { label: '#2186 QueryParser, Selector', changed: ['QueryParser', 'Selector'] },
  { label: '#2185 Safelist', changed: ['Safelist'] },
  { label: 'Element', changed: ['Element'] },
]

// Column = how deep the class sits in the dependency chain (longest path).
function computeLevels(): Record<string, number> {
  const memo: Record<string, number> = {}
  const level = (c: string): number => {
    if (memo[c] !== undefined) return memo[c]
    const deps = classDependencies[c]
    memo[c] = deps.length === 0 ? 0 : 1 + Math.max(...deps.map(level))
    return memo[c]
  }
  Object.keys(classDependencies).forEach(level)
  return memo
}

const COL = 190
const ROW = 60
const NODE_W = 160

export default function DependencyGraph() {
  const usedBy = useMemo(buildUsedByGraph, [])
  const [view, setView] = useState<'map' | 'graph'>('map')
  const [changed, setChanged] = useState<string[]>(['Tokeniser'])
  const impact = useMemo(() => findImpact(changed, usedBy), [changed, usedBy])

  const layout = useMemo(() => {
    const levels = computeLevels()
    const maxLevel = Math.max(...Object.values(levels))
    const columns: Record<number, string[]> = {}
    for (const [c, l] of Object.entries(levels)) (columns[l] ??= []).push(c)
    const tallest = testClasses.length
    const pos: Record<string, { x: number; y: number }> = {}
    for (const [l, names] of Object.entries(columns)) {
      const gap = (tallest * ROW) / (names.length + 1)
      names.forEach((n, i) => (pos[n] = { x: Number(l) * COL, y: gap * (i + 1) - ROW / 2 }))
    }
    // Test column ordered by the height of the class each test covers (fewer crossing lines).
    const tests = [...testClasses].sort((a, b) => pos[a.covers[0]].y - pos[b.covers[0]].y)
    tests.forEach((t, i) => (pos[t.name] = { x: (maxLevel + 1) * COL + 50, y: i * ROW }))
    return pos
  }, [])

  const buildNodes = (): Node[] => {
    const testSet = new Set(testClasses.map((t) => t.name))
    return Object.entries(layout).map(([name, position]) => {
      const isTest = testSet.has(name)
      const isChanged = changed.includes(name)
      const isAffected = impact.affectedClasses.has(name)
      const isSelectedTest = impact.affectedTests.has(name)
      let style: CSSProperties = { background: '#ffffff', border: '1px solid #d5dae4', color: '#131a2a' }
      if (isTest) style = { background: '#ffffff', border: '1px dashed #c3c9d6', color: '#8b93a7' }
      if (isAffected) style = { background: '#fff0e6', border: '1.5px solid #f26b1d', color: '#131a2a' }
      if (isSelectedTest) style = { background: '#f26b1d', border: '1.5px solid #f26b1d', color: '#ffffff' }
      if (isChanged) style = { background: '#e5484d', border: '1.5px solid #e5484d', color: '#ffffff' }
      const count = testClasses.find((t) => t.name === name)?.tests
      return {
        id: name,
        position,
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        draggable: false,
        data: {
          label: (
            <div className="leading-tight">
              <div className="font-mono text-[12.5px] font-medium">{name}</div>
              {isTest && <div className="mt-0.5 text-[10.5px] opacity-80">{count} tests</div>}
            </div>
          ),
        },
        style: {
          ...style,
          width: NODE_W,
          borderRadius: isTest ? 999 : 8,
          padding: isTest ? '4px 10px' : '9px 10px',
          cursor: isTest ? 'default' : 'pointer',
          boxShadow: 'none',
        },
      }
    })
  }

  const buildEdges = (): Edge[] => {
    const lit = new Set([...changed, ...impact.affectedClasses, ...impact.affectedTests])
    const edges: Edge[] = []
    for (const [from, tos] of Object.entries(usedBy)) {
      for (const to of tos) {
        const on = lit.has(from) && lit.has(to) && impact.parent.get(to) === from
        edges.push({
          id: `${from}->${to}`,
          source: from,
          target: to,
          animated: on,
          style: { stroke: on ? '#f26b1d' : '#d5dae4', strokeWidth: on ? 2.2 : 1 },
          markerEnd: { type: MarkerType.ArrowClosed, color: on ? '#f26b1d' : '#d5dae4', width: 14, height: 14 },
        })
      }
    }
    return edges
  }

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(buildNodes())
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(buildEdges())
  useEffect(() => {
    setNodes(buildNodes())
    setEdges(buildEdges())
  }, [changed, impact])

  const toggle = (name: string) => {
    if (!(name in classDependencies)) return
    setChanged((c) => (c.includes(name) ? c.filter((x) => x !== name) : [...c, name]))
  }

  const selected = testClasses.filter((t) => impact.affectedTests.has(t.name))
  const testsRun = selected.reduce((s, t) => s + t.tests, 0)
  const estSeconds = testsRun * (repository.fullSuiteSeconds / repository.totalTests)
  const ratio = estSeconds / repository.fullSuiteSeconds

  return (
    <div>
      <PageHeader
        title="Dependency graph"
        description="Pick a change to see which tests ImpactCI would run, and the path that connects each one to the change."
        action={
          <Segmented
            value={view}
            onChange={setView}
            options={[
              { value: 'map', label: 'Impact map' },
              { value: 'graph', label: 'Full graph' },
            ]}
          />
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-muted">Change:</span>
        {presets.map((p) => {
          const active = JSON.stringify(p.changed) === JSON.stringify(changed)
          return (
            <button
              key={p.label}
              onClick={() => setChanged(p.changed)}
              aria-pressed={active}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-faint'
              }`}
            >
              {p.label}
            </button>
          )
        })}
        <button onClick={() => setChanged([])} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted hover:text-ink">
          <RotateCcw size={13} /> Clear
        </button>
        {view === 'graph' && <span className="ml-auto text-sm text-faint">Click any class to add or remove it from the change</span>}
      </div>

      <div className={`grid gap-6 ${view === 'map' ? 'xl:grid-cols-[1fr_340px]' : ''}`}>
        <div className="panel relative h-[620px] overflow-hidden">
          {view === 'map' ? (
            changed.length ? (
              <div className="flex h-full items-center justify-center p-4">
                <ImpactMap changed={changed} className="h-full max-h-[590px] w-auto max-w-full" />
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="font-medium">No change selected</p>
                <p className="mt-1 text-sm text-muted">Pick a pull request above to see what it reaches.</p>
              </div>
            )
          ) : (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeClick={(_, n) => toggle(n.id)}
              fitView
              fitViewOptions={{ padding: 0.08 }}
              nodesConnectable={false}
              proOptions={{ hideAttribution: true }}
              minZoom={0.3}
            >
              <Background gap={22} color="#e2e6ee" />
              <Controls showInteractive={false} />
            </ReactFlow>
          )}
          <div className="absolute bottom-4 left-4 flex flex-wrap gap-x-4 gap-y-1 rounded-lg border border-line bg-white/95 px-3 py-2 text-xs text-muted" style={view === 'graph' ? { left: 56 } : undefined}>
            <Key fill="#e5484d" label="Changed class" />
            <Key fill={view === 'map' ? '#131a2a' : '#fff0e6'} stroke={view === 'map' ? undefined : '#f26b1d'} label="Impacted class" />
            <Key fill="#f26b1d" label="Test that runs" />
            <Key fill="#ffffff" stroke="#c3c9d6" label="Test skipped" />
          </div>
        </div>

        <div className={view === 'map' ? 'space-y-6' : 'grid items-start gap-6 lg:grid-cols-2'}>
          <section className="panel p-6">
            <div className="text-sm text-muted">Changed</div>
            <div className="mt-1 font-mono text-sm font-medium text-signal">{changed.length ? changed.join(', ') : 'nothing yet'}</div>
            <div className="mt-6 grid grid-cols-2 gap-y-6">
              <Figure value={`${selected.length}/${testClasses.length}`} label="test classes" />
              <Figure value={String(impact.affectedClasses.size)} label="impacted classes" />
              <Figure value={String(testsRun)} label="tests to run" tone="ember" />
              <Figure value={`${Math.round((1 - testsRun / repository.totalTests) * 100)}%`} label="tests skipped" tone="mint" />
            </div>
            <div className="mt-6 border-t border-line pt-5">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Estimated run time</span>
                <span className="num font-semibold">{formatDuration(estSeconds)}</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-ember transition-[width] duration-500" style={{ width: `${Math.max(ratio * 100, 1)}%` }} />
              </div>
              <div className="mt-1.5 text-xs text-faint">Full suite takes {formatDuration(repository.fullSuiteSeconds)}</div>
            </div>
          </section>

          <section className="panel p-6">
            <h2 className="text-[15px] font-semibold">Why these tests</h2>
            <p className="mt-1 text-sm text-muted">The path the search followed from the change.</p>
            <ul className="mt-4 space-y-4">
              {selected.length === 0 && <li className="text-sm text-muted">Nothing selected, so nothing runs.</li>}
              {selected.map((t) => (
                <li key={t.name}>
                  <div className="text-sm font-medium">
                    {t.name} <span className="font-normal text-faint">{t.tests} tests</span>
                  </div>
                  <div className="mt-1">
                    <PathChain path={pathTo(t.name, impact.parent)} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}

function Key({ fill, stroke, label }: { fill: string; stroke?: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: fill, border: `1.5px solid ${stroke ?? fill}` }} />
      {label}
    </span>
  )
}
