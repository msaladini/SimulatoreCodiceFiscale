/**
 * Scarica da Google Fonts il sottoinsieme del font Material Symbols Outlined
 * con le sole icone usate dal sito e lo salva in src/assets/fonts/.
 * Il font è ospitato sul sito per non far contattare Google ai visitatori (GDPR).
 *
 * Uso: npm run icone
 * Da rilanciare ogni volta che si aggiunge un'icona: va prima inserita in ICONE.
 */
import { writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

// Icone usate nel sito, in ordine alfabetico: aggiungere qui il nome di ogni nuova icona
// (anche quelle scelte a runtime, es. check_circle/error nei ternari)
const ICONE = [
    'account_balance',
    'auto_fix_high',
    'autofps_select',
    'badge',
    'cake',
    'calculate',
    'check_circle',
    'construction',
    'content_copy',
    'content_paste',
    'delete',
    'edit',
    'error',
    'history',
    'home',
    'info',
    'manage_search',
    'push_pin',
    'receipt_long',
    'verified',
]

const DESTINAZIONE = new URL('../src/assets/fonts/material-symbols-outlined.woff2', import.meta.url)

const ordinate = [...ICONE].sort()
if (ordinate.join() !== ICONE.join()) {
    console.warn('Attenzione: le icone non sono in ordine alfabetico (Google le richiede ordinate). Ordine corretto:')
    console.warn(ordinate.join(', '))
}

const urlCss = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,400,0,0'
    + `&icon_names=${ordinate.join(',')}&display=block`

// Con un user agent di un browser moderno Google risponde con il formato woff2
const css = await fetch(urlCss, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' },
}).then(r => {
    if (!r.ok) throw new Error(`Google Fonts ha risposto ${r.status}`)
    return r.text()
})

const urlFont = css.match(/src:\s*url\(([^)]+)\)\s*format\('woff2'\)/)?.[1]
if (!urlFont) throw new Error('URL del font woff2 non trovato nel CSS di Google Fonts:\n' + css)

const font = Buffer.from(await fetch(urlFont).then(r => r.arrayBuffer()))
await mkdir(new URL('.', DESTINAZIONE), { recursive: true })
await writeFile(DESTINAZIONE, font)

console.log(`Salvato ${fileURLToPath(DESTINAZIONE)} (${ICONE.length} icone, ${(font.length / 1024).toFixed(1)} KB)`)
