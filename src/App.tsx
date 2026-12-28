import { useCopy, type Field } from './cms/content'
import { useEffect, useLayoutEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import Atmosphere from './components/Atmosphere'
import Footer from './components/Footer'
import { GameOverlays } from './components/GameOverlays'
import Header from './components/Header'
import QuestLayer from './components/QuestLayer'
import { BootScreen, ChannelSwitch, PromptBar } from './components/ConsoleOS'
import { CrtOverlay } from './components/Signal'
import { visit, type PageKey } from './lib/quest'
import { useGlitch } from './lib/useGlitch'
import { useReveal } from './lib/useReveal'
import Contact from './pages/Contact'
import Games from './pages/Games'
import Home from './pages/Home'
import Integration from './pages/Integration'
import Studio from './pages/Studio'

const PAGES: Record<string, { key: PageKey; title: Field }> = {
  '/': { key: 'home', title: 'Titles_Skald_Gaming_Born_to' },
  '/games': { key: 'games', title: 'Titles_Games_Portfolio_Skald_Gaming' },
  '/studio': { key: 'studio', title: 'Titles_Studio_Skald_Gaming' },
  '/integration': { key: 'integration', title: 'Titles_Integration_Skald_Gaming' },
  '/contact': { key: 'contact', title: 'Titles_Contact_Skald_Gaming' },
}

function App() {
  const { pathname } = useLocation()
  const page = PAGES[pathname]
  const copy = useCopy()
  const title = page && copy[page.title]
  useLayoutEffect(() => {
    if (title !== undefined) document.title = title
  }, [title])

  useLayoutEffect(() => {
    if (!page) return
    scrollTo(0, 0)
    document.body.dataset.page = page.key
  }, [page])
  // a passive effect, so <QuestLayer> is already listening for the achievement toasts
  useEffect(() => { if (page) visit(page.key) }, [page])
  useReveal(copy, pathname)
  useGlitch(pathname)

  return (
    <GameOverlays>
      <Atmosphere />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/games" element={<Games />} />
          <Route path="/studio" element={<Studio />} />
          <Route path="/integration" element={<Integration />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <QuestLayer />
      <PromptBar />
      <ChannelSwitch />
      <BootScreen />
      <CrtOverlay />
    </GameOverlays>
  )
}

export default App
