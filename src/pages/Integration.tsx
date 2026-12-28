import { useCopy } from '../cms/content'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import CtaBox from '../components/CtaBox'
import HiddenRune from '../components/HiddenRune'
import { Glitch, Runes } from '../components/Signal'

// Pre-highlighted snippets (kept as HTML so the whitespace inside <pre> is exact)
const SNIPPETS = {
  launch: `<span class="c">// Open a game session</span>
<span class="k">POST</span> <span class="p">/v1/sessions</span>
{
  <span class="s">"game_id"</span>:   <span class="s">"ragnarok-rising"</span>,
  <span class="s">"player_id"</span>: <span class="s">"pl_8f2c91"</span>,
  <span class="s">"currency"</span>:  <span class="s">"EUR"</span>,
  <span class="s">"language"</span>:  <span class="s">"en"</span>,
  <span class="s">"mode"</span>:      <span class="s">"real"</span>
}

<span class="c">// → 201 Created</span>
{ <span class="s">"launch_url"</span>: <span class="s">"https://play.skaldgaming.com/s/…"</span> }`,
  debit: `<span class="c">// Called by the Skald game server on each bet</span>
<span class="k">POST</span> <span class="p">{operator}/wallet/debit</span>
{
  <span class="s">"transaction_id"</span>: <span class="s">"tx_01HZ…"</span>,
  <span class="s">"round_id"</span>:       <span class="s">"rd_77ab…"</span>,
  <span class="s">"amount"</span>:         <span class="n">1.00</span>,
  <span class="s">"currency"</span>:       <span class="s">"EUR"</span>
}

<span class="c">// ← operator responds</span>
{ <span class="s">"balance"</span>: <span class="n">249.00</span>, <span class="s">"status"</span>: <span class="s">"OK"</span> }`,
}
type Tab = keyof typeof SNIPPETS

function CodeBlock() {
  const [tab, setTab] = useState<Tab>('launch')
  const [copied, setCopied] = useState(false)
  const pre = useRef<HTMLPreElement>(null)
  const copySnippet = () => {
    navigator.clipboard?.writeText(pre.current!.innerText).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    })
  }
  return (
    <div className="code reveal d2">
      <div className="code-tabs">
        <button className={`code-tab${tab === 'launch' ? ' active' : ''}`} onClick={() => setTab('launch')}>POST /sessions</button>
        <button className={`code-tab${tab === 'debit' ? ' active' : ''}`} onClick={() => setTab('debit')}>wallet/debit</button>
        <button className="copy-btn" onClick={copySnippet}>{copied ? 'Copied ✓' : 'Copy'}</button>
      </div>
      <pre ref={pre} dangerouslySetInnerHTML={{ __html: SNIPPETS[tab] }} />
    </div>
  )
}

