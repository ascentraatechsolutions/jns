import { Fragment, useEffect } from 'react'
import { Copy, FileText, MessageCircle, Send, Share2 } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { site, whatsappLink } from '../config/site'
import { categoryName } from '../data/categories'
import { findProduct, IS_DEMO_CATALOGUE, products, relatedProducts } from '../data/products'
import type { Product } from '../data/types'
import { useRFQ } from '../hooks/useRFQ'
import { useSeo } from '../hooks/useSeo'
import { useToast } from '../components/common/Toast'
import Breadcrumbs from '../components/common/Breadcrumbs'
import { AddToRfq } from '../components/product/ProductActions'
import { CatalogueCard } from '../components/product/ProductCard'
import AlphabetBar from '../components/product/AlphabetBar'
import ProductSearch from '../components/product/ProductSearch'
import Tabs from '../components/product/Tabs'
import { letterCounts } from '../utils/productFilters'
import MoleculeTile from '../components/product/MoleculeTile'
import QuickQuote from '../components/product/QuickQuote'
import Reveal from '../components/common/Reveal'
import { Formula } from '../components/product/Text'
import NotFound from './NotFound'

const summary = (p: Product) =>
  [p.name, p.productCode && `Product Code: ${p.productCode}`, p.casNumber && `CAS No.: ${p.casNumber}`, `Category: ${categoryName(p.category)}`, `${site.url}/products/${p.slug}`].filter(Boolean).join('\n')

function Details({ product }: { product: Product }) {
  const toast = useToast()
  const navigate = useNavigate()
  const { add, has } = useRFQ()
  useSeo(
    `${product.name}${product.casNumber ? ` (CAS ${product.casNumber})` : ''}`,
    `${product.name}, ${categoryName(product.category).toLowerCase()} from JNS Organics. Enquire for availability, packaging and pricing.`,
  )

  // Product structured data, limited to facts held in the catalogue.
  useEffect(() => {
    if (IS_DEMO_CATALOGUE) return
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: product.name, sku: product.productCode, category: categoryName(product.category) })
    document.head.appendChild(script)
    return () => script.remove()
  }, [product])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary(product))
      toast('Product information copied.')
    } catch {
      toast('Copying was blocked by your browser.')
    }
  }
  const quote = () => {
    if (!has(product.id)) add(product)
    navigate('/rfq')
  }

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
  const related = relatedProducts(product)
  const help = whatsappLink(`Hello JNS Organics, I need help with this product:\n${summary(product)}`)
  const sds = `mailto:${site.email}?subject=${encodeURIComponent(`SDS request: ${product.name}`)}&body=${encodeURIComponent(summary(product))}`
  const pill = 'btn btn-sm !rounded-full !px-5'

  return (
    <>
      <AlphabetBar active={null} counts={letterCounts(products)} total={products.length} onSelect={(letter) => navigate(letter ? `/products?letter=${letter}` : '/products')} />
      <div className="border-b border-line bg-light">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 pt-5 pb-4">
          <div className="min-w-0">
            <h1 className="!text-[clamp(1.35rem,1.1rem+1vw,1.75rem)] !text-brand-dark [overflow-wrap:anywhere]">{product.name}</h1>
            <p className="text-sm font-bold text-navy">{product.casNumber && `CAS ${product.casNumber} · `}Request a quote</p>
          </div>
          <ProductSearch className="w-full sm:w-96" />
        </div>
      </div>

      <div className="container-x py-6 sm:py-8">
        <Breadcrumbs items={[{ label: 'Products', to: '/products' }, { label: categoryName(product.category), to: `/products?category=${product.category}` }, { label: product.name }]} />

        <div className="mt-5 grid overflow-hidden rounded-md border border-line lg:grid-cols-2">
          <MoleculeTile product={product} className="min-h-56 !bg-light [&>span]:text-2xl" />
          <section aria-label="Product specification" className="flex min-w-0 flex-col bg-[#e9edf1]">
            <p className="bg-brand-dark px-5 py-4 text-base font-extrabold text-white [overflow-wrap:anywhere]">{product.name}</p>
            <div className="px-4 pt-3">
              <table className="w-full text-sm">
                <tbody>
                  {spec.filter(([, v]) => v).map(([label, value]) => (
                    <tr key={label} className="border-b border-[#cbd5de] last:border-0">
                      <th scope="row" className="w-2/5 border-r border-[#cbd5de] px-3 py-2 text-left align-top font-semibold text-brand-dark">{label}</th>
                      <td className="px-3 py-2 text-navy [overflow-wrap:anywhere]">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-auto flex flex-wrap justify-end gap-2 p-4">
              <a href={help} target="_blank" rel="noreferrer" className={`${pill} bg-[#0b6e4f] text-white hover:bg-[#095c42]`}><MessageCircle className="size-4" aria-hidden />Need help?</a>
              <a href={`https://wa.me/?text=${encodeURIComponent(summary(product))}`} target="_blank" rel="noreferrer" className={`${pill} bg-navy text-white hover:bg-brand`}><Share2 className="size-4" aria-hidden />Share on WhatsApp</a>
              <button type="button" onClick={copy} className={`${pill} bg-navy text-white hover:bg-brand`}><Copy className="size-4" aria-hidden />Copy Product Information</button>
            </div>
          </section>
        </div>

        <div className="mt-4 flex flex-wrap justify-end gap-2.5 border-b border-line pb-6">
          <button type="button" onClick={quote} className={`${pill} bg-navy text-white hover:bg-brand`}><Send className="size-4" aria-hidden />Request a Quote</button>
          <a href={sds} className={`${pill} bg-navy text-white hover:bg-brand`}><FileText className="size-4" aria-hidden />Request SDS</a>
          <AddToRfq product={product} small className="!rounded-full !px-5" />
        </div>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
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
          <aside aria-label="Quick quote">
            <QuickQuote product={product} />
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-6 !text-2xl">Related Products</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{related.map((p, i) => <Reveal as="li" key={p.id} delay={i * 0.07} className="min-w-0"><CatalogueCard product={p} /></Reveal>)}</ul>
          </section>
        )}
      </div>
    </>
  )
}

export default function ProductDetails() {
  const { slug = '' } = useParams()
  const product = findProduct(slug)
  return product ? <Details key={product.id} product={product} /> : <NotFound />
}
