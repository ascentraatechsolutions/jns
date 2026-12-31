'use client'

import dynamic from 'next/dynamic'

// The dashboard is private and browser-only, without the public header and footer.
const Admin = dynamic(() => import('../../views/admin/Admin'), { ssr: false })

export default function AdminApp() {
  return <Admin />
}
