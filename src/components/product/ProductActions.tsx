import type { Product } from '../../data/types'

export function StockStatus({ product }: { product: Product }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${product.availabilityStatus ? 'bg-green/15 text-green-dark' : 'bg-amber-100 text-amber-900'}`}>
      {product.availabilityStatus ?? 'Enquire'}
    </span>
  )
}
