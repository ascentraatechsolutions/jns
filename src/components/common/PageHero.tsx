import type { ReactNode } from 'react'
import MoleculeCanvas from '../visual/MoleculeCanvas'
import type { ModelName } from '../visual/models'
import AnimatedText from './AnimatedText'
import Breadcrumbs from './Breadcrumbs'

/** Backdrop shared by the heroes and dark bands: light pools, a fine grid and the logo's slant. */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="aurora aurora-blue" />
      <div className="aurora aurora-green" />
      <div className="grid-lines" />
      <div className="slants"><i /><i /><i /></div>
    </div>
  )
}

interface Props {
  crumb?: string
  eyebrow?: string
  title: string
  text?: ReactNode
  children?: ReactNode
  /** A photograph or other content for the right-hand side. */
  aside?: ReactNode
  /** A 3D structure for the right-hand side, or behind the photograph. */
  model?: ModelName
  labels?: string[]
  /** A wide picture that fills the right of the hero and fades into it. Its left side should be plain. */
  art?: string
  compact?: boolean
  wrap?: boolean
}

export default function PageHero({ crumb, eyebrow, title, text, children, aside, model, labels, art, compact, wrap }: Props) {
  const side = aside || model
  return (
    <section className="hero-surface">
      <Backdrop />
      <div className={`container-x relative ${art ? 'z-1' : ''} ${compact ? 'py-6 sm:py-8' : 'py-14 sm:py-20'} ${side ? 'grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]' : ''}`}>
        <div className={`min-w-0 ${art ? 'lg:max-w-[55%]' : ''}`}>
          {crumb && <div className={`hero-in ${compact ? 'mb-3' : 'mb-5'}`}><Breadcrumbs items={[{ label: crumb }]} light /></div>}
          {eyebrow && <p className="hero-in eyebrow !text-[#b7e07a]">{eyebrow}</p>}
          <h1 className={`max-w-3xl !text-white ${compact ? '!text-[clamp(1.9rem,1.3rem+2vw,2.75rem)]' : '!text-[clamp(2.3rem,1.3rem+3.4vw,4rem)]'} ${wrap ? '[overflow-wrap:anywhere]' : ''}`}>
            <AnimatedText text={title} />
          </h1>
          <span aria-hidden className="slant-rule mt-5" />
          {text && <div className="hero-in mt-5 max-w-xl text-lg text-white/80" style={{ animationDelay: '0.25s' }}>{text}</div>}
          {children && <div className="hero-in" style={{ animationDelay: '0.35s' }}>{children}</div>}
        </div>
        {side && (
          <div className={`hero-image-in relative ${aside ? '' : compact ? 'h-60 overflow-clip max-lg:hidden' : 'h-72 overflow-clip sm:h-80 lg:h-[26rem]'}`}>
            {aside && model && <div className="absolute -top-16 -right-4 size-52 opacity-90 max-lg:hidden"><MoleculeCanvas model={model} /></div>}
            {aside ? <div className="photo-frame">{aside}</div> : <><div aria-hidden className="orbit" /><MoleculeCanvas model={model!} className="relative" /></>}
            {labels?.map((label, i) => <span key={label} className={`float-chip float-chip-${i + 1}`}>{label}</span>)}
          </div>
        )}
      </div>
      {art && <img src={art} alt="" fetchPriority="high" className={`hero-art hero-image-in ${compact ? 'hero-art-compact' : ''}`} />}
    </section>
  )
}
