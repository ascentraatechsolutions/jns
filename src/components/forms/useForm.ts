import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import type { Errors } from '../../utils/validators'

export type SubmitStatus = 'idle' | 'sending' | 'success' | 'error'

/**
 * Validation and a SIMULATED submission. Nothing leaves the browser.
 * Phase 2: replace the timeout in `submit` with the API request.
 */
export function useForm<T extends Record<string, string>>(initial: T, validate: (values: T) => Errors<T> & { form?: string }, onSuccess?: (values: T) => void) {
  const [values, setValues] = useState<T>(initial)
  const [errors, setErrors] = useState<Errors<T> & { form?: string }>({})
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const timer = useRef<number>(undefined)
  // A send still in progress is cancelled if the person leaves the page.
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const clearFormError = () => setErrors((prev) => ({ ...prev, form: undefined }))

  const bind = (name: keyof T & string) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { value } = e.target
      setValues((v) => ({ ...v, [name]: value }))
      setErrors((prev) => ({ ...prev, [name]: undefined, form: undefined }))
    },
  })

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'sending') return
    const form = e.currentTarget
    const found = validate(values)
    // Render the errors now, so focus moves inside this submit event. Deferring it
    // to a later frame could pull focus away after the person had already moved on.
    flushSync(() => setErrors(found))
    if (Object.values(found).some(Boolean)) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    setStatus('sending')
    const sentFrom = window.location.pathname
    timer.current = window.setTimeout(() => {
      // The address changes before the old page unmounts while the next page is
      // still loading, so also check the person has not already navigated away.
      if (window.location.pathname !== sentFrom) return
      // Being offline is the one real failure a simulation can show.
      if (!navigator.onLine) return setStatus('error')
      setStatus('success')
      onSuccess?.(values)
    }, 900)
  }

  const reset = () => {
    setValues(initial)
    setErrors({})
    setStatus('idle')
  }

  return { values, errors, status, bind, submit, reset, clearFormError }
}
