// Le tableau de bord du studio (à droite du plateau) et le bandeau du temps en cours.
// Comme le plateau, il ne sait pas d'où viennent les chiffres.

(function () {
  let S, t, racine;

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }

  function bloc(titre, classe, parent) {
    const b = h("section", "bloc " + (classe || ""), undefined, parent || racine);
    h("h3", "bloc-titre", titre, b);
    return b;
  }

  function init(element, scenario, traduire) {
    racine = element;
    S = scenario;
    t = traduire;
    racine.innerHTML = "";

    // Le studio (en petit), puis le jeu vidéo qu'il développe (en grand), avec son MVP.
    const entete = h("header", "tableau-entete", undefined, racine);
    h("span", "tableau-studio", t("studio.nom"), entete);

    const jeu = h("section", "bloc bloc-jeu", undefined, racine);
    jeu.appendChild(window.logoStarSquadron(t("jeu.video.ligne1"), t("jeu.video.ligne2")));
    const mvp = h("div", "bloc-mvp", undefined, jeu);
    mvp.id = "bloc-mvp";
    h("div", "mvp-texte", "", mvp).id = "texte-mvp";
    // Retour 122 : rejouer à la version en ligne à tout moment (le jeu le montre une fois une version publiée).
    const jouer = h("button", "bouton bouton-texte bloc-jouer", t("tableau.jouer"), jeu);
    jouer.id = "jouer-version";
    jouer.hidden = true;
    // GDD 1.22 : les versions d'avant (js/versions.js), dès qu'il y en a deux.
    const versions = h("button", "bouton bouton-texte bloc-jouer", undefined, jeu);
    versions.id = "mes-versions";
    versions.hidden = true;

    // Les fonctionnalités live : celles qui sont publiées dans le jeu.
    const live = bloc(t("tableau.live"), "bloc-live");
    h("div", "publiees-liste", "", live).id = "liste-publiees";
    h("div", "bloc-aide", "", live).id = "aide-publiees";
    const objectif = h("div", "objectif-demo", "", live);   // le cycle de la démo de Vera (GDD 0.71), seulement dans le jeu
    objectif.id = "objectif-demo";
    objectif.hidden = true;

    // Gamers et score côte à côte : le score = gamers × note.
    const rangee = h("div", "rangee", undefined, racine);
    const gamers = bloc(t("tableau.gamers"), "bloc-gamers", rangee);
    h("div", "grand-chiffre", "0", gamers).id = "valeur-gamers";

    const score = bloc(t("tableau.score"), "bloc-score", rangee);
    h("div", "grand-chiffre score", "0", score).id = "valeur-score";
    h("div", "bloc-aide", t("tableau.score.aide"), score);

    const note = bloc(t("tableau.note"), "bloc-note");
    const ligne = h("div", "note-ligne", undefined, note);
    const etoiles = h("div", "note-etoiles", undefined, ligne);
    etoiles.id = "note-etoiles";
    for (let i = 0; i < 5; i++) {
      const e = h("span", "note-etoile", undefined, etoiles);
      h("span", "note-etoile-pleine", undefined, e);
    }
    h("div", "note-valeur", "3", ligne).id = "valeur-note";
    const aideNote = h("div", "bloc-aide", t("tableau.note.pasEncore"), note);
    aideNote.id = "note-aide";
    aideNote.hidden = true;


    // Les heures de l'équipe : 4 jetons par personne et par cycle, tous égaux (GDD 0.23).
    const heures = bloc(t("tableau.heures"), "bloc-heures");
    S.roles.forEach((role) => {
      const ligne = h("div", "heures-ligne", undefined, heures);
      ligne.dataset.role = role;
      if (S.portraitsRoles && S.portraitsRoles[role]) {
        const img = h("img", "heures-visage pixel", undefined, ligne);
        img.src = "../../assets/personnages/" + S.portraitsRoles[role];
        img.alt = "";
      }
      h("span", "badge-role-html", t("role." + role + ".court"), ligne);
      const qui = h("span", "heures-role", t("role." + role), ligne);
      if (S.equipe && S.equipe[role]) h("small", "heures-personne", t("nom." + S.equipe[role]), qui);
      const jetons = h("span", "heures-jetons", undefined, ligne);
      for (let i = 0; i < S.heuresParRole; i++) h("span", "heure", undefined, jetons);
    });
    h("div", "bloc-aide", "", heures).id = "valeur-heures";

    const tokens = bloc(t("tableau.tokens"), "bloc-tokens");
    tokens.dataset.partie = "tokens";          // la cible du projecteur de la démo
    const grille = h("div", "tokens-grille", undefined, tokens);
    grille.id = "tokens-grille";
    for (let i = 0; i < S.tokensIA; i++) h("span", "token", undefined, grille);
    h("div", "bloc-aide", "", tokens).id = "valeur-tokens";

    // Les cycles s'affichent dans la barre du haut, bien en vue (un anneau s'allume à chaque cycle terminé).
    const boucles = document.getElementById("boucles-entete");
    boucles.innerHTML = "";
    h("span", "boucles-titre", t("tableau.boucles"), boucles);
    const anneaux = h("div", "anneaux", undefined, boucles);
    anneaux.id = "anneaux";
    S.cycles.forEach((c) => {
      const a = h("div", "anneau", undefined, anneaux);
      h("span", "anneau-rond", undefined, a);
      h("span", "anneau-nom", String(c), a);
    });
    const fest = h("div", "anneau festival", undefined, anneaux);
    h("span", "anneau-rond", "★", fest);
    h("span", "anneau-nom", t("tableau.festival"), fest);
  }

  function formater(n) {
    return Math.round(n).toLocaleString(document.documentElement.lang || "fr");
  }

  function afficherGamers(n) { document.getElementById("valeur-gamers").textContent = formater(n); }
  function afficherScore(n) { document.getElementById("valeur-score").textContent = formater(n); }

  // GDD 0.49 : un jeu qui n'a pas encore de MVP n'a pas de note (0 / 5, étoiles vides) ; elle apparaît avec le MVP.
  // affichee : false pour la cacher (par défaut, on l'affiche : la démo ne change pas).
  function afficherNote(note, affichee) {
    const sans = affichee === false;
    if (sans) note = 0;
    const aide = document.getElementById("note-aide");
    if (aide) aide.hidden = !sans;
    document.getElementById("valeur-note").textContent =
      note.toLocaleString(document.documentElement.lang || "fr", { maximumFractionDigits: 2 });
    document.querySelectorAll("#note-etoiles .note-etoile-pleine").forEach((e, i) => {
      const remplissage = Math.max(0, Math.min(1, note - i));
      e.style.width = remplissage * 100 + "%";
    });
  }

  // total : le budget de la partie (GDD 0.73 : au cycle 5, Vera offre des tokens pour le polish et ARTY) ; la grille gagne alors des cases.
  // engages (retour 108) : les tokens confiés à PIX et ARTY au Planning, pas encore dépensés ; ils brillent.
  function afficherTokens(restants, total, engages) {
    total = total || S.tokensIA;
    engages = Math.min(engages || 0, restants);
    const grille = document.getElementById("tokens-grille");
    while (grille.children.length < total) h("span", "token", undefined, grille);
    document.querySelectorAll("#tokens-grille .token").forEach((e, i) => {
      e.classList.toggle("depense", i >= restants);
      e.classList.toggle("engage", i < restants && i >= restants - engages);
    });
    // Retour du 13 déc. : un budget épuisé doit se voir (sinon, SCAN grisé passe pour un bug).
    const bloc = grille.closest(".bloc-tokens");
    bloc.classList.toggle("vide", restants <= 0);
    bloc.classList.toggle("bientot", restants > 0 && restants <= 3);
    document.getElementById("valeur-tokens").textContent = restants <= 0 ? t("tableau.tokens.vide") :
      engages ? t("tableau.tokens.engages").replace("{e}", engages).replace("{r}", restants - engages) :
      t("tableau.tokens.aide").replace("{n}", restants).replace("{total}", total);
  }

  // jetons : { chef: { pris: [false, false, true, true] }, … } (Plateau.jetons())
  function afficherHeures(jetons) {
    let reste = 0;
    S.roles.forEach((role) => {
      const j = jetons[role] || { pris: [] };
      // Autant de cases que de jetons ce cycle (5 au cycle 1 du jeu, GDD 0.40).
      const cases = document.querySelector(`.heures-ligne[data-role="${role}"] .heures-jetons`);
      if (cases && j.pris.length && cases.children.length !== j.pris.length) {
        cases.innerHTML = "";
        j.pris.forEach(() => h("span", "heure", undefined, cases));
      }
      document.querySelectorAll(`.heures-ligne[data-role="${role}"] .heure`).forEach((e, i) => {
        e.classList.toggle("depensee", !!j.pris[i]);
        if (!j.pris[i]) reste++;
      });
    });
    let total = 0;
    S.roles.forEach((r) => (total += ((jetons[r] || {}).pris || []).length));
    document.getElementById("valeur-heures").textContent =
      t("tableau.heures.aide").replace("{n}", reste).replace("{total}", total);
  }

  // Les fonctionnalités publiées de Star Squadron (leurs numéros).
  // signalees : { F06: "bug" } : une fonctionnalité live qui a un ticket correctif en route (la grande boucle).
  // gardees (le jeu) : les fonctionnalités finies que l'équipe n'a pas publiées (feature flag), en pointillés.
  function afficherPubliees(liste, signalees, gardees, total, eteintes) {
    const l = document.getElementById("liste-publiees");
    l.innerHTML = "";
    liste.forEach((f) => {
      const marque = signalees && signalees[f];
      const p = h("span", "puce-publiee" + (marque ? " signalee" : ""), f, l);
      p.title = marque ? t("tableau.signale." + marque).replace("{f}", f + " · " + t("f." + f)) : t("f." + f);
      if (marque) h("span", "puce-marque", "!", p);
    });
    // GDD 1.7 : une fonctionnalité éteinte (son correctif retenu sur Off) : en ligne, mais les gamers ne la voient plus.
    (eteintes || []).forEach((f) => {
      const p = h("span", "puce-publiee eteinte", f, l);
      p.title = t("tableau.eteinte").replace("{f}", f + " · " + t("f." + f));
    });
    (gardees || []).forEach((id) => {
      const f = id.split("-")[0];
      if ((eteintes || []).includes(f)) return;   // déjà là, éteinte
      const p = h("span", "puce-publiee gardee", f, l);
      p.title = t("tableau.gardee").replace("{f}", f + " · " + t("f." + f));
    });
    document.getElementById("aide-publiees").textContent =
      t("tableau.live.aide").replace("{n}", liste.length).replace("{total}", total || Object.keys(S.fonctionnalites).length);
  }

  // L'objectif des investisseurs au cycle 4 (GDD 0.71) : « Démo de Vera : 9 / 12 ». c : Moteur.contenuDemo(), ou null.
  function afficherObjectif(c) {
    const e = document.getElementById("objectif-demo");
    e.hidden = !c;
    if (!c) return;
    const atteint = c.n >= c.vise && !c.crashs.length;
    e.classList.toggle("atteint", atteint);
    e.innerHTML = "";
    h("span", "objectif-nom", t("tableau.demo"), e);
    h("strong", "objectif-compte", (atteint ? "✓ " : "") + c.n + " / " + c.vise, e);
    if (c.crashs.length) h("span", "objectif-crash", t("tableau.demo.crash").replace("{liste}", c.crashs.join(", ")), e);
    e.title = t("tableau.demo.aide").replace("{vise}", c.vise);
  }

  // versions : le nombre de versions publiées. Dès la 2e, le texte ne parle plus du MVP mais de la dernière version.
  function afficherMvp(publie, versions) {
    document.getElementById("bloc-mvp").classList.toggle("publie", publie);
    const texte = !publie ? t("tableau.mvp.non")
      : (versions || 0) >= 2 ? t("tableau.mvp.version").replace("{n}", versions)
      : t("tableau.mvp.oui");
    document.getElementById("texte-mvp").textContent = texte;
  }

  function afficherBoucles(faites, enCours) {
    document.querySelectorAll("#anneaux .anneau").forEach((a, i) => {
      // Le rond du festival (★), le dernier : il s'allume quand la partie est finie, après le dernier cycle (GDD 0.77).
      a.classList.toggle("allume", i < S.cycles.length ? i < faites : faites >= S.cycles.length && enCours === null);
      a.classList.toggle("en-cours", i === S.cycles.indexOf(enCours));
    });
  }

  // Le bandeau du haut : le cycle, et le temps en cours en grand.
  function afficherTemps(element, cycle, tempsActif) {
    element.innerHTML = "";
    const cyc = h("div", "temps-cycle", undefined, element);
    h("span", "temps-cycle-num", t("tableau.cycle").replace("{n}", cycle), cyc);
    const titre = t("cycle." + cycle + ".titre");
    if (titre) h("span", "temps-cycle-titre", titre, cyc);

    h("div", "temps-grand", t("temps." + tempsActif), element);

    const frise = h("ol", "temps-frise", undefined, element);
    const iActif = S.temps.indexOf(tempsActif);
    S.temps.forEach((tp, i) => {
      const li = h("li", i < iActif ? "fait" : i === iActif ? "actif" : "", t("temps." + tp), frise);
      li.dataset.temps = tp;
    });
  }

  window.TableauDeBord = {
    init, afficherGamers, afficherScore, afficherNote, afficherTokens, afficherHeures,
    afficherMvp, afficherPubliees, afficherObjectif, afficherBoucles, afficherTemps
  };
})();
