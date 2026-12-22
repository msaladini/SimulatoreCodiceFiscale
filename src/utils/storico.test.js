import { describe, it, expect } from 'vitest';
import { aggiungiVoce, alternaFissato, ripristinaVoci, ordinaPerVista, MAX_NON_FISSATI } from './storico';

const voce = (id, extra = {}) => ({ id, codiceFiscale: `CF${id}`, cognome: 'Rossi', nome: 'Mario', ...extra });
const ids = (storico) => storico.map(v => v.id);

describe('storico', () => {
    it('should keep pinned entries beyond the limit', () => {
        let storico = [voce(1, { fissato: true })];
        for (let i = 2; i <= MAX_NON_FISSATI + 10; i++) storico = aggiungiVoce(storico, voce(i));
        expect(storico.length).toBe(MAX_NON_FISSATI + 1);
        expect(storico.at(-1).id).toBe(1);
        expect(storico[0].id).toBe(MAX_NON_FISSATI + 10);
    });

    it('should not duplicate a pinned person, but should add a namesake code', () => {
        const storico = [voce(1, { fissato: true })];
        expect(aggiungiVoce(storico, voce(2, { codiceFiscale: 'CF1' }))).toBe(storico);
        expect(ids(aggiungiVoce(storico, voce(2, { codiceFiscale: 'CF1', cognome: 'Rosso' })))).toEqual([2, 1]);
    });

    it('should show pinned entries first and restore the time order when unpinned', () => {
        const iniziale = [voce(3), voce(2), voce(1)];
        const fissato = alternaFissato(iniziale, 1);
        expect(ids(ordinaPerVista(fissato))).toEqual([1, 3, 2]);
        expect(ids(ordinaPerVista(alternaFissato(fissato, 1)))).toEqual([3, 2, 1]);
    });

    it('should restore deleted entries in their place', () => {
        const storico = [voce(4), voce(2, { fissato: true })];
        expect(ids(ripristinaVoci(storico, [voce(3), voce(1)]))).toEqual([4, 3, 2, 1]);
    });
});
