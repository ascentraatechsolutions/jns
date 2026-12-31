'use client'

import { Fragment, useEffect } from 'react'
import { ArrowLeft, FileText } from 'lucide-react'
import { useParams, useRouter } from 'next/navigation'
import { site as config } from '../config/site'
import { useSite } from '../content/store'
import { categoryName } from '../data/categories'
import { useCatalogue } from '../data/catalogue'
import type { Product } from '../data/types'
import { Backdrop } from '../components/common/PageHero'
import Breadcrumbs from '../components/common/Breadcrumbs'
import RelatedCard from '../components/product/RelatedCard'
import ProductName from '../components/product/ProductName'
import AlphabetBar from '../components/product/AlphabetBar'
import ProductSearch from '../components/product/ProductSearch'
import Tabs from '../components/product/Tabs'
import { letterCounts , relatedProducts } from '../utils/productFilters'
import StructurePanel from '../components/product/StructurePanel'
import ContactButtons from '../components/product/ContactButtons'
import QuickQuote from '../components/product/QuickQuote'
import Reveal from '../components/common/Reveal'
import { Formula } from '../components/product/Text'
import NotFound from './NotFound'

const summary = (p: Product) =>
  [p.name, p.productCode && `Product Code: ${p.productCode}`, p.casNumber && `CAS No.: ${p.casNumber}`, `Category: ${categoryName(p.category)}`, `${config.url}/products/${p.slug}`].filter(Boolean).join('\n')

function Details({ product }: { product: Product }) {
  const site = useSite()
  const router = useRouter()
  const { products, isDemo } = useCatalogue()
  // Product structured data, limited to facts held in the catalogue.
  useEffect(() => {
    if (isDemo) return
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: product.name, sku: product.productCode, category: categoryName(product.category) })
    document.head.appendChild(script)
    return () => script.remove()
  }, [product, isDemo])

  // Someone who opened this page directly has nothing to go back to, so they get the catalogue.
  const back = () => (window.history.length > 1 ? router.back() : router.push('/products'))

  const spec: [string, React.ReactNode][] = [
    ['Product Code', product.productCode],
    ['CAS Number', product.casNumber],
    ['Molecular Formula', product.molecularFormula && <Formula value={product.molecularFormula} />],
    ['Molecular Weight', product.molecularWeight && `${product.molecularWeight} g/mol`],
    ['Inv. Status', product.availabilityStatus ?? 'Enquire'],
    ['Product Type', product.productType],
  ]
  const overview: [string, React.ReactNode][] = [
    ['Chemical Name', product.chemicalName],
    ['Synonyms', product.synonyms?.join(', ')],
    ['Category', categoryName(product.category)],
    ['Packaging', product.packagingOptions?.join(', ') ?? 'Flexible packaging is available. Tell us the quantity you need.'],
    ['Usage Note', 'Draft, pending company approval: intended for professional industrial or research use. Not for personal use. Consult the SDS before handling.'],
  ]
  const related = relatedProducts(products, product)
  const help = site.whatsappLink(`Hello JNS Organics, I need help with this product:\n${summary(product)}`)

  return (
    <>
      <AlphabetBar active={null} counts={letterCounts(products)} total={products.length} onSelect={(letter) => router.push(letter ? `/products?letter=${letter}` : '/products')} />
      <header className="hero-surface">
        <Backdrop />
        {/* Above the page below, so search suggestions are never covered. */}
        <div className="container-x relative z-20 py-6 sm:py-8">
          <button type="button" onClick={back} className="btn btn-light btn-sm mb-4"><ArrowLeft className="size-4" aria-hidden />Back</button>
          <Breadcrumbs light items={[{ label: 'Products', to: '/products' }, { label: categoryName(product.category), to: `/products?category=${product.category}` }, { label: product.name }]} />
          <div className="mt-5 grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="min-w-0">
              <p className="hero-in eyebrow !text-[#b7e07a]">{categoryName(product.category)}</p>
              <h1 className="!text-[clamp(1.75rem,1.2rem+1.8vw,2.6rem)] !text-white [overflow-wrap:anywhere]"><ProductName name={product.name} /></h1>
              <ul className="hero-in mt-4 flex flex-wrap gap-2 text-sm font-semibold text-white">
                {[product.casNumber && `CAS ${product.casNumber}`, product.productCode, product.productType].filter(Boolean).map((chip) => (
                  <li key={chip} className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5">{chip}</li>
                ))}
              </ul>
            </div>
            <ProductSearch className="text-body" />
          </div>
        </div>
      </header>

      <div className="container-x py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-2">
          <StructurePanel product={product} />
          <section aria-labelledby="specification" className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card">
            <h2 id="specification" className="border-b border-line bg-brand-dark px-6 py-4 !text-base !text-white">Product specification</h2>
            <div className="px-6 py-2">
              <table className="w-full text-sm">
                <tbody>
                  {spec.filter(([, v]) => v).map(([label, value]) => (
                    <tr key={label} className="border-b border-line last:border-0">
                      <th scope="row" className="w-2/5 py-3 pr-3 text-left align-top font-semibold text-muted">{label}</th>
                      <td className="py-3 font-bold text-navy [overflow-wrap:anywhere]">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-auto border-t border-line bg-light">
              <ContactButtons help={help} share={`https://wa.me/?text=${encodeURIComponent(summary(product))}`} />
            </div>
          </section>
        </div>

        <div className="mt-10">
          <Tabs
            label="Product information"
            tabs={[
              {
                id: 'overview',
                title: 'Product Overview',
                content: (
                  <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-y-2.5">
                    {overview.filter(([, v]) => v).map(([label, value]) => (
                      <Fragment key={label}>
                        <dt className="font-extrabold text-brand-dark">{label}</dt>
                        <dd className="mb-2 text-navy [overflow-wrap:anywhere] sm:mb-0">{value}</dd>
                      </Fragment>
                    ))}
                  </dl>
                ),
              },
              { id: 'description', title: 'Description', content: <p className="text-sm [overflow-wrap:anywhere]">{product.description ?? 'A description is available on request.'}</p> },
              {
                id: 'technical',
                title: 'Technical Data',
                content: product.technicalDocuments?.length ? (
                  <ul className="space-y-2">{product.technicalDocuments.map((d) => <li key={d.url}><a href={d.url} className="flex items-center gap-2 text-sm font-bold text-brand underline"><FileText className="size-4" aria-hidden />{d.label}</a></li>)}</ul>
                ) : (
                  <p className="text-sm">Safety Data Sheets (SDS) and technical documentation are available upon request.</p>
                ),
              },
            ]}
          />
        </div>

        <div className="mt-10">
          <QuickQuote product={product} />
        </div>

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-6 !text-2xl">Related Products</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{related.map((p, i) => <Reveal as="li" key={p.id} delay={i * 0.07} className="min-w-0"><RelatedCard product={p} /></Reveal>)}</ul>
          </section>
        )}
      </div>
    </>
  )
}

export default function ProductDetails() {
  const { slug } = useParams<{ slug: string }>()!
  const { products } = useCatalogue()
  const product = products.find((p) => p.slug === slug)
  return product ? <Details key={product.id} product={product} /> : <NotFound />
}
