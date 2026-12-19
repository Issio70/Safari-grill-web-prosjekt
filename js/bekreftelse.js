// Ordrebekreftelse: viser siste ordre fra betalingssiden.

function hentOrdre() {
  try {
    return JSON.parse(localStorage.getItem(ORDRE_NOKKEL));
  } catch (e) {
    return null;
  }
}

function celle(tekst, klasse) {
  const td = document.createElement("td");
  if (klasse) td.className = klasse;
  td.textContent = tekst;
  return td;
}

const ordre = hentOrdre();

if (!ordre) {
  document.getElementById("ingen-ordre").hidden = false;
} else {
  document.getElementById("ordre-innhold").hidden = false;

  document.getElementById("b-epost").textContent = ordre.kunde.epost;
  document.getElementById("b-nummer").textContent = ordre.nummer;
  document.getElementById("b-tid").textContent = new Date(ordre.tidspunkt).toLocaleString("nb-NO", {
    dateStyle: "long",
    timeStyle: "short",
  });

  const lev = ordre.levering;
  document.getElementById("b-levering").textContent =
    lev.type === "levering" && lev.adresse
      ? "Levering til " + lev.adresse.gate + ", " + lev.adresse.postnummer + " " + lev.adresse.poststed
      : "Henting i restauranten";

  document.getElementById("b-betaling").textContent =
    ordre.betalingsmaate === "vipps" ? "Vipps" : "Bankkort";

  const rader = document.getElementById("b-rader");
  ordre.linjer.forEach((l) => {
    const tr = document.createElement("tr");
    tr.appendChild(celle(l.navn));
    tr.appendChild(celle(l.antall, "tall"));
    tr.appendChild(celle(formaterPris(l.pris * l.antall), "tall"));
    rader.appendChild(tr);
  });

  document.getElementById("b-varesum").textContent = formaterPris(ordre.varesum);
  document.getElementById("b-frakt").textContent = ordre.frakt === 0 ? "Gratis" : formaterPris(ordre.frakt);
  document.getElementById("b-total").textContent = formaterPris(ordre.total);

  // Skjermleser og tastatur: flytt fokus til tittelen og les opp resultatet
  document.getElementById("bekreftelse-tittel").focus();
  varsle("Bestillingen er mottatt. Ordrenummer " + ordre.nummer + ".");

  document.getElementById("skriv-ut").addEventListener("click", () => window.print());
}
