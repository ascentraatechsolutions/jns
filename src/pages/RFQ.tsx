import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ShoppingBasket, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { UNITS, useRFQ } from '../hooks/useRFQ'
import { useSeo } from '../hooks/useSeo'
import { isEmail, isPhone, isQuantity, type Errors } from '../utils/validators'
import PageHero from '../components/common/PageHero'
import Steps from '../components/rfq/Steps'
import { Input, Textarea } from '../components/forms/Field'
import { DemoNote, SubmitButton, SubmitError } from '../components/forms/FormParts'
import { useForm } from '../components/forms/useForm'

const initial = { fullName: '', company: '', email: '', phone: '', country: '', requirements: '', comments: '' }

export default function RFQ() {
  useSeo('RFQ Basket', 'Review the products in your quotation basket and send JNS Organics your requirement.', true)
  const { lines, update, remove, clear } = useRFQ()
  const navigate = useNavigate()
  const [qtyErrors, setQtyErrors] = useState<Record<string, boolean>>({})

  const validate = (v: typeof initial) => {
    const e: Errors<typeof initial> & { form?: string } = {}
    if (!v.fullName.trim()) e.fullName = 'Enter your full name.'
    if (!isEmail(v.email)) e.email = 'Enter a valid email address.'
    if (!isPhone(v.phone)) e.phone = 'Enter a valid phone number (7–15 digits).'
    if (!lines.length && !v.requirements.trim()) e.requirements = 'Add a product to the basket or describe what you need.'
    const bad = Object.fromEntries(lines.filter((l) => !isQuantity(l.quantity)).map((l) => [l.productId, true]))
    setQtyErrors(bad)
    if (Object.keys(bad).length) e.form = 'Quantities must be numbers greater than zero, or left blank.'
    return e
  }

  const { errors, status, bind, submit, clearFormError } = useForm(initial, validate, (v) => {
    navigate('/rfq/confirmation', {
      state: { name: v.fullName.trim(), items: lines.map((l) => ({ name: l.product.name, quantity: l.quantity, unit: l.unit })), requirements: v.requirements.trim() },
    })
    clear()
  })

  return (
    <>
      <PageHero crumb="RFQ Basket" title="Request for Quotation" text="Add quantities for the products you need, then tell us how to reach you." />
      <div className="border-b border-line bg-light">
        <div className="container-x py-4"><Steps current={lines.length ? 1 : 0} /></div>
      </div>
      <form noValidate onSubmit={submit} className="container-x grid items-start gap-8 py-10 sm:py-14 lg:grid-cols-[1.35fr_1fr]">
        {/* Locked while sending, so what was validated is what gets sent. */}
        <fieldset disabled={status === 'sending'} className="contents">
        <section aria-labelledby="basket" className="min-w-0">
          <h2 id="basket" className="mb-4 !text-2xl">Your Products ({lines.length})</h2>
          {!lines.length ? (
            <div className="card results-in border-dashed px-6 py-14 text-center">
              <span className="icon-tile mx-auto !size-16"><ShoppingBasket className="size-8" strokeWidth={1.4} aria-hidden /></span>
              <h3 className="mt-3">Your basket is empty</h3>
              <p className="mt-1">Add products from the catalogue, or describe your requirement in the form.</p>
              <Link to="/products" className="btn btn-primary mt-5">Browse Products</Link>
            </div>
          ) : (
            <ul className="space-y-3">
              <AnimatePresence initial={false}>
              {lines.map((l) => (
                <motion.li layout key={l.productId} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }} className="card grid grid-cols-2 gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_7rem_6.5rem_auto] sm:items-end">
                  <div className="col-span-2 self-center sm:col-span-1">
                    <Link to={`/products/${l.product.slug}`} className="font-bold text-navy [overflow-wrap:anywhere] hover:text-brand">{l.product.name}</Link>
                    <p className="text-xs font-semibold text-muted">
                      {[l.product.productCode && `Code: ${l.product.productCode}`, l.product.casNumber && `CAS: ${l.product.casNumber}`].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <label className="text-xs font-bold text-navy">
                    Quantity
                    <input inputMode="decimal" className="field mt-1" value={l.quantity} aria-label={`Quantity of ${l.product.name}`} aria-invalid={!!qtyErrors[l.productId]} onChange={(e) => { update(l.productId, { quantity: e.target.value }); setQtyErrors((q) => ({ ...q, [l.productId]: false })); clearFormError() }} />
                  </label>
                  <label className="text-xs font-bold text-navy">
                    Unit
                    <select className="field mt-1" value={l.unit} aria-label={`Unit for ${l.product.name}`} onChange={(e) => update(l.productId, { unit: e.target.value })}>
                      {UNITS.map((u) => <option key={u}>{u}</option>)}
                    </select>
                  </label>
                  <button type="button" onClick={() => remove(l.productId)} aria-label={`Remove ${l.product.name}`} className="col-span-2 flex h-11 items-center justify-center gap-2 rounded-lg border border-line text-sm font-bold text-red-700 hover:bg-red-50 sm:col-span-1 sm:w-11">
                    <Trash2 className="size-4" aria-hidden /><span className="sm:sr-only">Remove</span>
                  </button>
                </motion.li>
              ))}
              </AnimatePresence>
              <li><Link to="/products" className="text-sm font-bold text-brand underline">+ Add more products</Link></li>
            </ul>
          )}
        </section>

        <section aria-labelledby="details" className="card space-y-4 border-t-4 !border-t-brand p-5 sm:p-7">
          <h2 id="details" className="!text-2xl">Your Details</h2>
          <DemoNote />
          <Input label="Full Name" required autoComplete="name" {...bind('fullName')} />
          <Input label="Company Name" autoComplete="organization" {...bind('company')} />
          <Input label="Email Address" type="email" required autoComplete="email" {...bind('email')} />
          <Input label="Phone Number" type="tel" required autoComplete="tel" {...bind('phone')} />
          <Input label="Country" autoComplete="country-name" {...bind('country')} />
          <Textarea label="Product Requirements" required={!lines.length} hint="Grades, specifications or products not in the list." {...bind('requirements')} />
          <Textarea label="Additional Comments" rows={3} {...bind('comments')} />
          {errors.form && <p role="alert" className="text-sm font-semibold text-red-700">{errors.form}</p>}
          {status === 'error' && <SubmitError />}
          <SubmitButton status={status} label="Submit Enquiry" />
        </section>
        </fieldset>
      </form>
    </>
  )
}
