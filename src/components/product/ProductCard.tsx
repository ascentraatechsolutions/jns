import { Fragment } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categoryName } from '../../data/categories'
import type { Product } from '../../data/types'
import { AddToRfq, AddToRfqIcon, StockStatus } from './ProductActions'
import MoleculeTile from './MoleculeTile'
import { Highlight } from './Text'

function Facts({ product, term }: { product: Product; term: string }) {
  const facts = [
    ['Code', product.productCode],
    ['CAS No.', product.casNumber],
    ['Type', product.productType],
    ['Mol. wt.', product.molecularWeight],
  ].filter(([, v]) => v) as [string, string][]
  return (
    <dl className="grid gap-x-5 gap-y-1 text-[0.8125rem]">
      {facts.map(([label, value]) => (
        <div key={label} className="flex gap-1.5">
          <dt className="font-semibold text-muted">{label}</dt>
          <dd className="font-bold text-navy"><Highlight text={value} term={term} /></dd>
        </div>
      ))}
    </dl>
  )
}

/** Picture on top, identifiers on a solid panel below. */
export function CatalogueCard({ product, term = '' }: { product: Product; term?: string }) {
  const href = `/products/${product.slug}`
  const facts = [
    ['CAT No.', product.productCode],
    ['CAS No.', product.casNumber],
    ['Mol. F.', product.molecularFormula],
    ['Mol. Wt.', product.molecularWeight],
    ['Inv. Status', product.availabilityStatus ?? 'Enquire'],
  ].filter(([, v]) => v) as [string, string][]
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-md border border-brand-dark bg-white transition-shadow hover:shadow-lift">
      <div className="relative">
        <Link to={href} tabIndex={-1} aria-hidden>
          <MoleculeTile product={product} className="h-44 !bg-light" />
        </Link>
        <div className="absolute top-2 right-2"><AddToRfqIcon product={product} /></div>
      </div>
      <div className="flex-1 bg-brand-dark p-4 text-white">
        <h3 className="!text-base !text-white [overflow-wrap:anywhere]">
          <Link to={href} className="hover:underline"><Highlight text={product.name} term={term} /></Link>
        </h3>
        <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 text-[0.8125rem]">
          {facts.map(([label, value]) => (
            <Fragment key={label}>
              <dt>{label}:</dt>
              <dd className="font-bold [overflow-wrap:anywhere]"><Highlight text={value} term={term} /></dd>
            </Fragment>
          ))}
        </dl>
        <Link to={href} className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-[0.8125rem] font-bold underline underline-offset-4">View Details<span className="sr-only"> of {product.name}</span><ArrowRight className="size-3.5" aria-hidden /></Link>
      </div>
    </article>
  )
}

/** One product, either as a catalogue row ("list") or a tile ("grid"). */
export default function ProductCard({ product, layout = 'grid', term = '' }: { product: Product; layout?: 'list' | 'grid'; term?: string }) {
  const href = `/products/${product.slug}`
  const list = layout === 'list'
  const title = (
    <h3 className="!text-[1.075rem] [overflow-wrap:anywhere]">
      <Link to={href} className="transition-colors hover:text-brand"><Highlight text={product.name} term={term} /></Link>
    </h3>
  )
  const category = <p className="text-[0.6875rem] font-extrabold tracking-[0.08em] text-brand uppercase">{categoryName(product.category)}</p>
  const view = <Link to={href} className="btn btn-outline btn-sm flex-1 whitespace-nowrap">View Details <ArrowRight className="size-3.5" aria-hidden /></Link>

  if (list) {
    return (
      <article className="card card-hover group flex flex-col overflow-hidden @xl:flex-row">
        <MoleculeTile product={product} className="h-20 border-b border-line @xl:h-auto @xl:w-32 @xl:shrink-0 @xl:border-r @xl:border-b-0" />
        <div className="min-w-0 flex-1 p-4 sm:px-5">
          {category}
          <div className="mt-1">{title}</div>
          {product.description && <p className="mt-1 mb-2.5 line-clamp-2 text-sm [overflow-wrap:anywhere]">{product.description}</p>}
          <div className="[&>dl]:flex [&>dl]:flex-wrap"><Facts product={product} term={term} /></div>
        </div>
        <div className="flex flex-col justify-center gap-2 border-t border-line p-4 @3xl:w-44 @3xl:shrink-0 @3xl:border-t-0 @3xl:border-l @max-3xl:@xl:w-44 @max-3xl:@xl:shrink-0 @max-3xl:@xl:border-t-0 @max-3xl:@xl:border-l">
          <p className="text-xs font-semibold text-muted">Availability <span className="ml-1"><StockStatus product={product} /></span></p>
          <div className="flex gap-2 @xl:flex-col">
            {view}
            <AddToRfq product={product} small className="flex-1 whitespace-nowrap" />
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="card card-hover group flex h-full flex-col overflow-hidden">
      <MoleculeTile product={product} className="h-24 border-b border-line" />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">{category}<StockStatus product={product} /></div>
        <div className="mt-2">{title}</div>
        {product.description && <p className="mt-1.5 mb-3 line-clamp-2 text-sm [overflow-wrap:anywhere]">{product.description}</p>}
        <div className="mt-auto mb-4 border-t border-line pt-3"><Facts product={product} term={term} /></div>
        <div className="flex flex-wrap gap-2">
          {view}
          <AddToRfq product={product} small className="flex-1 whitespace-nowrap" />
        </div>
      </div>
    </article>
  )
}
