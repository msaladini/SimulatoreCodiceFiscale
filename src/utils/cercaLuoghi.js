const MAX_RISULTATI = 50;

/**
 * Forma usata per il confronto: minuscole, senza accenti né apostrofi.
 * Così "Forlì", "forli" e "Forli'" (grafia dell'elenco dei comuni) coincidono.
 */
export function normalizza(testo) {
    return testo
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f'’`]/g, '')
        .replace(/æ/g, 'ae')
        .replace(/ø/g, 'o')
        .replace(/\s+/g, ' ')
        .trim();
}

// Etichette già normalizzate: con quasi 8000 comuni si evita di rifarlo a ogni tasto
const cache = new Map();
function etichettaNormalizzata(label) {
    if (!cache.has(label)) cache.set(label, normalizza(label));
    return cache.get(label);
}

/**
 * Cerca comuni o stati, dal più al meno pertinente: nome esatto, nome che inizia
 * con il testo, una parola che inizia con il testo, testo in qualsiasi punto.
 * A parità di pertinenza resta l'ordine dell'elenco.
 *
 * @param {{label: string, value: string}[]} luoghi
 * @param {string} testo
 */
export function cercaLuoghi(luoghi, testo) {
    const cercato = normalizza(testo || '');
    if (!cercato) return [];

    const gruppi = [[], [], [], []];
    for (const luogo of luoghi) {
        const etichetta = etichettaNormalizzata(luogo.label);
        if (!etichetta.includes(cercato)) continue;

        // Il nome è seguito dalla provincia: "roma (rm)"
        if (etichetta === cercato || etichetta.startsWith(`${cercato} (`)) gruppi[0].push(luogo);
        else if (etichetta.startsWith(cercato)) gruppi[1].push(luogo);
        else if (etichetta.includes(` ${cercato}`) || etichetta.includes(`-${cercato}`)) gruppi[2].push(luogo);
        else gruppi[3].push(luogo);
    }
    return gruppi.flat().slice(0, MAX_RISULTATI);
}
