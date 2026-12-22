import './Privacy.css'

/*
 * Informativa privacy (art. 13 GDPR).
 * Va aggiornata a ogni nuova risorsa o servizio esterno (font, script, CDN, analytics…)
 * e a ogni nuovo dato salvato nel browser.
 */
function Privacy() {
    return (
        <article className="priv-card">
            <h2>Informativa sulla privacy</h2>
            <p className="priv-updated">Ultimo aggiornamento: 22 dicembre 2026</p>

            <section>
                <h3>In breve</h3>
                <ul>
                    <li>I dati che inserisci negli strumenti (nomi, date, codici) restano nel tuo browser: non vengono inviati a nessun server.</li>
                    <li>Il sito non usa cookie e non carica risorse da altri siti: icone e caratteri sono ospitati sul sito stesso.</li>
                    <li>Gli unici dati tecnici trattati sono quelli necessari a pubblicare il sito (hosting) e a contarne le visite in forma anonima e aggregata.</li>
                </ul>
            </section>

            <section>
                <h3>Titolare del trattamento</h3>
                <p>
                    Il titolare del trattamento è <strong>Michele Saladini</strong>, che gestisce il sito come progetto personale
                    (<a href="https://github.com/msaladini/SimulatoreCodiceFiscale" target="_blank" rel="noopener noreferrer">repository GitHub del progetto</a>).
                    Per qualsiasi richiesta sui dati personali scrivi a{' '}
                    <a href="mailto:simulatorecf.privacy@gmail.com">simulatorecf.privacy@gmail.com</a>.
                </p>
            </section>

            <section>
                <h3>Dati inseriti negli strumenti</h3>
                <p>
                    Calcolo e decodifica del codice fiscale, generazione e verifica di IBAN e Partita IVA
                    avvengono interamente nel tuo browser. I valori inseriti non vengono trasmessi né conservati dal gestore del sito.
                </p>
                <p>
                    Lo <strong>storico dei calcoli</strong> del codice fiscale (gli ultimi 50 calcoli, più i codici che scegli di fissare) è salvato
                    nella memoria locale del browser (<code>localStorage</code>) solo per mostrarteli quando torni sulla pagina.
                    Resta sul tuo dispositivo e puoi eliminarlo in qualsiasi momento: il pulsante «Azzera lo storico»
                    cancella i codici non fissati, il cestino di ogni riga cancella anche quelli fissati.
                    In alternativa puoi cancellare i dati del sito dalle impostazioni del browser.
                </p>
            </section>

            <section>
                <h3>Hosting: GitHub Pages</h3>
                <p>
                    Il sito è pubblicato su GitHub Pages, servizio di GitHub, Inc. Per consegnare le pagine e per
                    garantire la sicurezza del servizio, GitHub registra dati tecnici delle richieste, tra cui
                    l'indirizzo IP del visitatore.
                </p>
                <p>
                    Questi dati sono trattati da GitHub come <strong>titolare autonomo</strong>, per finalità proprie
                    e secondo la propria informativa: il gestore del sito non vi ha accesso e non li riceve.
                    Per esercitare i tuoi diritti su questi dati puoi rivolgerti direttamente a GitHub, come indicato nella{' '}
                    <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">informativa privacy di GitHub</a>.
                </p>
            </section>

            <section>
                <h3>Statistiche: Cloudflare Web Analytics</h3>
                <p>
                    Per sapere quante persone usano il sito è attivo Cloudflare Web Analytics, di Cloudflare, Inc.
                    Non usa cookie né altri dati salvati nel browser e non identifica i singoli visitatori:
                    raccoglie solo dati aggregati come pagine visitate, sito di provenienza, tipo di browser e paese.
                    Base giuridica: legittimo interesse a conoscere l'uso del sito (art. 6.1.f GDPR). Dettagli nella{' '}
                    <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">informativa privacy di Cloudflare</a>.
                </p>
            </section>

            <section>
                <h3>Trasferimento dei dati fuori dall'UE</h3>
                <p>
                    GitHub e Cloudflare hanno sede negli Stati Uniti e aderiscono all'EU-U.S. Data Privacy Framework,
                    riconosciuto dalla Commissione europea come garanzia adeguata per il trasferimento dei dati.
                </p>
            </section>

            <section>
                <h3>Cookie</h3>
                <p>Il sito non installa cookie, né tecnici né di profilazione: per questo non c'è un banner dei cookie.</p>
            </section>

            <section>
                <h3>I tuoi diritti</h3>
                <p>
                    Puoi esercitare i diritti previsti dagli articoli 15–22 del GDPR (accesso, rettifica, cancellazione,
                    limitazione, opposizione) scrivendo a{' '}
                    <a href="mailto:simulatorecf.privacy@gmail.com">simulatorecf.privacy@gmail.com</a>; per i dati registrati da GitHub rivolgiti a GitHub. Hai inoltre il diritto di proporre reclamo al{' '}
                    <a href="https://www.garanteprivacy.it/" target="_blank" rel="noopener noreferrer">Garante per la protezione dei dati personali</a>.
                </p>
            </section>
        </article>
    )
}

export default Privacy
