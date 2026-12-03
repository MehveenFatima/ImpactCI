import { useMemo } from 'react'
import { testClasses } from '../data/sampleData'
import { buildUsedByGraph, findImpact, pathTo } from '../lib/impact'

// Radial "impact map": the changed class sits in the centre, every hop of the
// reverse BFS is one ring further out, and the full test suite sits on the
// outer ring. Selected tests light up in ember; skipped tests stay hollow.

const SIZE = 640
const C = SIZE / 2
const TEST_R = 262

type Pt = { x: number; y: number; a: number }

const palette = {
  dark: { ring: 'rgba(255,255,255,.09)', edge: 'rgba(255,255,255,.14)', cls: '#ffffff', label: '#c8cfdd', skipStroke: '#4a5578', skipLabel: '#6b7591', hop: '#6b7591', testLabel: '#ffffff' },
  light: { ring: '#e2e6ee', edge: '#d5dae4', cls: '#131a2a', label: '#2a3556', skipStroke: '#c3c9d6', skipLabel: '#8b93a7', hop: '#8b93a7', testLabel: '#131a2a' },
}

const usedBy = buildUsedByGraph()

export default function ImpactMap({ changed, dark = false, className = '' }: { changed: string[]; dark?: boolean; className?: string }) {
  const p = dark ? palette.dark : palette.light
  const impact = useMemo(() => findImpact(changed, usedBy), [changed])

  const layout = useMemo(() => {
    const depth = (n: string) => pathTo(n, impact.parent).length - 1
    const classes = [...impact.affectedClasses]
    const maxDepth = Math.max(0, ...classes.map(depth))
    const ringR = (d: number) => (d * TEST_R) / (maxDepth + 1.35)
    const pos: Record<string, Pt> = {}

    // Changed classes: centre (or a small ring if several changed).
    changed.forEach((c, i) => {
      const a = (i / changed.length) * Math.PI * 2 - Math.PI / 2
      const r = changed.length > 1 ? 34 : 0
      pos[c] = { x: C + r * Math.cos(a), y: C + r * Math.sin(a), a }
    })

    // Impacted classes ring by ring; children fan out around their parent's angle.
    for (let d = 1; d <= maxDepth; d++) {
      const atDepth = classes.filter((c) => depth(c) === d)
      if (d === 1 && changed.length === 1) {
        atDepth.forEach((c, i) => {
          const a = (i / atDepth.length) * Math.PI * 2 - Math.PI / 2 + Math.PI / 3
          pos[c] = { x: C + ringR(d) * Math.cos(a), y: C + ringR(d) * Math.sin(a), a }
        })
        continue
      }
      const byParent: Record<string, string[]> = {}
      atDepth.forEach((c) => (byParent[impact.parent.get(c)!] ??= []).push(c))
      Object.entries(byParent).forEach(([parent, kids]) => {
        const pa = pos[parent]?.a ?? -Math.PI / 2
        kids.forEach((c, i) => {
          const a = pa + (i - (kids.length - 1) / 2) * (0.62 / d)
          pos[c] = { x: C + ringR(d) * Math.cos(a), y: C + ringR(d) * Math.sin(a), a }
        })
      })
    }

    // Test suite on the outer ring: selected tests take the slot nearest their parent.
    const slots = testClasses.map((_, i) => (i / testClasses.length) * Math.PI * 2 - Math.PI / 2)
    const free = new Set(slots.map((_, i) => i))
    const angleDist = (x: number, y: number) => Math.abs(Math.atan2(Math.sin(x - y), Math.cos(x - y)))
    const selected = testClasses.filter((t) => impact.affectedTests.has(t.name))
    selected
      .map((t) => ({ t, pa: pos[impact.parent.get(t.name)!]?.a ?? 0 }))
      .sort((x, y) => x.pa - y.pa)
      .forEach(({ t, pa }) => {
        let best = -1
        free.forEach((i) => {
          if (best < 0 || angleDist(slots[i], pa) < angleDist(slots[best], pa)) best = i
        })
        free.delete(best)
        pos[t.name] = { x: C + TEST_R * Math.cos(slots[best]), y: C + TEST_R * Math.sin(slots[best]), a: slots[best] }
      })
    testClasses
      .filter((t) => !impact.affectedTests.has(t.name))
      .forEach((t) => {
        const i = [...free][0]
        free.delete(i)
        pos[t.name] = { x: C + TEST_R * Math.cos(slots[i]), y: C + TEST_R * Math.sin(slots[i]), a: slots[i] }
      })

    return { pos, depth, maxDepth, ringR }
  }, [changed, impact])

  const { pos, depth, maxDepth, ringR } = layout
  const lit = [...impact.affectedClasses, ...impact.affectedTests]
  const STEP = 0.32 // seconds per BFS hop

  const label = (name: string, pt: Pt, color: string, weight: number, size: number, center = false) => {
    if (center) {
      return (
        <text x={pt.x} y={pt.y + 26} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize={size} fontWeight={weight} fill={color}>
          {name}
        </text>
      )
    }
    const cos = Math.cos(pt.a)
    const sin = Math.sin(pt.a)
    const anchor = cos > 0.35 ? 'start' : cos < -0.35 ? 'end' : 'middle'
    const dx = anchor === 'start' ? 13 : anchor === 'end' ? -13 : 0
    const dy = anchor === 'middle' ? (sin > 0 ? 24 : -14) : 5
    return (
      <text x={pt.x + dx} y={pt.y + dy} textAnchor={anchor} fontFamily="IBM Plex Mono, monospace" fontSize={size} fontWeight={weight} fill={color}>
        {name}
      </text>
    )
  }

  return (
    <svg
      viewBox={`-120 0 ${SIZE + 240} ${SIZE}`}
      className={className}
      role="img"
      aria-label={`Impact map: a change to ${changed.join(', ') || 'nothing'} reaches ${impact.affectedTests.size} of ${testClasses.length} test classes`}
    >
      {/* rings: one per BFS hop, plus the test suite */}
      {Array.from({ length: maxDepth }, (_, i) => i + 1).map((d) => (
        <g key={d}>
          <circle cx={C} cy={C} r={ringR(d)} fill="none" stroke={p.ring} strokeDasharray="3 5" />
          <text x={C} y={C + ringR(d) - 7} textAnchor="middle" fontSize={12} fill={p.hop}>
            {d === 1 ? '1 hop' : `${d} hops`}
          </text>
        </g>
      ))}
      <circle cx={C} cy={C} r={TEST_R} fill="none" stroke={p.ring} />

      <g key={changed.join('+')}>
        {changed.length > 0 &&
          [0, 0.8, 1.6].map((delay) => (
            <circle key={delay} cx={C} cy={C} r={TEST_R} fill="none" stroke="#f26b1d" strokeWidth={1.5} className="ripple-ring" style={{ animationDelay: `${delay}s`, opacity: 0 }} />
          ))}

        {/* BFS tree edges */}
        {lit.map((n) => {
          const parent = impact.parent.get(n)
          if (!parent || !pos[parent] || !pos[n]) return null
          const a = pos[parent]
          const b = pos[n]
          const isTest = impact.affectedTests.has(n)
          return (
            <line
              key={`${parent}-${n}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={isTest ? '#f26b1d' : dark ? 'rgba(242,107,29,.55)' : '#f5a06e'}
              strokeWidth={isTest ? 2 : 1.5}
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1}
              className="draw"
              style={{ animationDelay: `${(depth(n) - 1) * STEP + 0.15}s` }}
            />
          )
        })}

        {/* skipped tests */}
        {testClasses
          .filter((t) => !impact.affectedTests.has(t.name))
          .map((t) => (
            <g key={t.name}>
              <circle cx={pos[t.name].x} cy={pos[t.name].y} r={5} fill={dark ? '#131a2a' : '#ffffff'} stroke={p.skipStroke} strokeWidth={1.5} />
              {label(t.name, pos[t.name], p.skipLabel, 400, 13)}
            </g>
          ))}

        {/* impacted classes */}
        {[...impact.affectedClasses].map((c) => (
          <g key={c} className="reveal" style={{ animationDelay: `${depth(c) * STEP}s` }}>
            <circle cx={pos[c].x} cy={pos[c].y} r={5.5} fill={p.cls} />
            {label(c, pos[c], p.label, 500, 13.5)}
          </g>
        ))}

        {/* selected tests */}
        {testClasses
          .filter((t) => impact.affectedTests.has(t.name))
          .map((t) => (
            <g key={t.name} className="reveal" style={{ animationDelay: `${depth(t.name) * STEP}s` }}>
              <circle cx={pos[t.name].x} cy={pos[t.name].y} r={12} fill="#f26b1d" opacity={0.18} />
              <circle cx={pos[t.name].x} cy={pos[t.name].y} r={6.5} fill="#f26b1d" />
              {label(t.name, pos[t.name], p.testLabel, 600, 14)}
            </g>
          ))}

        {/* changed classes */}
        {changed.map((c) => (
          <g key={c}>
            <circle cx={pos[c].x} cy={pos[c].y} r={16} fill="#e5484d" opacity={0.18} />
            <circle cx={pos[c].x} cy={pos[c].y} r={9} fill="#e5484d" />
            {label(c, pos[c], dark ? '#ffffff' : '#131a2a', 600, 15, true)}
          </g>
        ))}
      </g>
    </svg>
  )
}
