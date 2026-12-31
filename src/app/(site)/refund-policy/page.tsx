import PolicyPage from '../../../views/PolicyPage'
import { policies } from '../../../data/policies'
import { pageMeta } from '../../../lib/meta'

export const metadata = pageMeta(policies.refund.title, policies.refund.description, '/refund-policy')

export default function Page() {
  return <PolicyPage id="refund" />
}
