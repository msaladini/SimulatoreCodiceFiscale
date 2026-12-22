import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar/Navbar'
import Home from './pages/Home'
import './App.css'

const CodiceFiscale = lazy(() => import('./pages/CodiceFiscale'))
const DecodificaCodiceFiscale = lazy(() => import('./pages/DecodificaCodiceFiscale'))
const SimulazioneIban = lazy(() => import('./pages/SimulazioneIban'))
const SimulazionePartitaIva = lazy(() => import('./pages/SimulazionePartitaIva'))
const Privacy = lazy(() => import('./pages/Privacy'))

const PAGE_TITLES = {
  '/': 'Seleziona lo strumento',
  '/calcolo-codice-fiscale': 'Simulatore Calcolo Codice Fiscale',
  '/decodifica-codice-fiscale': 'Decodifica Codice Fiscale',
  '/iban': 'Simulatore Calcolo IBAN',
  '/partita-iva': 'Simulatore Calcolo Partita IVA',
  '/privacy': 'Privacy',
}

// Titolo della scheda del browser: prima il nome dello strumento, perché le schede strette tagliano la fine.
// Per la home (e gli indirizzi sconosciuti) vale quello di index.html
const TITOLO_SITO = document.title
const TAB_TITLES = {
  '/calcolo-codice-fiscale': 'Codice Fiscale - Calcolo e generazione di test',
  '/decodifica-codice-fiscale': 'Decodifica Codice Fiscale',
  '/iban': 'IBAN - Generazione e verifica',
  '/partita-iva': 'Partita IVA - Generazione e verifica',
  '/privacy': 'Privacy - Simulatore Codice Fiscale',
}

function App() {
  const { pathname } = useLocation()
  const title = PAGE_TITLES[pathname] ?? PAGE_TITLES['/'];

  useEffect(() => {
    document.title = TAB_TITLES[pathname] ?? TITOLO_SITO
  }, [pathname])

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <h1>{title}</h1>
        <Navbar />
      </header>

      <main className="app-main">
        <div className="main-content">
          <Suspense fallback={<div className="page-loading">Caricamento...</div>}>
            {/* key: rimonta il contenitore a ogni cambio pagina, così la dissolvenza riparte */}
            <div key={pathname} className="page-enter">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/calcolo-codice-fiscale" element={<CodiceFiscale />} />
                <Route path="/decodifica-codice-fiscale" element={<DecodificaCodiceFiscale />} />
                <Route path="/iban" element={<SimulazioneIban />} />
                <Route path="/partita-iva" element={<SimulazionePartitaIva />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="*" element={<Home />} />
              </Routes>
            </div>
          </Suspense>
        </div>
        <footer className="app-footer">
          <Link to="/privacy">Privacy</Link>
        </footer>
      </main>
    </div>
  )
}

export default App
