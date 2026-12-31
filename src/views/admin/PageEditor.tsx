'use client'

import { Fragment, useEffect, useRef, useState, type FormEvent, type RefObject } from 'react'
import { ExternalLink, LoaderCircle, RotateCcw, Save, X } from 'lucide-react'
import { api, ApiError } from '../../data/api'
import { useContentStore } from '../../content/store'
import { SECTIONS, type Page, type Section } from '../../content/schema'
import type { EditAction } from '../../content/Editable'
import { useToast } from '../../components/common/Toast'
import FieldEditor from './FieldEditor'

type Values = Record<string, unknown>

const current = (section: Section, overrides: Record<string, Values>): Values => ({ ...section.defaults, visible: true, ...overrides[section.key] })

interface DialogProps {
  section: Section
  onClose: () => void
  onChanged: () => Promise<void>
  onExpired: () => void
}

/** Everything shown inside one section: its own fields, then any it borrows from elsewhere. */
function SectionDialog({ section, onClose, onChanged, onExpired }: DialogProps) {
  const { overrides } = useContentStore()
  const toast = useToast()
  const ref = useRef<HTMLDialogElement>(null)
  const parts = [{ section, fields: section.fields }, ...(section.related ?? []).map(({ key, fields }) => {
    const other = SECTIONS.get(key)!
    return { section: other, fields: other.fields.filter((f) => !fields || fields.includes(f.name)) }
  })].filter((part) => part.fields.length)
  const [values, setValues] = useState<Record<string, Values>>(() => Object.fromEntries(parts.map((p) => [p.section.key, current(p.section, overrides)])))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const changed = parts.filter((p) => JSON.stringify(values[p.section.key]) !== JSON.stringify(current(p.section, overrides)))
  const edited = parts.filter((p) => p.section.key in overrides)
  const dirty = changed.length > 0

  useEffect(() => ref.current?.showModal(), [])
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const close = () => {
    if (!dirty || window.confirm('You have changes that are not saved. Close and lose them?')) onClose()
  }
  const send = async (request: () => Promise<unknown>, done: string) => {
    setBusy(true)
    setError('')
    try {
      await request()
      await onChanged()
      toast(done)
      onClose()
    } catch (caught) {
      const failure = caught as ApiError
      if (failure.status === 401) return onExpired()
      setError(failure.message)
      setBusy(false)
    }
  }
  const save = (e: FormEvent) => {
    e.preventDefault()
    send(() => Promise.all(changed.map((p) => api(`/admin/content/${p.section.key}`, 'PUT', values[p.section.key]))), `${section.label} saved.`)
  }
  const reset = () => {
    if (window.confirm(`Put “${section.label}” back to its original wording and pictures? Your changes to it will be lost.`)) {
      send(() => Promise.all(edited.map((p) => api(`/admin/content/${p.section.key}`, 'DELETE'))), `${section.label} restored.`)
    }
  }

  return (
    // A file picker being closed also sends "cancel", so only the dialog's own counts.
    <dialog ref={ref} aria-labelledby="section-title" onCancel={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); close() } }} className="m-auto max-h-[92dvh] w-[min(46rem,94vw)] overflow-hidden rounded-2xl p-0 shadow-lift backdrop:bg-navy-deep/60 open:flex open:flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 id="section-title" className="!text-xl">{section.label}</h2>
        <button type="button" aria-label="Close" onClick={close} className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line text-navy hover:border-brand"><X className="size-4" aria-hidden /></button>
      </div>
      <form aria-label={section.label} onSubmit={save} className="flex min-h-0 flex-col">
        <div className="min-h-0 space-y-4 overflow-y-auto p-5">
          {parts.map((part) => (
            <Fragment key={part.section.key}>
              {part.section !== section && <p className="rounded-lg bg-light px-3.5 py-2.5 text-sm font-semibold text-navy">The fields below are also used elsewhere on the website, so changes show there too.</p>}
              {part.fields.map((field) => (
                <FieldEditor key={field.name} field={field} value={values[part.section.key][field.name]} original={part.section.defaults[field.name]} onChange={(v) => setValues((old) => ({ ...old, [part.section.key]: { ...old[part.section.key], [field.name]: v } }))} onExpired={onExpired} />
              ))}
            </Fragment>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
          {error && <p role="alert" className="w-full text-sm font-semibold text-red-700">{error}</p>}
          <button type="submit" className="btn btn-primary btn-sm" disabled={!dirty || busy}>
            {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Save className="size-4" aria-hidden />}Save
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={close}>Cancel</button>
          {edited.length > 0 && <button type="button" className="btn btn-outline btn-sm ml-auto" disabled={busy} onClick={reset}><RotateCcw className="size-4" aria-hidden />Restore original</button>}
        </div>
      </form>
    </dialog>
  )
}

/** The real page, shown in a frame. Laptop-sized dashboards shrink a desktop view to fit. */
function Preview({ page, frame }: { page: Page; frame: RefObject<HTMLIFrameElement | null> }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])
  // Phones keep the phone layout; laptops see the desktop one, scaled down.
  const scale = width >= 640 && width < 1280 ? width / 1280 : 1
  return (
    <div ref={box} className="card mt-4 h-[calc(100dvh-9rem)] min-h-[30rem] overflow-hidden">
      <iframe ref={frame} title={`${page.label} preview`} src={`${page.path}?edit`} className="origin-top-left border-0" style={{ width: `${100 / scale}%`, height: `${100 / scale}%`, transform: `scale(${scale})` }} />
    </div>
  )
}

