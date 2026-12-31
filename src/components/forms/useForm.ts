import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import type { Errors } from '../../utils/validators'

export type SubmitStatus = 'idle' | 'sending' | 'success' | 'error'

/** Validation, then sending. `send` rejects with a message to show when the server says no. */
export function useForm<T extends Record<string, string>>(initial: T, validate: (values: T) => Errors<T> & { form?: string }, send: (values: T) => Promise<unknown>) {
  const [values, setValues] = useState<T>(initial)
  const [errors, setErrors] = useState<Errors<T> & { form?: string }>({})
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const [failure, setFailure] = useState('')
  const busy = useRef(false)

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

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (busy.current) return
    const form = e.currentTarget
    const found = validate(values)
    // Render the errors now, so focus moves inside this submit event. Deferring it
    // to a later frame could pull focus away after the person had already moved on.
    flushSync(() => setErrors(found))
    if (Object.values(found).some(Boolean)) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    busy.current = true
    setStatus('sending')
    try {
      await send(values)
      setStatus('success')
    } catch (error) {
      setFailure((error as Error).message)
      setStatus('error')
    }
    busy.current = false
  }

  const reset = () => {
    setValues(initial)
    setErrors({})
    setStatus('idle')
  }

  return { values, errors, status, failure, bind, submit, reset, clearFormError }
}
