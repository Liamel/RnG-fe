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
  const { copy } = await import('./cms/content')
  Object.assign(copy, content?.snapshot.values)
  const Editor = content?.editing ? (await import('./cms/Editor')).default : null
  void Promise.all([import('./App.tsx'), import('react-router')]).then(([{ default: App }, { BrowserRouter }]) => {
    root.render(
      <StrictMode>
        <BrowserRouter>
          <App />
          {Editor && content && <Editor revision={content.snapshot.revision} />}
        </BrowserRouter>
      </StrictMode>,
    )
  })
}
