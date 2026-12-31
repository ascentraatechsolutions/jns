'use client'

import type { ReactNode } from 'react'
import MainLayout from '../../layouts/MainLayout'
import { useContentStore } from '../../content/store'

/** The public pages, with header and footer. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  // Waits for the saved wording, so visitors never see the old text flash first.
  return useContentStore().ready ? <MainLayout>{children}</MainLayout> : null
}
