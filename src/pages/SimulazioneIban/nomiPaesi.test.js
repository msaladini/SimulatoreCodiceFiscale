import { describe, it, expect } from 'vitest';
import { nomePaese } from './nomiPaesi';

describe('nomePaese', () => {
    it('should return the Italian name', () => {
        expect(nomePaese({ code: 'IT', name: 'Italy' })).toBe('Italia');
        expect(nomePaese({ code: 'DE', name: 'Germany' })).toBe('Germania');
    });

    it('should use the custom names', () => {
        expect(nomePaese({ code: 'PS', name: 'Palestine, State of' })).toBe('Palestina');
    });

    it('should fall back to the registry name for unknown codes', () => {
        expect(nomePaese({ code: 'QX', name: 'Registry name' })).toBe('Registry name');
    });
});
