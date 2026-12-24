// petit-ecran.js — le jeu demande un grand écran (B9 du plan de sprints, GDD 1.21). Sur un téléphone, une tablette
// debout ou une fenêtre étroite, le plateau ne tient pas : un message le dit dès l'ouverture, et dit quoi faire.
// Il disparaît tout seul quand l'écran devient assez grand (tablette tournée, fenêtre agrandie). « Continuer quand
// même » le ferme jusqu'à la fermeture de l'onglet. Il ne s'ouvre jamais pendant une partie, seulement au chargement.

(function () {
  const ADRESSE = "https://orbit.helioso.com";
  const VU = "helioso-orbit-petit-ecran";
  // En dessous de 1100 px, les zones du jeu passent l'une sous l'autre (style.css) ; un téléphone couché est trop bas.
  const petit = window.matchMedia("(max-width: 1100px), (max-height: 480px)");
  const tactile = window.matchMedia("(pointer: coarse)");
  let t, changerLangue, fond = null;

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }

  // Que faire ? Tourner la tablette si cela suffit, agrandir la fenêtre sur un ordinateur, sinon prendre un ordinateur.
  function conseil() {
    if (!tactile.matches) return "fenetre";
    return Math.max(screen.width, screen.height) > 1100 ? "tourner" : "ordinateur";
  }

  function fermer() {
    if (!fond) return;
    fond.remove();
    fond = null;
    document.documentElement.classList.remove("petit-ecran-ouvert");
    window.dispatchEvent(new Event("resize"));      // ce qui était caché reprend ses mesures (la table de l'intro)
    petit.removeEventListener("change", surChangement);
  }
  function surChangement() { if (!petit.matches) fermer(); }

  function dessiner() {
    const quoi = conseil();
    fond.replaceChildren();
    const boite = h("div", "avis-boite petit-ecran-boite", undefined, fond);
    boite.setAttribute("role", "dialog");
    boite.setAttribute("aria-modal", "true");
    boite.setAttribute("aria-labelledby", "petit-ecran-titre");
    boite.appendChild(logoOrbit("petit-ecran-logo"));
    h("h2", "avis-titre", t("petit.titre"), boite).id = "petit-ecran-titre";
    h("p", "avis-intro", t("petit." + quoi), boite);
    const etat = h("p", "petit-ecran-etat", undefined, boite);
    etat.setAttribute("role", "status");
    if (quoi === "ordinateur") {
      const lien = h("button", "couche-bouton annonce-appel", t(navigator.share ? "petit.partager" : "petit.copier"), boite);
      lien.addEventListener("click", async () => {
        try {
          if (navigator.share) await navigator.share({ title: "Orbit", url: ADRESSE });
          else { await navigator.clipboard.writeText(ADRESSE); etat.textContent = t("petit.copie"); }
        } catch (e) {
          if (e.name !== "AbortError") etat.textContent = ADRESSE;    // ni partage ni copie : l'adresse, à recopier
        }
      });
    }
    const pied = h("div", "petit-ecran-pied", undefined, boite);
    h("button", "intro-lien", t("petit.continuer"), pied).addEventListener("click", () => {
      try { sessionStorage.setItem(VU, "1"); } catch (e) {}
      fermer();
    });
    h("button", "intro-lien", t("bouton.langue"), pied).addEventListener("click", () => { changerLangue(); dessiner(); });
  }

  function init(o) {
    t = o.traduire; changerLangue = o.changerLangue;
    let vu = false;
    try { vu = sessionStorage.getItem(VU) === "1"; } catch (e) {}
    if (vu || !petit.matches) return;
    // Le reste de la page est caché : plus large que le téléphone, il décalerait le message.
    document.documentElement.classList.add("petit-ecran-ouvert");
    fond = h("div", "avis-fond petit-ecran", undefined, document.body);
    petit.addEventListener("change", surChangement);
    dessiner();
  }

  window.PetitEcran = { init };
})();
