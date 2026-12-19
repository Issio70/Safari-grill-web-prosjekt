/*
  legg-i-kurv.js – «Legg til i kurv» på menysiden (Mohammad)

  Bygget på Mohammad sin kurv.js. Endret ved sammenslåingen:
  - Kurven hentes og lagres med hentKurv()/lagreKurv() fra js/kurv-hjelp.js
    (Aria), slik at meny, kurv og betaling bruker nøyaktig samme kode.
  - Hver rad i kurven får et id-felt. Aria sin kurvside bruker id-en til
    «+», «−» og «Fjern». Uten id tømte «Fjern» hele kurven.
  - Rettene leses fra knappene i meny.html (data-id, data-navn, data-pris)
    i stedet for onclick, så navn og pris bare står ett sted.

  Kurven er en liste (array) med én rad per rett, for eksempel:
  { id: "51", navn: "Mangojuice", pris: 49, antall: 2 }

  Fila skal med nederst på menysiden, etter js/kurv-hjelp.js.
*/


// Kjøres når brukeren trykker «Legg til i kurv» på menysiden.
function leggTil(id, navn, pris) {
  let kurv = hentKurv();
  let finnesFraFor = false;

  // Ligger retten i kurven fra før? Da øker vi antallet med 1.
  for (let i = 0; i < kurv.length; i++) {
    if (kurv[i].id == id) {
      kurv[i].antall = kurv[i].antall + 1;
      finnesFraFor = true;
    }
  }

  // Hvis ikke, legger vi retten til som en ny rad.
  if (finnesFraFor == false) {
    kurv.push({ id: id, navn: navn, pris: pris, antall: 1 });
  }

  // lagreKurv() oppdaterer også kurvtelleren i toppmenyen
  lagreKurv(kurv);
  visMelding(navn + " er lagt i handlekurven. Antall varer i kurven: " + kurvAntall(kurv) + ".");
}


// Viser en melding nederst på skjermen.
// Elementet har aria-live="polite", så skjermlesere leser meldingen opp
// (WCAG 4.1.3 Statusbeskjeder).
let meldingTimer;

function visMelding(tekst) {
  let melding = document.getElementById("kurv-melding");
  if (melding != null) {
    melding.textContent = tekst;

    // Fjerner meldingen etter 4 sekunder (4000 millisekunder)
    clearTimeout(meldingTimer);
    meldingTimer = setTimeout(function () {
      melding.textContent = "";
    }, 4000);
  }
}


// Kobler alle «Legg til»-knappene i menyen til leggTil()
let knapper = document.querySelectorAll(".legg-til");

for (let i = 0; i < knapper.length; i++) {
  knapper[i].addEventListener("click", function () {
    let knapp = knapper[i];
    leggTil(knapp.dataset.id, knapp.dataset.navn, Number(knapp.dataset.pris));
  });
}
