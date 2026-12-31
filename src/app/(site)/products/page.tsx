import Products from '../../../views/Products'
import { CatalogueGate } from '../../../data/catalogue'
import { pageMeta } from '../../../lib/meta'

export const metadata = pageMeta('Chemical Products A–Z', 'Browse industrial, organic, inorganic, catalyst and specialty chemicals A–Z. Search by name, product code or CAS number and request a quote.', '/products')

export default function Page() {
  return <CatalogueGate><Products /></CatalogueGate>
}
