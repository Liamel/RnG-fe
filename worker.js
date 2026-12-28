import { DurableObject } from 'cloudflare:workers'
import defaults from './src/cms/defaults.json'

const headers = { 'Cache-Control': 'private, no-store', 'X-Frame-Options': 'DENY' }
const error = status => new Response(null, { status, headers })

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/content') return error(404)
    const token = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
    if (token) {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
      const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
      if (hash !== env.EDITOR_KEY_SHA256) return error(403)
    } else if (request.method !== 'GET' || env.PUBLIC_SITE !== 'true') {
      return error(401)
    }
    if (request.method !== 'GET' && request.method !== 'PUT') return error(405)
    return env.CONTENT.getByName('site').fetch(request)
  },
}

export class SiteContent extends DurableObject {
  async fetch(request) {
    let patch
    if (request.method === 'PUT') {
      if (Number(request.headers.get('Content-Length') ?? Infinity) > 128000) return error(413)
      patch = await request.json().catch(() => null)
      if (!patch || typeof patch.changes !== 'object' || !patch.changes) return error(400)
      for (const [key, value] of Object.entries(patch.changes)) {
        if (!Object.hasOwn(defaults, key) || typeof value !== 'string' || value.length > 1500) return error(400)
        // An explicit empty override removes text. Only the navigation structure is required.
        if (key !== 'Menu_order' && !value.trim()) {
          patch.changes[key] = ''
          continue
        }
        if (key.endsWith('Email') && !/^[^\s?@]+@[^\s?@]+\.[^\s?@]+$/.test(value)) return error(400)
        if (key === 'Menu_order') {
          const paths = value.split(',')
          const allowed = defaults.Menu_order.split(',')
          if (new Set(paths).size !== paths.length || paths.some(path => !allowed.includes(path))) return error(400)
        } else if (key.startsWith('Menu_') && value.length > 32) return error(400)
        if (key.endsWith('_number') && !/^\d{1,8}(\.\d{1,3})?$/.test(value)) return error(400)
      }
    }
    // Only storage operations between read and write, so Durable Object input gates serialize saves.
    const state = await this.ctx.storage.get('site') ?? { revision: 0, values: {} }
    if (patch) {
      if (patch.revision !== state.revision) return error(409)
      for (const [key, value] of Object.entries(patch.changes)) {
        if (value === defaults[key]) delete state.values[key]
        else state.values[key] = value
      }
      if (new TextEncoder().encode(JSON.stringify(state)).length > 120000) return error(413)
      state.revision++
      await this.ctx.storage.put('site', state)
    }
    return Response.json(state, { headers })
  }
}
