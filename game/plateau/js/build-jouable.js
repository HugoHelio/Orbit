// La build jouable de Star Squadron, à la fin d'un cycle de la démo : « Votre MVP est en ligne, jouez-y ! ».
// Une pop-up présente la build (ce qu'elle contient) avec deux boutons : « Jouer » et « Continuer ».
// « Jouer » met la démo en pause et ouvre le jeu par-dessus le plateau (la page de la build, dans un cadre) ;
// « Retour à la démo » (ou Échap) le ferme, et la démo repart si elle tournait.
// Les builds : game/spaceplan-builds/ (docs/jeu/builds-spaceplan.md). Les couleurs passent par les classes CSS.

(function () {
  let t, langue;
  let jeu = null;          // le jeu ouvert : { fond, fermer }
  let fermeture = null;    // la promesse résolue à la fermeture du jeu

  // Les builds connues : leur page et les fonctionnalités publiées qu'elles contiennent.
  const BUILDS = {
    // nouvelles : les fonctionnalités publiées à ce cycle (une étiquette « Nouveau »).
    mvp: { page: "../spaceplan-builds/1-mvp/index.html", f: ["F02", "F07", "F09", "F06", "F13"] },
    update: { page: "../spaceplan-builds/2-update/index.html", f: ["F17", "F18", "F02", "F07", "F09", "F06", "F13"], nouvelles: ["F17", "F18"] }
  };

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }

  function init(options) { t = options.traduire; langue = options.langue; }

  // Ouvre le jeu par-dessus tout le plateau.
  function ouvrirJeu(id) {
    if (jeu) return fermeture;
    const b = BUILDS[id];
    const relancer = !!(window.Lecteur && Lecteur.enLecture());
    if (relancer) Lecteur.pause();
    Voix.couper();

    const fond = h("div", "build-fond", undefined, document.body);
    const boite = h("div", "build-boite", undefined, fond);
    boite.setAttribute("role", "dialog");
    boite.setAttribute("aria-modal", "true");
    const entete = h("div", "build-entete", undefined, boite);
    entete.appendChild(window.logoStarSquadron(t("jeu.video.ligne1"), t("jeu.video.ligne2")));
    h("span", "build-version", t("build." + id + ".version"), entete);
    const retour = h("button", "bouton bouton-texte build-retour", t("build.retour"), entete);
    const cadre = h("iframe", "build-cadre", undefined, boite);
    cadre.title = t("build." + id + ".version");
    cadre.src = b.page + "?lang=" + langue();
    // Le clavier va au jeu dès qu'il est chargé.
    cadre.addEventListener("load", () => cadre.contentWindow.focus());
    requestAnimationFrame(() => fond.classList.add("visible"));

    fermeture = new Promise((ok) => {
      jeu = {
        fond,
        fermer() {
          if (!jeu) return;
          jeu = null;
          fond.classList.remove("visible");
          setTimeout(() => fond.remove(), 200);
          ok();
          // La démo repart si elle tournait (si l'étape en cours n'est pas finie, le lecteur refuse : on réessaie).
          if (relancer) {
            let essais = 0;
            const essayer = () => { Lecteur.lire(); if (!Lecteur.enLecture() && ++essais < 50) setTimeout(essayer, 200); };
            essayer();
          }
        }
      };
    });
    retour.addEventListener("click", () => jeu && jeu.fermer());
    return fermeture;
  }

  // Le jeu, dans son cadre, demande à fermer (Échap) ; ou Échap sur le plateau.
  window.addEventListener("message", (e) => { if (e.data && e.data.orbitBuild === "fermer" && jeu) jeu.fermer(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && jeu) { e.stopPropagation(); jeu.fermer(); } }, true);

  // L'étape « build » du script : o.build (l'id de la build), o.lire (le temps d'ouverture en ms à ×1).
  async function montrer(o) {
    const b = BUILDS[o.build];
    const couche = document.getElementById("couche-cartes");
    const fond = h("div", "couche-fond aig-fond annonce-fond");
    fond.style.cursor = "default";
    couche.insertBefore(fond, couche.firstChild);
    const carte = h("div", "annonce-cycle build-carte", undefined, fond);
    h("div", "annonce-fini", t("build." + o.build + ".etiquette"), carte);
    const logo = h("div", "build-carte-logo", undefined, carte);
    logo.appendChild(window.logoStarSquadron(t("jeu.video.ligne1"), t("jeu.video.ligne2")));
    h("div", "annonce-titre", t("build." + o.build + ".titre"), carte);
    h("p", "annonce-texte", t("build." + o.build + ".texte"), carte);
    // Ce que contient la build : les fonctionnalités publiées.
    const liste = h("ul", "build-liste", undefined, carte);
    b.f.forEach((f) => {
      const li = h("li", "", undefined, liste);
      h("span", "build-liste-id", f, li);
      h("span", "", t("f." + f), li);
      if ((b.nouvelles || []).includes(f)) { li.classList.add("nouvelle"); h("span", "build-nouveau", t("build.nouveau"), li); }
    });
    const jouer = h("button", "couche-bouton build-jouer", t("build." + o.build + ".jouer"), carte);
    jouer.addEventListener("click", () => ouvrirJeu(o.build));
    const continuer = h("button", "couche-bouton aig-aide build-continuer", t("pioche.continuer"), fond);
    requestAnimationFrame(() => fond.classList.add("visible"));

    await Pioches.attendre(continuer, o.lire || 12000);
    // Si le joueur est en train de jouer, la pop-up attend qu'il revienne à la démo.
    if (jeu && !document.body.classList.contains("saut")) await fermeture;
    fond.classList.remove("visible");
    await Anim.pause(250);
    fond.remove();
  }

  window.BuildJouable = { init, montrer, estOuvert: () => !!jeu };
})();
