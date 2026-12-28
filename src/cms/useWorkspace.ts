import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import defaults from './defaults.json'
import type { Copy, Field, Snapshot } from './content'
import { exitEditor } from './access'

type Workspace = { saved: Copy, draft: Copy, revision: number }
type Message =
  | { type: 'draft', revision: number, changes: Partial<Copy> }
  | { type: 'saved', previous: number, submitted: Copy, state: Workspace }
  | { type: 'preview', path?: string, target?: string }
  | { type: 'exit' }
  | { type: 'join' }
  | { type: 'sync', state: Workspace }

// Only tabs opened from this preview inherit this random channel name. No credentials in messages or URLs.
const key = 'skald-workspace'
const channelName = sessionStorage.getItem(key) || crypto.randomUUID()
sessionStorage.setItem(key, channelName)

function fromSnapshot(snapshot: Snapshot): Workspace {
  const saved = { ...defaults, ...snapshot.values }
  return { saved, draft: saved, revision: snapshot.revision }
}

// A second tab may keep typing while the save request is in flight.
function afterSave(current: Workspace, message: Extract<Message, { type: 'saved' }>): Workspace {
  if (current.revision !== message.previous) return current
  const draft = { ...message.state.saved }
  for (const key of Object.keys(defaults) as Field[]) {
    if (current.draft[key] !== message.submitted[key]) draft[key] = current.draft[key]
  }
  return { ...message.state, draft }
}

export function useWorkspace(snapshot: Snapshot, full: boolean) {
  const [workspace, setWorkspace] = useState(() => fromSnapshot(snapshot))
  const channel = useRef<BroadcastChannel | null>(null)
  const navigate = useNavigate()
  const child = useRef<Window | null>(null)
  const [focus, setFocus] = useState<Extract<Message, { type: 'preview' }> | null>(null)
  const [error, setError] = useState('')
  const { saved, draft, revision } = workspace

  useEffect(() => {
    const bus = new BroadcastChannel(channelName)
    channel.current = bus
    bus.postMessage({ type: 'join' })
    return () => bus.close()
  }, [])

  useEffect(() => {
    const bus = channel.current!
    bus.onmessage = ({ data }: MessageEvent<Message>) => {
      switch (data.type) {
        case 'join': bus.postMessage({ type: 'sync', state: workspace }); break
        case 'sync':
          if (data.state.revision !== revision) {
            setError('These tabs have different saved versions. Copy unsaved edits and reload both tabs.')
          } else if (saved === draft) setWorkspace(data.state)
          break
        case 'draft':
          setWorkspace(current => current.revision === data.revision
            ? { ...current, draft: { ...current.draft, ...data.changes } } : current)
          break
        case 'saved':
          setWorkspace(current => afterSave(current, data))
          break
        case 'preview':
          if (!full) {
            if (data.path && data.path !== location.pathname) navigate(data.path)
            setFocus(data)
          }
          break
        case 'exit': exitEditor()
      }
    }
    return () => { bus.onmessage = null }
  }, [workspace, navigate, full, saved, draft, revision])

  useEffect(() => {
    if (!focus?.target) return
    const target = document.querySelector<HTMLElement>('[data-preview="' + CSS.escape(focus.target) + '"]')
    target?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }, [focus])

  function send(message: Message) {
    channel.current?.postMessage(message)
  }
  function update(changes: Partial<Copy>) {
    setWorkspace(current => ({ ...current, draft: { ...current.draft, ...changes } }))
    send({ type: 'draft', revision, changes })
  }
  function commit(snapshot: Snapshot) {
    const message = { type: 'saved', previous: revision, submitted: draft, state: fromSnapshot(snapshot) } as const
    setWorkspace(current => afterSave(current, message))
    send(message)
  }
  function openFull(group: string) {
    if (child.current && !child.current.closed) {
      child.current.focus()
      return true
    }
    // window.open clones the opener's sessionStorage for this same-origin tab.
    child.current = window.open('/cms?section=' + encodeURIComponent(group), '_blank')
    if (!child.current) setError('Allow this site to open a new tab, then try again.')
    return !!child.current
  }
  return { saved, draft, revision, update, commit, openFull, send, error, setError }
}
