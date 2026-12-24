// intro.js — l'entrée dans le jeu (GDD 0.79) : quatre écrans sur la table à dessin du studio, avant de voir le plateau.
// 1. l'écran-titre ; 2. Vera invite l'équipe et montre ce que le jeu peut devenir ; 3. les trois rôles ; 4. la première mission.
// Une partie déjà commencée n'a que l'écran-titre, avec « Reprendre la partie ».
// Retour 133 : la fin de la partie revient sur la même table (Intro.ouvrir({ fin: true })), après le débrief : merci,
// et de quoi rejouer, revoir le débrief ou découvrir Helioso.
// Le décor est dans js/decor-table.js. L'intro ne change rien à la partie : js/jeu.js décide quand l'ouvrir et quoi faire ensuite.

(function () {
  const ECRANS = ["titre", "vera", "equipe", "mission"];
  const PORTRAITS = "../../assets/personnages/";
  let S, t, ouvert = null;    // { fond, page, boutons, decor, ecran, reprendre, finir, nouvelle }
  let tour = 0;                       // change à chaque écran : le jeu animé de l'écran d'avant s'arrête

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
  function portrait(qui, classe, parent) {
    const img = h("img", classe + " pixel", undefined, parent);
    img.src = PORTRAITS + (S.personnages[qui] || qui + "-portrait.png");
    img.alt = "";
    return img;
  }

  function init(o) { S = o.scenario; t = o.traduire; }

  // o : { reprendre (une partie est en cours), finir (l'équipe entre dans le jeu),
  //       nouvelle (demande confirmation, recommence la partie, et répond oui ou non) }.
  // Pour la fin : { fin: true, noms, panier, versions ({ n, ouvrir }), debrief (revoir le débrief), plateau (voir le plateau) } en plus.
  function ouvrir(o) {
    if (ouvert) fermer();
    const fond = h("div", "intro-fond", undefined, document.body);
    fond.dataset.theme = "sombre";           // la table est sombre dans les deux thèmes ; les papiers, eux, sont clairs
    const toile = h("canvas", "intro-decor", undefined, fond);
    toile.setAttribute("aria-hidden", "true");
    const page = h("main", "intro-page", undefined, fond);
    const boutons = h("div", "intro-reglages", undefined, fond);
    ouvert = Object.assign({ fond, page, boutons, decor: DecorTable.creer(toile) }, o);
    document.querySelector(".ecran").inert = true;
    montrer(o.fin ? "fin" : "titre");
    if (o.fin) Sons.jouer("vera");
  }

  function fermer() {
    if (!ouvert) return;
    tour++;
    const { fond, decor } = ouvert;
    ouvert = null;
    document.querySelector(".ecran").inert = false;
    fond.classList.add("sortie");
    setTimeout(() => { decor.arreter(); fond.remove(); }, 450);
  }

  function entrer() { const { finir } = ouvert; Sons.jouer("decollage"); fermer(); finir(); }

  // Passer d'un écran à l'autre, avec le son de l'écran qui arrive (un retour en arrière : une feuille qui glisse).
  const SON = { vera: "vera", equipe: "badges", mission: "nouveau" };
  function aller(ecran, retour) {
    montrer(ecran);
    Sons.jouer(retour ? "papier" : SON[ecran]);
  }

  function montrer(ecran) {
    tour++;
    ouvert.ecran = ecran;
    ouvert.decor.titre(ecran === "titre" || ecran === "fin");
    ouvert.page.className = "intro-page intro-" + ecran;
    ouvert.page.replaceChildren();
    ({ titre, vera, equipe, mission, fin })[ecran](ouvert.page);
    reglages();
    const suite = ouvert.page.querySelector(".intro-suite");
    // Entrée passe à la suite ; pas sur l'écran-titre, où le bouton s'ouvrirait cerné de bleu.
    if (suite && ecran !== "titre" && ecran !== "fin") suite.focus({ preventScroll: true });
    ouvert.fond.scrollTop = 0;
  }
  // La langue ou le son ont changé : l'écran en cours se redessine.
  function rafraichir() { if (ouvert) montrer(ouvert.ecran); }

  // En haut à droite : la langue et le son. Ce sont les boutons de l'en-tête du jeu, encore caché.
  function reglages() {
    ouvert.boutons.replaceChildren();
    const langueBouton = h("button", "intro-reglage", t("bouton.langue"), ouvert.boutons);
    langueBouton.addEventListener("click", () => document.getElementById("bouton-langue").click());
    const vrai = document.getElementById("bouton-son");
    const son = h("button", "intro-reglage", vrai.title, ouvert.boutons);
    son.addEventListener("click", () => { vrai.click(); son.textContent = vrai.title; });
  }

  function suite(parent, texte, action) {
    const b = h("button", "intro-suite", texte, parent);
    b.addEventListener("click", action);
    return b;
  }

  // Le bas des écrans 2 à 4 : retour, la suite, et le lien pour passer l'intro.
  function pied(parent, texteSuite, action) {
    const i = ECRANS.indexOf(ouvert.ecran), p = h("div", "intro-pied", undefined, parent);
    h("button", "intro-lien", "← " + t("jeu.depart.retour"), p).addEventListener("click", () => aller(ECRANS[i - 1], true));
    suite(p, texteSuite, action || (() => aller(ECRANS[i + 1])));
    const passer = h("button", "intro-lien", t("jeu.intro.passer"), p);
    passer.addEventListener("click", entrer);
    if (i === ECRANS.length - 1) passer.classList.add("invisible");   // le dernier écran entre déjà dans le jeu
  }

  // --- 1. L'écran-titre ---------------------------------------------------------------------------

  function titre(page) {
    h("p", "intro-presente", t("jeu.intro.presente"), page);
    const nom = h("h1", "intro-nom", undefined, page);
    nom.appendChild(logoOrbit("intro-logo", ""));
    h("span", undefined, t("jeu.intro.nom"), nom);
    h("p", "intro-accroche", t("jeu.intro.accroche"), page);
    const atouts = h("ul", "intro-atouts", undefined, page);
    ["equipe", "ia"].forEach((a) => h("li", a, t("jeu.intro.atout." + a), atouts));
    const actions = h("div", "intro-actions", undefined, page);
    if (ouvert.reprendre) {
      suite(actions, t("jeu.intro.reprendre"), entrer);
      h("button", "intro-lien", t("bouton.nouvelle"), actions).addEventListener("click", () => {
        if (ouvert.nouvelle()) { ouvert.reprendre = false; aller("vera"); }
      });
    } else {
      suite(actions, t("jeu.intro.commencer"), () => aller("vera"));
    }
    // La fiche de l'animateur, dans un autre onglet (la partie reste en place).
    const fiche = h("a", "intro-animateur", t("anim.lien"), page);
    fiche.href = "animateur.html?langue=" + document.documentElement.lang;
    fiche.target = "_blank";
    fiche.rel = "opener";
  }

  // --- 2. L'invitation de Vera --------------------------------------------------------------------

  function vera(page) {
    const ceTour = tour;
    h("h2", "intro-titre", t2("jeu.intro.vera.titre", { studio: t("studio.nom") }), page);
    const deux = h("div", "intro-deux", undefined, page);
    // La tablette, posée sur la table : le jeu final se joue tout seul.
    const vue = h("figure", "intro-tablette", undefined, deux);
    const cadre = h("div", "intro-dalle", undefined, vue);
    const toile = h("canvas", undefined, undefined, cadre);
    toile.width = 640; toile.height = 400;
    toile.setAttribute("role", "img");
    toile.setAttribute("aria-label", t("studio.projet"));
    cadre.appendChild(logoStarSquadron(t("jeu.video.ligne1"), t("jeu.video.ligne2")));
    h("figcaption", undefined, t("jeu.intro.vera.image"), vue);
    // Un seul vaisseau et pas de SpaceTron : l'image donne envie sans souffler les choix du cycle 1.
    const arty = (liste, k) => S.visuels[liste][k].replace("{etape}", "retouche").replace("{p}", "a");
    Festival.jouerTout(toile, {
      vaisseaux: [arty("vaisseaux", 1)], aliens: [0, 1, 2].map((k) => arty("aliens", k)), etoiles: true, explosions: true, score: true
    }, () => ceTour === tour);
    const lettre = h("div", "intro-papier intro-lettre", undefined, deux);
    lettre.dataset.theme = "clair";
    const entete = h("div", "intro-lettre-entete", undefined, lettre);
    portrait("vera", "intro-photo", entete);
    const qui = h("p", undefined, undefined, entete);
    h("strong", undefined, t("nom.vera"), qui);
    h("span", undefined, t("jeu.intro.vera.qui"), qui);
    const texte = h("blockquote", undefined, undefined, lettre);
    ["1", "2"].forEach((k) => h("p", undefined, t("jeu.intro.vera.texte." + k), texte));
    pied(page, t("jeu.intro.vera.suite"));
  }

  // --- 3. L'équipe ----------------------------------------------------------------------------------

  function equipe(page) {
    h("h2", "intro-titre", t("jeu.intro.equipe.titre"), page);
    h("p", "intro-sous", t("jeu.intro.equipe.question"), page);
    const badges = h("div", "intro-badges", undefined, page);
    S.roles.forEach((role) => {
      const b = h("article", "intro-papier intro-badge", undefined, badges);
      b.dataset.theme = "clair";
      portrait(S.equipe[role], "intro-badge-portrait", b);
      h("h3", undefined, t("role." + role), b);
      h("p", "intro-badge-nom", t("nom." + S.equipe[role]), b);
      h("p", undefined, t("jeu.intro.equipe." + role), b);
    });
    const agents = h("p", "intro-agents", undefined, page);
    portrait("pix", "", agents); portrait("scan", "", agents);
    h("span", undefined, t("jeu.intro.equipe.agents"), agents);
    pied(page, t("jeu.intro.equipe.suite"));
  }

  // --- 4. La première mission -------------------------------------------------------------------------

  function mission(page) {
    h("h2", "intro-titre", t("jeu.intro.mission.titre"), page);
    const feuille = h("div", "intro-papier intro-mission-feuille", undefined, page);
    feuille.dataset.theme = "clair";
    const vue = h("figure", undefined, undefined, feuille);
    const img = h("img", undefined, undefined, vue);
    img.src = "../../assets/builds/mvp.png";
    img.alt = t("jeu.depart.mvp.alt");
    h("figcaption", undefined, t("jeu.depart.mvp"), vue);
    const texte = h("div", undefined, undefined, feuille);
    // GDD 0.93 : le petit prototype de Max (un triangle qui tire sur un carré), qui a fait sélectionner l'équipe.
    // C'est pourquoi le vaisseau, ses contrôles et les collisions coûtent peu : on part de lui.
    const proto = h("div", "intro-proto", undefined, texte);
    const photo = h("figure", "intro-proto-photo", undefined, proto);
    const ecran = h("div", "intro-proto-ecran", undefined, photo);
    ecran.setAttribute("aria-hidden", "true");
    ["carre", "missile", "triangle"].forEach((k) => h("span", "intro-proto-" + k, undefined, ecran));
    h("figcaption", undefined, t2("jeu.intro.proto.legende", { nom: t("nom." + S.equipe.programmeur) }), photo);
    h("p", undefined, t2("jeu.intro.proto.texte", { nom: t("nom.vera") }), proto);
    h("h3", undefined, t("jeu.intro.mission.sous"), texte);
    h("p", undefined, t("jeu.intro.mission.texte"), texte);
    h("p", "intro-duree", t2("jeu.intro.mission.duree", { min: S.regles.chrono[1] }), texte);
    pied(page, t("jeu.intro.mission.suite"), entrer);
  }

  // --- La fin de la partie (retour 133) -----------------------------------------------------------------
  // Le miroir de l'écran-titre : la même table, le même nom, et un merci. Puis rejouer, ou revoir.
  function fin(page) {
    const o = ouvert;
    h("p", "intro-presente", t("jeu.epilogue.etiquette"), page);
    const nom = h("h1", "intro-nom", undefined, page);
    nom.appendChild(logoOrbit("intro-logo", ""));
    h("span", undefined, t("jeu.intro.nom"), nom);
    h("p", "intro-accroche", t("jeu.epilogue.merci"), page);
    // Retour 145 : page allégée, plus de mot de Vera ni de panier (le débrief les compte déjà).
    // Les noms des joueurs (en mémoire seulement, jamais sauvegardés) : le générique de la partie.
    if (o.noms && o.noms.length) h("p", "intro-generique", t2("jeu.epilogue.equipe", { noms: o.noms.join(" · ") }), page);
    const actions = h("div", "intro-actions", undefined, page);
    suite(actions, t("jeu.epilogue.rejouer"), () => {
      if (o.nouvelle()) { o.reprendre = false; aller("vera"); }
    });
    // GDD 1.22 : rejouer à chaque version de sa partie, du MVP à la dernière.
    if (o.versions) h("button", "intro-lien", "▶ " + t2("versions.bouton", { n: o.versions.n }), actions).addEventListener("click", o.versions.ouvrir);
    const revoir = (action) => () => { fermer(); action(); };
    h("button", "intro-lien", "← " + t("jeu.epilogue.debrief"), actions).addEventListener("click", revoir(o.debrief));
    h("button", "intro-lien", t("jeu.fin.voir"), actions).addEventListener("click", revoir(o.plateau));
    // GDD 1.19 : pendant la bêta, l'avis des joueurs (js/avis-beta.js).
    h("button", "intro-lien intro-avis", "✎ " + t("beta.avis.bouton"), actions).addEventListener("click", () => AvisBeta.ouvrir());
    const liens = h("p", "intro-liens", undefined, page);
    [["credits.html?langue=" + document.documentElement.lang, t("jeu.epilogue.credits")],
     [t("jeu.epilogue.helioso.lien"), t("jeu.epilogue.helioso")]].forEach(([href, texte]) => {
      const a = h("a", "intro-animateur", texte, liens);
      a.href = href; a.target = "_blank"; a.rel = "noopener";
    });
  }

  window.Intro = { init, ouvrir, rafraichir, estOuverte: () => !!ouvert };
})();
