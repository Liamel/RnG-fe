import { TEAM_EMAIL } from './src/data/contact.ts'
import { DurableObject } from 'cloudflare:workers'
import defaults from './src/cms/defaults.json'

const headers = { 'Cache-Control': 'private, no-store', 'X-Frame-Options': 'DENY' }
const error = status => new Response(null, { status, headers })

const topics = { demo: 'Game demo', partnership: 'Commercial partnership', careers: 'Careers', press: 'Press and media' }

async function contact(request, env) {
  if (request.method !== 'POST') return error(405)
  if (request.headers.get('Origin') !== new URL(request.url).origin) return error(403)
  if (request.headers.get('Content-Type') !== 'application/json') return error(415)
  if (Number(request.headers.get('Content-Length') ?? Infinity) > 32000) return error(413)
  const { name, company = '', email, topic, message } = await request.json().catch(() => null) ?? {}
  if (![name, company, email, topic, message].every(v => typeof v === 'string')
    || !name.trim() || !message.trim() || !Object.hasOwn(topics, topic)
    || name.length > 120 || company.length > 150 || message.length > 5000
    || email.length > 254 || !/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(email)
    || /[\r\n]/.test(name + company + email)) return error(400)

  const { success } = await env.CONTACT_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' })
  if (!success) return error(429)
  try {
    await env.EMAIL.send({
      from: { email: 'website@skaldgaming.com', name: 'Skald Gaming website' },
      to: TEAM_EMAIL,
      replyTo: email,
      subject: 'Website enquiry — ' + topics[topic],
      text: [`Name: ${name}`, `Company: ${company || '—'}`, `Email: ${email}`, `Topic: ${topics[topic]}`, '', message].join('\n'),
    })
    return Response.json({ sent: true }, { headers })
  } catch (cause) {
    console.error('Contact delivery failed', cause?.code)
    const code = /^E_[A-Z_]+$/.test(cause?.code) ? cause.code : 'EMAIL_FAILED'
    return Response.json({ sent: false, code }, { status: 502, headers })
  }
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    if (path !== '/api/content' && path !== '/api/contact') return error(404)
    const publicAccess = env.PUBLIC_SITE === 'true' && (path === '/api/contact' || request.method === 'GET')
    const token = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
    if (token) {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
      const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
      if (hash !== env.EDITOR_KEY_SHA256) return error(403)
    } else if (!publicAccess) {
      return error(401)
    }
    if (path === '/api/contact') return contact(request, env)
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
    // Read legacy overrides in the new four-page layout without losing edited copy.
    if (!state.providerLayout) {
      const values = state.values
      if (values.Menu_order) {
        values.Menu_order = values.Menu_order.split(',').filter(path => path !== '/integration')
          .map(path => path === '/studio' ? '/provider' : path).join(',') || defaults.Menu_order
      }
      const intro = 'Contact_Demos_partnerships_integration_or'
      if (values[intro]) values[intro] = values[intro].replace(', integration or careers', ' or careers')
      state.providerLayout = true
    }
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
    const values = Object.fromEntries(Object.entries(state.values).filter(([key]) => Object.hasOwn(defaults, key)))
    return Response.json({ revision: state.revision, values }, { headers })
  }
}
