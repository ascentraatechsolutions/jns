import type { CategoryId } from '../../data/categories'

/** Line illustrations drawn for the category cards. */
const art: Record<Exclude<CategoryId, 'inorganic'>, string> = {
  // Storage drums and tank
  industrial: 'M40 100V42c0-6 14-10 30-10s30 4 30 10v58c0 6-14 10-30 10s-30-4-30-10zM40 42c0 6 14 10 30 10s30-4 30-10M40 65c0 6 14 10 30 10s30-4 30-10M40 85c0 6 14 10 30 10s30-4 30-10M116 110V68h44v42M122 68v-9h32v9M116 82h44M116 96h44M30 112h142',
  // Flask and benzene ring
  organic: 'M68 25h30M74 25v30L48 101c-3 6 1 11 7 11h56c6 0 10-5 7-11L92 55V25M58 84h50M140 36l23 13v27l-23 13-23-13V49zM140 45l15 9M125 54v18M140 80l15-9M93 40h10l14 9',
  // Lattice cube
  'metal-catalysts': 'M100 22l48 27v55l-48 27-48-27V49zM52 49l48 28 48-28M100 77v54M52 104l48-27 48 27M100 22v55',
  // Connected molecule
  specialty: 'M62 96l30-28 34 16 28-34M92 68L76 34M126 84l6 32',
}

const nodes: Partial<Record<CategoryId, [number, number, number][]>> = {
  'metal-catalysts': [[100, 22, 7], [148, 49, 7], [148, 104, 7], [100, 131, 7], [52, 104, 7], [52, 49, 7], [100, 77, 9]],
  specialty: [[62, 96, 12], [92, 68, 9], [126, 84, 11], [154, 50, 8], [76, 34, 7], [132, 116, 7]],
}

export default function CategoryArt({ id }: { id: Exclude<CategoryId, 'inorganic'> }) {
  return (
    <svg viewBox="0 0 200 145" className="h-full w-full" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={art[id]} />
      {nodes[id]?.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="white" />)}
    </svg>
  )
}
