import { submitContact } from '../cms/access'
import { TEAM_EMAIL } from '../data/contact'
import { useCopy } from '../cms/content'
import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import CtaBox from '../components/CtaBox'
import HiddenRune from '../components/HiddenRune'
import { Glitch, Runes } from '../components/Signal'
import { useGames } from '../data/games'
import { unlock } from '../lib/quest'

const REQUIRED = ['name', 'email', 'topic', 'message'] as const

export default function Contact() {
  const copy = useCopy()
  const [params] = useSearchParams()
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [sending, setSending] = useState(false)
  const [failure, setFailure] = useState('')
  const [sent, setSent] = useState(false)

  // /contact?game=<id> pre-fills a demo request; ?code=RUNEMASTER adds the Skald Quest reward code
  const g = useGames().find(game => game.id === params.get('game'))
  let message = g ? `Hi Skald team, we'd like a demo of ${g.title}.` : ''
  if (params.get('code') === 'RUNEMASTER') message = (message ? message + '\n\n' : '') + 'Rune code: RUNEMASTER (priority demo access)'

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sending) return
    setFailure('')
    const form = e.currentTarget
    const next: Record<string, boolean> = {}
    for (const name of REQUIRED) {
      const input = form.elements.namedItem(name) as HTMLInputElement
      next[name] = input.type === 'email' ? !/^\S+@\S+\.\S+$/.test(input.value) : input.value.trim() === ''
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    const data = new FormData(form)
    setSending(true)
    try {
      const response = await submitContact(data)
      if (response.status === 429) {
        setFailure('Too many attempts. Try again in a minute.')
      } else if (response.ok && (await response.json()).sent === true) {
        setSent(true)
        unlock('raven')
      } else {
        setFailure('We couldn’t send your message. Try again or email us directly.')
      }
    } catch {
      setFailure('Delivery could not be confirmed. Check your connection or email us directly.')
    } finally {
      setSending(false)
    }
  }
  const field = (name: string, full = false) => `field${full ? ' full' : ''}${errors[name] ? ' error' : ''}`

  return (
    <>
      <section data-preview="hero" className="page-hero">
        <div className="wrap row">
          <div>
            <span className="idx">{copy.Contact_S_005_Contact}</span>
            <h1><Glitch>{copy.Contact_Lets_build}</Glitch><br /><span className="r">{copy.Contact_whats_next}</span></h1>
            <Runes text={copy.Contact_Runes} className="runes-line" />
          </div>
          <p className="lead">{copy.Contact_Demos_partnerships_integration_or}</p>
        </div>
      </section>

      <section data-preview="contact" style={{ paddingTop: 48 }}>
        <div className="wrap contact-grid">
          <div className="form-wrap">
            <form id="contact-form" className="form" noValidate onSubmit={submit} style={sent ? { display: 'none' } : undefined} key={params.toString()}>
              <div className={field('name')}><label htmlFor="name">{copy.Contact_Name}</label><input id="name" name="name" maxLength={120} required autoComplete="name" /><span className="err">{copy.Contact_Required}</span></div>
              <div className="field"><label htmlFor="company">{copy.Contact_Company}</label><input id="company" name="company" maxLength={150} autoComplete="organization" /></div>
              <div className={field('email')}><label htmlFor="email">{copy.Contact_Work_email}</label><input id="email" name="email" maxLength={254} type="email" required autoComplete="email" /><span className="err">{copy.Contact_Enter_a_valid_email}</span></div>
              <div className={field('topic')}><label htmlFor="topic">{copy.Contact_Topic}</label>
                <select id="topic" name="topic" required defaultValue={g ? 'demo' : ''}>
                  <option value="">{copy.Contact_Choose}</option>
                  <option value="demo">{copy.Contact_Game_demo}</option>
                  <option value="partnership">{copy.Contact_Commercial_partnership}</option>
                  <option value="careers">{copy.Contact_Careers}</option>
                  <option value="press">{copy.Contact_Press_amp_media}</option>
                </select><span className="err">{copy.Contact_Pick_a_topic}</span></div>
              <div className={field('message', true)}><label htmlFor="message">{copy.Contact_Message}</label><textarea id="message" name="message" maxLength={5000} required placeholder={copy.Contact_Markets_platform_timeline} defaultValue={message} /><span className="err">{copy.Contact_Required_2}</span></div>
              <div className="field full">{copy.Contact_Send_message && <button className="btn btn-red" type="submit" disabled={sending} style={{ justifySelf: 'start' }}>{sending ? 'Sending…' : copy.Contact_Send_message} <span className="ar">↗</span></button>}</div>
              {failure && <div className="field full" role="alert">{failure}
                <a className="link" href={'mailto:' + TEAM_EMAIL} onClick={event => {
                  const data = new FormData(event.currentTarget.closest('form')!)
                  const body = ['name', 'company', 'email', 'topic', 'message'].map(key => key + ': ' + data.get(key)).join('\n')
                  event.currentTarget.href = 'mailto:' + TEAM_EMAIL + '?subject=Website%20enquiry&body=' + encodeURIComponent(body)
                }}>{TEAM_EMAIL}</a>
              </div>}
            </form>
            <div className="form-success" style={sent ? { display: 'block' } : undefined}>
              <span className="label">{copy.Contact_Message_received}</span>
              <h3>{copy.Contact_Signal} <span className="dot">{copy.Contact_received}</span></h3>
              <p>{copy.Contact_Thanks_Well_be_in}</p>
            </div>
          </div>

          <div className="side">
            <div className="side-item"><span className="label">{copy.Contact_Partnerships}</span><a href={'mailto:' + TEAM_EMAIL}>{TEAM_EMAIL}</a></div>
            {/* Placeholder address */}
            <div className="side-item"><span className="label">{copy.Contact_Headquarters}</span><p>{copy.Contact_Your_street_address}<br />{copy.Contact_City_Country}</p></div>
            <div className="side-item"><span className="label">{copy.Contact_Events}</span><p>{copy.Contact_Meet_us_at_the}</p></div>
            <HiddenRune page="contact" style={{ right: 13, bottom: 11 }} />
          </div>
        </div>
      </section>

      <CtaBox label={copy.Contact_Browse_first} title={<>{copy.Contact_See_the}<br /><span className="r">{copy.Contact_portfolio}</span></>} to="/games" cta={copy.Contact_View_games} />
    </>
  )
}
