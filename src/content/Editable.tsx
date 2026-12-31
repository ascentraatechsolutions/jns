import type { ReactNode } from 'react'
import { Eye, EyeOff, Pencil, Trash2 } from 'lucide-react'
import { SECTIONS } from './schema'
import { useEditing, useSection } from './store'

export type EditAction = 'edit' | 'hide' | 'show' | 'delete'

const actions = {
  edit: { Icon: Pencil, label: 'Edit', colour: 'bg-brand text-white hover:bg-navy' },
  hide: { Icon: EyeOff, label: 'Hide', colour: 'bg-white text-navy hover:bg-light' },
  show: { Icon: Eye, label: 'Show', colour: 'bg-navy text-white hover:bg-brand' },
  delete: { Icon: Trash2, label: 'Delete', colour: 'bg-white text-red-700 hover:bg-red-50' },
}

function Controls({ id, shown }: { id: string; shown: EditAction[] }) {
  return (
    <div role="group" aria-label={SECTIONS.get(id)!.label} className="flex gap-2">
      {shown.map((action) => {
        const { Icon, label, colour } = actions[action]
        return (
          <button key={action} type="button" aria-label={label} title={label} onClick={() => window.parent.postMessage({ type: 'jns-section', action, key: id }, window.location.origin)} className={`flex size-10 items-center justify-center rounded-lg border border-line shadow-lift ${colour}`}>
            <Icon className="size-5" aria-hidden />
          </button>
        )
      })}
    </div>
  )
}

/**
 * One section of a page. Visitors see it unless it is hidden or deleted; the
 * dashboard preview also gives it Edit, Hide and Delete buttons.
 */
export default function Editable({ id, children }: { id: string; children: ReactNode }) {
  const { visible, deleted } = useSection<{ deleted?: boolean }>(id)
  const editing = useEditing()
  if (!editing) return visible ? children : null
  if (deleted) return null
  if (!visible) {
    return (
      <div className="container-x py-4">
        <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 p-5 text-sm font-bold text-amber-900">
          “{SECTIONS.get(id)!.label}” is hidden from visitors.
          <Controls id={id} shown={['show', 'edit', 'delete']} />
        </div>
      </div>
    )
  }
  return (
    <div data-section={id} className="relative outline-dashed outline-2 -outline-offset-2 outline-transparent hover:outline-brand">
      {children}
      <div className="absolute top-3 right-3 z-30"><Controls id={id} shown={['edit', 'hide', 'delete']} /></div>
    </div>
  )
}
