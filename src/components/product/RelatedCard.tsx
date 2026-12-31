import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import type { Product } from '../../data/types'
import CardVisual from './CardVisual'
import ProductName from './ProductName'
import { Formula } from './Text'

/** A compact link to a similar product, led by its structure. */
export default function RelatedCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-lift">
      <CardVisual product={product} formula={false} className="h-40 border-b border-line" />
      <span className="flex flex-1 flex-col p-4">
        <span className="font-extrabold text-navy [overflow-wrap:anywhere]"><ProductName name={product.name} /></span>
        <span className="mt-1 text-xs text-muted [overflow-wrap:anywhere]">
          {product.molecularFormula && <Formula value={product.molecularFormula} />}
          {product.molecularFormula && product.casNumber && ' · '}
          {product.casNumber && `CAS ${product.casNumber}`}
        </span>
        <span className="mt-auto flex items-center gap-1.5 pt-3 text-sm font-bold text-brand">View details <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden /></span>
      </span>
    </Link>
  )
}
