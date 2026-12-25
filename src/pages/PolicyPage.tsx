import { TriangleAlert } from 'lucide-react'
import type { Policy } from '../data/policies'
import { useSeo } from '../hooks/useSeo'
import PageHero from '../components/common/PageHero'
import { slugify } from '../utils/formatters'

export default function PolicyPage({ policy }: { policy: Policy }) {
  useSeo(policy.title, policy.description)
  return (
    <>
      <PageHero crumb={policy.title} title={policy.title} />
      <div className="bg-light">
      <div className="container-x grid items-start gap-6 py-10 sm:py-14 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <nav aria-label="On this page" className="card p-4 lg:sticky lg:top-28">
          <ul className="space-y-1 text-sm font-semibold">
            {policy.sections.map(([heading]) => <li key={heading}><a href={`#${slugify(heading)}`} className="block rounded-lg px-2 py-1.5 hover:bg-light hover:text-brand">{heading}</a></li>)}
          </ul>
        </nav>
        <article className="card min-w-0 p-6 sm:p-10">
          <p className="flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
            <TriangleAlert className="size-5 shrink-0" aria-hidden />
            Draft for review. This wording is not yet approved by JNS Organics. Text in [brackets] is still to be decided.
          </p>
          {policy.sections.map(([heading, paragraphs], i) => (
            <section key={heading} id={slugify(heading)} className="scroll-mt-28 border-b border-line py-7 last:border-0 last:pb-0">
              <h2 className="!text-xl"><span className="mr-2 text-brand">{i + 1}.</span>{heading}</h2>
              {paragraphs.map((p) => <p key={p} className="mt-3">{p}</p>)}
            </section>
          ))}
        </article>
      </div>
      </div>
    </>
  )
}
