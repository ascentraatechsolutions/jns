'use client'

import { useId, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ImagePlus, LoaderCircle, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { ApiError, uploadImage } from '../../data/api'
import { ICONS, type Field } from '../../content/schema'
import { iconFor, imageUrl } from '../../content/store'

interface Props {
  field: Field
  value: unknown
  /** The built-in value, offered as "use the original" for pictures. */
  original?: unknown
  onChange: (value: unknown) => void
  onExpired: () => void
}

/** Very large photographs are scaled down before upload, so pages stay quick to load. */
async function prepare(file: File): Promise<Blob> {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, 2400 / image.width)
  if (scale === 1 && file.size < 1024 * 1024) return file
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob ?? file), 'image/webp', 0.9))
}

const small = 'flex size-9 items-center justify-center rounded-lg border border-line bg-white text-navy enabled:hover:border-brand enabled:hover:text-brand disabled:opacity-35'

function ImageField({ field, value, original, onChange, onExpired }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const current = typeof value === 'string' ? value : ''

  const choose = async (file?: File) => {
    if (!file) return
    setError('')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return setError('Choose a JPG, PNG or WEBP picture.')
    setBusy(true)
    try {
      onChange(await uploadImage(await prepare(file)))
    } catch (caught) {
      const failure = caught as ApiError
      if (failure.status === 401) return onExpired()
      setError(failure.message ?? 'That picture could not be read.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <p className="field-label">{field.label}</p>
      <div className="flex flex-wrap items-center gap-4">
        <span className="flex h-24 w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-light">
          {current ? <img src={imageUrl(current)} alt={`Current ${field.label.toLowerCase()}`} className="max-h-full max-w-full object-contain" /> : <span className="text-xs font-semibold text-muted">No picture</span>}
        </span>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <ImagePlus className="size-4" aria-hidden />}{current ? 'Replace picture' : 'Upload picture'}
          </button>
          {typeof original === 'string' && original !== current && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange(original)}><RotateCcw className="size-4" aria-hidden />Use original</button>
          )}
          {field.removable && current && (
            <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => onChange('')}><Trash2 className="size-4" aria-hidden />Remove picture</button>
          )}
        </div>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" aria-label={`Choose ${field.label.toLowerCase()}`} className="sr-only" tabIndex={-1} onChange={(e) => { choose(e.target.files?.[0]); e.target.value = '' }} />
      </div>
      {field.help && <p className="mt-1.5 text-xs text-muted">{field.help}</p>}
      {error && <p role="alert" className="mt-1.5 text-sm font-semibold text-red-700">{error}</p>}
    </div>
  )
}

type Entry = Record<string, unknown>

function ListField({ field, value, onChange, onExpired }: Props) {
  const entries = Array.isArray(value) ? (value as Entry[]) : []
  const item = field.item ?? 'entry'
  const move = (from: number, to: number) => {
    const next = [...entries]
    next.splice(to, 0, ...next.splice(from, 1))
    onChange(next)
  }
  const blank = () => Object.fromEntries(field.fields!.map((f) => [f.name, f.type === 'icon' ? ICONS[0] : f.type === 'select' ? f.options![0].value : '']))

  return (
    <fieldset>
      <legend className="field-label">{field.label} <span className="font-semibold text-muted">({entries.length})</span></legend>
      <ol className="space-y-3">
        {entries.map((entry, i) => (
          <li key={i} className="rounded-xl border border-line bg-light/50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <strong className="text-sm text-navy capitalize">{item} {i + 1}</strong>
              <span className="flex gap-1.5">
                <button type="button" className={small} disabled={i === 0} aria-label={`Move ${item} ${i + 1} up`} title="Move up" onClick={() => move(i, i - 1)}><ArrowUp className="size-4" aria-hidden /></button>
                <button type="button" className={small} disabled={i === entries.length - 1} aria-label={`Move ${item} ${i + 1} down`} title="Move down" onClick={() => move(i, i + 1)}><ArrowDown className="size-4" aria-hidden /></button>
                <button type="button" className={`${small} !text-red-700`} aria-label={`Remove ${item} ${i + 1}`} title="Remove" onClick={() => onChange(entries.filter((_, n) => n !== i))}><Trash2 className="size-4" aria-hidden /></button>
              </span>
            </div>
            <div className="space-y-3">
              {field.fields!.map((f) => (
                <FieldEditor key={f.name} field={f} value={entry[f.name]} onExpired={onExpired} onChange={(v) => onChange(entries.map((x, n) => (n === i ? { ...x, [f.name]: v } : x)))} />
              ))}
            </div>
          </li>
        ))}
      </ol>
      <button type="button" className="btn btn-outline btn-sm mt-3" onClick={() => onChange([...entries, blank()])}><Plus className="size-4" aria-hidden />Add {item}</button>
    </fieldset>
  )
}

/** The input that suits one field of a section. */
export default function FieldEditor(props: Props) {
  const { field, value, onChange } = props
  const id = useId()
  if (field.type === 'image') return <ImageField {...props} />
  if (field.type === 'list') return <ListField {...props} />
  if (field.type === 'boolean') {
    return (
      <label className="flex items-center gap-2.5 text-sm font-semibold text-navy">
        <input type="checkbox" className="size-4 accent-brand" checked={!!value} onChange={(e) => onChange(e.target.checked)} />{field.label}
      </label>
    )
  }
  const text = typeof value === 'string' ? value : ''
  const Icon = field.type === 'icon' ? iconFor(text) : null
  const help = field.help && <p id={`${id}-help`} className="mt-1 text-xs text-muted">{field.help}</p>
  return (
    <div>
      <label htmlFor={id} className="field-label">{field.label}</label>
      {field.type === 'textarea' ? (
        <textarea id={id} rows={4} className="field !text-sm" value={text} aria-describedby={field.help && `${id}-help`} onChange={(e) => onChange(e.target.value)} />
      ) : field.type === 'link' ? (
        <input id={id} className="field !text-sm" maxLength={300} value={text} pattern="(\/(?!\/)\S*|https?:\/\/\S+|mailto:\S+|tel:[+0-9 \-]+|#\S*)" title="Start with /, https://, mailto: or tel:" aria-describedby={field.help && `${id}-help`} onChange={(e) => onChange(e.target.value)} />
      ) : field.type === 'text' ? (
        <input id={id} className="field !text-sm" maxLength={300} value={text} aria-describedby={field.help && `${id}-help`} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <div className="flex items-center gap-3">
          {Icon && <span className="icon-tile !size-10"><Icon className="size-5" aria-hidden /></span>}
          <select id={id} className="field !w-auto !text-sm" value={text} onChange={(e) => onChange(e.target.value)}>
            {field.type === 'icon'
              ? ICONS.map((name) => <option key={name} value={name}>{name.replace(/-/g, ' ')}</option>)
              : field.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      )}
      {help}
    </div>
  )
}
