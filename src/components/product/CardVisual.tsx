import { useState } from 'react'
import type { Product } from '../../data/types'
import MoleculeTile from './MoleculeTile'
import { Formula } from './Text'

/** A card's picture: the formula with the structure below it, or the formula alone when there is no picture. */
export default function CardVisual({ product, className = '', formula = true }: { product: Product; className?: string; formula?: boolean }) {
  const [broken, setBroken] = useState('')
  if (!product.image || broken === product.image) return <MoleculeTile product={product} className={className} />
  return (
    <div className={`flex flex-col overflow-hidden bg-white ${className}`}>
      {formula && product.molecularFormula && (
        <p className="shrink-0 bg-gradient-to-r from-[#e8f4fd] to-[#f2f8e6] px-3 py-2 text-center text-sm font-extrabold text-navy [overflow-wrap:anywhere]">
          <Formula value={product.molecularFormula} />
        </p>
      )}
      <div className="relative min-h-0 flex-1 bg-[radial-gradient(#d3e3f1_1px,transparent_1px)] [background-size:16px_16px]">
        <img ref={(img) => { if (img?.complete && !img.naturalWidth) setBroken(product.image!) }} src={product.image} alt="" loading="lazy" onError={() => setBroken(product.image!)} className="absolute inset-0 size-full object-contain p-3 transition-transform duration-500 group-hover:scale-105" />
      </div>
    </div>
  )
}
