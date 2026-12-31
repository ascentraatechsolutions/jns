import { useState } from 'react'
import type { Product } from '../../data/types'
import MoleculeTile from './MoleculeTile'
import { Formula } from './Text'

/** The formula, with the structure picture directly below it. Without a picture, the formula fills the space. */
export default function StructurePanel({ product }: { product: Product }) {
  const [broken, setBroken] = useState('')
  // The drawings are cropped tight, so each is enlarged by the same factor to keep bond lengths alike.
  const [width, setWidth] = useState<number>()
  const size = (img: HTMLImageElement) => setWidth(product.image!.endsWith('.svg') ? img.naturalWidth * 2.4 : undefined)
  // A picture sent with the page can finish loading, or fail, before React is listening.
  const settled = (img: HTMLImageElement | null) => {
    if (img?.complete) img.naturalWidth ? size(img) : setBroken(product.image!)
  }
  const card = 'overflow-hidden rounded-2xl border border-line shadow-card'
  if (!product.image || broken === product.image) return <MoleculeTile product={product} className={`${card} min-h-72 [&>span]:text-3xl`} />
  return (
    <figure className={`${card} flex min-w-0 flex-col bg-white`}>
      {product.molecularFormula && (
        <figcaption className="border-b border-line bg-gradient-to-r from-[#e8f4fd] to-[#f2f8e6] px-6 py-4 text-center">
          <span className="block text-xs font-bold tracking-[0.14em] text-muted uppercase">Molecular formula</span>
          <span className="mt-1 block text-2xl font-extrabold text-navy [overflow-wrap:anywhere] sm:text-[1.75rem]">
            <Formula value={product.molecularFormula} />
          </span>
        </figcaption>
      )}
      <div className="flex min-h-72 flex-1 items-center justify-center bg-[radial-gradient(#d3e3f1_1px,transparent_1px)] [background-size:18px_18px] p-6">
        <img
          ref={settled}
          src={product.image}
          alt={`Chemical structure of ${product.name}`}
          onError={() => setBroken(product.image!)}
          onLoad={(e) => size(e.currentTarget)}
          style={{ width }}
          className="max-h-72 max-w-full object-contain"
        />
      </div>
    </figure>
  )
}
