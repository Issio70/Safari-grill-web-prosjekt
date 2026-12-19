// =========================================================
// reservasjon.js – Bestill bord (FK: bordreservasjon med bekreftelse)
// Laget av: Ahmed
//
// Hva filen gjør:
// 1. Lar bare brukeren velge dato fra i dag og 60 dager frem.
// 2. Fyller listen med ledige klokkeslett når en dato er valgt.
// 3. Sjekker skjemaet før det sendes (skjemavalidering).
// 4. Lagrer reservasjonen i localStorage og går til bekreftelsessiden.
// =========================================================

// ---------- Innstillinger (endre her hvis restauranten har andre tider) ----------
const FORSTE_TID = "15:00";    // første bord man kan bestille
const SISTE_TID = "20:30";     // siste bord man kan bestille
const MINUTTER_MELLOM = 30;    // tid mellom hvert klokkeslett
const MAKS_DAGER_FREM = 60;
const MAKS_GJESTER = 12;

// Navn på det vi lagrer i nettleseren (de interne sidene bruker samme navn)
const LAGRING_ALLE = "safariReservasjoner";
const LAGRING_SISTE = "safariSisteReservasjon";

// ---------- Hent elementer fra siden ----------
const skjema = document.getElementById("reservasjonsskjema");
const datoFelt = document.getElementById("dato");
const tidFelt = document.getElementById("tid");
const antallFelt = document.getElementById("antall");
const navnFelt = document.getElementById("navn");
const telefonFelt = document.getElementById("telefon");
const epostFelt = document.getElementById("epost");
const kommentarFelt = document.getElementById("kommentar");
const feiloppsummering = document.getElementById("feiloppsummering");

// ---------- Hjelpefunksjoner for dato ----------

// Gjør en dato om til teksten "ÅÅÅÅ-MM-DD", som <input type="date"> bruker
function tilDatoTekst(dato) {
  const aar = dato.getFullYear();
  const maaned = String(dato.getMonth() + 1).padStart(2, "0");
  const dag = String(dato.getDate()).padStart(2, "0");
  return aar + "-" + maaned + "-" + dag;
}

// Gjør "HH:MM" om til antall minutter etter midnatt, f.eks. "15:30" -> 930
function tilMinutter(tidTekst) {
  const deler = tidTekst.split(":");
  return Number(deler[0]) * 60 + Number(deler[1]);
}

// Gjør minutter tilbake til "HH:MM"
function tilTidTekst(minutter) {
  const timer = String(Math.floor(minutter / 60)).padStart(2, "0");
  const min = String(minutter % 60).padStart(2, "0");
  return timer + ":" + min;
}

// ---------- 1. Begrens hvilke datoer man kan velge ----------
const iDag = new Date();
const sisteDag = new Date();
sisteDag.setDate(iDag.getDate() + MAKS_DAGER_FREM);

datoFelt.min = tilDatoTekst(iDag);
datoFelt.max = tilDatoTekst(sisteDag);

// ---------- 2. Fyll inn klokkeslett når dato er valgt ----------
function fyllKlokkeslett() {
  tidFelt.innerHTML = "";

  if (datoFelt.value === "") {
    leggTilValg("", "Velg dato først");
    return;
  }

  let forste = tilMinutter(FORSTE_TID);
  const siste = tilMinutter(SISTE_TID);

  // Hvis brukeren har valgt i dag: vis bare tider minst 1 time frem i tid
  if (datoFelt.value === tilDatoTekst(new Date())) {
    const naa = new Date();
    const naaMinutter = naa.getHours() * 60 + naa.getMinutes() + 60;
    while (forste < naaMinutter) {
      forste += MINUTTER_MELLOM;
    }
  }

  if (forste > siste) {
    leggTilValg("", "Ingen ledige tider denne dagen");
    return;
  }

  leggTilValg("", "Velg klokkeslett");
  for (let m = forste; m <= siste; m += MINUTTER_MELLOM) {
    const tekst = tilTidTekst(m);
    leggTilValg(tekst, tekst);
  }
}

function leggTilValg(verdi, tekst) {
  const valg = document.createElement("option");
  valg.value = verdi;
  valg.textContent = tekst;
  tidFelt.appendChild(valg);
}

datoFelt.addEventListener("change", fyllKlokkeslett);

// ---------- 3. Skjemavalidering ----------

