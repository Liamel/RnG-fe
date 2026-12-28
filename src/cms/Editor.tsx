import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { exitEditor, saveContent } from './access'
import { copy, type Field } from './content'
import defaults from './defaults.json'
import { menuLabels, type MenuPath } from '../data/nav'
import './editor.css'

const fields = Object.keys(defaults) as Field[]
const section = (key: Field) => key.split('_')[0]
const sections = [...new Set(fields.map(section))]
const name = (group: string) => defaults[(group + '_title') as Field] ?? group
const label = (key: Field) => key.slice(section(key).length + 1).replaceAll('_', ' ').replaceAll(' amp ', ' & ')

export default function Editor({ revision }: { revision: number }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { pathname } = useLocation()
  const [group, setGroup] = useState('Home')
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState(copy)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const changed = fields.filter(key => draft[key] !== copy[key])
  const search = query.trim().toLowerCase()
  const visible = fields.filter(key => key !== 'Menu_order').filter(key => search
    ? [copy[key], defaults[key], label(key)].join(' ').toLowerCase().includes(search)
    : section(key) === group)

  const order = draft.Menu_order.split(',') as MenuPath[]
  const hidden = (Object.keys(menuLabels) as MenuPath[]).filter(path => !order.includes(path))
  const setOrder = (paths: MenuPath[]) => setDraft({ ...draft, Menu_order: paths.join(',') })

  useEffect(() => {
    if (!changed.length || saving) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [changed.length, saving])

  async function save() {
    const invalid = changed.find(key => draft[key].trim() && (
      (key.endsWith('Email') && !/^[^\s?@]+@[^\s?@]+\.[^\s?@]+$/.test(draft[key]))
      || (key.endsWith('_number') && !/^\d{1,8}(\.\d{1,3})?$/.test(draft[key]))))
    if (invalid) {
      setQuery('')
      setGroup(section(invalid))
      setError('Check the value for “' + label(invalid) + '”.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const response = await saveContent(revision, Object.fromEntries(changed.map(key => [key, draft[key]])))
      if (response.ok && response.headers.get('Content-Type')?.includes('application/json')) {
        location.reload()
        return
      }
      setError(response.status === 409 ? 'Another editor saved first. Copy your changes and reload.'
        : response.status === 403 || response.status === 401 ? 'Access expired. Reopen your private link.'
        : 'Save failed. Check your entries and try again.')
    } catch {
      setError('Connection lost. Your draft is still here.')
    }
    setSaving(false)
  }

  return <>
    <button className="cms-toggle" onClick={() => {
      setGroup(sections.find(item => '/' + item.toLowerCase() === pathname) ?? 'Home')
      setQuery('')
      dialog.current?.showModal()
    }}>Edit site {changed.length > 0 && '• ' + changed.length}</button>
    <dialog className="cms" ref={dialog} aria-label="Site editor" onKeyDown={event => event.stopPropagation()}>
      <div className="cms-panel">
        <div className="cms-row">
          <strong>Site editor</strong>
          <button disabled={saving} onClick={() => {
            if (!changed.length || confirm('Discard unsaved edits and exit preview?')) exitEditor()
          }}>Exit preview</button>
          <button onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <div className="cms-row">
          <select aria-label="Section" value={group} onChange={event => { setGroup(event.target.value); setQuery('') }}>
            {sections.map(item => <option key={item} value={item}>{name(item)}</option>)}
          </select>
          <input type="search" placeholder="Search all text" aria-label="Search all text" value={query} onChange={event => setQuery(event.target.value)} />
        </div>
        <small>Clear a field and save to remove its text. Use Default to restore it.</small>
        <div className="cms-fields" key={group + search}>
          {group === 'Menu' && !search && <fieldset disabled={saving}>
            <legend>Navigation order</legend>
            {order.map((path, i) => <div key={path} className="cms-row">
              <span>{draft[menuLabels[path]].trim() || path + ' (blank)'}</span>
              <button disabled={!i} aria-label={'Move up ' + path} onClick={() => setOrder(order.toSpliced(i - 1, 2, path, order[i - 1]))}>↑</button>
              <button disabled={i === order.length - 1} aria-label={'Move down ' + path} onClick={() => setOrder(order.toSpliced(i, 2, order[i + 1], path))}>↓</button>
              <button disabled={order.length === 1} onClick={() => setOrder(order.filter(item => item !== path))}>Hide</button>
            </div>)}
            {hidden.map(path => <button key={path} onClick={() => setOrder([...order, path])}>Show {draft[menuLabels[path]].trim() || path + ' (blank)'}</button>)}
            {draft.Menu_order !== copy.Menu_order && <button onClick={() => setOrder(copy.Menu_order.split(',') as MenuPath[])}>Undo order</button>}
          </fieldset>}
          {visible.length === 0 && 'No matching text'}
          {visible.map(key => <div key={key}>
            <div className="cms-row">
              <label htmlFor={key}>{search && name(section(key)) + ' / '}{label(key)}</label>
              {draft[key] !== copy[key] && <button disabled={saving} onClick={() => setDraft({ ...draft, [key]: copy[key] })}>Undo</button>}
              {draft[key] !== defaults[key] && <button disabled={saving} onClick={() => setDraft({ ...draft, [key]: defaults[key] })}>Default</button>}
            </div>
            <textarea id={key} placeholder="Hidden when saved" rows={Math.min(8, Math.ceil(draft[key].length / 42) || 1)}
              maxLength={key.startsWith('Menu_') ? 32 : 1500} disabled={saving}
              value={draft[key]} onChange={event => setDraft({ ...draft, [key]: event.target.value })} />
          </div>)}
        </div>
        {error && <div role="alert">{error}</div>}
        <div className="cms-row">
          <span>{changed.length ? changed.length + ' changed' : 'Private preview'}</span>
          <button className="cms-save" disabled={!changed.length || saving} onClick={save}>{saving ? 'Saving…' : 'Save & refresh'}</button>
        </div>
      </div>
    </dialog>
  </>
}
