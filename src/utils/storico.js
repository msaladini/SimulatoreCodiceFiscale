/**
 * Regole dello storico dei codici fiscali.
 * Le voci sono dalla più recente alla più vecchia; quelle con `fissato: true` restano
 * finché non si eliminano a mano e non contano nel limite.
 */
export const MAX_NON_FISSATI = 50;

const limita = (storico) => {
    let nonFissati = 0;
    return storico.filter(voce => voce.fissato || ++nonFissati <= MAX_NON_FISSATI);
};

const stessaPersona = (a, b) =>
    a.codiceFiscale === b.codiceFiscale && a.cognome === b.cognome && a.nome === b.nome;

/** Aggiunge un calcolo in cima, a meno che la stessa persona sia già fissata. */
export function aggiungiVoce(storico, voce) {
    if (storico.some(v => v.fissato && stessaPersona(v, voce))) return storico;
    return limita([voce, ...storico]);
}

export function alternaFissato(storico, id) {
    return storico.map(voce => (voce.id === id ? { ...voce, fissato: !voce.fissato } : voce));
}

/** Rimette le voci eliminate al loro posto: gli id sono l'istante del calcolo. */
export function ripristinaVoci(storico, eliminate) {
    return limita([...storico, ...eliminate].sort((a, b) => b.id - a.id));
}

/** Ordine di visualizzazione: prima i codici fissati. */
export function ordinaPerVista(storico) {
    return [...storico.filter(v => v.fissato), ...storico.filter(v => !v.fissato)];
}
