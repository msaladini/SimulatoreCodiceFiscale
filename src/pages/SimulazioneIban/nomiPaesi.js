/**
 * Nomi italiani dei paesi, ricavati dal codice ISO con la funzione del browser.
 * In ibanData.js restano i nomi del registro SWIFT (in inglese), così a ogni
 * nuova release si aggiorna solo quel file, senza traduzioni.
 */

// Nomi da usare al posto di quelli del browser
const ECCEZIONI = {
    PS: 'Palestina',
}

const nomiItaliani = typeof Intl !== 'undefined' && Intl.DisplayNames
    ? new Intl.DisplayNames('it', { type: 'region', fallback: 'none' })
    : null

/**
 * @param {{code: string, name: string}} paese - Voce di IBAN_COUNTRIES
 * @returns {string} Nome italiano, o quello del registro SWIFT se non disponibile
 */
export function nomePaese({ code, name }) {
    return ECCEZIONI[code] ?? nomiItaliani?.of(code) ?? name
}
