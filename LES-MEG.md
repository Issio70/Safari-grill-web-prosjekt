# Safari Grill – samlet nettside

Alle fire delene satt sammen til én nettside. Start med å dobbeltklikke
`START-HER.command`, eller kjør `python3 -m http.server` i denne mappen.

## Hvem har laget hva

| Fil | Laget av |
|---|---|
| `home.html`, `om-oss.html`, `meny.html` | Serigne |
| `css/style.css` (felles stil, toppmeny, bunnfelt), `js/hovedmeny.js` | Serigne |
| `kurv.html`, `betaling.html`, `bekreftelse.html` | Aria |
| `css/kurv-betaling.css`, `js/kurv-hjelp.js`, `js/kurv.js`, `js/betaling.js`, `js/bekreftelse.js` | Aria |
| `reservasjon.html`, `reservasjon-bekreftelse.html`, `intern-reservasjoner.html` | Ahmed |
| `css/reservasjon.css`, `js/reservasjon.js` | Ahmed |
| `js/legg-i-kurv.js` («Legg til i kurv»), kontaktinfo, `bilder/sambusa.jpg` | Mohammad |

## Hva som ble endret ved sammenslåingen

- **Felles toppmeny og bunnfelt** (Serigne sin mal) på alle sider, med kurvteller.
- **Filnavn:** `takeaway.html` → `kurv.html`/`meny.html`, `bordreservasjon.html` →
  `reservasjon.html`, `css/stil.css` → `css/style.css`. Alt CSS i `css/`, JS i `js/`.
- **Kurven:** Mohammad sin kode lagrer nå `id` på hver rett, så «+», «−» og «Fjern»
  hos Aria virker (før tømte «Fjern» hele kurven). Testet: meny → kurv → betaling.
- **Farger:** blått og hvitt. Alle farger ligger øverst i `css/style.css` (`:root`),
  med kontrastforhold i kommentarene. Aria og Ahmed sine `--farge-*`-navn peker dit.
- **Plassholdere fylt ut:** adresse, telefon 985 65 465, e-post og åpningstider.
- **Bilder:** gjort om fra PNG til JPG (11 MB → 1,4 MB).

## Må sjekkes av gruppa

- **Åpningstidene** (man–fre 15–22, lør–søn 13–23) er ikke bekreftet av restauranten.
  De står i `home.html`, `om-oss.html` og i bunnfeltet på alle sider.
- **Menyen** er Serigne sin (7 kategorier). Mohammad sin menyside er ikke brukt, men
  koden hans for «Legg til i kurv» er det.
- Serigne sine egne versjoner av betaling og bordreservasjon er ikke brukt, fordi
  Aria og Ahmed eide de delene. De ligger i `../safari-grill-serigne-komplett/`.
