import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { exitEditor, saveContent } from './access'
import { Content, type Snapshot, type Field } from './content'
import defaults from './defaults.json'
import { menuLabels, type MenuPath } from '../data/nav'
import Layout from './Layout'
import { useWorkspace } from './useWorkspace'
import './editor.css'

const fields = Object.keys(defaults) as Field[]
const section = (key: Field) => key.split('_')[0]
const sections = [...new Set(fields.map(section))]
const name = (group: string) => group === 'Studio' ? 'Provider' : defaults[(group + '_title') as Field] ?? group
// Keep the existing IDs so saved edits and blank overrides survive the rename.
const labels: Partial<Record<Field, string>> = {
  Contact_Demos_partnerships_integration_or: 'Contact introduction',
  Contact_S_005_Contact: 'S 004 Contact',
  Contact_Partnerships: 'Contact label',
  Games_Run_campaigns_via_API: 'Free rounds description',
}
const label = (key: Field) => labels[key] ?? key.slice(section(key).length + 1)
  .replaceAll('_', ' ').replaceAll(' amp ', ' & ').replaceAll('Studio', 'Provider').replaceAll('studio', 'provider')

const pages: Record<string, string> = { Home: '/', Games: '/games', Studio: '/provider', Contact: '/contact' }
const initial = new URLSearchParams(location.search).get('section') ?? ''

export default function Editor({ snapshot, full, children }: { snapshot: Snapshot, full: boolean, children: ReactNode }) {
  const { saved: copy, draft, revision, update, commit, openFull, send, error, setError } = useWorkspace(snapshot, full)
  const dialog = useRef<HTMLDialogElement>(null)
  const { pathname } = useLocation()
  const [group, setGroup] = useState(sections.includes(initial) ? initial : 'Home')
  const [query, setQuery] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const changed = fields.filter(key => draft[key] !== copy[key])
  const search = query.trim().toLowerCase()
  const visible = fields.filter(key => key !== 'Menu_order').filter(key => search
    ? [copy[key], defaults[key], label(key)].join(' ').toLowerCase().includes(search)
    : section(key) === group)

  const order = draft.Menu_order.split(',') as MenuPath[]
  const hidden = (Object.keys(menuLabels) as MenuPath[]).filter(path => !order.includes(path))
  const setOrder = (paths: MenuPath[]) => update({ Menu_order: paths.join(',') })

  useEffect(() => {
    if (!changed.length || saving) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [changed.length, saving])

  function select(item: string) {
    setGroup(item)
    setQuery('')
    if (full) {
      window.history.replaceState(window.history.state, '', '/cms?section=' + encodeURIComponent(item))
      if (pages[item]) send({ type: 'preview', path: pages[item], target: item === 'Games' ? 'strip' : 'hero' })
      if (item === 'Footer') send({ type: 'preview', target: 'footer' })
    }
  }

  useEffect(() => {
    if (full) document.title = name(group) + ' · Skald CMS'
  }, [full, group])

  async function save() {
    const invalid = changed.find(key => draft[key].trim() && (
      (key.endsWith('Email') && !/^[^\s?@]+@[^\s?@]+\.[^\s?@]+$/.test(draft[key]))
      || (key.endsWith('_number') && !/^\d{1,8}(\.\d{1,3})?$/.test(draft[key]))))
    if (invalid) {
      setQuery('')
      setGroup(section(invalid))
      requestAnimationFrame(() => document.getElementById(invalid)?.focus())
      setError('Check the value for “' + label(invalid) + '”.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const response = await saveContent(revision, Object.fromEntries(changed.map(key => [key, draft[key]])))
      if (response.ok && response.headers.get('Content-Type')?.includes('application/json')) {
        commit(await response.json())
        setSaved(true)
        setSaving(false)
        dialog.current?.close()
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

  function renderField(key: Field) {
    return <div key={key} className="cms-entry" data-changed={draft[key] !== copy[key] || undefined}>
      <div className="cms-row">
        <label htmlFor={key}>{search && name(section(key)) + ' / '}{label(key)}</label>
        {draft[key] !== copy[key] && <button disabled={saving} onClick={() => update({ [key]: copy[key] })}>Undo</button>}
        {draft[key] !== defaults[key] && <button disabled={saving} onClick={() => update({ [key]: defaults[key] })}>Default</button>}
      </div>
      <textarea id={key} placeholder="Hidden when saved" rows={full ? 1 : Math.min(8, Math.ceil(draft[key].length / 42) || 1)}
        maxLength={key.startsWith('Menu_') ? 32 : 1500} disabled={saving}
        onFocus={event => {
          if (!full) return
          const target = event.currentTarget.closest<HTMLElement>('[data-target]')?.dataset.target
          const path = target === 'catalogue' || target === 'strip' ? '/games' : target === 'showcase' ? '/' : pages[section(key)]
          if (target || path) send({ type: 'preview', path, target })
        }}
        value={draft[key]} onChange={event => update({ [key]: event.target.value })} />
    </div>
  }

  const controls = <div className="cms-row cms-controls">
    <span role="status">{changed.length ? changed.length + ' unsaved' : saved ? 'Saved' : 'Private preview'}</span>
    <button className="cms-save" disabled={!changed.length || saving} onClick={save}>{saving ? 'Saving…' : 'Save changes'}</button>
  </div>

  const panel = (
      <div className="cms-panel">
        <div className="cms-row cms-top">
          <strong>{full ? name(group) : 'Site editor'}</strong>
          {full ? controls : <button className="cms-launch" onClick={() => {
            if (openFull(group)) dialog.current?.close()
          }}>Open full editor ↗</button>}
          <button disabled={saving} onClick={() => {
            if (!changed.length || confirm('Discard unsaved edits and exit both tabs?')) {
              send({ type: 'exit' })
              exitEditor()
            }
          }}>Exit preview</button>
          {!full && <button onClick={() => dialog.current?.close()}>Close</button>}
        </div>
        <div className="cms-row">
          <select aria-label="Section" value={group} onChange={event => select(event.target.value)}>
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
          {full && !search
            ? <Layout group={group} fields={visible} render={renderField} select={select} />
            : visible.map(renderField)}
        </div>
        {error && <div role="alert">{error}</div>}
        {!full && controls}
      </div>
  )

  if (full) return <div className="cms cms-full">
    <div className="cms-nav">
      <img src="/assets/logo.webp" alt="Skald Gaming" />
      {sections.map(item => <button key={item} aria-current={!search && item === group ? 'page' : undefined}
        onClick={() => select(item)}>{name(item)}{changed.some(key => section(key) === item) && ' •'}</button>)}
    </div>
    {panel}
  </div>

  return <>
    <Content value={draft}>{children}</Content>
    <button className="cms-toggle" onClick={() => {
      setGroup(sections.find(item => pages[item] === pathname) ?? 'Home')
      setQuery('')
      dialog.current?.showModal()
    }}>Edit site {changed.length > 0 && '• ' + changed.length}</button>
    <dialog className="cms" ref={dialog} aria-label="Site editor" onKeyDown={event => event.stopPropagation()}>
      {panel}
    </dialog>
  </>
}
