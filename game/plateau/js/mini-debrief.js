// Le mini débrief (GDD 0.99), à la fin de chaque Review : un seul écran, moins d'une minute.
// L'équipe dit où elle a bloqué (avant le code, le code, après le code) ; alors seulement, les mêmes trois cases
// montrent ses heures du cycle (Moteur.heures). Le jeu n'en tire aucune leçon : c'est le rôle de l'animateur.
// La réponse reste avec la partie (etat.ecran.blocages) ; le débrief final la rappelle à côté des heures.

(function () {
  let t, langue;
  let ouvert = null;       // { fond, corps, o, choix, fin }
  const ETAPES = [["specs", "heuresSpecs", "humain"], ["code", "heuresCode", "agent"], ["verif", "heuresVerif", "humain"]];

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }
  function t2(cle, valeurs) {
    let s = t(cle);
    for (const k in valeurs) s = s.split("{" + k + "}").join(valeurs[k]);
    return s;
  }
  const nombre = (n) => n.toLocaleString(langue() === "fr" ? "fr-FR" : "en-US");

  function init(o) {
    t = o.traduire; langue = o.langue;
    window.addEventListener("resize", placer);
  }
  // Sous l'en-tête, jusqu'en bas de la page (comme le débrief).
  function placer() {
    if (ouvert) ouvert.fond.style.top = Math.round(document.querySelector(".barre-haut").getBoundingClientRect().bottom + 8) + "px";
  }

  // o : { etat, suite (le texte du bouton de fin) }. Rend la réponse, ou null si l'écran est fermé sans répondre.
  function demander(o) {
    fermer();
    return new Promise((fin) => {
      const fond = h("div", "debrief-fond", undefined, document.body);
      fond.setAttribute("role", "dialog");
      fond.setAttribute("aria-modal", "true");
      ouvert = { fond, corps: h("div", "debrief-corps", undefined, fond), o, choix: null, fin };
      placer();
      dessiner();
      ouvert.corps.querySelector("h2").focus({ preventScroll: true });
    });
  }
  function fermer(reponse) {
    if (!ouvert) return;
    const { fond, fin } = ouvert;
    ouvert = null;
    fond.remove();
    fin(reponse || null);
  }

  function dessiner() {
    const { fond, corps, o, choix } = ouvert, { etat } = o;
    const heures = Moteur.heures(etat, etat.cycle);
    fond.setAttribute("aria-label", t("jeu.mini.question"));
    corps.replaceChildren();
    h("div", "accueil-etiquette", t2("jeu.mini.etiquette", { n: etat.cycle }), corps);
    h("h2", "accueil-titre titre-police debrief-titre", t("jeu.mini.question"), corps).tabIndex = -1;
    const tuyau = h("div", "debrief-tuyau mini-tuyau", undefined, corps);
    ETAPES.forEach(([cle, champ, qui], k) => {
      if (k) h("span", "debrief-fleche", "›", tuyau);
      const b = h("button", "debrief-etape mini-etape " + qui, undefined, tuyau);
      b.type = "button";
      b.dataset.reponse = cle;
      b.setAttribute("aria-pressed", String(choix === cle));
      h("strong", "", t("jeu.mini." + cle), b);
      h("span", "", t("jeu.mini." + cle + ".aide"), b);
      // Les heures attendent la réponse : elles ne la soufflent pas. Leur place est déjà gardée (rien ne saute).
      const n = h("span", "mini-heures" + (choix ? " vues" : ""), undefined, b);
      h("b", "", choix ? t2("jeu.debrief.heures.n", { n: nombre(heures[champ]) }) : "?", n);
      if (choix && cle === "code" && heures.codePix) h("em", "", t2(heures.codePix > 1 ? "jeu.mini.pix" : "jeu.mini.pix.un", { n: heures.codePix }), n);
      b.addEventListener("click", () => {
        ouvert.choix = cle;
        dessiner();
        ouvert.corps.querySelector('[data-reponse="' + cle + '"]').focus({ preventScroll: true });
      });
    });
    h("p", "debrief-aide mini-aide", t(choix ? "jeu.mini.heures" : "jeu.mini.aide"), corps);
    const pied = h("div", "debrief-pied", undefined, corps);
    const suite = h("button", "couche-bouton bouton-continuer", o.suite(), pied);
    suite.disabled = !choix;
    suite.addEventListener("click", () => fermer(ouvert.choix));
  }

  window.MiniDebrief = { init, demander, fermer, rafraichir: () => { if (ouvert) dessiner(); }, estOuvert: () => !!ouvert };
})();
