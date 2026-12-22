import { useState } from 'react'
import { generatePartitaIva, validatePartitaIva } from './partitaIvaUtils'
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard'
import { CopyToast } from '../../components/Toast/Toast'
import './SimulazionePartitaIva.css'

function SimulazionePartitaIva() {
    const [piInput, setPiInput] = useState('')
    const [validationResult, setValidationResult] = useState({ isValid: null, error: null })
    const [esitoCopia, copia] = useCopyToClipboard()

    const copyToClipboard = (text) => copia(text.replace(/\s+/g, ''))

    const handleGenerate = () => {
        const newPi = generatePartitaIva()
        setPiInput(newPi)
        setValidationResult({ isValid: true, error: null })
        copyToClipboard(newPi)
    }

    const handleInputChange = (e) => {
        const value = e.target.value.replace(/\s+/g, '') // Keep spaces removed
        
        setPiInput(value)

        // Mentre si digita non si mostra ancora l'errore di lunghezza; i caratteri non numerici si segnalano subito
        if (value.length < 11 && /^\d*$/.test(value)) {
            setValidationResult({ isValid: null, error: null })
        } else {
            setValidationResult(validatePartitaIva(value))
        }
    }

    return (
        <div className="piva-container">
            <div className="piva-card">
                <header className="piva-card-header">
                    <span className="material-symbols-outlined header-icon">receipt_long</span>
                    <div className="header-text">
                        <h2>Genera o verifica una Partita IVA</h2>
                        <p>Partite IVA italiane di test, basate sull'algoritmo ufficiale (Formula di Luhn).</p>
                    </div>
                </header>

                <div className="piva-controls">
                    <button className="piva-btn primary" onClick={handleGenerate}>
                        <span className="material-symbols-outlined">autofps_select</span>
                        Genera Partita IVA Casuale
                    </button>
                </div>

                <div className="piva-input-section">
                    <div className="input-header-row">
                        <label htmlFor="piva-input">Partita IVA (11 cifre)</label>
                        {validationResult.isValid === true && piInput && (
                            <button
                                className="copy-label-btn"
                                onClick={() => copyToClipboard(piInput)}
                                type="button"
                            >
                                COPIA
                                <span className="material-symbols-outlined label-icon">content_copy</span>
                            </button>
                        )}
                    </div>
                    <div className="input-with-status">
                        <input
                            id="piva-input"
                            type="text"
                            value={piInput}
                            onChange={handleInputChange}
                            onFocus={(e) => e.target.select()}
                            placeholder="ESEMPIO: 04674670965"
                            className={`piva-text-input ${validationResult.isValid === true ? 'valid' : validationResult.isValid === false ? 'invalid' : ''}`}
                            spellCheck="false"
                            autoCorrect="off"
                            inputMode="numeric"
                            aria-invalid={validationResult.isValid === false}
                            aria-describedby={validationResult.error ? 'piva-errore' : undefined}
                            autoComplete="off"
                            maxLength={11}
                        />
                        {validationResult.isValid !== null && (
                            <span className={`status-icon material-symbols-outlined ${validationResult.isValid ? 'valid' : 'invalid'}`}>
                                {validationResult.isValid ? 'check_circle' : 'error'}
                            </span>
                        )}
                    </div>
                    {validationResult.error && (
                        <p id="piva-errore" className="error-message">{validationResult.error}</p>
                    )}
                </div>


            </div>

            <div className="piva-info-card">
                <h3>Dettagli Struttura</h3>
                {validationResult.isValid === true && piInput.length === 11 ? (
                    <div className="piva-details animate-in">
                        <div className="details-vertical">
                            <div className="detail-item">
                                <span className="detail-label">Matricola (Id Contribuente)</span>
                                <span className="detail-value">{piInput.substring(0, 7)}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Codice Ufficio (Provincia)</span>
                                <span className="detail-value">{piInput.substring(7, 10)}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Carattere di Controllo (Luhn)</span>
                                <span className="detail-value">{piInput.substring(10, 11)}</span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="info-placeholder">
                        <span className="material-symbols-outlined">info</span>
                        <p>Inserisci o genera una Partita IVA per visualizzarne la scomposizione e i dettagli strutturali.</p>
                    </div>
                )}
            </div>

            <CopyToast esito={esitoCopia}>
                <span className="material-symbols-outlined" aria-hidden="true">content_paste</span>
                ✓ Partita IVA copiata negli appunti
            </CopyToast>
        </div>
    )
}

export default SimulazionePartitaIva
