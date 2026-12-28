import { useCopy } from '../cms/content'
import { lazy, Suspense, useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import CtaBox from '../components/CtaBox'
import { GameCard } from '../components/GameArt'
import HiddenRune from '../components/HiddenRune'
import { useGames, type GameType } from '../data/games'

// three.js is only loaded on this page
const GameStrip = lazy(() => import('../components/GameStrip'))

export default function Games() {
  const copy = useCopy()
  const games = useGames()
  const FILTERS: [GameType | 'all', string][] = [['all', copy.Games_All], ['slots', copy.Games_Video_Slots], ['holdwin', copy.Games_Hold_Win], ['crash', copy.Games_Crash], ['table', copy.Games_Table]]
  // hide format filters that currently have no games
  const filters = FILTERS.filter(([f, label]) => label && (f === 'all' || games.some((g) => g.type === f)))
  const { hash } = useLocation()
  const [current, setCurrent] = useState<string>('all')
  const [q, setQ] = useState('')

  // /games#slots preselects that filter
  useEffect(() => {
    const f = hash.slice(1)
    if (filters.some(([k]) => k === f)) setCurrent(f)
  }, [hash, filters])

  const query = q.trim().toLowerCase()
  const matches = (g: typeof games[number]) => (current === 'all' || g.type === current) && (!query || g.title.toLowerCase().includes(query))
  const shown = games.filter(matches).length

  return (
    <>
      <h1 className="sr-only">{copy.Games_Games_portfolio}</h1>

      <Suspense fallback={<section data-preview="strip" className="game-strip"><div className="game-strip-stage" /></section>}>
        <GameStrip />
      </Suspense>

      <section data-preview="catalogue" style={{ paddingTop: 48 }}>
        <HiddenRune page="games" style={{ right: '4%', top: 18 }} />
        <div className="wrap">
          <div className="toolbar">
            <div className="filters" role="tablist" aria-label="Filter games">
              {filters.map(([f, label]) => (
                <button key={f} className={`filter${current === f ? ' active' : ''}`} data-filter={f} onClick={() => setCurrent(f)}>{label}</button>
              ))}
            </div>
            <label className="search">
              <span>⌕</span>
              <input id="game-search" type="search" placeholder={copy.Games_Search_titles} aria-label="Search games" value={q} onChange={(e) => setQ(e.target.value)} />
              <span className="idx">{String(shown).padStart(2, '0')}</span>
            </label>
          </div>
          <div className="games-grid">
            {games.map((g) => <GameCard key={g.id} game={g} hidden={!matches(g)} />)}
          </div>
          <p className="empty" style={{ display: shown ? 'none' : 'block' }}>{copy.Games_No_titles_match_Try}</p>
        </div>
      </section>

      <section data-preview="features" style={{ paddingTop: 0 }}>
        <div className="wrap cells c4">
          <div className="cell reveal"><span className="n">01</span><h3>{copy.Games_Monthly_drops}</h3><p>{copy.Games_Two_to_three_new}</p></div>
          <div className="cell reveal d1"><span className="n">02</span><h3>{copy.Games_Tournaments}</h3><p>{copy.Games_Network_and_operatorlevel_leaderboards}</p></div>
          <div className="cell reveal d2"><span className="n">03</span><h3>{copy.Games_Jackpots}</h3><p>{copy.Games_Fixed_mystery_and_progressive}</p></div>
          <div className="cell reveal d3"><span className="n">04</span><h3>{copy.Games_Free_rounds}</h3><p>{copy.Games_Run_campaigns_via_API}</p></div>
        </div>
      </section>

      <CtaBox label={copy.Games_Demo_access} title={<>{copy.Games_Play_them_all}<br /><span className="r">{copy.Games_before_you_sign}</span></>}
        lead={copy.Games_Partner_portal_with_demo} to="/contact" cta={copy.Games_Request_access} />
    </>
  )
}
