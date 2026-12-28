import { useCopy } from '../cms/content'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import Counter from '../components/Counter'
import Coverflow from '../components/Coverflow'
import CtaBox from '../components/CtaBox'
import HiddenRune from '../components/HiddenRune'
import { Mark } from '../components/Logo'
import { Glitch, Runes, Ticker } from '../components/Signal'
import SlotMachine from '../components/SlotMachine'
import { burst, unlock } from '../lib/quest'

function Hero() {
  const copy = useCopy()
  const hero = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)

  // subtle parallax: the whole stage drifts with the pointer so rings stay locked to the skull
  useEffect(() => {
    const el = hero.current!
    if (!matchMedia('(pointer: fine)').matches) return
    // the rect is measured once per hover (not per move) and the stage moves at most once per frame
    let rect: DOMRect | null = null, raf = 0, px = 0, py = 0
    const apply = () => { raf = 0; stage.current!.style.translate = `${-px * 19}px ${-py * 13}px` }
    const onEnter = () => { rect = el.getBoundingClientRect() }
    const onMove = (e: PointerEvent) => {
      rect ??= el.getBoundingClientRect()
      px = (e.clientX - rect.left) / rect.width - .5; py = (e.clientY - rect.top) / rect.height - .5
      if (!raf) raf = requestAnimationFrame(apply)
    }
    const onLeave = () => { rect = null; cancelAnimationFrame(raf); raf = 0; stage.current!.style.translate = '' }
    const onScroll = () => { rect = null }
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      el.removeEventListener('pointerenter', onEnter); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave)
      removeEventListener('scroll', onScroll); cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section data-preview="hero" className="hero" ref={hero}>
      {/* Scene render with HUD rings locked to the skull's position in the image */}
      <div className={`hero-stage${active ? ' active' : ''}`} aria-hidden="true" ref={stage}>
        <img src="/assets/skald-scene.webp" alt="" width="1672" height="941" fetchPriority="high" />
        <div className="core">
          <svg className="ring" viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="198" fill="none" stroke="rgba(255,255,255,.1)" />
            <circle cx="200" cy="200" r="190" fill="none" stroke="rgba(255,45,70,.6)" strokeWidth="1.5" strokeDasharray="1 9" />
            <path d="M200 2 A198 198 0 0 1 340 60" fill="none" stroke="#ff2d46" strokeWidth="2.5" />
          </svg>
          <svg className="ring r2" viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="196" fill="none" stroke="rgba(255,255,255,.14)" strokeDasharray="60 20 4 20" />
            <g fill="#ff2d46"><rect x="196" y="0" width="8" height="8" transform="rotate(45 200 4)" /><rect x="196" y="392" width="8" height="8" transform="rotate(45 200 396)" /></g>
          </svg>
          <i className="shard s1" /><i className="shard s2" /><i className="shard s3" /><i className="shard s4" />
          <span className="cross" style={{ top: '30%', left: '-4%' }}>+</span><span className="cross" style={{ top: '62%', right: '-4%' }}>+</span>
        </div>
      </div>
      <div className="hero-shade" aria-hidden="true" />

      <div className="wrap hero-grid">
        <div>
          <span className="idx">{copy.Home_S_001_Independent_iGaming}</span>
          <span className="label">{copy.Home_Games_with_a_signature}</span>
          <h1>
            <span className="ln"><span><Glitch>{copy.Home_Born}</Glitch></span></span>
            <span className="ln"><span><Glitch>{copy.Home_to_stand}</Glitch></span></span>
            <span className="ln"><span className="r"><Glitch>{copy.Home_apart}</Glitch></span></span>
          </h1>
          <Runes text={copy.Home_Runes} className="runes-line" />
          <p className="lead">{copy.Home_Original_casino_worlds_with}</p>
          <div className="hero-cta">
            {copy.Home_Explore_our_games && <Link className="btn btn-red" to="/games">{copy.Home_Explore_our_games} <span className="ar">↗</span></Link>}
            {copy.Home_Inside_the_studio && <Link className="link" to="/studio">{copy.Home_Inside_the_studio} <span className="ar">↗</span></Link>}
          </div>
        </div>

        <div className="hero-hud">
          <div className="tagline"><span className="idx">{copy.Home_Art_Maths_Play}</span><br /><span className="label plain" style={{ color: 'var(--ink)' }}>{copy.Home_The_Skald_signature}</span></div>
          <div className="status">
            <span className="idx">{active ? 'Skald core / online' : 'Skald core / standby'}</span>
            <button className="core-btn" onClick={(e) => {
              setActive(!active)
              if (!active) { unlock('core', e.clientX, e.clientY); burst(e.clientX, e.clientY, 24) }
            }}><i /><span>{active ? 'Core active' : 'Activate core'}</span> ↗</button>
          </div>
        </div>
      </div>

      <div className="wrap hero-bar">
        <span className="mouse idx"><i />{copy.Home_Scroll_to_explore}</span>
        <span className="idx">{copy.Home_Skald_Season_01}</span>
        <span className="label">{copy.Home_New_worlds_in_production}</span>
      </div>
    </section>
  )
}

