import { useState } from 'react'
import { IBAN_COUNTRIES } from './ibanData'
import { generateIban, validateIban, breakdownBban } from './ibanUtils'
import { nomePaese } from './nomiPaesi'
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard'
import { CopyToast } from '../../components/Toast/Toast'
import './SimulazioneIban.css'

function SimulazioneIban() {
    const [selectedCountry, setSelectedCountry] = useState(IBAN_COUNTRIES[0])
    const [filterType, setFilterType] = useState('italia') // 'italia', 'sepa', 'non-sepa'
    const [ibanInput, setIbanInput] = useState('')
    const [validationResult, setValidationResult] = useState({ isValid: null, error: null })
    const [esitoCopia, copia] = useCopyToClipboard()

    // Derived filtered countries
    const filteredCountries = IBAN_COUNTRIES.filter(country => {
        if (filterType === 'italia') return country.code === 'IT'
        if (filterType === 'sepa') return country.sepa
        if (filterType === 'non-sepa') return !country.sepa
        return true
    }).sort((a, b) => nomePaese(a).localeCompare(nomePaese(b), 'it'))

    const copyToClipboard = (text) => copia(text.replace(/\s+/g, ''))

    const handleGenerate = () => {
        const newIban = generateIban(selectedCountry.code)
        setIbanInput(newIban)
        setValidationResult({ isValid: true, error: null })
        copyToClipboard(newIban)
    }

    const handleCountryChange = (e) => {
        const country = IBAN_COUNTRIES.find(c => c.code === e.target.value)
        setSelectedCountry(country)
        setIbanInput('')
        setValidationResult({ isValid: null, error: null })
    }

    const handleInputChange = (e) => {
        const value = e.target.value.replace(/\s+/g, '').toUpperCase()
        setIbanInput(value)

        // Auto-sync country dropdown if prefix matches a supported country
        if (value.length >= 2) {
            const countryCode = value.substring(0, 2)
            const country = IBAN_COUNTRIES.find(c => c.code === countryCode)
            if (country) {
                // Auto-switch filter tab if needed
                if (country.code === 'IT') {
                    if (filterType !== 'italia') setFilterType('italia')
                } else if (country.sepa) {
                    if (filterType !== 'sepa') setFilterType('sepa')
                } else {
                    if (filterType !== 'non-sepa') setFilterType('non-sepa')
                }

                if (country.code !== selectedCountry.code) {
                    setSelectedCountry(country)
                }
            }
        }

        // Mentre si digita non si mostra ancora l'errore di lunghezza; simboli e paese sconosciuto si segnalano subito
        const paese = IBAN_COUNTRIES.find(c => c.code === value.substring(0, 2))
        const incompleto = value.length < 4 || (paese && value.length < paese.length)
        if (incompleto && /^[A-Z0-9]*$/.test(value)) {
            setValidationResult({ isValid: null, error: null })
        } else {
            setValidationResult(validateIban(value))
        }
    }

    return (
        <div className="iban-container">
            <div className="iban-card">
                <header className="iban-card-header">
                    <span className="material-symbols-outlined header-icon">account_balance</span>
                    <div className="header-text">
                        <h2>Genera o verifica un IBAN</h2>
                        <p>Codici IBAN di test conformi allo standard ISO 13616.</p>
                    </div>
                </header>

                <div className="iban-controls">
                    <div className="filter-group">
                        <label className={`filter-option ${filterType === 'italia' ? 'active' : ''}`}>
                            <input
                                type="radio"
                                name="ibanFilter"
                                value="italia"
                                checked={filterType === 'italia'}
                                onChange={() => {
                                    setFilterType('italia')
                                    setSelectedCountry(IBAN_COUNTRIES.find(c => c.code === 'IT'))
                                    setIbanInput('')
                                    setValidationResult({ isValid: null, error: null })
                                }}
                            />
                            Italia
                        </label>
                        <label className={`filter-option ${filterType === 'sepa' ? 'active' : ''}`}>
                            <input
                                type="radio"
                                name="ibanFilter"
                                value="sepa"
                                checked={filterType === 'sepa'}
                                onChange={() => {
                                    setFilterType('sepa')
                                    const sepaCountries = IBAN_COUNTRIES.filter(c => c.sepa && c.code !== 'IT')
                                    if (sepaCountries.length > 0) {
                                        const randomIndex = Math.floor(Math.random() * sepaCountries.length)
                                        setSelectedCountry(sepaCountries[randomIndex])
                                    } else {
                                        setSelectedCountry(IBAN_COUNTRIES.find(c => c.sepa))
                                    }
                                    setIbanInput('')
                                    setValidationResult({ isValid: null, error: null })
                                }}
                            />
                            Area SEPA
                        </label>
                        <label className={`filter-option ${filterType === 'non-sepa' ? 'active' : ''}`}>
                            <input
                                type="radio"
                                name="ibanFilter"
                                value="non-sepa"
                                checked={filterType === 'non-sepa'}
                                onChange={() => {
                                    setFilterType('non-sepa')
                                    const nonSepaCountries = IBAN_COUNTRIES.filter(c => !c.sepa)
                                    if (nonSepaCountries.length > 0) {
                                        const randomIndex = Math.floor(Math.random() * nonSepaCountries.length)
                                        setSelectedCountry(nonSepaCountries[randomIndex])
                                    }
                                    setIbanInput('')
                                    setValidationResult({ isValid: null, error: null })
                                }}
                            />
                            Non SEPA
                        </label>
                    </div>

                    <div className="control-group">
                        <label htmlFor="country-select">Seleziona Paese</label>
                        <select
                            id="country-select"
                            value={selectedCountry.code}
                            onChange={handleCountryChange}
                            className="iban-select"
                            disabled={filterType === 'italia'}
                        >
                            {filteredCountries.map(country => (
                                <option key={country.code} value={country.code}>
                                    {nomePaese(country)} ({country.code})
                                </option>
                            ))}
                        </select>
                    </div>

                    <button className="iban-btn primary" onClick={handleGenerate}>
                        <span className="material-symbols-outlined">autofps_select</span>
                        Genera IBAN Casuale
                    </button>
                </div>

                <div className="iban-input-section">
                    <div className="input-header-row">
                        <label htmlFor="iban-input">Codice IBAN (senza spazi)</label>
                        {validationResult.isValid === true && ibanInput && (
                            <button
                                className="copy-label-btn"
                                onClick={() => copyToClipboard(ibanInput)}
                                type="button"
                            >
                                COPIA
                                <span className="material-symbols-outlined label-icon">content_copy</span>
                            </button>
                        )}
                    </div>
                    <div className="input-with-status">
                        <input
                            id="iban-input"
                            type="text"
                            value={ibanInput}
                            onChange={handleInputChange}
                            onFocus={(e) => e.target.select()}
                            placeholder="ESEMPIO: IT60X0542811101000000123456"
                            className={`iban-text-input ${validationResult.isValid === true ? 'valid' : validationResult.isValid === false ? 'invalid' : ''}`}
                            spellCheck="false"
                            autoCorrect="off"
                            autoCapitalize="characters"
                            aria-invalid={validationResult.isValid === false}
                            aria-describedby={validationResult.error ? 'iban-errore' : undefined}
                            autoComplete="off"
                        />
                        {validationResult.isValid !== null && (
                            <span className={`status-icon material-symbols-outlined ${validationResult.isValid ? 'valid' : 'invalid'}`}>
                                {validationResult.isValid ? 'check_circle' : 'error'}
                            </span>
                        )}
                    </div>
                    {validationResult.error && (
                        <p id="iban-errore" className="error-message">{validationResult.error}</p>
                    )}
                </div>

                <div className="main-card-footer">
                    <div className="info-badge">
                        <span className="material-symbols-outlined">verified</span>
                        Swift Release 103 (Settembre 2026)
                    </div>
                </div>
            </div>

            <div className="iban-info-card">
                <h3>Dettagli Struttura</h3>
                {validationResult.isValid === true && ibanInput.length >= 4 ? (
                    <div className="iban-details animate-in">
                        <div className="details-vertical">
                            <div className="detail-item">
                                <span className="detail-label">Paese</span>
                                <span className="detail-value">{nomePaese(selectedCountry)} ({ibanInput.substring(0, 2)})</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Check Digits</span>
                                <span className="detail-value">{ibanInput.substring(2, 4)}</span>
                            </div>
                            {breakdownBban(ibanInput.substring(4), selectedCountry.bbanStructure).map((part, i) => (
                                <div key={i} className="detail-item">
                                    <span className="detail-label">BBAN {part.label}</span>
                                    <span className="detail-value">{part.value}</span>
                                </div>
                            ))}
                            <div className="detail-item">
                                <span className="detail-label">Lunghezza Attesa</span>
                                <span className="detail-value">{selectedCountry.length} caratteri</span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="info-placeholder">
                        <span className="material-symbols-outlined">info</span>
                        <p>Inserisci o genera un codice IBAN per visualizzarne la scomposizione e i dettagli strutturali.</p>
                    </div>
                )}
            </div>

            <CopyToast esito={esitoCopia}>
                <span className="material-symbols-outlined" aria-hidden="true">content_paste</span>
                ✓ IBAN copiato negli appunti
            </CopyToast>
        </div>
    )
}

export default SimulazioneIban
