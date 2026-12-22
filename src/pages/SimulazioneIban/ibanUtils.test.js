import { describe, it, expect } from 'vitest';
import { calculateCheckDigits, calculateCin, validateIban, generateIban } from './ibanUtils';

describe('ibanUtils', () => {
    describe('calculateCheckDigits', () => {
        it('should correctly calculate check digits for Italy (IT)', () => {
            // Example from IBAN Registry v101: X0542811101000000123456 -> IT60
            const bban = 'X0542811101000000123456';
            const checkDigits = calculateCheckDigits('IT', bban);
            expect(checkDigits).toBe('60');
        });

        it('should correctly calculate check digits for Germany (DE)', () => {
            // Example from registry: 370400440532013000 -> DE89
            const bban = '370400440532013000';
            const checkDigits = calculateCheckDigits('DE', bban);
            expect(checkDigits).toBe('89');
        });
    });

    describe('calculateCin', () => {
        it('should match the official examples of the IBAN Registry (IT and SM)', () => {
            expect(calculateCin('0542811101000000123456')).toBe('X');
            expect(calculateCin('0322509800000000270100')).toBe('U');
        });
    });

    describe('validateIban', () => {
        it('should validate a correct Italian IBAN', () => {
            const validIban = 'IT60X0542811101000000123456';
            expect(validateIban(validIban).isValid).toBe(true);
        });

        it('should invalid an IBAN with wrong check digits', () => {
            const invalidIban = 'IT61X0542811101000000123456';
            expect(validateIban(invalidIban).isValid).toBe(false);
            expect(validateIban(invalidIban).error).toContain('checksum fallito');
        });

        it('should invalid Italian and San Marino IBANs with a wrong CIN', () => {
            // Cifre di controllo ricalcolate: l'unico errore è il CIN
            [['IT', 'A0542811101000000123456'], ['SM', 'A0322509800000000270100']].forEach(([paese, bban]) => {
                const risultato = validateIban(paese + calculateCheckDigits(paese, bban) + bban);
                expect(risultato.isValid).toBe(false);
                expect(risultato.error).toContain('CIN');
            });
            expect(validateIban('SM86U0322509800000000270100').isValid).toBe(true);
        });

        it('should invalid an IBAN containing symbols without throwing', () => {
            ['IT60X0542811101-00000123456', 'IT60X0542811101.00000123456', 'IT60X054281110100000012345è'].forEach(iban => {
                const risultato = validateIban(iban);
                expect(risultato.isValid).toBe(false);
                expect(risultato.error).toContain('solo lettere e cifre');
            });
        });

        it('should invalid an IBAN with wrong length', () => {
            const shortIban = 'IT60X0542811101000000123'; // Too short
            expect(validateIban(shortIban).isValid).toBe(false);
            expect(validateIban(shortIban).error).toContain('27 caratteri');
        });
    });

    describe('generateIban', () => {
        it('should generate a valid IBAN for supported countries', () => {
            const countries = ['IT', 'DE', 'FR', 'ES', 'GB', 'CH', 'BE', 'NL'];
            countries.forEach(code => {
                const iban = generateIban(code);
                const validation = validateIban(iban);
                expect(validation.isValid).toBe(true);
                expect(iban.substring(0, 2)).toBe(code);
            });
        });

        it('should generate Italian and San Marino IBANs with a correct CIN', () => {
            ['IT', 'SM'].forEach(code => {
                for (let i = 0; i < 50; i++) {
                    const iban = generateIban(code);
                    expect(iban[4]).toBe(calculateCin(iban.substring(5)));
                    expect(validateIban(iban).isValid).toBe(true);
                }
            });
        });

        it('should follow the Brazilian format of SWIFT IBAN Registry Release 103', () => {
            // BR2!n8!c5!n10!n1!c1!c: codice banca e tipo di conto alfanumerici
            const formatoBR = /^BR\d{2}[0-9A-Z]{8}\d{5}\d{10}[0-9A-Z][0-9A-Z]$/;
            for (let i = 0; i < 50; i++) {
                const iban = generateIban('BR');
                expect(iban).toMatch(formatoBR);
                expect(validateIban(iban).isValid).toBe(true);
            }
        });
    });
});
