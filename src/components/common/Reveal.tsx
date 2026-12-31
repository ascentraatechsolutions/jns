import { motion } from 'framer-motion'
import { useStillMotion } from '../../hooks/useStillMotion'
import type { ReactNode } from 'react'

const tags = { div: motion.div, li: motion.li }

/** Fades content up the first time it scrolls into view. */
export default function Reveal({ children, className, delay = 0, as = 'div' }: { children: ReactNode; className?: string; delay?: number; as?: keyof typeof tags }) {
  const reduced = useStillMotion()
  const Tag = tags[as]
  if (reduced) {
    const Plain = as
    return <Plain className={className}>{children}</Plain>
  }
  return (
    <Tag className={className} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.45, delay, ease: 'easeOut' }}>
      {children}
    </Tag>
  )
}
