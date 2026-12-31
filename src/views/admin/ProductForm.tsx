'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { LoaderCircle, Save, X } from 'lucide-react'
import { api, ApiError } from '../../data/api'
import { categories } from '../../data/categories'
import type { Product } from '../../data/types'
import { letterOf } from '../../utils/productFilters'
import { Input, Textarea } from '../../components/forms/Field'
import FieldEditor from './FieldEditor'

interface Props {
  product: Product | null
  onClose: () => void
  onSaved: (product: Product) => void
  onExpired: () => void
}

export default function ProductForm({ product, onClose, onSaved, onExpired }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => dialog.current?.showModal(), [])

  const [values, setValues] = useState({
    name: product?.name ?? '',
    category: product?.category ?? '',
    casNumber: product?.casNumber ?? '',
    productCode: product?.productCode ?? '',
    productType: product?.productType ?? '',
    chemicalName: product?.chemicalName ?? '',
    synonyms: product?.synonyms?.join('\n') ?? '',
    molecularFormula: product?.molecularFormula ?? '',
    molecularWeight: product?.molecularWeight ?? '',
    packagingOptions: product?.packagingOptions?.join('\n') ?? '',
    availabilityStatus: product?.availabilityStatus ?? '',
    description: product?.description ?? '',
    image: product?.image ?? '',
  })
  const [featured, setFeatured] = useState(!!product?.featured)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)

  const bind = (key: keyof typeof values) => ({
    name: key,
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
    if (!values.name.trim()) found.name = 'Enter the product name.'
    if (!values.category) found.category = 'Choose a category.'
    if (!values.casNumber.trim()) found.casNumber = 'Enter the CAS number.'
    if (!values.molecularWeight.trim()) found.molecularWeight = 'Enter the molecular weight.'
    if (Object.keys(found).length) return showErrors(found)

    setBusy(true)
    setFailure('')
    const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean)
    const body = { ...values, synonyms: lines(values.synonyms), packagingOptions: lines(values.packagingOptions), featured }
    try {
      onSaved(await api<Product>(product ? `/admin/products/${product.id}` : '/admin/products', product ? 'PUT' : 'POST', body))
    } catch (caught) {
      const error = caught as ApiError
      if (error.status === 401) return onExpired()
      setBusy(false)
      if (Object.keys(error.fields).length) showErrors(error.fields)
      else setFailure(error.message)
    }
  }

  const select = (key: 'category' | 'availabilityStatus', label: string, options: { id: string; name: string }[], empty: string, required?: boolean) => (
    <label className="block">
      <span className="field-label">{label}{required && <span className="text-red-600" aria-hidden> *</span>}</span>
      <select className="field" name={key} value={values[key]} onChange={bind(key).onChange} aria-invalid={!!errors[key]}>
        <option value="">{empty}</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
      {errors[key] && <span className="mt-1 block text-sm font-semibold text-red-700">{errors[key]}</span>}
    </label>
  )

  const letter = values.name.trim() && letterOf({ name: values.name.trim() } as Product)

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="form-title" className="drawer m-0 ml-auto h-dvh max-h-none w-[min(40rem,100vw)] max-w-none bg-white">
      <form ref={form} noValidate onSubmit={submit} className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 id="form-title" className="!text-xl">{product ? 'Edit product' : 'Add product'}</h2>
            <p className="text-xs font-bold text-brand">{letter ? `Will be listed under “${letter}” on the product page` : 'The first letter of the name decides where it is listed'}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-light"><X aria-hidden /></button>
        </div>
        <fieldset disabled={busy} className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto p-5 sm:grid-cols-2">
          <Input label="Product name" required className="sm:col-span-2" {...bind('name')} />
          {select('category', 'Category', categories.map((c) => ({ id: c.id, name: c.name })), 'Choose…', true)}
          <Input label="Product type" hint="Such as Solvent, Salt or Ligand" {...bind('productType')} />
          <Input label="CAS number" required placeholder="67-64-1" {...bind('casNumber')} />
          <Input label="Product code" {...bind('productCode')} />
          <Input label="Molecular formula" placeholder="C3H6O" {...bind('molecularFormula')} />
          <Input label="Molecular weight (g/mol)" required inputMode="decimal" {...bind('molecularWeight')} />
          <div className="sm:col-span-2">
            <FieldEditor
              field={{ name: 'image', label: 'Structure image', type: 'image', removable: true, help: 'Shown below the molecular formula on the product page. JPG, PNG or WEBP, ideally on a white background.' }}
              value={values.image}
              onExpired={onExpired}
              onChange={(value) => {
                setValues((v) => ({ ...v, image: String(value) }))
                setErrors((x) => ({ ...x, image: '' }))
              }}
            />
            {errors.image && <p role="alert" className="mt-1 text-sm font-semibold text-red-700">{errors.image}</p>}
          </div>
          <Input label="Chemical name" className="sm:col-span-2" {...bind('chemicalName')} />
          <Textarea label="Synonyms" rows={2} hint="One per line" {...bind('synonyms')} />
          <Textarea label="Packaging options" rows={2} hint="One per line" {...bind('packagingOptions')} />
          {select('availabilityStatus', 'Availability', [{ id: 'In Stock', name: 'In Stock' }, { id: 'Made to Order', name: 'Made to Order' }], 'Enquire')}
          <label className="flex items-center gap-2.5 self-end pb-3 text-sm font-semibold text-navy"><input type="checkbox" className="size-4 accent-brand" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />Show on the home page</label>
          <Textarea label="Description" rows={4} className="sm:col-span-2" {...bind('description')} />
        </fieldset>
        <div className="border-t border-line px-5 py-4">
          {failure && <p role="alert" className="mb-3 text-sm font-semibold text-red-700">{failure}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Save className="size-4" aria-hidden />}Save</button>
          </div>
        </div>
      </form>
    </dialog>
  )
}
