import { categoryName, type CategoryId } from '../data/categories'
import type { Product } from '../data/types'

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
export const PAGE_SIZES = [12, 24, 48]
export type SortKey = 'name-asc' | 'name-desc' | 'category'

/** Molecular weight bands, in g/mol. */
export const WEIGHT_BANDS = [
  { id: 'u100', label: 'Under 100', min: 0, max: 100 },
  { id: '100-250', label: '100 to 250', min: 100, max: 250 },
  { id: '250-500', label: '250 to 500', min: 250, max: 500 },
  { id: '500up', label: '500 and above', min: 500, max: Infinity },
]

export const weightBand = (p: Product) =>
  p.molecularWeight ? WEIGHT_BANDS.find((b) => Number(p.molecularWeight) >= b.min && Number(p.molecularWeight) < b.max)?.id : undefined

export interface ProductQuery {
  search: string
  letter: string
  categories: CategoryId[]
  types: string[]
  weights: string[]
  name: string
  availability: string
  sort: SortKey
  page: number
  perPage: number
}

/** Chemical locants are ignored when filing: "4-Dimethylaminopyridine" sits under D. */
const LOCANTS = /^(?:(?:N,N|tert|sec|n)-|[\d,'()\[\]\-\s])+/

export const sortName = (p: Product) => p.name.replace(LOCANTS, '') || p.name
export const letterOf = (p: Product) => sortName(p).charAt(0).toUpperCase()

const squash = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '')

export function matchesSearch(p: Product, search: string) {
  const term = search.trim().toLowerCase()
  if (!term) return true
  const haystack = [p.name, p.productCode, p.casNumber, p.chemicalName, categoryName(p.category), ...(p.synonyms ?? [])]
    .filter(Boolean) as string[]
  // Also compare without punctuation so "64197" finds CAS 64-19-7.
  const bare = squash(term)
  return haystack.some((h) => h.toLowerCase().includes(term) || (bare.length > 2 && squash(h).includes(bare)))
}

/** Every filter except the alphabet, so the A–Z bar can show what each letter would return. */
export function filterWithoutLetter(list: Product[], q: ProductQuery) {
  const name = q.name.trim().toLowerCase()
  return list.filter(
    (p) =>
      matchesSearch(p, q.search) &&
      (!q.categories.length || q.categories.includes(p.category)) &&
      (!q.types.length || (!!p.productType && q.types.includes(p.productType))) &&
      (!name || p.name.toLowerCase().includes(name)) &&
      (!q.weights.length || q.weights.includes(weightBand(p) ?? '')) &&
      (!q.availability || p.availabilityStatus === q.availability),
  )
}

export function letterCounts(list: Product[]) {
  const counts: Record<string, number> = {}
  for (const p of list) counts[letterOf(p)] = (counts[letterOf(p)] ?? 0) + 1
  return counts
}

export function sortProducts(list: Product[], sort: SortKey) {
  const byName = (a: Product, b: Product) => sortName(a).localeCompare(sortName(b))
  return [...list].sort((a, b) => {
    if (sort === 'name-desc') return byName(b, a)
    if (sort === 'category') return categoryName(a.category).localeCompare(categoryName(b.category)) || byName(a, b)
    return byName(a, b)
  })
}

export function paginate<T>(list: T[], page: number, perPage: number) {
  const pages = Math.max(1, Math.ceil(list.length / perPage))
  const current = Math.min(Math.max(1, page), pages)
  return { pages, current, items: list.slice((current - 1) * perPage, current * perPage), from: list.length ? (current - 1) * perPage + 1 : 0, to: Math.min(current * perPage, list.length) }
}

/** Same category, with the same product type first. */
export const relatedProducts = (list: Product[], product: Product, limit = 4) =>
  list
    .filter((p) => p.id !== product.id && p.category === product.category)
    .sort((a, b) => Number(b.productType === product.productType) - Number(a.productType === product.productType))
    .slice(0, limit)