export default function Integration() {
  const copy = useCopy()
  return (
    <>
      <section data-preview="hero" className="page-hero">
        <div className="wrap row">
          <div>
            <span className="idx">{copy.Integration_S_004_Integration}</span>
            <h1><Glitch>{copy.Integration_One_API}</Glitch><br /><span className="r">{copy.Integration_Every_world}</span></h1>
            <Runes text={copy.Integration_Runes} className="runes-line" />
          </div>
          <div>
            <p className="lead">{copy.Integration_Connect_once_to_our}</p>
            <div className="hero-cta" style={{ marginTop: 18 }}>
              {copy.Integration_Get_sandbox_keys && <Link className="btn btn-red" to="/contact">{copy.Integration_Get_sandbox_keys} <span className="ar">↗</span></Link>}
            </div>
          </div>
        </div>
      </section>

      <section data-preview="steps">
        <div className="wrap">
          <div className="sec-head"><div><span className="label reveal">{copy.Integration_Path_to_launch}</span><h2 className="reveal d1">{copy.Integration_Four_steps}<br /><span className="r">{copy.Integration_Zero_drama}</span></h2></div></div>
          <div className="cells c4">
            <div className="cell reveal"><span className="n">{copy.Integration_01_Connect}</span><h3>{copy.Integration_Sandbox}</h3><p>{copy.Integration_Get_credentials_and_docs}</p></div>
            <div className="cell reveal d1"><span className="n">{copy.Integration_02_Test}</span><h3>{copy.Integration_Validate}</h3><p>{copy.Integration_Run_the_automated_test}</p></div>
            <div className="cell reveal d2"><span className="n">{copy.Integration_03_Certify}</span><h3>{copy.Integration_Comply}</h3><p>{copy.Integration_We_supply_certificates_and}</p></div>
            <div className="cell reveal d3"><span className="n">{copy.Integration_04_Launch}</span><h3>{copy.Integration_Go_live}</h3><p>{copy.Integration_Switch_to_production_add}</p></div>
          </div>
        </div>
      </section>

      <section data-preview="developer" style={{ paddingTop: 0 }}>
        <div className="wrap split">
          <div className="copy">
            <span className="label reveal">{copy.Integration_Developerfirst}</span>
            <h2 className="reveal d1">{copy.Integration_Clean_REST}<br /><span className="r">{copy.Integration_Signed_amp_fast}</span></h2>
            <p className="lead reveal d2">{copy.Integration_A_compact_API_with}</p>
            {copy.Integration_Request_full_docs && <Link className="link reveal d3" to="/contact">{copy.Integration_Request_full_docs} <span className="ar">↗</span></Link>}
          </div>
          <CodeBlock />
        </div>
      </section>

      <section data-preview="specs" id="specs" style={{ paddingTop: 0 }}>
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div>
            <span className="label reveal">{copy.Integration_Tech_specs}</span>
            <h2 className="reveal d1" style={{ marginTop: 18 }}>{copy.Integration_Built}<br /><span className="r">{copy.Integration_for_scale}</span></h2>
          </div>
          <div className="spec-table reveal d1">
            <div><span>{copy.Integration_Technology}</span><b>{copy.Integration_HTML5_WebGL_Mobilefirst}</b></div>
            <div><span>{copy.Integration_Integration}</span><b>{copy.Integration_Direct_API_or_via}</b></div>
            <div><span>{copy.Integration_Wallet}</span><b>{copy.Integration_Seamless_amp_transfer}</b></div>
            <div><span>{copy.Integration_Languages}</span><b>{copy.Integration_30_with_RTL_support}</b></div>
            <div><span>{copy.Integration_Currencies}</span><b>{copy.Integration_150_fiat_major_crypto}</b></div>
            <div><span>{copy.Integration_Uptime_SLA}</span><b>99.95%</b></div>
            <div><span>{copy.Integration_Engagement}</span><b>{copy.Integration_Free_rounds_Jackpots_Tournaments}</b></div>
            <div><span>{copy.Integration_Compliance}</span><b>{copy.Integration_Permarket_RTP_bet_limits}</b></div>
            <HiddenRune page="integration" style={{ right: 8, bottom: -27 }} />
          </div>
        </div>
      </section>

      <section data-preview="partners" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head"><div><span className="label reveal">{copy.Integration_Certifications_amp_partners}</span></div></div>
          {/* Replace with real licence / test-lab / aggregator logos */}
          <div className="logos reveal">
            <div>{copy.Integration_Licence}</div><div>{copy.Integration_Test_lab}</div><div>{copy.Integration_Aggregator}</div><div>{copy.Integration_Aggregator_2}</div><div>{copy.Integration_Platform}</div><div>{copy.Integration_Platform_2}</div>
          </div>
        </div>
      </section>

      <CtaBox label={copy.Integration_Start_building} title={<>{copy.Integration_Sandbox_keys}<br /><span className="r">{copy.Integration_today}</span></>}
        lead={copy.Integration_Tell_us_about_your} to="/contact" cta={copy.Integration_Request_sandbox} />
    </>
  )
}
