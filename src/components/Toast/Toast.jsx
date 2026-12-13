/**
 * Notifica temporanea in basso (stile .copy-notification in shared.css).
 * Il contenitore role="status" resta sempre nel DOM e cambia solo il contenuto:
 * così gli screen reader annunciano il messaggio quando compare.
 *
 * @param {boolean} visibile - Se false il contenitore resta vuoto (nessun riquadro)
 */
export default function Toast({ visibile, children, className = '' }) {
    return (
        <div role="status">
            {visibile && (
                <div className={`copy-notification ${className}`.trim()}>{children}</div>
            )}
        </div>
    )
}

/**
 * Notifica dell'esito di una copia negli appunti (vedi useCopyToClipboard).
 * `children` è il messaggio di successo; in caso di errore il messaggio è comune a tutte le pagine.
 */
export function CopyToast({ esito, children }) {
    return (
        <Toast visibile={esito !== null} className={esito === 'errore' ? 'failed' : ''}>
            {esito === 'errore' ? (
                <>
                    <span className="material-symbols-outlined" aria-hidden="true">error</span>
                    Copia non riuscita: seleziona il codice e copialo a mano
                </>
            ) : children}
        </Toast>
    )
}
