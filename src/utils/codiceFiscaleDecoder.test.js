import { describe, it, expect } from 'vitest';
import { decodificaCodiceFiscale, rimuoviOmocodia, generaVariantiOmocodiche } from './codiceFiscaleDecoder';
import { calcolaCodiceFiscale, getCheckChar } from './codiceFiscaleCalculator';

const OGGI = new Date(2026, 11, 8); // 8 dicembre 2026

const cfDi = (dati) => calcolaCodiceFiscale(dati);

describe('decodificaCodiceFiscale', () => {
    it('decodifica sesso, data, età e comune di un codice maschile', () => {
        const cf = cfDi({ cognome: 'Rossi', nome: 'Mario', dataNascita: new Date(1985, 11, 10), sesso: 'M', codicePaese: 'H501' });
        const { valido, errore, dati } = decodificaCodiceFiscale(cf, OGGI);

        expect(valido).toBe(true);
        expect(errore).toBeNull();
        expect(dati.sesso).toBe('M');
        expect(dati.dataNascita).toBe('10/12/1985');
        expect(dati.eta).toBe(40);
        expect(dati.luogo).toEqual({ codice: 'H501', estero: false, nome: 'Roma (RM)' });
        expect(dati.annoAlternativo).toBeNull();
        expect(dati.omocodico).toBe(false);
    });

    it('riconosce il sesso femminile e sottrae 40 al giorno', () => {
        const cf = cfDi({ cognome: 'Bianchi', nome: 'Giulia', dataNascita: new Date(1992, 0, 5), sesso: 'F', codicePaese: 'F205' });
        const { dati } = decodificaCodiceFiscale(cf, OGGI);

        expect(dati.sesso).toBe('F');
        expect(dati.dataNascita).toBe('05/01/1992');
    });

    it('restituisce le tre lettere di cognome e nome con suggerimenti plausibili', () => {
        const cf = cfDi({ cognome: 'Rossi', nome: 'Mario', dataNascita: new Date(1985, 11, 10), sesso: 'M', codicePaese: 'H501' });
        const { dati } = decodificaCodiceFiscale(cf, OGGI);

        expect(dati.cognome.codice).toBe('RSS');
        expect(dati.cognome.suggerimenti).toContain('Rossi');
        expect(dati.nome.codice).toBe('MRA');
        expect(dati.nome.suggerimenti).toContain('Mario');
    });

    it('lascia vuoti i suggerimenti se nessun nominativo corrisponde', () => {
        const cf = cfDi({ cognome: 'Qwxz', nome: 'Kyjh', dataNascita: new Date(1985, 11, 10), sesso: 'M', codicePaese: 'H501' });
        const { dati } = decodificaCodiceFiscale(cf, OGGI);

        expect(dati.cognome.suggerimenti).toEqual([]);
        expect(dati.nome.suggerimenti).toEqual([]);
    });

    it('sceglie il secolo più recente non futuro e indica quello alternativo', () => {
        const cf = cfDi({ cognome: 'Rossi', nome: 'Luca', dataNascita: new Date(2010, 2, 3), sesso: 'M', codicePaese: 'H501' });
        const { dati } = decodificaCodiceFiscale(cf, OGGI);

        expect(dati.dataNascita).toBe('03/03/2010');
        expect(dati.annoAlternativo).toBe(1910);
        expect(dati.eta).toBe(16);
    });

    it('riconosce gli stati esteri', () => {
        const cf = cfDi({ cognome: 'Muller', nome: 'Anna', dataNascita: new Date(1990, 5, 15), sesso: 'F', codicePaese: 'Z112' });
        const { dati } = decodificaCodiceFiscale(cf, OGGI);

        expect(dati.luogo).toEqual({ codice: 'Z112', estero: true, nome: 'Germania' });
    });

    it('segnala un codice catastale non presente negli elenchi', () => {
        const base = 'RSSMRA85T10Z999';
        const { valido, dati } = decodificaCodiceFiscale(base + getCheckChar(base), OGGI);

        expect(valido).toBe(true);
        expect(dati.luogo.nome).toBeNull();
    });

    it('gestisce i codici omocodici', () => {
        const cf = cfDi({ cognome: 'Rossi', nome: 'Mario', dataNascita: new Date(1985, 11, 10), sesso: 'M', codicePaese: 'H501' });
        // Sostituisce l'ultima cifra del comune (posizione 14) con la lettera corrispondente
        const base = cf.substring(0, 14) + 'LMNPQRSTUV'[Number(cf[14])];
        const omocodico = base + getCheckChar(base);
        const { valido, dati } = decodificaCodiceFiscale(omocodico, OGGI);

        expect(valido).toBe(true);
        expect(dati.omocodico).toBe(true);
        expect(dati.luogo.codice).toBe('H501');
        expect(rimuoviOmocodia(omocodico).substring(0, 15)).toBe(cf.substring(0, 15));
    });

    it('accetta minuscole e spazi', () => {
        const cf = cfDi({ cognome: 'Rossi', nome: 'Mario', dataNascita: new Date(1985, 11, 10), sesso: 'M', codicePaese: 'H501' });
        const { valido } = decodificaCodiceFiscale(' ' + cf.toLowerCase().replace(/(.{4})/g, '$1 '), OGGI);

        expect(valido).toBe(true);
    });

    it('rifiuta lunghezza, formato e carattere di controllo errati', () => {
        expect(decodificaCodiceFiscale('RSSMRA85', OGGI).errore).toMatch(/16 caratteri/);
        expect(decodificaCodiceFiscale('1234567890123456', OGGI).errore).toMatch(/Formato non valido/);

        const cf = cfDi({ cognome: 'Rossi', nome: 'Mario', dataNascita: new Date(1985, 11, 10), sesso: 'M', codicePaese: 'H501' });
        const sbagliato = cf.substring(0, 15) + (cf[15] === 'A' ? 'B' : 'A');
        const risultato = decodificaCodiceFiscale(sbagliato, OGGI);
        expect(risultato.valido).toBe(false);
        expect(risultato.errore).toContain(`dovrebbe essere "${cf[15]}"`);
    });

    it('rifiuta una data inesistente', () => {
        const base = 'RSSMRA85B30H501'; // 30 febbraio
        const { valido, errore } = decodificaCodiceFiscale(base + getCheckChar(base), OGGI);

        expect(valido).toBe(false);
        expect(errore).toMatch(/non esiste/);
    });
});

