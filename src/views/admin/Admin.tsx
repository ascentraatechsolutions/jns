'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { LoaderCircle, LockKeyhole } from 'lucide-react'
import Link from 'next/link'
import { api, ApiError } from '../../data/api'
import { Input } from '../../components/forms/Field'
import Dashboard from './Dashboard'

function SignIn({ onSignIn, notice }: { onSignIn: (email: string) => void; notice: string }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      onSignIn((await api<{ email: string }>('/admin/login', 'POST', { email, password })).email)
    } catch (caught) {
      setError((caught as ApiError).message)
      setBusy(false)
    }
  }

  return (
    <main className="deep flex min-h-dvh items-center justify-center px-5 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-lift">
        <div aria-hidden className="h-1.5 bg-gradient-to-r from-brand via-cyan to-green" />
        <form onSubmit={submit} className="space-y-4 p-7 text-body sm:p-9">
          <img src="/brand/jns-logo.png" alt="JNS Organics" width={720} height={305} className="h-14 w-auto" />
          <div>
            <h1 className="!text-2xl">Admin sign in</h1>
            <p className="text-sm">Manage the website and product catalogue.</p>
          </div>
          {notice && !error && <p role="status" className="rounded-lg bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-900">{notice}</p>}
          <Input label="Email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
          <button type="submit" disabled={busy || !email || !password} className="btn btn-primary w-full">
            {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <LockKeyhole className="size-4" aria-hidden />}Sign in
          </button>
          <p className="text-center text-sm"><Link href="/" className="font-bold text-brand hover:underline">Back to the website</Link></p>
        </form>
      </div>
    </main>
  )
}

export default function Admin() {
  // undefined while the session is being checked, null when signed out.
  const [email, setEmail] = useState<string | null>()
  const [notice, setNotice] = useState('')

  useEffect(() => {
    api<{ email: string }>('/admin/me').then((me) => setEmail(me.email), () => setEmail(null))
  }, [])

  const expired = useCallback(() => {
    setNotice('Your session ended. Please sign in again.')
    setEmail(null)
  }, [])
  const signOut = async () => {
    await api('/admin/logout', 'POST').catch(() => {})
    setNotice('')
    setEmail(null)
  }

  if (email === undefined) return <div className="flex min-h-dvh items-center justify-center"><LoaderCircle className="size-8 animate-spin text-brand" aria-label="Loading" /></div>
  return email ? <Dashboard email={email} onSignOut={signOut} onExpired={expired} /> : <SignIn onSignIn={setEmail} notice={notice} />
}
