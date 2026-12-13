import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
// Prima di App: il CSS dei componenti (es. .tool-icon nella Home) deve venire dopo e poter cambiare la dimensione delle icone
import './styles/icone.css'
import App from './App.jsx'
import './index.css'
import './styles/shared.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename="/SimulatoreCodiceFiscale">
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
