'use client'

import Link from 'next/link'
import PageHero from '../components/common/PageHero'
import { useSection } from '../content/store'

export default function NotFound() {
  const s = useSection('site.notfound')
  return (
    <PageHero eyebrow="Error 404" title={s.title} text={s.text} model="network">
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-green">Back to Home</Link>
        <Link href="/products" className="btn btn-light">Browse Products</Link>
      </div>
    </PageHero>
  )
}
