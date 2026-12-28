import { useCopy } from '../cms/content'
import CtaBox from '../components/CtaBox'
import HiddenRune from '../components/HiddenRune'
import { Glitch, Runes } from '../components/Signal'

export default function Studio() {
  const copy = useCopy()
  return (
    <>
      <section data-preview="hero" className="page-hero">
        <div className="wrap row">
          <div>
            <span className="idx">{copy.Studio_S_003_The_studio}</span>
            <h1><Glitch>{copy.Studio_We_are}</Glitch><br /><span className="r">{copy.Studio_Skald}</span></h1>
            <Runes text={copy.Studio_Runes} className="runes-line" />
          </div>
          <p className="lead">{copy.Studio_A_skald_was_the}</p>
        </div>
      </section>

      <section data-preview="manifesto">
        <div className="wrap">
          <span className="label reveal">{copy.Studio_Manifesto}</span>
          <p className="manifesto reveal d1" style={{ marginTop: 24 }}>
            <span className="dim">{copy.Studio_The_market_is_full}</span> {copy.Studio_games_that_look_the} <span className="dim">{copy.Studio_We_build}</span> {copy.Studio_worlds_you_recognise} <span className="dim">{copy.Studio_in_a_single_frame}</span> <span className="r">{copy.Studio_and_maths_that_earns}</span>
          </p>
        </div>
      </section>

      <section data-preview="production" style={{ paddingTop: 0 }}>
        <div className="wrap split">
          <div className="visual reveal">
            <img src="/assets/skald-scene.webp" alt="Glowing red Skald skull emblem in a dark stone hall" loading="lazy" width="1672" height="941" />
            <span className="idx cap">{copy.Studio_Skald_HQ_Production_floor}</span>
          </div>
          <div className="cells" style={{ gridTemplateColumns: '1fr' }}>
            <div className="cell reveal"><span className="n">{copy.Studio_01_Craft}</span><h3 style={{ marginTop: 18 }}>{copy.Studio_Everything_inhouse}</h3><p>{copy.Studio_Art_animation_sound_and}</p></div>
            <div className="cell reveal d1"><span className="n">{copy.Studio_02_Honesty}</span><h3 style={{ marginTop: 18 }}>{copy.Studio_Fair_by_design}</h3><p>{copy.Studio_Certified_RNG_transparent_RTP}</p></div>
            <div className="cell reveal d2"><span className="n">{copy.Studio_03_Partnership}</span><h3 style={{ marginTop: 18 }}>{copy.Studio_Beyond_launch_day}</h3><p>{copy.Studio_Shared_data_cobuilt_features}</p></div>
          </div>
        </div>
      </section>

      <section data-preview="timeline">
        <div className="wrap">
          <div className="sec-head">
            <div><span className="label reveal">{copy.Studio_Timeline}</span><h2 className="reveal d1">{copy.Studio_The_story}<br /><span className="r">{copy.Studio_so_far}</span></h2></div>
          </div>
          <div className="timeline">
            <div className="tl reveal"><span className="idx">{copy.Studio_Chapter_01}</span><h3>{copy.Studio_First_frame}</h3><p>{copy.Studio_A_small_team_of}</p></div>
            <div className="tl reveal"><span className="idx">{copy.Studio_Chapter_02}</span><h3>{copy.Studio_Signature_launch}</h3><p>{copy.Studio_Our_first_flagship_goes}</p></div>
            <div className="tl reveal"><span className="idx">{copy.Studio_Chapter_03}</span><h3>{copy.Studio_Certified_amp_scaling}</h3><p>{copy.Studio_Our_game_server_is}</p></div>
            <div className="tl reveal"><span className="idx">{copy.Studio_Chapter_04}</span><h3>{copy.Studio_Your_chapter}</h3><p>{copy.Studio_40_titles_a_monthly}</p></div>
            <HiddenRune page="studio" style={{ right: 11, top: -27 }} />
          </div>
        </div>
      </section>

      <section data-preview="team" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head"><div><span className="label reveal">{copy.Studio_Leadership}</span><h2 className="reveal d1">{copy.Studio_The} <span className="r">{copy.Studio_crew}</span></h2></div></div>
          {/* Placeholder team: replace names, roles and add photos */}
          <div className="team">
            <div className="member reveal"><div className="avatar">{copy.Studio_EH}</div><h4>{copy.Studio_Erik_Halvorsen}</h4><span>{copy.Studio_Chief_Executive}</span></div>
            <div className="member reveal d1"><div className="avatar">{copy.Studio_AL}</div><h4>{copy.Studio_Astrid_Lund}</h4><span>{copy.Studio_Creative_Director}</span></div>
            <div className="member reveal d2"><div className="avatar">{copy.Studio_BS}</div><h4>{copy.Studio_Bjorn_Sandvik}</h4><span>{copy.Studio_Head_of_Maths}</span></div>
            <div className="member reveal d3"><div className="avatar">{copy.Studio_SD}</div><h4>{copy.Studio_Sigrid_Dahl}</h4><span>{copy.Studio_CTO}</span></div>
          </div>
        </div>
      </section>

      <CtaBox label={copy.Studio_Careers} title={<>{copy.Studio_Build_worlds}<br /><span className="r">{copy.Studio_with_us}</span></>}
        lead={copy.Studio_Artists_game_designers_mathematicians} to="/contact" cta={copy.Studio_Join_the_crew} />
    </>
  )
}
