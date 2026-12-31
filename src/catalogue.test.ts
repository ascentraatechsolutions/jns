import { describe, expect, it } from 'vitest'
import { products, findProduct } from './data/products'
import { filterWithoutLetter, letterCounts, letterOf, paginate, sortProducts, relatedProducts, type ProductQuery } from './utils/productFilters'
import { isEmail, isPhone, isQuantity, resumeError } from './utils/validators'

const query: ProductQuery = { search: '', letter: '', categories: [], types: [], weights: [], name: '', availability: '', sort: 'name-asc', page: 1, perPage: 12 }
const names = (q: Partial<ProductQuery>) => filterWithoutLetter(products, { ...query, ...q }).map((p) => p.name)

const weights: Record<string, number> = { H: 1.008, B: 10.81, C: 12.011, N: 14.007, O: 15.999, F: 18.998, Na: 22.99, Mg: 24.305, P: 30.974, S: 32.06, Cl: 35.45, K: 39.098, Ca: 40.078, Mn: 54.938, Ni: 58.693, Cu: 63.546, Zn: 65.38, Br: 79.904, Ru: 101.07, Pd: 106.42, I: 126.904, Cs: 132.905, Pt: 195.084 }

describe('demonstration data', () => {
  it('has unique ids, slugs and codes', () => {
    for (const key of ['id', 'slug', 'productCode'] as const) expect(new Set(products.map((p) => p[key])).size).toBe(products.length)
  })
  it('has CAS numbers with valid check digits', () => {
    for (const p of products) {
      const digits = p.casNumber!.replace(/-/g, '')
      const body = [...digits.slice(0, -1)].reverse()
      const sum = body.reduce((total, d, i) => total + Number(d) * (i + 1), 0)
      expect(sum % 10, `${p.name} ${p.casNumber}`).toBe(Number(digits.at(-1)))
    }
  })
  it('has molecular weights that agree with the formulas', () => {
    for (const p of products) {
      let total = 0
      // Expand one level of brackets is not needed: formulas are stored flat.
      for (const [, el, n] of p.molecularFormula!.matchAll(/([A-Z][a-z]?)(\d*)/g)) total += weights[el] * Number(n || 1)
      expect(Math.abs(total - Number(p.molecularWeight)), `${p.name}: ${total.toFixed(2)}`).toBeLessThan(0.3)
    }
  })
})

describe('filtering', () => {
  it('searches name, code, CAS, category and synonym', () => {
    expect(names({ search: 'acetone' })).toContain('Acetone')
    expect(names({ search: 'demo-mc-001' })).toHaveLength(1)
    expect(names({ search: '67-64-1' })).toEqual(['Acetone'])
    expect(names({ search: '67641' })).toContain('Acetone')
    expect(names({ search: 'caustic' })).toEqual(['Sodium Hydroxide'])
    expect(names({ search: 'metal catalysts' }).length).toBeGreaterThan(5)
  })
  it('combines filters', () => {
    expect(names({ categories: ['organic'], types: ['Solvent'], name: 'ace' }).sort()).toEqual(['Acetonitrile', 'Butyl Acetate', 'Ethyl Acetate'])
  })
  it('filters by molecular weight band', () => {
    expect(names({ weights: ['u100'] })).toContain('Acetone')
    expect(names({ weights: ['500up'] })).toContain('Tetrakis(triphenylphosphine)palladium(0)')
    const all = ['u100', '100-250', '250-500', '500up'].flatMap((w) => names({ weights: [w] }))
    expect(all).toHaveLength(products.length)
  })
  it('files locant prefixes under the parent letter', () => {
    expect(letterOf(findProduct('4-dimethylaminopyridine')!)).toBe('D')
    expect(letterOf(findProduct('n-n-dimethylformamide')!)).toBe('D')
    expect(letterOf(findProduct('n-bromosuccinimide')!)).toBe('N')
    expect(Object.values(letterCounts(products)).reduce((a, b) => a + b)).toBe(products.length)
  })
  it('sorts both directions', () => {
    const asc = sortProducts(products, 'name-asc')
    expect(asc[0].name).toBe('Acetic Acid')
    expect(sortProducts(products, 'name-desc')[0]).toBe(asc.at(-1))
  })
  it('clamps pagination', () => {
    const page = paginate(products, 999, 12)
    expect(page.current).toBe(page.pages)
    expect(page.to).toBe(products.length)
    expect(paginate([], 3, 12)).toMatchObject({ current: 1, pages: 1, from: 0, to: 0 })
  })
  it('suggests related products from the same category', () => {
    const p = findProduct('xphos-pd-g3')!
    expect(relatedProducts(products, p).every((r) => r.category === p.category && r.id !== p.id)).toBe(true)
  })
})

describe('validators', () => {
  it('checks contact fields', () => {
    expect(isEmail('a@b.co')).toBe(true)
    expect(isEmail('a@b')).toBe(false)
    expect(isPhone('+91 63030 79026')).toBe(true)
    expect(isPhone('12345')).toBe(false)
    expect(isPhone('phone 1234567')).toBe(false)
  })
  it('checks quantities and resumes', () => {
    expect([isQuantity(''), isQuantity('2.5'), isQuantity('0'), isQuantity('-1'), isQuantity('abc')]).toEqual([true, true, false, false, false])
    expect(resumeError({ name: 'cv.PDF', size: 10 })).toBe('')
    expect(resumeError({ name: 'cv.exe', size: 10 })).not.toBe('')
    expect(resumeError({ name: 'cv.pdf', size: 6 * 1024 * 1024 })).not.toBe('')
  })
})
