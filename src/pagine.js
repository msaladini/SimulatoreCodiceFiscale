/**
 * Pagine del sito: titolo in testata e dati per browser e motori di ricerca.
 * Usato da App.jsx e, in build, da scripts/genera-pagine.mjs, che crea un file HTML
 * per ogni pagina. Una pagina nuova va aggiunta qui e in public/sitemap.xml.
 */
export const PAGINE = {
  '/': {
    intestazione: 'Seleziona lo strumento',
    titolo: 'Simulatore Codice Fiscale - Calcolo e Verifica Online',
    descrizione: 'Strumento gratuito per il calcolo e la verifica del Codice Fiscale italiano. Veloce, preciso e facile da usare per cittadini italiani e stranieri.',
  },
  '/calcolo-codice-fiscale': {
    intestazione: 'Simulatore Calcolo Codice Fiscale',
    titolo: 'Codice Fiscale - Calcolo e generazione di test',
    descrizione: 'Calcola il codice fiscale dai dati anagrafici o genera codici fiscali casuali per i test, con storico salvato nel browser.',
  },
  '/decodifica-codice-fiscale': {
    intestazione: 'Decodifica Codice Fiscale',
    titolo: 'Decodifica Codice Fiscale',
    descrizione: 'Verifica un codice fiscale e leggi sesso, data e luogo di nascita. Mostra anche le varianti omocodiche.',
  },
  '/partita-iva': {
    intestazione: 'Simulatore Calcolo Partita IVA',
    titolo: 'Partita IVA - Generazione e verifica',
    descrizione: 'Genera Partite IVA italiane di test o verifica la cifra di controllo di una Partita IVA.',
  },
  '/iban': {
    intestazione: 'Simulatore Calcolo IBAN',
    titolo: 'IBAN - Generazione e verifica',
    descrizione: 'Genera IBAN di test per l\'Italia, l\'area SEPA e gli altri paesi del registro SWIFT, o verifica un IBAN.',
  },
  '/privacy': {
    intestazione: 'Privacy',
    titolo: 'Privacy - Simulatore Codice Fiscale',
    descrizione: 'Informativa sulla privacy del Simulatore Codice Fiscale.',
  },
}
