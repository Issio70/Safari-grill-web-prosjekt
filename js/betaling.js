// Betalingssiden: skjemavalidering og opprettelse av ordre.

const LEVERINGSPRIS = 49;

const skjema = document.getElementById("betalingsskjema");
const feilBoks = document.getElementById("feiloppsummering");
const feilListe = document.getElementById("feil-liste");

// Sender brukeren tilbake hvis kurven er tom
const kurv = hentKurv();
if (kurv.length === 0) {
  window.location.replace("kurv.html");
}

/* ---------- Oppsummering ---------- */

function valgt(navn) {
  return skjema.querySelector('input[name="' + navn + '"]:checked').value;
}

function oppdaterOppsummering() {
  const frakt = valgt("levering") === "levering" ? LEVERINGSPRIS : 0;
  document.getElementById("ops-antall").textContent = kurvAntall(kurv);
  document.getElementById("ops-varer").textContent = formaterPris(kurvSum(kurv));
  document.getElementById("ops-levering").textContent = frakt === 0 ? "Gratis" : formaterPris(frakt);
  document.getElementById("ops-total").textContent = formaterPris(kurvSum(kurv) + frakt);
}

/* ---------- Vis/skjul felt ---------- */

function oppdaterSynlighet() {
  document.getElementById("adressefelt").hidden = valgt("levering") !== "levering";
  const erKort = valgt("betaling") === "kort";
  document.getElementById("kortfelt").hidden = !erKort;
  document.getElementById("vippsfelt").hidden = erKort;
  oppdaterOppsummering();
}

skjema.querySelectorAll('input[name="levering"], input[name="betaling"]').forEach((r) =>
  r.addEventListener("change", oppdaterSynlighet)
);

/* ---------- Valideringsregler ---------- */

function luhn(nummer) {
  let sum = 0;
  let dobbel = false;
  for (let i = nummer.length - 1; i >= 0; i--) {
    let siffer = Number(nummer[i]);
    if (dobbel) {
      siffer *= 2;
      if (siffer > 9) siffer -= 9;
    }
    sum += siffer;
    dobbel = !dobbel;
  }
  return sum % 10 === 0;
}

// Hver regel returnerer en feilmelding (streng) eller "" hvis feltet er gyldig
const regler = {
  navn(v) {
    if (!v.trim()) return "Skriv inn fullt navn.";
    if (v.trim().split(/\s+/).length < 2) return "Skriv inn både fornavn og etternavn.";
    return "";
  },
  epost(v) {
    if (!v.trim()) return "Skriv inn e-postadressen din.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) return "E-postadressen er ugyldig. Eksempel: navn@eksempel.no.";
    return "";
  },
  telefon(v) {
    const t = v.replace(/\s/g, "");
    if (!t) return "Skriv inn mobilnummeret ditt.";
    if (!/^\d{8}$/.test(t)) return "Mobilnummer må være nøyaktig 8 siffer.";
    return "";
  },
  adresse(v) {
    return v.trim().length < 3 ? "Skriv inn gateadressen din." : "";
  },
  postnummer(v) {
    if (!v.trim()) return "Skriv inn postnummer.";
    return /^\d{4}$/.test(v.trim()) ? "" : "Postnummer må være 4 siffer.";
  },
  poststed(v) {
    return v.trim().length < 2 ? "Skriv inn poststed." : "";
  },
  kortnummer(v) {
    const n = v.replace(/[\s-]/g, "");
    if (!n) return "Skriv inn kortnummeret.";
    if (!/^\d{13,19}$/.test(n)) return "Kortnummeret må bestå av 13 til 19 siffer.";
    if (!luhn(n)) return "Kortnummeret er ugyldig. Sjekk at du har skrevet riktig.";
    return "";
  },
  utloep(v) {
    const m = v.trim().match(/^(\d{2})\/(\d{2})$/);
    if (!v.trim()) return "Skriv inn utløpsdato.";
    if (!m) return "Bruk formatet MM/ÅÅ, for eksempel 08/28.";
    const maaned = Number(m[1]);
    const aar = 2000 + Number(m[2]);
    if (maaned < 1 || maaned > 12) return "Måneden må være mellom 01 og 12.";
    const slutt = new Date(aar, maaned, 1); // første dag etter utløpsmåneden
    if (slutt <= new Date()) return "Kortet har gått ut.";
    return "";
  },
  cvc(v) {
    if (!v.trim()) return "Skriv inn sikkerhetskoden.";
    return /^\d{3}$/.test(v.trim()) ? "" : "Sikkerhetskoden må være 3 siffer.";
  },
};

