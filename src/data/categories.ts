export const categories = [
  { id: 'industrial', name: 'Industrial Chemicals', short: 'Bulk acids, alkalis, solvents and process chemicals for manufacturing.' },
  { id: 'organic', name: 'Organic Chemicals', short: 'Organic solvents, reagents and building blocks.' },
  { id: 'inorganic', name: 'Inorganic Chemicals', short: 'Inorganic salts, oxides and reagents.' },
  { id: 'metal-catalysts', name: 'Metal Catalysts', short: 'Palladium, nickel, copper and other metal catalysts.' },
  { id: 'specialty', name: 'Specialty Chemicals', short: 'Ligands, coupling reagents and application-specific chemicals.' },
] as const

export type CategoryId = (typeof categories)[number]['id']

export const categoryName = (id: CategoryId) => categories.find((c) => c.id === id)!.name
