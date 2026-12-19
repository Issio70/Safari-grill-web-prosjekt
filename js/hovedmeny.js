/* ==========================================================================
   Safari Grill Restaurant - hovedmeny
   WEB1100 Arbeidskrav 2

   Eneste oppgave: apne og lukke mobilmenyen, og holde aria-expanded
   riktig slik at en skjermleser far vite om menyen er apen eller lukket.

   Skriptet lastes med defer nederst i <head>, slik at HTML-en er
   ferdig lest nar koden kjorer.
   ========================================================================== */

(function () {
  "use strict";

  var knapp = document.querySelector(".menyknapp");
  var meny  = document.querySelector(".hovedmeny");

  // Finnes ikke elementene, gjor vi ingenting. Da virker siden fortsatt,
  // menyen ligger bare apen slik CSS-en definerer for store skjermer.
  if (!knapp || !meny) {
    return;
  }

  function settTilstand(apen) {
    meny.classList.toggle("er-apen", apen);
    knapp.setAttribute("aria-expanded", apen ? "true" : "false");
  }

  knapp.addEventListener("click", function () {
    var erApen = knapp.getAttribute("aria-expanded") === "true";
    settTilstand(!erApen);
  });

  // Escape lukker menyen og flytter fokus tilbake til knappen.
  document.addEventListener("keydown", function (hendelse) {
    if (hendelse.key === "Escape" && knapp.getAttribute("aria-expanded") === "true") {
      settTilstand(false);
      knapp.focus();
    }
  });

  // Klikk utenfor menyen lukker den ogsa.
  document.addEventListener("click", function (hendelse) {
    var klikketInni = meny.contains(hendelse.target) || knapp.contains(hendelse.target);
    if (!klikketInni && knapp.getAttribute("aria-expanded") === "true") {
      settTilstand(false);
    }
  });

  // Gar brukeren fra mobil til skrivebordsbredde mens menyen er apen,
  // fjerner vi tilstanden slik at CSS-en tar over igjen.
  window.matchMedia("(min-width: 768px)").addEventListener("change", function (mq) {
    if (mq.matches) {
      settTilstand(false);
    }
  });
})();