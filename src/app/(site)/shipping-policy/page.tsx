import PolicyPage from '../../../views/PolicyPage'
import { policies } from '../../../data/policies'
import { pageMeta } from '../../../lib/meta'

export const metadata = pageMeta(policies.shipping.title, policies.shipping.description, '/shipping-policy')

export default function Page() {
  return <PolicyPage id="shipping" />
}
