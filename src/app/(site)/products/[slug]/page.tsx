import { notFound } from 'next/navigation'
import ProductDetails from '../../../../views/ProductDetails'
import { categoryName } from '../../../../data/categories'
import { CatalogueGate } from '../../../../data/catalogue'
import { loadProducts } from '../../../../lib/data'
import { pageMeta } from '../../../../lib/meta'

type Props = { params: Promise<{ slug: string }> }

async function find({ params }: Props) {
  const [{ slug }, products] = await Promise.all([params, loadProducts()])
  const product = products?.find((p) => p.slug === slug)
  // An unknown address is a real "not found", unless the database could not be asked.
  if (products && !product) notFound()
  return product
}

export async function generateMetadata(props: Props) {
  const product = await find(props)
  if (!product) return {}
  return pageMeta(
    `${product.name}${product.casNumber ? ` (CAS ${product.casNumber})` : ''}`,
    `${product.name}, ${categoryName(product.category).toLowerCase()} from JNS Organics. Enquire for availability, packaging and pricing.`,
    `/products/${product.slug}`,
  )
}

export default async function Page(props: Props) {
  await find(props)
  return <CatalogueGate><ProductDetails /></CatalogueGate>
}
