// Le glossaire : une page par-dessus le plateau, avec tout le vocabulaire du jeu, rangé par groupes.
// Il s'ouvre par le bouton « Glossaire » de l'en-tête, pendant la démo comme pendant le jeu.
// Pendant la démo, il met la lecture en pause, et la relance en se fermant si elle tournait.
// Les termes viennent du scénario (S.glossaire) ; leurs textes, des clés « glo.<id>.mot » et « glo.<id>.def ».

(function () {
  let S, t, page = null, relancer = false;

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }

  function init(options) {
    S = options.scenario;
    t = options.traduire;
  }

  function ouvrir() {
    if (page) return;
    // La démo se met en pause pendant qu'on lit (et repart à la fermeture si elle tournait).
    relancer = !!(window.Lecteur && Lecteur.enLecture());
    if (relancer) Lecteur.pause();

    page = h("div", "glossaire-fond", undefined, document.body);
    page.addEventListener("click", (e) => { if (e.target === page) fermer(); });
    const boite = h("div", "glossaire", undefined, page);
    boite.setAttribute("role", "dialog");
    boite.setAttribute("aria-modal", "true");
    const entete = h("div", "glossaire-entete", undefined, boite);
    const titres = h("div", "", undefined, entete);
    h("h2", "glossaire-titre titre-police", t("glossaire.titre"), titres);
    h("p", "glossaire-sous", t("glossaire.sous"), titres);
    const actions = h("div", "glossaire-actions", undefined, entete);
    // Les crédits s'ouvrent dans un autre onglet : la partie ou la démo reste en place.
    const credits = h("a", "glossaire-credits", t("credits.titre"), actions);
    credits.href = "credits.html?langue=" + document.documentElement.lang;
    credits.target = "_blank";
    credits.rel = "opener";
    const fiche = h("a", "glossaire-credits", t("anim.titre"), actions);
    fiche.href = "animateur.html?langue=" + document.documentElement.lang;
    fiche.target = "_blank";
    fiche.rel = "opener";
    const bouton = h("button", "bouton bouton-texte glossaire-fermer", t("glossaire.fermer"), actions);
    bouton.addEventListener("click", fermer);

    const corps = h("div", "glossaire-corps", undefined, boite);
    (S.glossaire || []).forEach((g) => {
      const section = h("section", "glossaire-groupe", undefined, corps);
      h("h3", "glossaire-groupe-titre", t("glossaire.groupe." + g.groupe), section);
      const liste = h("dl", "glossaire-liste", undefined, section);
      g.termes.forEach((id) => {
        h("dt", "", t("glo." + id + ".mot"), liste);
        h("dd", "", t("glo." + id + ".def"), liste);
      });
    });
    requestAnimationFrame(() => page.classList.add("visible"));
    bouton.focus();
  }

  function fermer() {
    if (!page) return;
    const p = page;
    page = null;
    p.classList.remove("visible");
    setTimeout(() => p.remove(), 200);
    // La démo repart. Si l'étape en cours n'est pas finie, le lecteur refuse : on réessaie un moment.
    if (relancer && window.Lecteur) {
      let essais = 0;
      const essayer = () => {
        Lecteur.lire();
        if (!Lecteur.enLecture() && ++essais < 50) setTimeout(essayer, 200);
      };
      essayer();
    }
    relancer = false;
  }

  // Échap ferme le glossaire.
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && page) { e.stopPropagation(); fermer(); } }, true);

  window.Glossaire = { init, ouvrir, fermer, estOuvert: () => !!page };
})();
