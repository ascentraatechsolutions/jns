import { Phone } from 'lucide-react'
import { useSite } from '../../content/store'
import { api } from '../../data/api'
import type { Product } from '../../data/types'
import { isEmail, isQuantity, type Errors } from '../../utils/validators'
import { Input, Textarea } from '../forms/Field'
import { SubmitButton, SubmitError, Success } from '../forms/FormParts'
import { useForm } from '../forms/useForm'

const UNITS = ['kg', 'g', 'L', 'mL', 'Units', 'Other']

const initial = { name: '', email: '', qty: '', unit: '', comment: '' }

const validate = (v: typeof initial) => {
  const e: Errors<typeof initial> = {}
  if (!v.name.trim()) e.name = 'Enter your name.'
  if (!isEmail(v.email)) e.email = 'Enter a valid email address.'
  if (!v.qty.trim() || !isQuantity(v.qty)) e.qty = 'Enter a quantity above zero.'
  if (!v.unit) e.unit = 'Choose a unit.'
  return e
}

/** Single-product enquiry below the product details. */
export default function QuickQuote({ product }: { product: Product }) {
  const form = useForm(initial, validate, (values) => api('/forms/quote', 'POST', { ...values, product: product.name }))
  const unit = form.bind('unit')
  const site = useSite()
  return (
    <section aria-labelledby="quick-quote" className="card grid overflow-hidden lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div className="bg-gradient-to-br from-navy to-navy-deep p-6 text-white sm:p-8">
        <h2 id="quick-quote" className="!text-xl !leading-snug !font-semibold !text-white">Looking for a custom quote for <strong className="font-extrabold text-[#b7e07a] [overflow-wrap:anywhere]">{product.name}</strong>?</h2>
        <p className="mt-3 text-sm text-white/75">Tell us the quantity you need and we will get back to you.</p>
        <a href={site.phoneHref} className="mt-6 inline-flex items-center gap-3 text-sm font-bold hover:text-[#b7e07a]">
          <span className="flex size-10 items-center justify-center rounded-full bg-white/10"><Phone className="size-4" aria-hidden /></span>
          {site.phone}
        </a>
      </div>
      <div className="p-6 sm:p-8">
        {form.status === 'success' ? (
          <Success title="Quote request sent" onReset={form.reset} />
        ) : (
          <form noValidate onSubmit={form.submit}>
            <fieldset disabled={form.status === 'sending'} className="grid grid-cols-2 items-start gap-4 md:grid-cols-4">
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
              <Textarea label="Additional Comment" rows={3} className="col-span-2 md:col-span-4" {...form.bind('comment')} />
              <div className="col-span-2 space-y-2 md:col-span-4 md:justify-self-end">
                {form.status === 'error' && <SubmitError message={form.failure} />}
                <SubmitButton status={form.status} label="Submit" />
              </div>
            </fieldset>
          </form>
        )}
      </div>
    </section>
  )
}
