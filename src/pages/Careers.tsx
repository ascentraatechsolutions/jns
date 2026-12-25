import { useRef, useState } from 'react'
import { ArrowRight, BadgeCheck, Briefcase, Gem, Handshake, MapPin, Timer } from 'lucide-react'
import { values } from '../data/company'
import { jobs } from '../data/jobs'
import { useSeo } from '../hooks/useSeo'
import { isEmail, isPhone, resumeError, type Errors } from '../utils/validators'
import PageHero from '../components/common/PageHero'
import SectionHeading from '../components/common/SectionHeading'
import Reveal from '../components/common/Reveal'
import { Input, Textarea } from '../components/forms/Field'
import { DemoNote, SubmitButton, SubmitError, Success } from '../components/forms/FormParts'
import { useForm } from '../components/forms/useForm'

const initial = { fullName: '', email: '', phone: '', position: '', experience: '', message: '' }
const icons = [Handshake, BadgeCheck, Timer, Gem]

export default function Careers() {
  useSeo('Careers', 'Build your career with JNS Organics. Share your profile for future opportunities in chemical sourcing and supply.')
  const [resume, setResume] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const formSection = useRef<HTMLElement>(null)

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
  const form = useForm(initial, validate)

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
      <PageHero crumb="Careers" title="Build Your Career with JNS Organics" text="Be part of a team focused on reliable chemical sourcing, customer relationships and business excellence.">
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button type="button" className="btn btn-green" onClick={() => formSection.current?.scrollIntoView()}>Share your profile <ArrowRight className="size-4" aria-hidden /></button>
          <span className="rounded-md border border-white/25 px-3 py-1.5 text-sm font-bold text-white">{jobs.length ? `${jobs.length} open ${jobs.length === 1 ? 'role' : 'roles'}` : 'No current openings'}</span>
        </div>
      </PageHero>

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Our culture" title="Why Work With Us?" />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => {
              const Icon = icons[i]
              return (
                <Reveal as="li" delay={i * 0.08} key={v.title} className="card card-hover p-6">
                  <span className="icon-tile mb-5"><Icon className="size-6" strokeWidth={1.6} aria-hidden /></span>
                  <h3>{v.title}</h3>
                  <p className="mt-2 text-sm">{v.text}</p>
                </Reveal>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="section bg-light">
        <div className="container-x">
          <SectionHeading eyebrow="Join us" title="Current Openings" />
          {jobs.length ? (
            <ul className="grid gap-5 md:grid-cols-2">
              {jobs.map((job) => (
                <li key={job.id} className="card card-hover border-l-4 !border-l-brand p-6">
                  <h3>{job.title}</h3>
                  <p className="mt-2 flex flex-wrap gap-4 text-sm font-semibold text-muted">
                    <span className="flex items-center gap-1.5"><Briefcase className="size-4" aria-hidden />{job.department} · {job.type}</span>
                    <span className="flex items-center gap-1.5"><MapPin className="size-4" aria-hidden />{job.location}</span>
                  </p>
                  <p className="mt-3 text-sm">{job.description}</p>
                  <button type="button" className="btn btn-primary btn-sm mt-4" onClick={() => apply(job.title)}>Apply Now</button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="card border-dashed px-6 py-12 text-center">
              <span className="icon-tile mx-auto"><Briefcase className="size-6" strokeWidth={1.6} aria-hidden /></span>
              <p className="mt-4 text-xs font-extrabold tracking-[0.14em] text-muted uppercase">No vacancies at the moment</p>
              <p className="mx-auto mt-4 max-w-md font-bold text-navy">No current openings listed. Please share your profile for future opportunities.</p>
              <button type="button" className="btn btn-primary mt-5" onClick={() => formSection.current?.scrollIntoView()}>Share your profile</button>
            </div>
          )}
        </div>
      </section>

      <section ref={formSection} className="section scroll-mt-20">
        <div className="container-x grid items-start gap-10 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <SectionHeading eyebrow="General application" title="Send Us Your Profile">Tell us about your experience and the kind of role you are looking for.</SectionHeading>
            <ol className="space-y-4">
              {['Fill in your details and the position that interests you.', 'Attach your resume as a PDF, DOC or DOCX file of up to 5 MB.', 'Add a short message and submit.'].map((t, i) => (
                <li key={t} className="flex gap-4"><span className="icon-tile !size-9 text-sm font-extrabold">{i + 1}</span><p className="pt-1 text-sm font-semibold text-navy">{t}</p></li>
              ))}
            </ol>
          </div>
          <div className="card border-t-4 !border-t-brand p-5 sm:p-8">
            {form.status === 'success' ? (
              <Success title="Profile received (demo)" onReset={reset} />
            ) : (
              <form noValidate onSubmit={form.submit} className="grid gap-4 sm:grid-cols-2">
              <fieldset disabled={form.status === 'sending'} className="contents">
                  <div className="sm:col-span-2"><DemoNote /></div>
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
                    {form.status === 'error' && <SubmitError />}
                    <SubmitButton status={form.status} label="Submit Application" />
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
