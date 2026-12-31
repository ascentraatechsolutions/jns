// Server only: reads the database while a page is being rendered.
import { cache } from 'react'
import { listContent } from '../../server/content.js'
import { listProducts } from '../../server/products.js'
import type { Overrides } from '../content/store'
import type { Product } from '../data/types'

/** null when the database cannot be reached; the page then asks for the data itself. */
const attempt = async <T>(read: () => Promise<unknown>) => {
  try {
    return (await read()) as T
  } catch (error) {
    console.error('[page]', (error as Error).message)
    return null
  }
}

export const loadContent = cache(() => attempt<Overrides>(listContent))
export const loadProducts = cache(() => attempt<Product[]>(listProducts))
