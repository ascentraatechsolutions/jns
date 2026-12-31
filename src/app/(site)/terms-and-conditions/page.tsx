import PolicyPage from '../../../views/PolicyPage'
import { policies } from '../../../data/policies'
import { pageMeta } from '../../../lib/meta'

export const metadata = pageMeta(policies.terms.title, policies.terms.description, '/terms-and-conditions')

export default function Page() {
  return <PolicyPage id="terms" />
}
