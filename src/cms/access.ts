import type { Snapshot } from './content'

const storageKey = 'skald-editor'
let token = ''

export function exitEditor() {
  sessionStorage.removeItem(storageKey)
  location.replace('/')
}

export async function loadContent(publicSite: boolean) {
  const url = new URL(location.href)
  if (url.searchParams.get('example') === 'example') {
    token = url.hash.slice(1)
    url.searchParams.delete('example')
    url.hash = ''
    history.replaceState(null, '', url)
    sessionStorage.removeItem(storageKey)
  } else {
    token = sessionStorage.getItem(storageKey) ?? ''
  }
  if (!/^[a-f0-9]{64}$/.test(token)) token = ''
  if (!token && !publicSite) return null

  const response = await fetch('/api/content', {
    headers: token ? { Authorization: 'Bearer ' + token } : {},
    cache: 'no-store',
    redirect: 'error',
  })
  if (!response.ok) return null
  const snapshot: Snapshot = await response.json()
  if (token) sessionStorage.setItem(storageKey, token)
  return { snapshot, editing: !!token }
}

export async function saveContent(revision: number, changes: Snapshot['values']) {
  return fetch('/api/content', {
    method: 'PUT',
    redirect: 'error',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ revision, changes }),
  })
}

export function submitContact(fields: FormData) {
  return fetch('/api/contact', {
    method: 'POST',
    redirect: 'error',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: JSON.stringify(Object.fromEntries(fields)),
  })
}
