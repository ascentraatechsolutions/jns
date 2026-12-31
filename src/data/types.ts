import type { CategoryId } from './categories'

export interface TechnicalDocument {
  label: string
  url: string
}

/** Mirrors the future database model. Optional fields stay empty until verified. */
export interface Product {
  id: string
  slug: string
  name: string
  productCode?: string
  casNumber?: string
  category: CategoryId
  productType?: string
  chemicalName?: string
  synonyms?: string[]
  molecularFormula?: string
  molecularWeight?: string
  description?: string
  packagingOptions?: string[]
  /** Only set from verified stock data. Unset means "Enquire". */
  availabilityStatus?: 'In Stock' | 'Made to Order'
  technicalDocuments?: TechnicalDocument[]
  featured?: boolean
  /** Address of the structure picture shown under the formula. */
  image?: string
  relatedProductIds?: string[]
}