export default function PageEditor({ page, onExpired }: { page: Page; onExpired: () => void }) {
  const { overrides, reload } = useContentStore()
  const toast = useToast()
  const frame = useRef<HTMLIFrameElement>(null)
  const [editing, setEditing] = useState<Section>()

  const changed = async () => {
    await reload()
    frame.current?.contentWindow?.postMessage({ type: 'jns-reload' }, window.location.origin)
  }

  const act = async (action: EditAction, section: Section) => {
    if (action === 'edit') return setEditing(section)
    const everywhere = section.key.startsWith('shared.') ? ' It is removed from every page that shows it.' : ''
    if (action === 'delete' && !window.confirm(`Delete “${section.label}”?${everywhere} You can bring it back from the deleted list.`)) return
    const state = { hide: { visible: false, deleted: false }, show: { visible: true, deleted: false }, delete: { visible: false, deleted: true } }[action]
    try {
      await api(`/admin/content/${section.key}`, 'PUT', { ...current(section, overrides), ...state })
      await changed()
      toast(`${section.label} ${{ hide: 'hidden', show: 'shown', delete: 'deleted' }[action]}.`)
    } catch (caught) {
      const failure = caught as ApiError
      if (failure.status === 401) return onExpired()
      toast(failure.message)
    }
  }
  const deleted = page.sections.filter((s) => overrides[s.key]?.deleted)

  // Buttons inside the preview report here.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow || e.data?.type !== 'jns-section') return
      const section = SECTIONS.get(e.data.key)
      if (section && page.sections.some((s) => s.key === section.key)) act(e.data.action, section)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  })

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="!text-3xl">{page.label}</h1>
          <p className="text-sm">Each section has buttons to edit, hide or delete it.</p>
        </div>
        <a href={page.path} target="_blank" rel="noreferrer" className="btn btn-outline"><ExternalLink className="size-4" aria-hidden />View this page</a>
      </div>
      {deleted.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm font-bold text-navy">
          Deleted sections:
          {deleted.map((s) => <button key={s.key} type="button" className="btn btn-outline btn-sm" onClick={() => act('show', s)}><RotateCcw className="size-4" aria-hidden />Restore {s.label}</button>)}
        </div>
      )}
      <Preview page={page} frame={frame} />
      {editing && <SectionDialog section={editing} onClose={() => setEditing(undefined)} onChanged={changed} onExpired={onExpired} />}
    </>
  )
}
