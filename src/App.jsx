import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar/Navbar'
import Home from './pages/Home'
import { PAGINE } from './pagine'
import './App.css'

const CodiceFiscale = lazy(() => import('./pages/CodiceFiscale'))
const DecodificaCodiceFiscale = lazy(() => import('./pages/DecodificaCodiceFiscale'))
const SimulazioneIban = lazy(() => import('./pages/SimulazioneIban'))
const SimulazionePartitaIva = lazy(() => import('./pages/SimulazionePartitaIva'))
const Privacy = lazy(() => import('./pages/Privacy'))

function App() {
  const { pathname } = useLocation()
  const { intestazione, titolo } = PAGINE[pathname] ?? PAGINE['/']

  useEffect(() => {
    document.title = titolo
  }, [titolo])

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <h1>{intestazione}</h1>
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
