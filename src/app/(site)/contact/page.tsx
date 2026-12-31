import Contact from '../../../views/Contact'
import { pageMeta } from '../../../lib/meta'

export const metadata = pageMeta('Contact Us', 'Contact JNS Organics in Hyderabad by email, phone or WhatsApp for product information, pricing and supply solutions.', '/contact')

export default function Page() {
  return <Contact />
}
