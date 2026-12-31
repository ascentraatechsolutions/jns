import { notFound } from 'next/navigation'

// Any other address gets the "not found" page, inside the header and footer.
export default function Page() {
  notFound()
}