describe('generaVariantiOmocodiche', () => {
    const cf = calcolaCodiceFiscale({ cognome: 'Rossi', nome: 'Mario', dataNascita: new Date(1985, 11, 10), sesso: 'M', codicePaese: 'H501' });
    const varianti = generaVariantiOmocodiche(cf);

    it('restituisce il codice originale e le sue 7 varianti', () => {
        expect(varianti).toHaveLength(8);
        expect(varianti.map(v => v.livello)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
        expect(varianti[0].codice).toBe(cf);
        expect(varianti[0].posizioni).toEqual([]);
    });

    it('sostituisce le cifre partendo da destra, una in più per livello', () => {
        expect(varianti[1].posizioni).toEqual([14]);
        expect(varianti[3].posizioni).toEqual([12, 13, 14]);
        expect(varianti[7].posizioni).toEqual([6, 7, 9, 10, 12, 13, 14]);
        // Livello 7: nessuna cifra rimasta
        expect(varianti[7].codice).not.toMatch(/\d/);
    });

    it('produce codici validi che si decodificano negli stessi dati', () => {
        const originale = decodificaCodiceFiscale(cf, OGGI).dati;
        for (const { livello, codice } of varianti.slice(1)) {
            const { valido, dati } = decodificaCodiceFiscale(codice, OGGI);
            expect(valido, `livello ${livello}`).toBe(true);
            expect(dati.omocodico).toBe(true);
            expect(dati.dataNascita).toBe(originale.dataNascita);
            expect(dati.luogo.codice).toBe(originale.luogo.codice);
        }
    });

    it('parte dal codice originale anche se riceve una variante', () => {
        expect(generaVariantiOmocodiche(varianti[4].codice)).toEqual(varianti);
    });
});
