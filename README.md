# SimulatoreCodiceFiscale

## Risorse esterne e privacy

Il sito non carica risorse da altri server (font, CSS, librerie da CDN, immagini, API): vanno ospitate nel progetto.
Gli unici servizi esterni sono GitHub Pages (hosting) e Cloudflare Web Analytics (statistiche senza cookie),
descritti nell'informativa `src/pages/Privacy/index.jsx`. Se si aggiunge un servizio esterno o un nuovo dato
salvato nel browser, l'informativa va aggiornata (sezione e data di aggiornamento).

## Icone

Le icone Material Symbols sono un sottoinsieme del font ospitato in `src/assets/fonts/`.
Per usare una nuova icona: aggiungerne il nome all'elenco `ICONE` in `scripts/aggiorna-icone.mjs`
(in ordine alfabetico) e lanciare `npm run icone`, poi fare il commit del file woff2 rigenerato.
