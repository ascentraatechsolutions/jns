import { Info } from 'lucide-react'
import { UNITS } from '../../hooks/useRFQ'
import type { Product } from '../../data/types'
import { isEmail, isQuantity, type Errors } from '../../utils/validators'
import { Input, Textarea } from '../forms/Field'
import { SubmitButton, SubmitError, Success } from '../forms/FormParts'
import { useForm } from '../forms/useForm'

const initial = { name: '', email: '', qty: '', unit: '', comment: '' }

const validate = (v: typeof initial) => {
  const e: Errors<typeof initial> = {}
  if (!v.name.trim()) e.name = 'Enter your name.'
  if (!isEmail(v.email)) e.email = 'Enter a valid email address.'
  if (!v.qty.trim() || !isQuantity(v.qty)) e.qty = 'Enter a quantity above zero.'
  if (!v.unit) e.unit = 'Choose a unit.'
  return e
}

/** Single-product enquiry beside the product details. Simulated, like every form here. */
export default function QuickQuote({ product }: { product: Product }) {
  const form = useForm(initial, validate)
  const unit = form.bind('unit')
  return (
    <section aria-labelledby="quick-quote" className="card overflow-hidden">
      <div className="border-b border-line bg-[#eef6fc] px-5 py-4">
        <h2 id="quick-quote" className="!text-base !font-semibold">Looking for a custom quote for <strong className="font-extrabold [overflow-wrap:anywhere]">{product.name}</strong>?</h2>
      </div>
      <div className="p-5">
        {form.status === 'success' ? (
          <Success title="Quote request received (demo)" onReset={form.reset} />
        ) : (
          <form noValidate onSubmit={form.submit}>
            <fieldset disabled={form.status === 'sending'} className="grid grid-cols-2 gap-3">
              <Input label="Name" required autoComplete="name" className="col-span-2" {...form.bind('name')} />
              <Input label="Email" type="email" required autoComplete="email" className="col-span-2" {...form.bind('email')} />
              <Input label="Qty" inputMode="decimal" required {...form.bind('qty')} />
              <div>
                <label htmlFor="quote-unit" className="field-label">Unit <span aria-hidden className="text-red-600">*</span></label>
                <select id="quote-unit" name="unit" className="field" value={unit.value} aria-invalid={!!unit.error} aria-describedby={unit.error ? 'quote-unit-note' : undefined} onChange={(e) => unit.onChange(e as unknown as React.ChangeEvent<HTMLInputElement>)}>
                  <option value="">Choose…</option>
                  {UNITS.map((u) => <option key={u}>{u}</option>)}
                </select>
                {unit.error && <p id="quote-unit-note" className="mt-1 text-sm font-semibold text-red-700">{unit.error}</p>}
              </div>
              <Textarea label="Additional Comment" rows={3} className="col-span-2" {...form.bind('comment')} />
              <div className="col-span-2 space-y-2">
                {form.status === 'error' && <SubmitError />}
                <SubmitButton status={form.status} label="Submit" />
                <p className="flex gap-2 text-xs text-muted"><Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />Demonstration form: nothing is sent or stored.</p>
              </div>
            </fieldset>
          </form>
        )}
      </div>
    </section>
  )
}