export default function Home() {
  const copy = useCopy()
  return (
    <>
      <Hero />

      {/* STRIP */}
      <div className="strip" data-preview="ticker">
        <Ticker items={[copy.Home_Original_worlds, copy.Home_Signature_characters, copy.Home_Proven_maths, copy.Home_Seamless_wallet_API, copy.Home_25_regulated_markets, copy.Home_Mobile_first, copy.Home_Free_rounds_tournaments]} />
        <HiddenRune page="home" style={{ right: '2%', top: '50%', transform: 'translateY(-50%)' }} />
      </div>

      {/* WORLDS */}
      <section data-preview="showcase">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="label reveal">{copy.Home_Studio_games}</span>
              <h2 className="reveal d1">{copy.Home_Made_to}<br /><span className="r">{copy.Home_hold_attention}</span></h2>
              <Runes text={copy.Home_Runes_2} className="sec-rune reveal d2" />
            </div>
            {copy.Home_All_games && <Link className="link reveal d2" to="/games">{copy.Home_All_games} <span className="ar">↗</span></Link>}
          </div>
          <Coverflow />
        </div>
      </section>

      {/* NUMBERS */}
      <section data-preview="figures" style={{ paddingTop: 0 }}>
        <div className="wrap cells c4">
          <div className="cell reveal"><span className="n">{copy.Home_01_Portfolio}</span><Counter to={copy.Home_Portfolio_number} suffix="+" /><p>{copy.Home_Original_titles_live_and}</p></div>
          <div className="cell reveal d1"><span className="n">{copy.Home_02_Reach}</span><Counter to={copy.Home_Reach_number} suffix="+" /><p>{copy.Home_Regulated_markets_supported}</p></div>
          <div className="cell reveal d2"><span className="n">{copy.Home_03_Stability}</span><Counter to={copy.Home_Stability_number} suffix="%" /><p>{copy.Home_Platform_uptime_over_12}</p></div>
          <div className="cell reveal d3"><span className="n">{copy.Home_04_Speed}</span><Counter to={copy.Home_Speed_number} suffix="d" /><p>{copy.Home_Typical_time_from_contract}</p></div>
        </div>
      </section>

      {/* SPIN THE SAGA (XP-only mini game) */}
      <section data-preview="spin" className="spin-sec">
        <div className="wrap split">
          <div className="copy">
            <span className="label reveal">{copy.Home_Mini_game_Free_play}</span>
            <h2 className="reveal d1">{copy.Home_Spin}<br /><span className="r">{copy.Home_the_saga}</span></h2>
            <p className="lead reveal d2">{copy.Home_Five_free_spins_a}</p>
            <p className="idx reveal d3">{copy.Home_Just_for_fun_no}</p>
          </div>
          <SlotMachine />
        </div>
      </section>

      {/* DNA */}
      <section data-preview="dna">
        <div className="wrap split">
          <div className="visual reveal">
            <div className="beam-x b2" /><div className="beam-x" /><div className="floor" />
            <span data-mark><Mark /></span>
            <span className="idx cap">{copy.Home_The_world_behind_the}</span>
          </div>
          <div className="copy">
            <span className="label reveal">{copy.Home_Studio_DNA}</span>
            <h2 className="reveal d1">{copy.Home_Character}<br />{copy.Home_over}<br /><span className="r">{copy.Home_copies}</span></h2>
            <p className="lead reveal d2">{copy.Home_A_Skald_game_should}</p>
            {copy.Home_Meet_the_studio && <Link className="btn btn-line reveal d3" to="/studio">{copy.Home_Meet_the_studio} <span className="ar">↗</span></Link>}
          </div>
        </div>
      </section>

      {/* INTEGRATION */}
      <section data-preview="connect">
        <div className="wrap split">
          <div className="copy">
            <span className="label reveal">{copy.Home_Connect_your_next_chapter}</span>
            <h2 className="reveal d1">{copy.Home_Your_platform}<br /><span className="r">{copy.Home_Our_worlds}</span></h2>
            <p className="lead reveal d2">{copy.Home_One_seamlesswallet_API_or}</p>
            {copy.Home_Explore_integration && <Link className="link reveal d3" to="/integration">{copy.Home_Explore_integration} <span className="ar">↗</span></Link>}
          </div>
          <div className="nodes reveal d2" aria-hidden="true">
            <svg className="wires" viewBox="0 0 520 400">
              <circle cx="260" cy="200" r="150" /><circle cx="260" cy="200" r="95" />
              <path d="M260 200 H180 V80 H100" /><path d="M260 200 H340 V80 H420" />
              <path d="M260 200 H180 V320 H100" /><path d="M260 200 H340 V320 H420" />
              <path className="flow" d="M100 80 H180 V200 H260" /><path className="flow" d="M260 200 H340 V320 H420" />
            </svg>
            <div className="node" style={{ left: '19.2%', top: '20%' }}>{copy.Home_API}</div>
            <div className="node" style={{ left: '80.8%', top: '20%' }}>{copy.Home_WALLET}</div>
            <div className="node n-r" style={{ left: '80.8%', top: '80%' }}>{copy.Home_PLAYERS}</div>
            <div className="node" style={{ left: '19.2%', top: '80%' }}>{copy.Home_LOBBY}</div>
            <div className="node hub" style={{ left: '50%', top: '50%' }} data-mark="hub-mark"><Mark className="hub-mark" /></div>
          </div>
        </div>
      </section>

      {/* FINAL CTA (glass) */}
      <CtaBox label={copy.Home_New_possibilities} title={<>{copy.Home_Your_next_hit}<br /><span className="r">{copy.Home_starts_here}</span></>}
        lead={copy.Home_Demo_access_to_the} to="/contact" cta={copy.Home_Make_contact} />
    </>
  )
}
