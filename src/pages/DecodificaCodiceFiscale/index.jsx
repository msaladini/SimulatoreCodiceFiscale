import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { decodificaCodiceFiscale, generaVariantiOmocodiche } from '../../utils/codiceFiscaleDecoder'
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard'
import { CopyToast } from '../../components/Toast/Toast'
import './DecodificaCodiceFiscale.css'

function Suggerimenti({ elenco }) {
    if (elenco.length === 0) {
        return <span className="dec-hint">Nessun esempio corrispondente</span>
    }
    return (
        <span className="dec-hint">
            Es. <strong>{elenco.join(', ')}</strong>
        </span>
    )
}

// Codice con i caratteri sostituiti dall'omocodia evidenziati
function CodiceEvidenziato({ codice, posizioni }) {
    return (
        <span className="dec-variant-code">
            {codice.split('').map((c, i) => (
                posizioni.includes(i)
                    ? <mark key={i} className="dec-variant-sub">{c}</mark>
                    : <span key={i}>{c}</span>
            ))}
        </span>
    )
}

const RISULTATO_VUOTO = { valido: null, errore: null, dati: null }

const pulisciCodice = (testo) => testo.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16)

// Mentre si digita (meno di 16 caratteri) non si mostra ancora l'errore di lunghezza
const analizza = (codice) => (codice.length < 16 ? RISULTATO_VUOTO : decodificaCodiceFiscale(codice))

