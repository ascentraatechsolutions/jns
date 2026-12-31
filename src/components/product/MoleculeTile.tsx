import type { Product } from '../../data/types'
import { Formula } from './Text'

/**
 * Stands in for a structure image, which has not been supplied. It shows only
 * the molecular formula held in the catalogue.
 */
export default function MoleculeTile({ product, className = '' }: { product: Product; className?: string }) {
  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#e2f2fd] via-white to-[#eef7de] ${className}`}>
      <svg aria-hidden viewBox="0 0 120 120" className="absolute size-full text-brand/20 transition duration-700 group-hover:scale-125 group-hover:rotate-[60deg] group-hover:text-green/40" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M60 14l40 23v46L60 106 20 83V37zM60 30l26 15v30L60 90 34 75V45z" />
      </svg>
      <span className="relative px-2 transition-transform duration-500 group-hover:scale-110 text-center text-sm font-extrabold text-navy [overflow-wrap:anywhere]">
        {product.molecularFormula ? <Formula value={product.molecularFormula} /> : 'JNS'}
      </span>
    </div>
  )
}
