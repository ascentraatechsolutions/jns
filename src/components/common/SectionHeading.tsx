import { motion } from 'framer-motion'
import { useStillMotion } from '../../hooks/useStillMotion'
import { Fragment, type ReactNode } from 'react'
import Reveal from './Reveal'

/** A heading whose words rise into place the first time it is seen. */
function Words({ text }: { text: string }) {
  const reduced = useStillMotion()
  if (reduced) return text
  return (
    <motion.span initial="hidden" whileInView="shown" viewport={{ once: true }} transition={{ staggerChildren: 0.05 }}>
      {text.split(' ').map((word, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <motion.span className="inline-block" variants={{ hidden: { opacity: 0, y: '0.6em', filter: 'blur(6px)' }, shown: { opacity: 1, y: 0, filter: 'blur(0px)' } }} transition={{ duration: 0.5, ease: 'easeOut' }}>{word}</motion.span>
        </Fragment>
      ))}
    </motion.span>
  )
}

export default function SectionHeading({ eyebrow, title, children, center, light }: { eyebrow: string; title: string; children?: ReactNode; center?: boolean; light?: boolean }) {
  return (
    <Reveal className={`mb-12 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      <p className={`eyebrow ${light ? '!text-[#b7e07a]' : ''}`}>{eyebrow}</p>
      <h2 className={light ? '!text-white' : ''}><Words text={title} /></h2>
      {children && <p className="mt-4">{children}</p>}
    </Reveal>
  )
}
