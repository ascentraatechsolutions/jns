import { CircleCheck, LoaderCircle } from 'lucide-react'
import type { SubmitStatus } from './useForm'

export function SubmitButton({ status, label }: { status: SubmitStatus; label: string }) {
  return (
    <button type="submit" disabled={status === 'sending'} className="btn btn-primary w-full sm:w-auto">
      {status === 'sending' && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {status === 'sending' ? 'Submitting…' : label}
    </button>
  )
}

export const SubmitError = ({ message }: { message: string }) => (
  <p role="alert" className="text-sm font-semibold text-red-700">{message || 'We could not submit the form. Please try again.'}</p>
)

export function Success({ title, onReset }: { title: string; onReset: () => void }) {
  return (
    <div role="status" className="py-8 text-center">
      <CircleCheck className="mx-auto size-14 text-green-dark" strokeWidth={1.5} aria-hidden />
      <h3 className="mt-4">{title}</h3>
      <p className="mx-auto mt-2 max-w-md">Thank you. Our team has received your details and will get back to you.</p>
      <button type="button" className="btn btn-outline mt-6" onClick={onReset}>Fill in the form again</button>
    </div>
  )
}
