import { useState, useRef, useEffect, useCallback } from 'react'

/**
 * Copia un testo negli appunti e tiene l'esito per qualche istante, per la notifica.
 * La scrittura può fallire (permesso negato, pagina non sicura): in quel caso l'esito è 'errore'.
 *
 * @param {number} durata - Millisecondi per cui l'esito resta visibile
 * @returns {[('ok'|'errore'|null), (testo: string) => Promise<boolean>]}
 */
export function useCopyToClipboard(durata = 2000) {
    const [esito, setEsito] = useState(null)
    const timer = useRef()

    useEffect(() => () => clearTimeout(timer.current), [])

    const copia = useCallback(async (testo) => {
        let riuscita
        try {
            await navigator.clipboard.writeText(testo)
            riuscita = true
        } catch {
            riuscita = false
        }
        // Clic ripetuti: riparte il conteggio invece di accumulare timer
        clearTimeout(timer.current)
        setEsito(riuscita ? 'ok' : 'errore')
        timer.current = setTimeout(() => setEsito(null), durata)
        return riuscita
    }, [durata])

    return [esito, copia]
}
