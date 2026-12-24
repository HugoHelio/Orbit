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
  // b : { page, version (le texte de l'en-tête), retour (la clé du bouton de retour, « Retour à la démo » sinon) }.
  function ouvrirJeu(b) {
    if (jeu) return fermeture;
    const relancer = !!(window.Lecteur && Lecteur.enLecture());
    if (relancer) Lecteur.pause();
    Voix.couper();

    const fond = h("div", "build-fond", undefined, document.body);
    const boite = h("div", "build-boite", undefined, fond);
    // Une build qui ajoute des fonctionnalités au MVP a un panneau d'interrupteurs à gauche du jeu : la boîte s'élargit.
    if (/[?&]f=[^&]/.test(b.page) || b.page.includes("2-update")) boite.classList.add("large");
    boite.setAttribute("role", "dialog");
    boite.setAttribute("aria-modal", "true");
    const entete = h("div", "build-entete", undefined, boite);
    entete.appendChild(window.logoStarSquadron(t("jeu.video.ligne1"), t("jeu.video.ligne2")));
    h("span", "build-version", b.version, entete);
    // « Rejouer », toujours visible : toute build se relance, qu'on ait perdu, gagné, ou rien de tout cela.
    const rejouer = h("button", "bouton bouton-texte build-relancer", "↻ " + t("build.rejouer"), entete);
    const retour = h("button", "bouton bouton-texte build-retour", t(b.retour || "build.retour"), entete);
    // Retour 152 : sans MVP, un bandeau bien visible au-dessus du jeu dit que ce n'est pas le jeu de l'équipe.
    if (b.bandeau) h("div", "build-bandeau", t(b.bandeau), boite);
    const cadre = h("iframe", "build-cadre", undefined, boite);
    cadre.title = b.version;
    cadre.src = b.page + (b.page.includes("?") ? "&" : "?") + "lang=" + langue();
    // Le clavier va au jeu dès qu'il est chargé.
    cadre.addEventListener("load", () => cadre.contentWindow.focus());
    rejouer.addEventListener("click", () => {
      cadre.contentWindow.postMessage({ orbitBuild: "rejouer" }, "*");
      cadre.contentWindow.focus();
    });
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
  // Le jeu (js/jeu.js) donne sa propre build : o.page, o.f (les fonctionnalités publiées), o.nouvelles,
  // o.textes (le début des clés de ses textes : « .etiquette », « .titre », « .texte », « .jouer », « .version »)
  // et o.valeurs (ce qui remplace {n}, {liste}… dans ces textes).
  // o.manquantes : les fonctionnalités de la build que l'équipe n'a pas encore publiées (une étiquette « À faire ») ;
  // o.liste : un titre au-dessus de la liste (la clé « .liste ») ;
  // o.obligatoire : on ne continue qu'après avoir joué (le bouton « Continuer » n'apparaît qu'au retour du jeu) ;
  // o.retour : la clé du bouton qui ferme le jeu.
  function laBuild(o) {
    const b = o.page ? { page: o.page, f: o.f, nouvelles: o.nouvelles, manquantes: o.manquantes, plantees: o.plantees, retenues: o.retenues, bandeau: o.bandeau } : Object.assign({}, BUILDS[o.build]);
    const cle = o.textes || "build." + o.build;
    b.tx = (k) => Object.entries(o.valeurs || {}).reduce((x, [n, v]) => x.split("{" + n + "}").join(v), t(cle + "." + k));
    b.version = o.titre || b.tx("version");     // o.titre : un texte déjà prêt (js/versions.js)
    b.retour = o.retour;
    return b;
  }

  // Ouvre directement le jeu, sans la pop-up (par exemple depuis un bouton du panneau).
  function jouer(o) { return ouvrirJeu(laBuild(o)); }

  async function montrer(o) {
    const b = laBuild(o), tx = b.tx;
    const couche = document.getElementById("couche-cartes");
    const fond = h("div", "couche-fond aig-fond annonce-fond");
    fond.style.cursor = "default";
    couche.insertBefore(fond, couche.firstChild);
    const carte = h("div", "annonce-cycle build-carte", undefined, fond);
    h("div", "annonce-fini", tx("etiquette"), carte);
    const logo = h("div", "build-carte-logo", undefined, carte);
    logo.appendChild(window.logoStarSquadron(t("jeu.video.ligne1"), t("jeu.video.ligne2")));
    h("div", "annonce-titre", tx("titre"), carte);
    h("p", "annonce-texte", tx("texte"), carte);
    // Retour 152 : sans MVP, un encadré dit ce qu'est un MVP et ce qu'on va essayer.
    if (o.encadre) {
      const enc = h("div", "build-encadre", undefined, carte);
      h("p", "", tx("encadre"), enc);
      h("p", "", tx("encadre2"), enc);
    }
    // Ce que contient la build : les fonctionnalités publiées (ou, sans MVP, celles à viser).
    if (o.liste) h("div", "build-liste-titre", tx("liste"), carte);
    const liste = h("ul", "build-liste", undefined, carte);
    b.f.forEach((f) => {
      const li = h("li", "", undefined, liste);
      h("span", "build-liste-id", f, li);
      h("span", "", t("f." + f), li);
      if ((b.nouvelles || []).includes(f)) { li.classList.add("nouvelle"); h("span", "build-nouveau", t("build.nouveau"), li); }
      if ((b.manquantes || []).includes(f)) { li.classList.add("manquante"); h("span", "build-afaire", t("build.afaire"), li); }
      // Retour 100 : une fonctionnalité publiée avec un bug bloquant plante dans la build.
      else if ((b.plantees || []).includes(f)) { li.classList.add("plantee"); h("span", "build-afaire build-plantee", t("build.plante"), li); }
    });
    // Retour 131 : sous la liste, ce qui n'est pas publié, et ce qu'il reste à faire (o.retenues : { f, nom, etat }).
    if ((b.retenues || []).length) {
      h("div", "build-liste-titre", t("build.retenues"), carte);
      const ul = h("ul", "build-liste build-retenues", undefined, carte);
      b.retenues.forEach((r) => {
        const li = h("li", "", undefined, ul);
        h("span", "build-liste-id", r.f, li);
        h("span", "", r.nom, li);
        h("span", "build-afaire", r.etat, li);
      });
    }
    // Les deux boutons côte à côte, dans la carte : « Jouer » d'abord, puis « Continuer ».
    const boutons = h("div", "build-boutons", undefined, carte);
    const jouer = h("button", "couche-bouton build-jouer", tx("jouer"), boutons);
    // o.suite (le jeu) : au retour du jeu, « Continuer » devient le passage au cycle suivant (« Passer au cycle 3 → ») ;
    // un lien plus discret, o.plateau, ferme la pop-up sans passer (retour 99). montrer() dit alors lequel a servi.
    const continuer = h("button", "couche-bouton aig-aide bouton-continuer build-continuer", o.suite || t("pioche.continuer"), boutons);
    let choix = "suite";
    const plateau = o.plateau ? h("button", "bouton bouton-texte build-plateau", o.plateau, carte) : null;
    if (plateau) {
      plateau.hidden = true;
      plateau.addEventListener("click", () => { choix = "plateau"; continuer.click(); });
    }
    if (o.obligatoire) {
      // Jouer d'abord : « Continuer » attend le retour du jeu ; ensuite, c'est lui le bouton principal.
      continuer.hidden = true;
      jouer.addEventListener("click", () => ouvrirJeu(b).then(() => {
        continuer.hidden = false;
        if (plateau) plateau.hidden = false;
        continuer.focus();
        jouer.textContent = tx("rejouer");
        jouer.classList.add("secondaire");
      }));
    } else {
      jouer.addEventListener("click", () => ouvrirJeu(b));
    }
    requestAnimationFrame(() => fond.classList.add("visible"));

    await Pioches.attendre(continuer, o.lire || 12000);
    // Si le joueur est en train de jouer, la pop-up attend qu'il revienne à la démo.
    if (jeu && !document.body.classList.contains("saut")) await fermeture;
    fond.classList.remove("visible");
    await Anim.pause(250);
    fond.remove();
    return choix;
  }

  window.BuildJouable = { init, montrer, jouer, estOuvert: () => !!jeu };
})();
