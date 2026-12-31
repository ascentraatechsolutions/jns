import Home from '../../views/Home'
import { pageMeta } from '../../lib/meta'

export const metadata = pageMeta('JNS Organics | Industrial & Specialty Chemical Supplier in Hyderabad', 'JNS Organics supplies industrial and specialty chemicals with reliable sourcing, competitive pricing and timely delivery. Browse products and request a quote.', '/')

export default function Page() {
  return <Home />
}
