import PolicyPage from '../../../views/PolicyPage'
import { policies } from '../../../data/policies'
import { pageMeta } from '../../../lib/meta'

export const metadata = pageMeta(policies.privacy.title, policies.privacy.description, '/privacy-policy')

export default function Page() {
  return <PolicyPage id="privacy" />
}
