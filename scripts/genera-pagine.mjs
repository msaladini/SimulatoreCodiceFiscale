/**
 * Dopo "vite build" crea in dist/ un file HTML per ogni pagina (es. iban.html per /iban).
 * Senza questi file GitHub Pages risponderebbe con 404.html, cioè con codice di errore 404,
 * e i motori di ricerca non indicizzerebbero le pagine interne.
 */
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { PAGINE } from '../src/pagine.js'

const SITO = 'https://msaladini.github.io/SimulatoreCodiceFiscale'
const base = readFileSync('dist/index.html', 'utf8')

const escapeHtml = (testo) =>
  testo.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Ogni sostituzione deve trovare il suo punto: se index.html cambia struttura la build si ferma
function sostituisci(html, regola, valore) {
  if (!regola.test(html)) throw new Error(`genera-pagine: ${regola} non trovato in index.html`)
  return html.replace(regola, (_, prima, dopo) => prima + escapeHtml(valore) + dopo)
}

for (const [percorso, { titolo, descrizione }] of Object.entries(PAGINE)) {
  if (percorso === '/') continue
  const url = SITO + percorso
  let html = sostituisci(base, /(<title>)[^<]*(<\/title>)/, titolo)
  html = sostituisci(html, /(<meta name="description"\s+content=")[^"]*(")/, descrizione)
  html = sostituisci(html, /(<link rel="canonical" href=")[^"]*(")/, url)
  for (const rete of ['og', 'twitter']) {
    html = sostituisci(html, new RegExp(`(<meta property="${rete}:url" content=")[^"]*(")`), url)
    html = sostituisci(html, new RegExp(`(<meta property="${rete}:title" content=")[^"]*(")`), titolo)
    html = sostituisci(html, new RegExp(`(<meta property="${rete}:description"\\s+content=")[^"]*(")`), descrizione)
  }
  writeFileSync(`dist${percorso}.html`, html)
}

// Indirizzi sconosciuti: l'app mostra la home
copyFileSync('dist/index.html', 'dist/404.html')
console.log(`Create ${Object.keys(PAGINE).length - 1} pagine e 404.html`)
