// Kurvsiden: viser varene, endrer antall, fjerner og tømmer.

const raderEl = document.getElementById("kurv-rader");
const tomEl = document.getElementById("tom-kurv");
const medVarerEl = document.getElementById("kurv-med-varer");

function lagCelle(tekst, etikett, klasse) {
  const td = document.createElement("td");
  td.dataset.label = etikett;
  if (klasse) td.className = klasse;
  td.textContent = tekst;
  return td;
}

function lagKnapp(tekst, ariaLabel, handling) {
  const knapp = document.createElement("button");
  knapp.type = "button";
  knapp.textContent = tekst;
  knapp.setAttribute("aria-label", ariaLabel);
  knapp.addEventListener("click", handling);
  return knapp;
}

function tegnKurv() {
  const kurv = hentKurv();
  raderEl.textContent = "";

  if (kurv.length === 0) {
    tomEl.hidden = false;
    medVarerEl.hidden = true;
    oppdaterKurvteller();
    return;
  }

  tomEl.hidden = true;
  medVarerEl.hidden = false;

  kurv.forEach((linje) => {
    const tr = document.createElement("tr");
    tr.appendChild(lagCelle(linje.navn, "Rett"));
    tr.appendChild(lagCelle(formaterPris(linje.pris), "Pris", "tall"));

    const antallTd = document.createElement("td");
    antallTd.dataset.label = "Antall";
    const kontroll = document.createElement("div");
    kontroll.className = "antall-kontroll";
    const verdi = document.createElement("span");
    verdi.textContent = linje.antall;
    verdi.setAttribute("aria-label", linje.antall + " stykker");
    kontroll.append(
      lagKnapp("−", "Færre " + linje.navn, () => endreAntall(linje.id, -1)),
      verdi,
      lagKnapp("+", "Flere " + linje.navn, () => endreAntall(linje.id, 1))
    );
    antallTd.appendChild(kontroll);
    tr.appendChild(antallTd);

    tr.appendChild(lagCelle(formaterPris(linje.pris * linje.antall), "Sum", "tall"));

    const fjernTd = document.createElement("td");
    fjernTd.appendChild(
      lagKnapp("Fjern", "Fjern " + linje.navn + " fra kurven", () => fjernLinje(linje.id))
    );
    tr.appendChild(fjernTd);

    raderEl.appendChild(tr);
  });

  document.getElementById("sum-antall").textContent = kurvAntall(kurv);
  document.getElementById("sum-total").textContent = formaterPris(kurvSum(kurv));
  oppdaterKurvteller();
}

function endreAntall(id, endring) {
  const kurv = hentKurv();
  const linje = kurv.find((l) => l.id === id);
  if (!linje) return;
  linje.antall += endring;
  if (linje.antall <= 0) {
    fjernLinje(id);
    return;
  }
  lagreKurv(kurv);
  tegnKurv();
  varsle(linje.navn + ": antall er nå " + linje.antall + ". Ny sum " + formaterPris(kurvSum(kurv)) + ".");
  fokuserPaaKnapp(id, endring);
}

// Beholder fokus på samme knapp etter at tabellen er tegnet på nytt
function fokuserPaaKnapp(id, endring) {
  const kurv = hentKurv();
  const indeks = kurv.findIndex((l) => l.id === id);
  if (indeks < 0) return;
  const rad = raderEl.children[indeks];
  const knapper = rad.querySelectorAll(".antall-kontroll button");
  (endring > 0 ? knapper[1] : knapper[0]).focus();
}

function fjernLinje(id) {
  const kurv = hentKurv();
  const linje = kurv.find((l) => l.id === id);
  const ny = kurv.filter((l) => l.id !== id);
  lagreKurv(ny);
  tegnKurv();
  if (linje) varsle(linje.navn + " er fjernet fra kurven.");
  document.getElementById("hovedinnhold").focus();
}

document.getElementById("tom-knapp").addEventListener("click", () => {
  if (confirm("Vil du tømme hele kurven?")) {
    lagreKurv([]);
    tegnKurv();
    varsle("Kurven er tømt.");
    document.getElementById("hovedinnhold").focus();
  }
});

tegnKurv();
