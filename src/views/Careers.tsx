'use client'

import { useRef, useState } from 'react'
import { api } from '../data/api'
import SmartLink from '../components/common/SmartLink'
import Editable from '../content/Editable'
import { ArrowRight, Briefcase, MapPin } from 'lucide-react'
import { iconFor, imageUrl, useSection } from '../content/store'
import { isEmail, isPhone, resumeError, type Errors } from '../utils/validators'
import PageHero from '../components/common/PageHero'
import SectionHeading from '../components/common/SectionHeading'
import Reveal from '../components/common/Reveal'
import { Input, Textarea } from '../components/forms/Field'
import { SubmitButton, SubmitError, Success } from '../components/forms/FormParts'
import { useForm } from '../components/forms/useForm'

const initial = { fullName: '', email: '', phone: '', position: '', experience: '', message: '' }

const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(new Error('That file could not be read. Please choose it again.'))
    reader.readAsDataURL(file)
  })

export default function Careers() {
  const [resume, setResume] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const formSection = useRef<HTMLElement>(null)
  const hero = useSection('careers.hero')
  const culture = useSection('careers.culture')
  const openings = useSection('careers.openings')
  const application = useSection('careers.application')
  const values = useSection('shared.values').items as { icon: string; title: string; text: string }[]
  const jobs = openings.jobs as { title: string; department: string; type: string; location: string; description: string }[]

  const validate = (v: typeof initial) => {
    const e: Errors<typeof initial> & { form?: string } = {}
    if (!v.fullName.trim()) e.fullName = 'Enter your full name.'
    if (!isEmail(v.email)) e.email = 'Enter a valid email address.'
    if (!isPhone(v.phone)) e.phone = 'Enter a valid phone number (7–15 digits).'
    if (!v.position.trim()) e.position = 'Tell us which role interests you.'
    const problem = resumeError(resume)
    setFileError(problem)
    if (problem) e.form = 'Please check the resume attachment.'
    return e
  }
  const form = useForm(initial, validate, async (values) => api('/forms/career', 'POST', { ...values, resume: { name: resume!.name, data: await toBase64(resume!) } }))

  const apply = (title: string) => {
    form.bind('position').onChange({ target: { value: title } } as React.ChangeEvent<HTMLInputElement>)
    formSection.current?.scrollIntoView()
  }
  const reset = () => {
    setResume(null)
    setFileError('')
    form.reset()
  }

  return (
    <>
      <Editable id="careers.hero">
      <PageHero crumb="Careers" eyebrow={hero.eyebrow} aside={<img src={imageUrl(hero.image)} alt="Our team at work" fetchPriority="high" className="aspect-video w-full rounded-xl object-cover" />} title={hero.title} text={hero.text}>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          {hero.buttonLink ? (
            <SmartLink to={hero.buttonLink} className="btn btn-green">{hero.buttonLabel} <ArrowRight className="size-4" aria-hidden /></SmartLink>
          ) : (
            <button type="button" className="btn btn-green" onClick={() => formSection.current?.scrollIntoView()}>{hero.buttonLabel} <ArrowRight className="size-4" aria-hidden /></button>
          )}
          <span className="rounded-md border border-white/25 px-3 py-1.5 text-sm font-bold text-white">{jobs.length ? `${jobs.length} open ${jobs.length === 1 ? 'role' : 'roles'}` : 'No current openings'}</span>
        </div>
      </PageHero>
      </Editable>


      <Editable id="careers.culture">
      {culture.visible && <section className="section wash">
        <div className="container-x">
          <SectionHeading eyebrow={culture.eyebrow} title={culture.title} />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => {
              const Icon = iconFor(v.icon)
              return (
                <Reveal as="li" delay={i * 0.1} key={i}>
                  <div data-tilt className="card card-hover group h-full p-7">
                    <span className="icon-tile mb-6 !size-14"><Icon className="size-7" strokeWidth={1.5} aria-hidden /></span>
                    <h3>{v.title}</h3>
                    <p className="mt-2 text-sm">{v.text}</p>
                  </div>
                </Reveal>
              )
            })}
          </ul>
        </div>
      </section>}
      </Editable>


      <Editable id="careers.openings">
      {openings.visible && <section className="section tint">
        <div className="container-x">
          <SectionHeading eyebrow={openings.eyebrow} title={openings.title} />
          {jobs.length ? (
            <ul className="grid gap-5 md:grid-cols-2">
              {jobs.map((job, i) => (
                <li key={i} className="card card-hover border-l-4 !border-l-brand p-6">
                  <h3>{job.title}</h3>
                  <p className="mt-2 flex flex-wrap gap-4 text-sm font-semibold text-muted">
                    <span className="flex items-center gap-1.5"><Briefcase className="size-4" aria-hidden />{job.department} · {job.type}</span>
                    <span className="flex items-center gap-1.5"><MapPin className="size-4" aria-hidden />{job.location}</span>
                  </p>
                  <p className="mt-3 text-sm">{job.description}</p>
                  <button type="button" className="btn btn-primary btn-sm mt-4" onClick={() => apply(job.title)}>{openings.applyLabel}</button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="card border-dashed px-6 py-12 text-center">
              <span className="icon-tile mx-auto"><Briefcase className="size-6" strokeWidth={1.6} aria-hidden /></span>
              <p className="mt-4 text-xs font-extrabold tracking-[0.14em] text-muted uppercase">No vacancies at the moment</p>
              <p className="mx-auto mt-4 max-w-md font-bold text-navy">{openings.empty}</p>
              <button type="button" className="btn btn-primary mt-5" onClick={() => formSection.current?.scrollIntoView()}>Share your profile</button>
            </div>
          )}
        </div>
      </section>}
      </Editable>


      <section ref={formSection} className="section scroll-mt-20">
        <div className="container-x grid items-start gap-10 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <SectionHeading eyebrow={application.eyebrow} title={application.title}>{application.text}</SectionHeading>
            <ol className="space-y-4">
              {(application.steps as { text: string }[]).map((step, i) => (
                <li key={i} className="flex gap-4"><span className="icon-tile !size-9 text-sm font-extrabold">{i + 1}</span><p className="pt-1 text-sm font-semibold text-navy">{step.text}</p></li>
              ))}
            </ol>
          </div>
          <div className="card border-t-4 !border-t-brand p-5 sm:p-8">
            {form.status === 'success' ? (
              <Success title="Application sent" onReset={reset} />
            ) : (
              <form noValidate onSubmit={form.submit} className="grid gap-4 sm:grid-cols-2">
              <fieldset disabled={form.status === 'sending'} className="contents">
                  <Input label="Full Name" required autoComplete="name" {...form.bind('fullName')} />
                  <Input label="Email" type="email" required autoComplete="email" {...form.bind('email')} />
                  <Input label="Phone" type="tel" required autoComplete="tel" {...form.bind('phone')} />
                  <Input label="Position of Interest" required {...form.bind('position')} />
                  <Input label="Experience" className="sm:col-span-2" placeholder="e.g. 3 years in procurement" {...form.bind('experience')} />
                  <Input
                    label="Resume Upload"
                    type="file"
                    required
                    accept=".pdf,.doc,.docx"
                    hint="PDF, DOC or DOCX, up to 5 MB."
                    error={fileError}
                    className="sm:col-span-2"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null
                      setResume(file)
                      setFileError(file ? resumeError(file) : '')
                    }}
                  />
                  <Textarea label="Cover Letter / Message" className="sm:col-span-2" {...form.bind('message')} />
                  <div className="space-y-3 sm:col-span-2">
                    {form.status === 'error' && <SubmitError message={form.failure} />}
                    <SubmitButton status={form.status} label={application.submitLabel} />
                  </div>
              </fieldset>
            </form>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
