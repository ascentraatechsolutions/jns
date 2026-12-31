/** Structures drawn by MoleculeCanvas. Coordinates are generated here, so no image files are needed. */
export type Element = 'C' | 'N' | 'O' | 'H' | 'A' | 'B'
export interface Model {
  atoms: { x: number; y: number; z: number; el: Element }[]
  bonds: [number, number][]
}
export type ModelName = 'caffeine' | 'fullerene' | 'crystal' | 'benzene' | 'helix' | 'network'

type P = [Element, number, number, number?]

const build = (points: P[], bonds: [number, number][]): Model => ({ atoms: points.map(([el, x, y, z = 0]) => ({ el, x, y, z })), bonds })

/** Joins every pair of points closer than `reach`. */
const near = (points: P[], reach: number) => {
  const bonds: [number, number][] = []
  points.forEach(([, x, y, z = 0], i) =>
    points.forEach(([, a, b, c = 0], j) => {
      if (j > i && Math.hypot(x - a, y - b, z - c) <= reach) bonds.push([i, j])
    }),
  )
  return build(points, bonds)
}

function caffeine() {
  const p: P[] = [
    ['N', -1.21, 0.7], ['C', -1.21, -0.7], ['N', 0, -1.4], ['C', 1.21, -0.7], ['C', 1.21, 0.7], ['C', 0, 1.4],
    ['N', 2.54, 1.13], ['C', 3.36, 0], ['N', 2.54, -1.13],
    ['O', 0, 2.65], ['O', -2.3, -1.33], ['C', -2.5, 1.45], ['C', 0, -2.88], ['C', 2.98, 2.53], ['H', 4.45, 0],
  ]
  const b: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6], [6, 7], [7, 8], [8, 3], [5, 9], [1, 10], [0, 11], [2, 12], [6, 13], [7, 14]]
  // Three hydrogens around each methyl carbon.
  for (const methyl of [11, 12, 13]) {
    const [, x, y] = p[methyl]
    const from = p[b.find(([, to]) => to === methyl)![0]]
    const out = Math.atan2(y - from[2], x - from[1])
    for (const [turn, z] of [[0, 0.9], [1.15, -0.45], [-1.15, -0.45]]) {
      b.push([methyl, p.length])
      p.push(['H', x + Math.cos(out + turn) * 0.95, y + Math.sin(out + turn) * 0.95, z])
    }
  }
  return build(p, b)
}

function fullerene() {
  const phi = (1 + Math.sqrt(5)) / 2
  const seeds = [[0, 1, 3 * phi], [1, 2 + phi, 2 * phi], [phi, 2, 2 * phi + 1]]
  const seen = new Map<string, P>()
  for (const [a, b, c] of seeds)
    for (const sa of [1, -1])
      for (const sb of [1, -1])
        for (const sc of [1, -1]) {
          const v = [a * sa, b * sb, c * sc].map((n) => n + 0) // turns -0 into 0
          for (let turn = 0; turn < 3; turn++) {
            const [x, y, z] = [v[turn], v[(turn + 1) % 3], v[(turn + 2) % 3]]
            seen.set([x, y, z].map((n) => n.toFixed(3)).join(), [seen.size % 5 === 0 ? 'O' : 'C', x, y, z])
          }
        }
  return near([...seen.values()], 2.05)
}

function crystal() {
  const p: P[] = []
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) p.push([(x + y + z) % 2 === 0 ? 'A' : 'B', x * 2, y * 2, z * 2])
  return near(p, 2.01)
}

function benzene() {
  const p: P[] = []
  const b: [number, number][] = []
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    p.push(['C', Math.cos(a) * 1.5, Math.sin(a) * 1.5])
    b.push([i, (i + 1) % 6])
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    b.push([i, p.length])
    p.push([i === 0 ? 'O' : i === 3 ? 'N' : 'H', Math.cos(a) * 2.75, Math.sin(a) * 2.75])
  }
  return build(p, b)
}

function helix() {
  const p: P[] = []
  const b: [number, number][] = []
  const steps = 16
  for (let i = 0; i < steps; i++) {
    const a = i * 0.55
    const y = (i - (steps - 1) / 2) * 0.55
    p.push(['N', Math.cos(a) * 1.8, y, Math.sin(a) * 1.8], ['O', -Math.cos(a) * 1.8, y, -Math.sin(a) * 1.8])
    b.push([i * 2, i * 2 + 1])
    if (i) b.push([i * 2 - 2, i * 2], [i * 2 - 1, i * 2 + 1])
  }
  return build(p, b)
}

function network() {
  const count = 46
  const p: P[] = Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / (count - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const a = i * Math.PI * (3 - Math.sqrt(5))
    return [i % 4 === 0 ? 'O' : i % 3 === 0 ? 'A' : 'N', Math.cos(a) * r * 3, y * 3, Math.sin(a) * r * 3]
  })
  return near(p, 1.75)
}

export const MODELS: Record<ModelName, () => Model> = { caffeine, fullerene, crystal, benzene, helix, network }
