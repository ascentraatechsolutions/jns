import type { ReactNode } from 'react'
import Link from 'next/link'

/** A link typed in the dashboard: a page on this site, or an outside address. */
export default function SmartLink({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  if (to.startsWith('/')) return <Link href={to} className={className}>{children}</Link>
  return <a href={to} target={to.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className={className}>{children}</a>
}