// Hvilke felt som gjelder avhenger av valgene brukeren har gjort
function aktiveFelt() {
  const felt = ["navn", "epost", "telefon"];
  if (valgt("levering") === "levering") felt.push("adresse", "postnummer", "poststed");
  if (valgt("betaling") === "kort") felt.push("kortnummer", "utloep", "cvc");
  return felt;
}

/* ---------- Visning av feil ---------- */

function settFeil(id, melding) {
  const input = document.getElementById(id);
  const feilEl = document.getElementById("feil-" + id);
  feilEl.textContent = melding;
  if (melding) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

function validerFelt(id) {
  const melding = regler[id](document.getElementById(id).value);
  settFeil(id, melding);
  return melding;
}

function validerAlt() {
  const feil = [];
  // Fjern gamle feil på felt som ikke lenger er aktive
  Object.keys(regler).forEach((id) => settFeil(id, ""));
  aktiveFelt().forEach((id) => {
    const melding = validerFelt(id);
    if (melding) feil.push({ id, melding });
  });
  return feil;
}

function visOppsummering(feil) {
  feilListe.textContent = "";
  feil.forEach(({ id, melding }) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = "#" + id;
    a.textContent = melding;
    a.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById(id).focus();
    });
    li.appendChild(a);
    feilListe.appendChild(li);
  });
  document.getElementById("feil-tittel").textContent =
    feil.length === 1 ? "Skjemaet har 1 feil" : "Skjemaet har " + feil.length + " feil";
  feilBoks.hidden = false;
  feilBoks.focus();
}

/* ---------- Live-validering når brukeren forlater et felt ---------- */

Object.keys(regler).forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener("blur", () => {
    if (el.value !== "" || el.hasAttribute("aria-invalid")) validerFelt(id);
  });
  el.addEventListener("input", () => {
    if (el.hasAttribute("aria-invalid")) validerFelt(id);
  });
});

/* ---------- Innsending ---------- */

function lagOrdrenummer() {
  const tid = Date.now().toString().slice(-6);
  const tilfeldig = Math.floor(Math.random() * 90 + 10);
  return "R-" + tid + tilfeldig;
}

skjema.addEventListener("submit", (e) => {
  e.preventDefault();
  const feil = validerAlt();

  if (feil.length > 0) {
    visOppsummering(feil);
    return;
  }
  feilBoks.hidden = true;

  const levering = valgt("levering");
  const frakt = levering === "levering" ? LEVERINGSPRIS : 0;

  // Kortopplysninger lagres ALDRI – kun betalingsmåte
  const ordre = {
    nummer: lagOrdrenummer(),
    tidspunkt: new Date().toISOString(),
    kunde: {
      navn: document.getElementById("navn").value.trim(),
      epost: document.getElementById("epost").value.trim(),
      telefon: document.getElementById("telefon").value.replace(/\s/g, ""),
    },
    levering: {
      type: levering,
      adresse:
        levering === "levering"
          ? {
              gate: document.getElementById("adresse").value.trim(),
              postnummer: document.getElementById("postnummer").value.trim(),
              poststed: document.getElementById("poststed").value.trim(),
            }
          : null,
    },
    betalingsmaate: valgt("betaling"),
    linjer: kurv,
    varesum: kurvSum(kurv),
    frakt: frakt,
    total: kurvSum(kurv) + frakt,
  };

  localStorage.setItem(ORDRE_NOKKEL, JSON.stringify(ordre));
  lagreKurv([]);
  window.location.href = "bekreftelse.html";
});

oppdaterSynlighet();
