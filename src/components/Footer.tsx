import { useCopy } from '../cms/content'
import { Link } from 'react-router'
import { navigation } from '../data/nav'
import { Logo } from './Logo'
import { Runes } from './Signal'

export default function Footer() {
  const copy = useCopy()
  const links = navigation(copy)
  return (
    <footer data-preview="footer" className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div><Logo /><p>{copy.Footer_An_independent_game_studio}</p></div>
          <div><h4>{copy.Footer_Navigate}</h4><ul>{links.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul></div>
          <div><h4>{copy.Footer_Games}</h4><ul>
            {copy.Footer_All_games && <li><Link to="/games">{copy.Footer_All_games}</Link></li>}{copy.Footer_Video_Slots && <li><Link to="/games#slots">{copy.Footer_Video_Slots}</Link></li>}</ul></div>
          <div><h4>{copy.Footer_Contact}</h4><ul>
            {copy.Contact_partnersEmail && <li><a href={'mailto:' + copy.Contact_partnersEmail}>{copy.Contact_partnersEmail}</a></li>}
            {copy.Contact_supportEmail && <li><a href={'mailto:' + copy.Contact_supportEmail}>{copy.Contact_supportEmail}</a></li>}
            {copy.Footer_Book_a_demo && <li><Link to="/contact">{copy.Footer_Book_a_demo}</Link></li>}</ul></div>
        </div>
        <div className="footer-big" aria-hidden="true">{copy.Footer_SKALD}</div>
        <div className="footer-bottom">
          <span><span className="age">18+</span>{copy.Footer_Play_responsibly_B2B_distribution}</span>
          <Runes text={copy.Footer_Runes} />
          <span>© {new Date().getFullYear()} {copy.Footer_Skald_Gaming}</span>
        </div>
      </div>
    </footer>
  )
}
