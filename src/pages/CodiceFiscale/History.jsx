import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import Toast, { CopyToast } from '../../components/Toast/Toast';
import { aggiungiVoce, alternaFissato, ordinaPerVista, ripristinaVoci } from '../../utils/storico';
import './History.css';

const DURATA_ANNULLA = 10000; // millisecondi per ripensarci dopo un'eliminazione

export default function History({ calculations, onEdit }) {
    const [history, setHistory] = useState([]);
    const [eliminazione, setEliminazione] = useState(null); // { voci, messaggio } recuperabile con "Annulla"
    const timerAnnulla = useRef();
    const [esitoCopia, handleCopyToClipboard] = useCopyToClipboard();
    const isFirstRender = useRef(true);
    const navigate = useNavigate();

    useEffect(() => {
        // Al primo render: carica da localStorage
        // Nei render successivi: salva nel localStorage
        if (isFirstRender.current) {
            isFirstRender.current = false;
            const savedHistory = localStorage.getItem('codiciFiscaliHistory');
            if (savedHistory) {
                try {
                    setHistory(JSON.parse(savedHistory));
                } catch (err) {
                    console.error('Errore caricamento storico:', err);
                }
            }
        } else {
            // Salva lo storico nel localStorage quando cambia (dopo il primo render)
            localStorage.setItem('codiciFiscaliHistory', JSON.stringify(history));
        }
    }, [history]);

    useEffect(() => {
        // Aggiunge un nuovo calcolo allo storico
        if (calculations) {
            const voce = {
                id: Date.now(),
                ...calculations,
                timestamp: new Date().toLocaleString()
            };
            setHistory(prev => aggiungiVoce(prev, voce));
        }
    }, [calculations]);

    const fissati = history.filter(item => item.fissato);

    // Toglie le voci indicate e per qualche secondo permette di annullare
    const elimina = (voci, messaggio) => {
        setHistory(prev => prev.filter(item => !voci.includes(item)));
        setEliminazione({ voci, messaggio });
        clearTimeout(timerAnnulla.current);
        timerAnnulla.current = setTimeout(() => setEliminazione(null), DURATA_ANNULLA);
    };

    const handleDelete = (item) => elimina([item], 'Codice eliminato');

    // I codici fissati restano: si eliminano solo uno per uno
    const handleClearAll = () => {
        const mantenuti = fissati.length === 0 ? ''
            : fissati.length === 1 ? ', 1 fissato mantenuto' : `, ${fissati.length} fissati mantenuti`;
        elimina(history.filter(item => !item.fissato), `Storico azzerato${mantenuti}`);
    };

    const handleAnnulla = () => {
        clearTimeout(timerAnnulla.current);
        setHistory(prev => ripristinaVoci(prev, eliminazione.voci));
        setEliminazione(null);
    };

    const handlePin = (e, item) => {
        const pulsante = e.currentTarget;
        setHistory(prev => alternaFissato(prev, item.id));
        // La riga si sposta: il focus resta sul pulsante, senza far scorrere la pagina
        setTimeout(() => pulsante.focus({ preventScroll: true }));
    };

    useEffect(() => () => clearTimeout(timerAnnulla.current), []);

    const calculateAge = (dataNascita) => {
        if (!dataNascita) return '-';

        let birthDate;
        if (dataNascita.includes('/')) {
            const [day, month, year] = dataNascita.split('/').map(n => parseInt(n));
            birthDate = new Date(year, month - 1, day);
        } else {
            birthDate = new Date(dataNascita);
        }

        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const handleEdit = (item) => {
        onEdit({
            cognome: item.cognome,
            nome: item.nome,
            sesso: item.sesso,
            dataNascita: item.dataNascita,
            codicePaese: item.codicePaese
        });
    };

    return (
        <div className="history-container">
            <div className="history-header">
                <h2>Storico</h2>
                {history.length > fissati.length && (
                    <button type="button" className="btn-clear" onClick={handleClearAll}>
                        <span className="material-symbols-outlined" aria-hidden="true">delete</span>
                        Azzera lo storico
                    </button>
                )}
            </div>

            {history.length === 0 ? (
                <div className="empty-state">
                    <p>Nessun codice fiscale calcolato ancora.</p>
                    <p className="text-small">I calcoli verranno memorizzati qui.</p>
                </div>
            ) : (
                <div className="table-wrapper">
                    <table className="history-table">
                        <thead>
                            <tr>
                                <th>Codice fiscale</th>
                                <th>Cognome</th>
                                <th>Nome</th>
                                <th>Luogo di nascita</th>
                                <th>Età</th>
                                <th>Azioni</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ordinaPerVista(history).map(item => (
                                <tr key={item.id} className={item.fissato ? 'pinned-row' : undefined}>
                                    <td className="code-cell" data-label="Codice fiscale">
                                        <button
                                            type="button"
                                            className="code-copy"
                                            onClick={() => handleCopyToClipboard(item.codiceFiscale)}
                                            title="Copia codice fiscale"
                                            aria-label={`Copia il codice fiscale ${item.codiceFiscale}`}
                                        >
                                            <code>{item.codiceFiscale}</code>
                                            <span className="material-symbols-outlined" aria-hidden="true">content_copy</span>
                                        </button>
                                    </td>
                                    <td data-label="Cognome">{item.cognome}</td>
                                    <td data-label="Nome">{item.nome}</td>
                                    <td data-label="Luogo di nascita">{item.luogoNascita}</td>
                                    <td className="age-cell" data-label="Età">{calculateAge(item.dataNascita)}</td>
                                    <td className="actions-cell" data-label="Azioni">
                                        <div className="actions-wrapper">
                                            <div className="actions-group">
                                                <button
                                                    type="button"
                                                    className={`action-btn ${item.fissato ? 'action-btn-pinned' : ''}`}
                                                    onClick={(e) => handlePin(e, item)}
                                                    title={item.fissato ? 'Non fissare più' : 'Fissa in cima'}
                                                    aria-label="Fissa in cima"
                                                    aria-pressed={!!item.fissato}
                                                >
                                                    <span className="material-symbols-outlined" aria-hidden="true">push_pin</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="action-btn"
                                                    onClick={() => handleEdit(item)}
                                                    title="Modifica"
                                                    aria-label="Modifica"
                                                >
                                                    <span className="material-symbols-outlined" aria-hidden="true">edit</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="action-btn"
                                                    onClick={() => navigate(`/decodifica-codice-fiscale?cf=${item.codiceFiscale}`)}
                                                    title="Varianti omocodiche"
                                                    aria-label="Varianti omocodiche"
                                                >
                                                    <span className="material-symbols-outlined" aria-hidden="true">manage_search</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="action-btn action-btn-delete"
                                                    onClick={() => handleDelete(item)}
                                                    title="Elimina"
                                                    aria-label="Elimina"
                                                >
                                                    <span className="material-symbols-outlined" aria-hidden="true">delete</span>
                                                </button>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Toast visibile={eliminazione !== null} className="undo-notification">
                {eliminazione?.messaggio}
                <button type="button" className="btn-undo" onClick={handleAnnulla}>Annulla</button>
            </Toast>

            <CopyToast esito={esitoCopia}>✓ Codice copiato negli appunti!</CopyToast>
        </div>
    );
}
