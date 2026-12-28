import { copy } from '../cms/content'
/* Skald Gaming — game catalogue (real titles only).
   Maths specs and descriptions are placeholders until confirmed.
   The first entry is the featured game (centre of the Home showcase).
   Fields: img (thumbnail), optional logo (transparent wordmark), optional demo (playable URL);
   demoProtected: true for password-gated demos (player shows an "open in new tab" hint for browsers that block iframe cookies);
   glyph + c1/c2/c3 are only used as generated fallback art if img is missing. */

export type GameType = 'slots' | 'holdwin' | 'crash' | 'table'

export interface Game {
  id: string
  title: string
  type: GameType
  glyph: string
  tag: '' | 'new' | 'hot'
  status?: string
  rtp: string
  vol: number
  max: string
  grid: string
  img?: string
  logo?: string
  demo?: string
  demoProtected?: boolean
  c1: string
  c2: string
  c3: string
  desc: string
}

export const typeLabel: Record<GameType, string> = { slots: 'Video Slot', holdwin: 'Hold & Win', crash: 'Crash', table: 'Table' }

export const GAMES: Game[] = [
  { id: 'juicy-fruits', title: copy.juicyfruits_title, type: 'slots', glyph: '7', tag: 'new', status: copy.juicyfruits_status,
    rtp: copy.juicyfruits_rtp, vol: 3, max: copy.juicyfruits_max, grid: copy.juicyfruits_grid,
    img: '/assets/games/juicy-fruits-thumb.webp?v=2', logo: '/assets/games/juicy-fruits-logo.webp', demo: 'https://skaldsevens.vercel.app/', demoProtected: true,
    c1: '#3a1060', c2: '#ff5a1f', c3: '#ffd23f',
    desc: copy.juicyfruits_desc },
  { id: 'jade-garden-respin', title: copy.jadegardenrespin_title, type: 'slots', glyph: 'ᛟ', tag: 'new',
    rtp: copy.jadegardenrespin_rtp, vol: 4, max: copy.jadegardenrespin_max, grid: copy.jadegardenrespin_grid,
    img: '/assets/games/jade-garden-respin-thumb.webp', demo: 'https://jg-respin.vercel.app/',
    c1: '#0d3b2a', c2: '#2fbf71', c3: '#ffd27a',
    desc: copy.jadegardenrespin_desc },
  { id: 'jade-garden-40', title: copy.jadegarden40_title, type: 'slots', glyph: 'ᛃ', tag: '',
    rtp: copy.jadegarden40_rtp, vol: 3, max: copy.jadegarden40_max, grid: copy.jadegarden40_grid,
    img: '/assets/games/jade-garden-40-thumb.webp', demo: 'https://jadegarden40-alpha.vercel.app/',
    c1: '#3b0d12', c2: '#c9852a', c3: '#9fe3c8',
    desc: copy.jadegarden40_desc },
  { id: 'jade-garden', title: copy.jadegarden_title, type: 'slots', glyph: 'ᛜ', tag: '',
    rtp: copy.jadegarden_rtp, vol: 3, max: copy.jadegarden_max, grid: copy.jadegarden_grid,
    img: '/assets/games/jade-garden-thumb.webp', demo: 'https://jade-garden-alpha.vercel.app/',
    c1: '#123a1f', c2: '#7ed957', c3: '#ffe39a',
    desc: copy.jadegarden_desc },
  { id: 'pista-spin', title: copy.pistaspin_title, type: 'slots', glyph: 'ᛈ', tag: 'new',
    rtp: copy.pistaspin_rtp, vol: 4, max: copy.pistaspin_max, grid: copy.pistaspin_grid,
    img: '/assets/games/pista-spin-thumb.webp', demo: 'https://pistaspin-alpha.vercel.app/',
    c1: '#3a1a05', c2: '#ff8a1f', c3: '#ffd23f',
    desc: copy.pistaspin_desc },
  { id: 'aniwilder', title: copy.aniwilder_title, type: 'slots', glyph: 'ᚹ', tag: '',
    rtp: copy.aniwilder_rtp, vol: 3, max: copy.aniwilder_max, grid: copy.aniwilder_grid,
    img: '/assets/games/aniwilder-thumb.webp', demo: 'https://aniwilder-alpha.vercel.app/',
    c1: '#0f2b14', c2: '#3fbf5a', c3: '#ffd27a',
    desc: copy.aniwilder_desc },
]

export const findGame = (id: string | null | undefined) => GAMES.find((g) => g.id === id)
