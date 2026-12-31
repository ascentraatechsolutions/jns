'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronDown, Download, RefreshCw, Reply, Send, Trash2 } from 'lucide-react'
import { api, ApiError } from '../../data/api'
import { useToast } from '../../components/common/Toast'

export interface Submission {
  id: number
  type: 'contact' | 'career' | 'quote'
  name: string
  email: string
  data: [string, string][]
  resumeName: string | null
  read: boolean
  emailed: boolean
  emailError: string | null
  createdAt: string
}

const forms = { contact: 'Contact Us', career: 'Careers', quote: 'Product quote' }

/** Everything sent through the website's forms, checked again every half minute. */
export function useSubmissions(onExpired: () => void) {
  const [items, setItems] = useState<Submission[]>()
  const [error, setError] = useState('')
  const expired = useRef(onExpired)
  useEffect(() => {
    expired.current = onExpired
  })

  const reload = useCallback(async () => {
    try {
      setItems(await api<Submission[]>('/admin/submissions'))
      setError('')
    } catch (caught) {
      const failure = caught as ApiError
      if (failure.status === 401) return expired.current()
      setError(failure.message)
    }
  }, [])

  useEffect(() => {
    reload()
    const timer = window.setInterval(reload, 30_000)
    return () => window.clearInterval(timer)
  }, [reload])

  return { items, error, reload }
}

export default function Inbox({ items, error, reload, onExpired }: ReturnType<typeof useSubmissions> & { onExpired: () => void }) {
  const toast = useToast()
  const [form, setForm] = useState<'' | Submission['type']>('')
  const [open, setOpen] = useState(0)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    reload()
  }, [reload])

  const act = async (path: string, method: string, done?: string) => {
    setBusy(true)
    try {
      await api(path, method, method === 'DELETE' ? undefined : {})
      if (done) toast(done)
    } catch (caught) {
      const failure = caught as ApiError
      if (failure.status === 401) return onExpired()
      toast(failure.message)
    }
    await reload()
    setBusy(false)
  }

  const toggle = (m: Submission) => {
    setOpen(open === m.id ? 0 : m.id)
    if (!m.read) act(`/admin/submissions/${m.id}/read`, 'PUT')
  }
  const shown = items?.filter((m) => !form || m.type === form) ?? []

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="!text-3xl">Emails</h1>
          <p className="text-sm">Everything visitors send through the forms on your website.</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={reload}><RefreshCw className="size-4" aria-hidden />Refresh</button>
      </div>

      <div role="group" aria-label="Filter by form" className="mt-5 flex flex-wrap gap-2">
        {(['', 'contact', 'career', 'quote'] as const).map((type) => (
          <button key={type || 'all'} type="button" aria-pressed={form === type} onClick={() => setForm(type)} className={`btn btn-sm ${form === type ? 'btn-primary' : 'btn-outline'}`}>
            {type ? forms[type] : 'All'} ({items?.filter((m) => !type || m.type === type).length ?? 0})
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-4 text-sm font-semibold text-red-700">{error}</p>}
      {!items && !error && <p className="mt-6">Loading…</p>}
      {items && !shown.length && <p className="card mt-4 px-4 py-14 text-center">No messages yet.</p>}

      <ul aria-label="Messages" className="mt-4 max-w-4xl space-y-3">
        {shown.map((m) => (
          <li key={m.id} className="card overflow-hidden">
            <button type="button" aria-expanded={open === m.id} onClick={() => toggle(m)} className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-light/60">
              <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${m.read ? 'bg-transparent' : 'bg-brand'}`} />
              <span className="min-w-0 flex-1">
                <span className={`block text-navy [overflow-wrap:anywhere] ${m.read ? 'font-semibold' : 'font-extrabold'}`}>{m.name}{!m.read && <span className="sr-only"> (unread)</span>}</span>
                <span className="block text-xs text-muted">{forms[m.type]} · {new Date(m.createdAt).toLocaleString()}</span>
              </span>
              {!m.emailed && <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">Not emailed</span>}
              <ChevronDown className={`size-5 shrink-0 text-muted transition-transform ${open === m.id ? 'rotate-180' : ''}`} aria-hidden />
            </button>
            {open === m.id && (
              <div className="border-t border-line p-5">
                <dl className="grid gap-x-5 gap-y-1 text-sm sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-y-2">
                  {m.data.map(([label, value]) => (
                    <div key={label} className="contents">
                      <dt className="font-extrabold text-brand-dark">{label}</dt>
                      <dd className="mb-2 whitespace-pre-wrap text-navy [overflow-wrap:anywhere] sm:mb-0">{value}</dd>
                    </div>
                  ))}
                </dl>
                {!m.emailed && <p className="mt-4 rounded-lg bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900 [overflow-wrap:anywhere]">{m.emailError ?? 'The email has not been sent yet.'}</p>}
                <div className="mt-5 flex flex-wrap gap-2">
                  <a className="btn btn-primary btn-sm" href={`mailto:${encodeURIComponent(m.email).replace('%40', '@')}`}><Reply className="size-4" aria-hidden />Reply</a>
                  {m.resumeName && <a className="btn btn-outline btn-sm" href={`/api/admin/submissions/${m.id}/resume`} download><Download className="size-4" aria-hidden />Download resume</a>}
                  <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => act(`/admin/submissions/${m.id}/email`, 'POST', 'Email sent.')}><Send className="size-4" aria-hidden />{m.emailed ? 'Email again' : 'Send email now'}</button>
                  <button type="button" className="btn btn-outline btn-sm ml-auto !text-red-700" disabled={busy} onClick={() => window.confirm(`Delete the message from ${m.name}? This cannot be undone.`) && act(`/admin/submissions/${m.id}`, 'DELETE', 'Message deleted.')}><Trash2 className="size-4" aria-hidden />Delete</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
