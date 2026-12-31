'use client'

import Editable from '../content/Editable'
import { imageUrl, paragraphs, useSection } from '../content/store'
import { policies } from '../data/policies'
import PageHero from '../components/common/PageHero'
import { slugify } from '../utils/formatters'

export default function PolicyPage({ id }: { id: keyof typeof policies }) {
  const policy = useSection<{ title: string; image: string; sections: { heading: string; body: string }[] }>(`policy.${id}`)
  return (
    <Editable id={`policy.${id}`}>
    <>
      <PageHero crumb={policy.title} eyebrow="Policies" art={imageUrl(policy.image)} compact title={policy.title} />
      <div className="tint">
      <div className="container-x grid items-start gap-6 py-10 sm:py-14 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <nav aria-label="On this page" className="card p-4 lg:sticky lg:top-28">
          <ul className="space-y-1 text-sm font-semibold">
            {policy.sections.map(({ heading }, i) => <li key={i}><a href={`#${slugify(heading)}`} className="block rounded-lg px-2 py-1.5 hover:bg-light hover:text-brand">{heading}</a></li>)}
          </ul>
        </nav>
        <article className="card min-w-0 p-6 sm:p-10">
          {policy.sections.map(({ heading, body }, i) => (
            <section key={i} id={slugify(heading)} className="scroll-mt-28 border-b border-line py-7 first:pt-0 last:border-0 last:pb-0">
              <h2 className="!text-xl"><span className="mr-2 text-brand">{i + 1}.</span>{heading}</h2>
              {paragraphs(body).map((p, n) => <p key={n} className="mt-3">{p}</p>)}
            </section>
          ))}
        </article>
      </div>
      </div>
    </>
    </Editable>
  )
}