function DecodificaCodiceFiscale() {
    // Un codice può arrivare dallo storico del calcolo (?cf=...)
    const [searchParams, setSearchParams] = useSearchParams()
    const [cfInput, setCfInput] = useState(() => pulisciCodice(searchParams.get('cf') || ''))
    const [risultato, setRisultato] = useState(() => analizza(pulisciCodice(searchParams.get('cf') || '')))
    const [esitoCopia, copyToClipboard] = useCopyToClipboard()

    // Toglie il codice dall'indirizzo: modificando il campo l'URL non resterebbe allineato
    useEffect(() => {
        if (searchParams.has('cf')) setSearchParams({}, { replace: true })
    }, [searchParams, setSearchParams])

    const handleInputChange = (e) => {
        const value = pulisciCodice(e.target.value)
        setCfInput(value)
        setRisultato(analizza(value))
    }

    const { valido, errore, dati } = risultato
    const varianti = valido === true ? generaVariantiOmocodiche(cfInput) : []
    const statoInput = valido === true ? 'valid' : valido === false ? 'invalid' : ''

    return (
        <div className="dec-container">
            <div className="dec-card">
                <header className="dec-card-header">
                    <span className="material-symbols-outlined header-icon">manage_search</span>
                    <div className="header-text">
                        <h2>Verifica e leggi un codice</h2>
                        <p>Inserisci un codice fiscale per verificarlo e leggerne sesso, data e luogo di nascita.</p>
                    </div>
                </header>

                <div className="dec-input-section">
                    <div className="input-header-row">
                        <label htmlFor="dec-input">Codice fiscale (16 caratteri)</label>
                        {valido === true && (
                            <button
                                className="copy-label-btn"
                                onClick={() => copyToClipboard(cfInput)}
                                type="button"
                            >
                                COPIA
                                <span className="material-symbols-outlined label-icon">content_copy</span>
                            </button>
                        )}
                    </div>
                    <div className="input-with-status">
                        <input
                            id="dec-input"
                            type="text"
                            value={cfInput}
                            onChange={handleInputChange}
                            onFocus={(e) => e.target.select()}
                            placeholder="ESEMPIO: RSSMRA85T10H501O"
                            className={`dec-text-input ${statoInput}`}
                            aria-invalid={valido === false}
                            aria-describedby={errore ? 'dec-errore' : undefined}
                            spellCheck="false"
                            autoCorrect="off"
                            autoCapitalize="characters"
                            autoComplete="off"
                            maxLength={16}
                        />
                        {valido !== null && (
                            <span className={`status-icon material-symbols-outlined ${statoInput}`}>
                                {valido ? 'check_circle' : 'error'}
                            </span>
                        )}
                    </div>
                    {errore && <p id="dec-errore" className="error-message">{errore}</p>}
                </div>

                {varianti.length > 0 && (
                    <section className="dec-variants animate-in" aria-labelledby="dec-variants-title">
                        <h3 id="dec-variants-title">Varianti omocodiche</h3>
                        <p className="dec-hint">
                            Codici validi della stessa persona: a ogni livello un'altra cifra, da destra, diventa una lettera. Clicca per copiare.
                        </p>
                        <ul className="dec-variant-list">
                            {varianti.map(v => (
                                <li key={v.livello}>
                                    <button
                                        type="button"
                                        className={`dec-variant-row ${v.codice === cfInput ? 'current' : ''}`}
                                        onClick={() => copyToClipboard(v.codice)}
                                        title="Copia negli appunti"
                                        aria-label={`Copia ${v.livello === 0 ? 'il codice originale' : `la variante di livello ${v.livello}`}: ${v.codice}`}
                                    >
                                        <span className="dec-variant-level">
                                            {v.livello === 0 ? 'Orig.' : `Liv. ${v.livello}`}
                                        </span>
                                        <CodiceEvidenziato codice={v.codice} posizioni={v.posizioni} />
                                        <span className="material-symbols-outlined dec-variant-copy" aria-hidden="true">content_copy</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>

            <div className="dec-info-card">
                <h3>Dati estratti</h3>
                {valido === true && dati ? (
                    <div className="dec-details animate-in">
                        <div className="details-vertical">
                            <div className="detail-item">
                                <div className="dec-detail-text">
                                    <span className="detail-label">Cognome</span>
                                    <Suggerimenti elenco={dati.cognome.suggerimenti} />
                                </div>
                                <span className="detail-value">{dati.cognome.codice}</span>
                            </div>
                            <div className="detail-item">
                                <div className="dec-detail-text">
                                    <span className="detail-label">Nome</span>
                                    <Suggerimenti elenco={dati.nome.suggerimenti} />
                                </div>
                                <span className="detail-value">{dati.nome.codice}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Sesso</span>
                                <span className="detail-value">{dati.sesso === 'F' ? 'Femminile' : 'Maschile'}</span>
                            </div>
                            <div className="detail-item">
                                <div className="dec-detail-text">
                                    <span className="detail-label">Data di nascita</span>
                                    <span className="dec-hint">
                                        {dati.eta} anni
                                        {dati.annoAlternativo && ` · oppure nel ${dati.annoAlternativo}`}
                                    </span>
                                </div>
                                <span className="detail-value">{dati.dataNascita}</span>
                            </div>
                            <div className="detail-item">
                                <div className="dec-detail-text">
                                    <span className="detail-label">{dati.luogo.estero ? 'Stato di nascita' : 'Comune di nascita'}</span>
                                    <span className="dec-hint">
                                        {dati.luogo.nome ?? 'Codice non presente negli elenchi'}
                                    </span>
                                </div>
                                <span className="detail-value">{dati.luogo.codice}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Carattere di controllo</span>
                                <span className="detail-value">{dati.carattereControllo}</span>
                            </div>
                        </div>
                        <p className="dec-note">
                            <span className="material-symbols-outlined">info</span>
                            <span>
                                Cognome e nome non si possono ricostruire dal codice: gli esempi sono nominativi diffusi che producono le stesse lettere.
                                {dati.omocodico && ' Il codice è omocodico: alcune cifre sono sostituite da lettere, i dati sono stati ricavati dopo averle ripristinate.'}
                            </span>
                        </p>
                    </div>
                ) : (
                    <div className="info-placeholder">
                        <span className="material-symbols-outlined">info</span>
                        <p>Inserisci un codice fiscale completo per vederne la scomposizione.</p>
                    </div>
                )}
            </div>

            <CopyToast esito={esitoCopia}>
                <span className="material-symbols-outlined" aria-hidden="true">content_paste</span>
                ✓ Codice fiscale copiato negli appunti
            </CopyToast>
        </div>
    )
}

export default DecodificaCodiceFiscale
