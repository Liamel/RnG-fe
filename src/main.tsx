import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/styles.css'
import './styles/quest.css'
import './styles/crt.css'
import './styles/os.css'
import './styles/light.css'
import './styles/settings.css'
import './styles/soon.css'

import { loadContent } from './cms/access'

// At launch also set PUBLIC_SITE in wrangler.jsonc for public reads.
// Locally, `VITE_COMING_SOON=false pnpm dev` previews the full site without flipping this.
const COMING_SOON = import.meta.env.VITE_COMING_SOON !== 'false'

const root = createRoot(document.getElementById('root')!)

const content = await loadContent(!COMING_SOON).catch(() => null)
if (COMING_SOON && !content?.editing) {
  delete document.documentElement.dataset.theme // the splash is dark-only
  void import('./pages/ComingSoon.tsx').then(({ default: ComingSoon }) => {
    document.title = 'Skald Gaming - Built to Stand Out'
    root.render(<StrictMode><ComingSoon /></StrictMode>)
  })
} else {
  const { BrowserRouter } = await import('react-router')
  const editing = content?.editing
  const full = editing && location.pathname === '/cms'
  const App = full ? null : (await import('./App.tsx')).default
  const site = App && <App />
  const Editor = editing ? (await import('./cms/Editor')).default : null
  const { Content } = await import('./cms/content')
  const { default: defaults } = await import('./cms/defaults.json')
  root.render(
    <StrictMode>
      <BrowserRouter>
        {Editor && content
          ? <Editor snapshot={content.snapshot} full={!!full}>{site}</Editor>
          : <Content value={{ ...defaults, ...content?.snapshot.values }}>{site}</Content>}
      </BrowserRouter>
    </StrictMode>,
  )
}
