import { Check, Plus, ShoppingCart } from 'lucide-react'
import { useRFQ } from '../../hooks/useRFQ'
import type { Product } from '../../data/types'

export function AddToRfq({ product, small, className = '' }: { product: Product; small?: boolean; className?: string }) {
  const { add, has } = useRFQ()
  const added = has(product.id)
  return (
    <button type="button" onClick={() => add(product)} className={`btn ${added ? 'btn-outline !text-green-dark' : 'btn-primary'} ${small ? 'btn-sm' : ''} ${className}`} aria-label={added ? `${product.name} is in your RFQ basket` : `Add ${product.name} to RFQ basket`}>
      {added ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
      {added ? 'Added' : 'Add to RFQ'}
    </button>
  )
}

/** Round basket button for the image corner of a catalogue card. */
export function AddToRfqIcon({ product }: { product: Product }) {
  const { add, has } = useRFQ()
  const added = has(product.id)
  const label = added ? `${product.name} is in your RFQ basket` : `Add ${product.name} to RFQ basket`
  return (
    <button type="button" onClick={() => add(product)} aria-label={label} title={added ? 'In your RFQ basket' : 'Add to RFQ'} className={`flex size-11 items-center justify-center rounded-full text-white shadow-card transition-colors ${added ? 'bg-green-dark' : 'bg-navy hover:bg-brand'}`}>
      {added ? <Check className="size-5" aria-hidden /> : <ShoppingCart className="size-5" aria-hidden />}
    </button>
  )
}

export function StockStatus({ product }: { product: Product }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${product.availabilityStatus ? 'bg-green/15 text-green-dark' : 'bg-amber-100 text-amber-900'}`}>
      {product.availabilityStatus ?? 'Enquire'}
    </span>
  )
}
