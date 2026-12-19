// Felles hjelpefunksjoner for kurv, betaling og bekreftelse.
// Antakelse: Mohammad lagrer kurven i localStorage under nøkkelen "kurv"
// som en liste av objekter: { id, navn, pris, antall }.
// Bruker han et annet format, endre bare hentKurv()/lagreKurv() her.

const KURV_NOKKEL = "kurv";
const ORDRE_NOKKEL = "sisteOrdre";

function hentKurv() {
  try {
    const data = JSON.parse(localStorage.getItem(KURV_NOKKEL));
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function lagreKurv(kurv) {
  localStorage.setItem(KURV_NOKKEL, JSON.stringify(kurv));
  oppdaterKurvteller();
}

function kurvAntall(kurv) {
  return kurv.reduce((sum, linje) => sum + linje.antall, 0);
}

function kurvSum(kurv) {
  return kurv.reduce((sum, linje) => sum + linje.pris * linje.antall, 0);
}

function formaterPris(belop) {
  return new Intl.NumberFormat("nb-NO", {
    style: "currency",
    currency: "NOK",
    maximumFractionDigits: 0,
  }).format(belop);
}

// Oppdaterer kurvtelleren i toppmenyen (element med id="kurvteller")
function oppdaterKurvteller() {
  const teller = document.getElementById("kurvteller");
  if (teller) teller.textContent = kurvAntall(hentKurv());
}

// Skjermleser-varsel via en aria-live-region (id="statusvarsel")
function varsle(tekst) {
  const region = document.getElementById("statusvarsel");
  if (!region) return;
  region.textContent = "";
  setTimeout(() => {
    region.textContent = tekst;
  }, 50);
}

document.addEventListener("DOMContentLoaded", oppdaterKurvteller);
