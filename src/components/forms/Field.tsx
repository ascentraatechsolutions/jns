import { useId, type ComponentProps, type ReactNode } from 'react'

type Shared = { label: string; error?: string; hint?: string; required?: boolean; className?: string }

function Wrap({ label, error, hint, required, className, id, children }: Shared & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="text-red-600" aria-hidden> *</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-note`} className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-note`} className="mt-1 text-sm font-semibold text-red-700">{error}</p>}
    </div>
  )
}

const aria = (id: string, p: Shared) => ({
  id,
  'aria-invalid': !!p.error,
  'aria-required': p.required,
  'aria-describedby': p.error || p.hint ? `${id}-note` : undefined,
})

export function Input({ label, error, hint, required, className, ...props }: Shared & Omit<ComponentProps<'input'>, 'required' | 'className'>) {
  const id = useId()
  const shared = { label, error, hint, required, className }
  return (
    <Wrap {...shared} id={id}>
      <input className="field" {...props} {...aria(id, shared)} />
    </Wrap>
  )
}

export function Textarea({ label, error, hint, required, className, ...props }: Shared & Omit<ComponentProps<'textarea'>, 'required' | 'className'>) {
  const id = useId()
  const shared = { label, error, hint, required, className }
  return (
    <Wrap {...shared} id={id}>
      <textarea rows={4} className="field" {...props} {...aria(id, shared)} />
    </Wrap>
  )
}
