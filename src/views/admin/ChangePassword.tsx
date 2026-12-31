'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { KeyRound, LoaderCircle, X } from 'lucide-react'
import { api, ApiError } from '../../data/api'
import { Input } from '../../components/forms/Field'
import { useToast } from '../../components/common/Toast'

export default function ChangePassword({ email, onClose, onExpired }: { email: string; onClose: () => void; onExpired: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => dialog.current?.showModal(), [])
  const toast = useToast()
  const [values, setValues] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)

  const bind = (key: keyof typeof values) => ({
    name: key,
    type: 'password',
    required: true,
    value: values[key],
    error: errors[key],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [key]: e.target.value }))
      setErrors((x) => ({ ...x, [key]: '' }))
    },
  })

  const showErrors = (found: Record<string, string>) => {
    flushSync(() => setErrors(found))
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const found: Record<string, string> = {}
    if (!values.currentPassword) found.currentPassword = 'Enter your current password.'
    if (values.newPassword.length < 8) found.newPassword = 'Use at least 8 characters.'
    if (values.confirm !== values.newPassword) found.confirm = 'The two new passwords do not match.'
    if (Object.keys(found).length) return showErrors(found)

    setBusy(true)
    setFailure('')
    try {
      await api('/admin/password', 'PUT', { currentPassword: values.currentPassword, newPassword: values.newPassword })
      toast('Password changed.')
      onClose()
    } catch (caught) {
      const error = caught as ApiError
      if (error.status === 401) return onExpired()
      setBusy(false)
      if (Object.keys(error.fields).length) showErrors(error.fields)
      else setFailure(error.message)
    }
  }

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="password-title" className="m-auto w-[min(28rem,92vw)] rounded-2xl p-6 text-body shadow-lift backdrop:bg-navy-deep/60">
      <form ref={form} noValidate onSubmit={submit} className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="password-title" className="!text-xl">Change password</h2>
            <p className="text-sm [overflow-wrap:anywhere]">For {email}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-10 shrink-0 items-center justify-center rounded-lg hover:bg-light"><X aria-hidden /></button>
        </div>
        {/* Lets password managers attach the new password to the right account. */}
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        <Input label="Current password" autoComplete="current-password" {...bind('currentPassword')} />
        <Input label="New password" autoComplete="new-password" hint="At least 8 characters" {...bind('newPassword')} />
        <Input label="Confirm new password" autoComplete="new-password" {...bind('confirm')} />
        {failure && <p role="alert" className="text-sm font-semibold text-red-700">{failure}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <KeyRound className="size-4" aria-hidden />}Update password</button>
        </div>
      </form>
    </dialog>
  )
}
