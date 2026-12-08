import { getCognomeCode, getNomeCode, getCheckChar } from './codiceFiscaleCalculator';
import { comuni, stati } from '../data/locations';
import { cognomiComuni, nomiComuni } from '../data/nominativiComuni';
import flowers from '../data/names/flowers.json';
import wines from '../data/names/wines.json';
import standard from '../data/names/standard.json';

const MESI = 'ABCDEHLMPRST';

// Omocodia: in queste posizioni (0-based) le cifre possono essere sostituite da lettere
const POSIZIONI_OMOCODIA = [6, 7, 9, 10, 12, 13, 14];
const LETTERE_OMOCODIA = 'LMNPQRSTUV'; // L=0, M=1, ... V=9

const FORMATO_CF = /^[A-Z]{6}[0-9LMNPQRSTUV]{2}[ABCDEHLMPRST][0-9LMNPQRSTUV]{2}[A-Z][0-9LMNPQRSTUV]{3}[A-Z]$/;

const MAX_SUGGERIMENTI = 3;

/**
 * Sostituisce le lettere di omocodia con le cifre originali.
 * @param {string} cf - Codice fiscale di 16 caratteri, maiuscolo
 * @returns {string} Codice con le cifre ripristinate
 */
export function rimuoviOmocodia(cf) {
    const chars = cf.split('');
    for (const pos of POSIZIONI_OMOCODIA) {
        const idx = LETTERE_OMOCODIA.indexOf(chars[pos]);
        if (idx !== -1) chars[pos] = String(idx);
    }
    return chars.join('');
}

/**
 * Calcola le varianti omocodiche ufficiali di un codice fiscale valido.
 * Al livello N le N cifre più a destra (tra quelle sostituibili) diventano
 * lettere (0→L … 9→V) e il carattere di controllo viene ricalcolato.
 *
 * @param {string} cf - Codice fiscale valido di 16 caratteri, anche già omocodico
 * @returns {{ livello: number, codice: string, posizioni: number[] }[]}
 *   Livelli da 0 (codice originale) a 7; `posizioni` sono gli indici dei caratteri sostituiti
 */
export function generaVariantiOmocodiche(cf) {
    const base = rimuoviOmocodia(cf.toUpperCase()).substring(0, 15);
    const daDestra = [...POSIZIONI_OMOCODIA].reverse();

    return Array.from({ length: POSIZIONI_OMOCODIA.length + 1 }, (_, livello) => {
        const posizioni = daDestra.slice(0, livello);
        const chars = base.split('');
        for (const pos of posizioni) chars[pos] = LETTERE_OMOCODIA[Number(chars[pos])];
        const primi15 = chars.join('');
        return { livello, codice: primi15 + getCheckChar(primi15), posizioni: posizioni.sort((a, b) => a - b) };
    });
}

function suggerisci(elenco, codice, calcolaCodice) {
    const visti = new Set();
    const risultati = [];
    for (const voce of elenco) {
        if (risultati.length >= MAX_SUGGERIMENTI) break;
        if (!visti.has(voce) && calcolaCodice(voce) === codice) {
            visti.add(voce);
            risultati.push(voce);
        }
    }
    return risultati;
}

function trovaLuogo(codice) {
    const elenco = codice.startsWith('Z') ? stati : comuni;
    const trovato = elenco.find(l => l.value === codice);
    return trovato ? trovato.label : null;
}

function calcolaEta(nascita, oggi) {
    let eta = oggi.getFullYear() - nascita.getFullYear();
    const mese = oggi.getMonth() - nascita.getMonth();
    if (mese < 0 || (mese === 0 && oggi.getDate() < nascita.getDate())) eta--;
    return eta;
}

/**
 * Decodifica un codice fiscale ricavando i dati che contiene.
 * Cognome e nome non sono ricostruibili: vengono restituite le tre lettere
 * e, se presenti negli elenchi interni, alcuni esempi plausibili.
 *
 * @param {string} input - Il codice fiscale (spazi e minuscole ammessi)
 * @param {Date} [oggi] - Data di riferimento per età e secolo di nascita
 * @returns {{ valido: boolean, errore: string|null, dati: Object|null }}
 */
export function decodificaCodiceFiscale(input, oggi = new Date()) {
    const cf = (input || '').toUpperCase().replace(/\s+/g, '');

    if (cf.length !== 16) {
        return { valido: false, errore: 'Il codice fiscale deve essere di 16 caratteri', dati: null };
    }
    if (!FORMATO_CF.test(cf)) {
        return { valido: false, errore: 'Formato non valido: controlla lettere e cifre nelle varie posizioni', dati: null };
    }

    const controlloAtteso = getCheckChar(cf.substring(0, 15));
    if (cf[15] !== controlloAtteso) {
        return {
            valido: false,
            errore: `Carattere di controllo errato: è "${cf[15]}", dovrebbe essere "${controlloAtteso}"`,
            dati: null,
        };
    }

    const normalizzato = rimuoviOmocodia(cf);
    const codiceCognome = normalizzato.substring(0, 3);
    const codiceNome = normalizzato.substring(3, 6);
    const anno2 = parseInt(normalizzato.substring(6, 8), 10);
    const mese = MESI.indexOf(normalizzato[8]) + 1;
    const giornoCodice = parseInt(normalizzato.substring(9, 11), 10);
    const codiceLuogo = normalizzato.substring(11, 15);

    const sesso = giornoCodice > 40 ? 'F' : 'M';
    const giorno = sesso === 'F' ? giornoCodice - 40 : giornoCodice;

    // Il secolo non è nel codice: si sceglie il più recente che non cada nel futuro
    const annoCorrente = oggi.getFullYear();
    let anno = 2000 + anno2;
    if (anno > annoCorrente) anno -= 100;
    const nascita = new Date(anno, mese - 1, giorno);
    if (nascita > oggi) {
        anno -= 100;
        nascita.setFullYear(anno);
    }

    if (giorno < 1 || nascita.getMonth() !== mese - 1 || nascita.getDate() !== giorno) {
        return { valido: false, errore: 'La data di nascita contenuta nel codice non esiste', dati: null };
    }

    const nomiPerSesso = [...nomiComuni[sesso], ...standard[sesso], ...flowers[sesso], ...wines[sesso]];
    const pad = (n) => String(n).padStart(2, '0');

    return {
        valido: true,
        errore: null,
        dati: {
            codiceFiscale: cf,
            omocodico: normalizzato !== cf,
            cognome: {
                codice: codiceCognome,
                suggerimenti: suggerisci(cognomiComuni, codiceCognome, getCognomeCode),
            },
            nome: {
                codice: codiceNome,
                suggerimenti: suggerisci(nomiPerSesso, codiceNome, getNomeCode),
            },
            sesso,
            dataNascita: `${pad(giorno)}/${pad(mese)}/${anno}`,
            annoAlternativo: anno - 100 >= 1900 ? anno - 100 : null,
            eta: calcolaEta(nascita, oggi),
            luogo: {
                codice: codiceLuogo,
                estero: codiceLuogo.startsWith('Z'),
                nome: trovaLuogo(codiceLuogo),
            },
            carattereControllo: cf[15],
        },
    };
}