// Sjekker alle feltene. Gir tilbake en liste med feil.
function finnFeil() {
  const feil = [];

  // Dato
  if (datoFelt.value === "") {
    feil.push({ felt: datoFelt, tekst: "Velg en dato." });
  } else if (datoFelt.value < datoFelt.min || datoFelt.value > datoFelt.max) {
    feil.push({ felt: datoFelt, tekst: "Velg en dato fra i dag og inntil " + MAKS_DAGER_FREM + " dager frem." });
  }

  // Klokkeslett
  if (tidFelt.value === "") {
    feil.push({ felt: tidFelt, tekst: "Velg et klokkeslett." });
  }

  // Antall gjester
  const antall = Number(antallFelt.value);
  if (antallFelt.value === "" || !Number.isInteger(antall) || antall < 1) {
    feil.push({ felt: antallFelt, tekst: "Skriv inn antall gjester (minst 1)." });
  } else if (antall > MAKS_GJESTER) {
    feil.push({ felt: antallFelt, tekst: "Vi tar imot maks " + MAKS_GJESTER + " gjester på nett. Ring oss for større grupper." });
  }

  // Navn: minst 2 tegn
  if (navnFelt.value.trim().length < 2) {
    feil.push({ felt: navnFelt, tekst: "Skriv inn navnet ditt." });
  }

  // Telefon: 8 siffer, mellomrom er lov. +47 foran er også lov.
  const telefon = telefonFelt.value.replace(/\s/g, "").replace(/^\+47/, "");
  if (!/^[0-9]{8}$/.test(telefon)) {
    feil.push({ felt: telefonFelt, tekst: "Skriv inn et mobilnummer med 8 siffer." });
  }

  // E-post: noe@noe.noe
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(epostFelt.value.trim())) {
    feil.push({ felt: epostFelt, tekst: "Skriv inn en gyldig e-postadresse, f.eks. navn@eksempel.no." });
  }

  return feil;
}

// Fjerner gamle feilmeldinger
function nullstillFeil() {
  const felter = [datoFelt, tidFelt, antallFelt, navnFelt, telefonFelt, epostFelt];
  felter.forEach(function (felt) {
    felt.removeAttribute("aria-invalid");
    document.getElementById(felt.id + "-feil").textContent = "";
  });
  feiloppsummering.hidden = true;
  feiloppsummering.innerHTML = "";
}

// Viser feil ved hvert felt + en oppsummering øverst
function visFeil(feil) {
  const liste = document.createElement("ul");

  feil.forEach(function (f) {
    f.felt.setAttribute("aria-invalid", "true");
    document.getElementById(f.felt.id + "-feil").textContent = f.tekst;

    // Lenke i oppsummeringen som hopper til feltet
    const punkt = document.createElement("li");
    const lenke = document.createElement("a");
    lenke.href = "#" + f.felt.id;
    lenke.textContent = f.tekst;
    lenke.addEventListener("click", function (e) {
      e.preventDefault();
      f.felt.focus();
    });
    punkt.appendChild(lenke);
    liste.appendChild(punkt);
  });

  const overskrift = document.createElement("h2");
  overskrift.textContent = feil.length === 1
    ? "Det er 1 feil i skjemaet"
    : "Det er " + feil.length + " feil i skjemaet";

  feiloppsummering.appendChild(overskrift);
  feiloppsummering.appendChild(liste);
  feiloppsummering.hidden = false;
  feiloppsummering.focus();   // skjermleseren leser opp feilene
}

// Fjern feilmeldingen på et felt så snart brukeren retter det
[datoFelt, tidFelt, antallFelt, navnFelt, telefonFelt, epostFelt].forEach(function (felt) {
  felt.addEventListener("input", function () {
    if (felt.getAttribute("aria-invalid") === "true") {
      felt.removeAttribute("aria-invalid");
      document.getElementById(felt.id + "-feil").textContent = "";
    }
  });
});

// ---------- 4. Lagre og gå til bekreftelse ----------

// Lager et kort referansenummer, f.eks. "SG-4K7Q2"
function lagReferanse() {
  const tegn = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let ref = "SG-";
  for (let i = 0; i < 5; i++) {
    ref += tegn[Math.floor(Math.random() * tegn.length)];
  }
  return ref;
}

function hentAlleReservasjoner() {
  try {
    return JSON.parse(localStorage.getItem(LAGRING_ALLE)) || [];
  } catch (e) {
    return [];
  }
}

skjema.addEventListener("submit", function (e) {
  e.preventDefault();   // hindrer at siden lastes på nytt
  nullstillFeil();

  const feil = finnFeil();
  if (feil.length > 0) {
    visFeil(feil);
    return;
  }

  const reservasjon = {
    referanse: lagReferanse(),
    dato: datoFelt.value,
    tid: tidFelt.value,
    antall: Number(antallFelt.value),
    navn: navnFelt.value.trim(),
    telefon: telefonFelt.value.trim(),
    epost: epostFelt.value.trim(),
    kommentar: kommentarFelt.value.trim(),
    bestilt: new Date().toISOString()
  };

  try {
    const alle = hentAlleReservasjoner();
    alle.push(reservasjon);
    localStorage.setItem(LAGRING_ALLE, JSON.stringify(alle));
    localStorage.setItem(LAGRING_SISTE, JSON.stringify(reservasjon));
  } catch (err) {
    // Hvis nettleseren ikke tillater lagring (f.eks. privat modus)
    visFeil([{ felt: datoFelt, tekst: "Reservasjonen kunne ikke lagres i nettleseren. Prøv igjen, eller ring oss." }]);
    return;
  }

  window.location.href = "reservasjon-bekreftelse.html";
});
