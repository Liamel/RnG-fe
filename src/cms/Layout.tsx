import type { ReactNode } from 'react'
import { gamesFor } from '../data/games'
import type { Field } from './content'
import defaults from './defaults.json'

// Each boundary starts a block in defaults.json. Keep any new fields in their site's reading order.
type Block = [start: Field, title: string, anchor: string, style?: string, fieldsPerCard?: number]
const blocks: Record<string, Block[]> = {
  Home: [
    ['Home_S_001_Independent_iGaming', 'Hero', 'hero', 'scene'],
    ['Home_Art_Maths_Play', 'Artwork & status', 'hero', 'row'],
    ['Home_Original_worlds', 'Scrolling banner', 'ticker', 'row'],
    ['Home_Studio_games', 'Game showcase', 'showcase', 'showcase'],
    ['Home_01_Portfolio', 'Studio figures', 'figures', 'cards', 3],
    ['Home_Mini_game_Free_play', 'Mini game', 'spin', 'split'],
    ['Home_The_world_behind_the', 'Studio DNA', 'dna', 'studio'],
    ['Home_Connect_your_next_chapter', 'Integration', 'connect', 'split'],
    ['Home_API', 'Diagram', 'connect', 'row'],
    ['Home_New_possibilities', 'Call to action', 'action', 'action'],
  ],
  Games: [
    ['Games_All', 'Catalogue filters', 'catalogue', 'row'],
    ['Games_Games_portfolio', 'Game library', 'catalogue', 'showcase'],
    ['Games_Monthly_drops', 'Features', 'features', 'cards', 2],
    ['Games_Demo_access', 'Call to action', 'action', 'action'],
  ],
  Studio: [
    ['Studio_S_003_The_studio', 'Hero', 'hero', 'intro'],
    ['Studio_Manifesto', 'Manifesto', 'manifesto', 'row'],
    ['Studio_Skald_HQ_Production_floor', 'Production floor', 'production', 'studio'],
    ['Studio_01_Craft', 'Studio principles', 'production', 'cards', 3],
    ['Studio_Timeline', 'Timeline', 'timeline'],
    ['Studio_Chapter_01', 'Chapters', 'timeline', 'cards', 3],
    ['Studio_Leadership', 'Leadership', 'team'],
    ['Studio_EH', 'Team members', 'team', 'cards', 3],
    ['Studio_Careers', 'Call to action', 'action', 'action'],
  ],
  Integration: [
    ['Integration_S_004_Integration', 'Hero', 'hero', 'intro'],
    ['Integration_Path_to_launch', 'Launch', 'steps'],
    ['Integration_01_Connect', 'Integration steps', 'steps', 'cards', 3],
    ['Integration_Developerfirst', 'Developer tools', 'developer', 'split'],
    ['Integration_Tech_specs', 'Technical specifications', 'specs'],
    ['Integration_Technology', 'Details', 'specs', 'pairs', 2],
    ['Integration_Certifications_amp_partners', 'Partners', 'partners', 'row'],
    ['Integration_Start_building', 'Call to action', 'action', 'action'],
  ],
  Contact: [
    ['Contact_S_005_Contact', 'Hero', 'hero', 'intro'],
    ['Contact_Name', 'Contact form', 'contact', 'row'],
    ['Contact_Message_received', 'Confirmation', 'contact', 'row'],
    ['Contact_Partnerships', 'Contact details', 'contact', 'row'],
    ['Contact_Browse_first', 'Call to action', 'action', 'action'],
    ['Contact_partnersEmail', 'Email links', 'contact', 'row'],
  ],
  Footer: [
    ['Footer_An_independent_game_studio', 'Link columns', 'footer', 'row'],
    ['Footer_SKALD', 'Wordmark & legal', 'footer', 'action'],
  ],
}

const games = gamesFor(defaults)
const numbers: Field[] = ['Home_Portfolio_number', 'Home_Reach_number', 'Home_Stability_number', 'Home_Speed_number']

export default function Layout({ group, fields, render, select }: {
  group: string, fields: Field[], render: (field: Field) => ReactNode, select: (group: string) => void
}) {
  const game = games.find(item => item.id.replaceAll('-', '') === group)
  const anchor = game ? 'catalogue' : group === 'GameStrip' ? 'strip' : group === 'Coverflow' ? 'showcase' : ''
  const sections = blocks[group] ?? [[fields[0], game?.title ?? group, anchor, game ? 'game' : 'row']]
  return sections.map(([start, title, target, style = '', size], i) => {
    const next = sections[i + 1]
    const items = fields.slice(fields.indexOf(start), next ? fields.indexOf(next[0]) : undefined)
      .filter(field => !numbers.includes(field))
    if (start === 'Home_01_Portfolio') numbers.forEach((number, j) => items.splice(j * 3 + 1, 0, number))
    return <div data-target={target} className={'cms-block layout-' + style} key={start}>
      <div className="cms-caption">{String(i + 1).padStart(2, '0')} / {title}</div>
      <div className="cms-content">
        {game && <img className="cms-art" src={game.img} alt="" />}
        {size ? items.map((key, j) => j % size === 0 &&
          <div key={key} className="cms-card">{items.slice(j, j + size).map(render)}</div>)
          : items.map(render)}
      </div>
      {style === 'showcase' && <div className="cms-covers">
        {games.map(item => <button key={item.id} onClick={() => select(item.id.replaceAll('-', ''))}>
          <img src={item.img} alt={item.title} />
        </button>)}
      </div>}
    </div>
  })
}
