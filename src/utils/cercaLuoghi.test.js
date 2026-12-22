import { describe, it, expect } from 'vitest';
import { cercaLuoghi } from './cercaLuoghi';
import { getLocations } from '../data/locations';

const comuni = getLocations(false);
const primo = (testo) => cercaLuoghi(comuni, testo)[0]?.label;

describe('cercaLuoghi', () => {
    it('should put the exact name first', () => {
        ['Roma', 'Bra', 'Como', 'Lodi', 'Bari', 'Pisa', 'Ala', 'Torino'].forEach(nome => {
            expect(primo(nome)).toMatch(new RegExp(`^${nome} \\(`));
        });
    });

    it('should ignore accents and apostrophes', () => {
        ["Forlì", 'forli', "Forli'", 'Forli’'].forEach(testo => {
            expect(primo(testo)).toBe("Forli' (FC)");
        });
        expect(primo('laquila')).toBe("L'Aquila (AQ)");
    });

    it('should list prefixes, then word starts, then the other matches', () => {
        const luoghi = ['Abcroma', 'Borgo Roma', 'Romano', 'Roma (RM)'].map(label => ({ label, value: label }));
        expect(cercaLuoghi(luoghi, 'roma').map(l => l.label)).toEqual(['Roma (RM)', 'Romano', 'Borgo Roma', 'Abcroma']);
    });

    it('should find the full label, countries and return nothing for empty text', () => {
        expect(primo('Roma (RM)')).toBe('Roma (RM)');
        expect(cercaLuoghi(getLocations(true), 'francia')[0].label).toBe('Francia');
        expect(cercaLuoghi(comuni, '')).toEqual([]);
        expect(cercaLuoghi(comuni, null)).toEqual([]);
        expect(cercaLuoghi(comuni, 'a').length).toBe(50);
    });
});
