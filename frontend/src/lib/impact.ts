// Change impact analysis: the same idea the Spring Boot engine will use.
// 1. Build a reverse "used-by" graph (who depends on me?).
// 2. Start a BFS from the changed classes.
// 3. Every test class reached by the BFS is an affected test.
// Time complexity: O(V + E).

import { classDependencies, testClasses } from '../data/sampleData'

export type UsedByGraph = Record<string, string[]>

export function buildUsedByGraph(): UsedByGraph {
  const usedBy: UsedByGraph = {}
  const add = (from: string, to: string) => {
    ;(usedBy[from] ??= []).push(to)
  }
  for (const cls of Object.keys(classDependencies)) usedBy[cls] ??= []
  for (const [cls, deps] of Object.entries(classDependencies)) {
    for (const dep of deps) add(dep, cls)
  }
  for (const t of testClasses) {
    usedBy[t.name] ??= []
    for (const c of t.covers) add(c, t.name)
  }
  return usedBy
}

export interface ImpactResult {
  affectedClasses: Set<string>
  affectedTests: Set<string>
  parent: Map<string, string>
}

export function findImpact(changed: string[], usedBy: UsedByGraph): ImpactResult {
  const testNames = new Set(testClasses.map((t) => t.name))
  const visited = new Set<string>(changed)
  const parent = new Map<string, string>()
  const queue = [...changed]

  while (queue.length > 0) {
    const current = queue.shift()!
    for (const next of usedBy[current] ?? []) {
      if (!visited.has(next)) {
        visited.add(next)
        parent.set(next, current)
        queue.push(next)
      }
    }
  }

  const affectedTests = new Set([...visited].filter((n) => testNames.has(n)))
  const affectedClasses = new Set([...visited].filter((n) => !testNames.has(n) && !changed.includes(n)))
  return { affectedClasses, affectedTests, parent }
}

// Rebuilds the path from a changed class to a node (shows WHY a test was selected).
export function pathTo(node: string, parent: Map<string, string>): string[] {
  const path = [node]
  let cur = node
  while (parent.has(cur)) {
    cur = parent.get(cur)!
    path.unshift(cur)
  }
  return path
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.round(seconds % 60)
  return m > 0 ? `${m}m ${s.toString().padStart(2, '0')}s` : `${s}s`
}
