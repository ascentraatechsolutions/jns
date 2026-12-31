import About from '../../../views/About'
import { pageMeta } from '../../../lib/meta'

export const metadata = pageMeta('About Us', 'Learn about JNS Organics, a supplier and distributor of industrial and specialty chemicals in Hyderabad: our mission, vision, values and process.', '/about')

export default function Page() {
  return <About />
}
