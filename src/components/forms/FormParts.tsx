import { CircleCheck, Info, LoaderCircle } from 'lucide-react'
import type { SubmitStatus } from './useForm'

export const DemoNote = () => (
  <p className="flex gap-2.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
    <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
    <span><strong>Demonstration form.</strong> Nothing is sent or stored on a server yet.</span>
  </p>
)

export function SubmitButton({ status, label }: { status: SubmitStatus; label: string }) {
  return (
    <button type="submit" disabled={status === 'sending'} className="btn btn-primary w-full sm:w-auto">
      {status === 'sending' && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {status === 'sending' ? 'Submitting…' : label}
    </button>
  )
}

export const SubmitError = () => (
  <p role="alert" className="text-sm font-semibold text-red-700">We could not submit the form. Check your connection and try again.</p>
)

export function Success({ title, onReset }: { title: string; onReset: () => void }) {
  return (
    <div role="status" className="py-8 text-center">
      <CircleCheck className="mx-auto size-14 text-green-dark" strokeWidth={1.5} aria-hidden />
      <h3 className="mt-4">{title}</h3>
      <p className="mx-auto mt-2 max-w-md">This is a simulated confirmation for design review. Your details were not sent to JNS Organics.</p>
      <button type="button" className="btn btn-outline mt-6" onClick={onReset}>Fill in the form again</button>
    </div>
  )
}
