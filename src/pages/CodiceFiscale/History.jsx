import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import Toast, { CopyToast } from '../../components/Toast/Toast';
import './History.css';

const MAX_VOCI = 50;
const DURATA_ANNULLA = 10000; // millisecondi per ripensarci dopo aver azzerato lo storico

export default function History({ calculations, onEdit }) {
    const [history, setHistory] = useState([]);
    const [storicoAzzerato, setStoricoAzzerato] = useState(null); // voci recuperabili con "Annulla"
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
            setHistory(prev => {
                const newHistory = [
                    {
                        id: Date.now(),
                        ...calculations,
                        timestamp: new Date().toLocaleString()
                    },
                    ...prev
                ];
                return newHistory.slice(0, MAX_VOCI); // Mantiene solo gli ultimi calcoli
            });
        }
    }, [calculations]);

    const handleDelete = (id) => {
        setHistory(prev => prev.filter(item => item.id !== id));
    };

    const handleClearAll = () => {
        setStoricoAzzerato(history);
        setHistory([]);
        localStorage.removeItem('codiciFiscaliHistory');
        clearTimeout(timerAnnulla.current);
        timerAnnulla.current = setTimeout(() => setStoricoAzzerato(null), DURATA_ANNULLA);
    };

    const handleAnnullaAzzera = () => {
        clearTimeout(timerAnnulla.current);
        // I codici calcolati nel frattempo restano in cima
        setHistory(prev => [...prev, ...storicoAzzerato].slice(0, MAX_VOCI));
        setStoricoAzzerato(null);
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
                {history.length > 0 && (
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
                            {history.map(item => (
                                <tr key={item.id}>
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
                                                    onClick={() => handleDelete(item.id)}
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

            <Toast visibile={storicoAzzerato !== null} className="undo-notification">
                Storico azzerato
                <button type="button" className="btn-undo" onClick={handleAnnullaAzzera}>Annulla</button>
            </Toast>

            <CopyToast esito={esitoCopia}>✓ Codice copiato negli appunti!</CopyToast>
        </div>
    );
}
