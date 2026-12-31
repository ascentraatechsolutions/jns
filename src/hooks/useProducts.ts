import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import { categories, type CategoryId } from '../data/categories'
import { useCatalogue } from '../data/catalogue'
import { ALPHABET, PAGE_SIZES, filterWithoutLetter, letterCounts, letterOf, paginate, sortProducts, type ProductQuery, type SortKey } from '../utils/productFilters'

export type ProductView = 'names' | 'grid' | 'list'

/** Catalogue state lives in the URL so filters survive paging, back and refresh. */
export function useProducts() {
  const params = useSearchParams()!
  const { products } = useCatalogue()

  const query = useMemo<ProductQuery>(() => {
    const list = (key: string) => params.get(key)?.split(',').filter(Boolean) ?? []
    const letter = (params.get('letter') ?? '').toUpperCase()
    const sort = params.get('sort') as SortKey
    const per = Number(params.get('per'))
    return {
      search: params.get('q') ?? '',
      letter: ALPHABET.includes(letter) ? letter : '',
      categories: list('category').filter((c): c is CategoryId => categories.some((x) => x.id === c)),
      types: list('type'),
      weights: list('mw'),
      name: params.get('name') ?? '',
      availability: params.get('availability') ?? '',
      sort: ['name-asc', 'name-desc', 'category'].includes(sort) ? sort : 'name-asc',
      page: Number(params.get('page')) || 1,
      perPage: PAGE_SIZES.includes(per) ? per : PAGE_SIZES[0],
    }
  }, [params])

  const param = params.get('view')
  const view: ProductView = param === 'grid' || param === 'list' ? param : 'names'

  const setQuery = useCallback(
    (patch: Partial<Record<'q' | 'letter' | 'category' | 'type' | 'mw' | 'name' | 'availability' | 'sort' | 'page' | 'per' | 'view', string>>) => {
      // Read the live address: the rendered params can lag behind it for a moment, and
      // building from them would undo a change made just before this one.
      const next = new URLSearchParams(window.location.search)
      // Any change other than paging or layout starts again at page 1.
      if (!('page' in patch) && !('view' in patch)) next.delete('page')
      for (const [key, value] of Object.entries(patch)) {
        if (value) next.set(key, value)
        else next.delete(key)
      }
      const address = next.size ? `?${next}` : window.location.pathname
      // Next.js follows the address without reloading or scrolling. Only paging adds a history step.
      if ('page' in patch) window.history.pushState(null, '', address)
      else window.history.replaceState(null, '', address)
    },
    [],
  )

  const clearAll = useCallback(() => setQuery({ q: '', letter: '', category: '', type: '', mw: '', name: '', availability: '' }), [setQuery])

  const results = useMemo(() => {
    const beforeLetter = filterWithoutLetter(products, query)
    const filtered = sortProducts(query.letter ? beforeLetter.filter((p) => letterOf(p) === query.letter) : beforeLetter, query.sort)
    return { counts: letterCounts(beforeLetter), totalBeforeLetter: beforeLetter.length, total: filtered.length, // The name directory shows everything at once; cards and rows are paged.
      ...(view === 'names' ? paginate(filtered, 1, Math.max(1, filtered.length)) : paginate(filtered, query.page, query.perPage)) }
  }, [products, query, view])

  const activeFilters = !!(query.search || query.letter || query.categories.length || query.types.length || query.weights.length || query.name || query.availability)

  return { query, view, setQuery, clearAll, activeFilters, ...results }
}
