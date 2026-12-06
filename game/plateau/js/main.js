// Le démarrage de la démo : langue, thème, son, puis le dessin de l'état « vitrine ».

(function () {
  const S = window.SCENARIO;
  const MEMOIRE = "helioso-orbit-plateau";

  // --- Préférences gardées en local (thème, son, langue) ---
  // Le son (signaux et voix de K6) est activé par défaut dans la démo (30 nov. 2026).
  // (« audio » remplace l'ancienne préférence « son », qui était coupée par défaut.)
  const prefs = Object.assign({ theme: "clair", audio: true, langue: "fr" },
    JSON.parse(localStorage.getItem(MEMOIRE) || "{}"));
  // Raccourci de test : index.html?theme=sombre ou ?langue=en
  const url = new URLSearchParams(location.search);
  if (url.get("theme")) prefs.theme = url.get("theme");
  if (url.get("langue")) prefs.langue = url.get("langue");
  // L'apparence de K6 (choisie le 30 nov. 2026) : le robot à visière ;
  // index.html?k6=classique (le K6 de SpacePlan, avec son antenne) ou ?k6=prof (avec le chapeau), pour comparer.
  const K6 = { visiere: "k6-visiere-tete.png", classique: "k6-classique-tete.png", prof: "k6-maitre-tete.png" };
  const k6 = K6[url.get("k6")] ? url.get("k6") : "visiere";
  const imageK6 = document.getElementById("guide-k6");
  imageK6.src = "../../assets/personnages/" + K6[k6];
  imageK6.closest(".guide").dataset.k6 = k6;

  // Le montage de la démo : la démo complète (par défaut) ou la démo courte (index.html?demo=courte).
  const montage = url.get("demo") === "courte" ? "courte" : null;
  if (montage) document.body.classList.add("demo-" + montage);

  function sauver() { localStorage.setItem(MEMOIRE, JSON.stringify(prefs)); }

  // --- Les textes : une clé, une version par langue ---
  // Dans la démo courte, une clé suivie de « .courte » remplace la phrase de la démo complète, si elle existe.
  function t(cle) {
    if (montage) {
      const court = (S.textes[prefs.langue] || {})[cle + "." + montage] ?? S.textes.fr[cle + "." + montage];
      if (court !== undefined) return court;
    }
    const txt = (S.textes[prefs.langue] || {})[cle];
    if (txt !== undefined) return txt;
    const fr = S.textes.fr[cle];
    return fr !== undefined ? fr : "";
  }

  // Les textes de la page HTML : attribut data-texte="cle" (et data-titre pour les infobulles).
  function traduirePage() {
    document.documentElement.lang = prefs.langue;
    document.title = `${t("jeu.titre")} · ${t("jeu.scenario")}`;
    document.querySelectorAll("[data-texte]").forEach((e) => (e.textContent = t(e.dataset.texte)));
    document.querySelectorAll("[data-titre]").forEach((e) => {
      e.title = t(e.dataset.titre);
      e.setAttribute("aria-label", e.title);
    });
  }

  function appliquerTheme() {
    document.documentElement.dataset.theme = prefs.theme;
    const b = document.getElementById("bouton-theme");
    // Le bouton annonce le thème vers lequel on bascule.
    const cle = prefs.theme === "clair" ? "bouton.theme.sombre" : "bouton.theme.clair";
    b.title = t(cle);
    b.setAttribute("aria-label", b.title);
    b.dataset.etat = prefs.theme;
  }

  function appliquerSon() {
    const b = document.getElementById("bouton-son");
    b.dataset.etat = prefs.audio ? "on" : "off";
    b.title = t(prefs.audio ? "bouton.son.on" : "bouton.son.off");
    Sons.activer(prefs.audio);
    b.setAttribute("aria-label", b.title);
  }

  // --- Dessiner l'état de départ ---
  // Par défaut : le début de la démo (cycle 0, js/script-demo.js).
  // index.html?etat=vitrine : un plateau en pleine partie (cycle 1, Build), pratique pour le banc d'essai.
  const modeVitrine = url.get("etat") === "vitrine" || !window.DEMO_SCRIPT;
  function dessiner() {
    // Une copie fraîche : les pioches et le lecteur la font évoluer pendant la démo.
    const V = JSON.parse(JSON.stringify(modeVitrine ? window.VITRINE : window.DEMO_SCRIPT.depart));
    Plateau.init(document.getElementById("plateau"), S, t);
    // Le Backlog est fermé au départ de la démo ; la vitrine (banc d'essai) le montre ouvert.
    Plateau.basculerZones(modeVitrine);
    TableauDeBord.init(document.getElementById("tableau"), S, t);

    // Les pioches : on mélange, puis on donne une vraie carte à chaque carte Qualité de la vitrine.
    Pioches.init({
      scenario: S, traduire: t, etat: V,
      cadre: document.querySelector(".plateau-cadre"), couche: document.getElementById("couche-cartes")
    });
    Aiguillage.init({ scenario: S, traduire: t, couche: document.getElementById("couche-cartes") });
    FicheTicket.init({ traduire: t });
    AnnonceCycle.init({ traduire: t });
    // La build jouable de Star Squadron, proposée à la fin des cycles (js/build-jouable.js).
    BuildJouable.init({ traduire: t, langue: () => prefs.langue });
    // Les 3 leçons de la démo : le schéma du goulot (toutes ses cases éteintes au départ) et sa version sur l'accueil.
    Lecons.init({ traduire: t });
    // Les cartes Feedback de la file sont de vraies cartes : on les retire de la pioche.
    V.fileFeedback.forEach((id) => Pioches.tirerSilencieux("feedback", null, id));
    V.files["feedback-backlog"] = V.fileFeedback.length;
    Plateau.poserIdees(V.idees, V.ideesCachees.length);
    Plateau.poserBacklog(V.backlog);
    V.tickets.forEach((v) => {
      v.cartesTest = (v.cartesTest || []).map((etatCarte) =>
        etatCarte === "cachee"
          ? { id: Pioches.tirerSilencieux("test"), revelee: false }
          : { id: Pioches.tirerSilencieux("test", etatCarte), revelee: true });
    });

    Plateau.illuminerStation(V.stationActive);
    for (const id in V.files) Plateau.remplirFile(id, V.files[id]);
    // Les heures utilisées se comptent à partir des jetons posés : le pilotage,
    // les stations et le tableau de bord disent toujours la même chose.
    const heuresUtilisees = {};
    S.roles.forEach((r) => (heuresUtilisees[r] = 0));
    for (const st in V.heuresPosees) V.heuresPosees[st].forEach((r) => heuresUtilisees[r]++);
    for (const role in heuresUtilisees) Plateau.utiliserHeures(role, heuresUtilisees[role]);
    for (const st in V.heuresPosees) Plateau.poserHeures(st, V.heuresPosees[st]);

    const parStation = {};
    V.tickets.forEach((v) => {
      const i = (parStation[v.station] = (parStation[v.station] || 0) + 1) - 1;
      Plateau.poserTicket(v, i);
    });
    for (const id in V.agents) {
      Plateau.activerAgent(id, V.agents[id].actif);
      Plateau.afficherBulle(id, V.agents[id].bulle);
    }

    TableauDeBord.afficherTemps(document.getElementById("temps"), V.cycle, V.temps);
    // K6, le maître de jeu, explique le temps en cours.
    document.getElementById("guide-texte").textContent = t(V.guide || "guide." + V.temps);
    // Ce que la démo cache au départ (les parties apparaissent au fil du script).
    document.querySelectorAll(".projecteur, .avec-projecteur").forEach((e) => e.classList.remove("projecteur", "avec-projecteur"));
    document.querySelectorAll("[data-partie]").forEach((e) => {
      e.classList.remove("apparait");
      e.classList.toggle("partie-cachee", (V.cache || []).includes(e.dataset.partie));
    });
    // Le logo d'Helioso Orbit : dans l'en-tête, et en plus grand sur la carte d'accueil.
    document.getElementById("marque-logo").replaceChildren(logoOrbit("logo-orbit-petit"));
    const visuel = document.getElementById("accueil-visuel");
    if (visuel) visuel.replaceChildren(logoOrbit("logo-orbit-accueil", t("jeu.titre")));
    // Le schéma du cycle (les six temps apparaissent quand K6 les présente).
    SchemaCycle.dessiner(document.getElementById("schema-cycle"), S, t);
    // La carte d'accueil, le schéma du cycle et celui des leçons ne servent qu'à la démo (pas dans la vitrine ni le banc d'essai).
    if (modeVitrine || url.get("banc") === "1") document.querySelectorAll('[data-partie="accueil"], [data-partie="schema-cycle"], [data-partie="lecons"]').forEach((e) => e.classList.add("partie-cachee"));
    // Au départ, K6 est sous le projecteur : c'est lui qu'on regarde en premier.
    if (V.projecteur === "k6") document.querySelector(".guide").classList.add("projecteur");
    TableauDeBord.afficherGamers(V.gamers);
    TableauDeBord.afficherNote(V.note);
    TableauDeBord.afficherScore(V.score);
    TableauDeBord.afficherHeures(Plateau.jetons());
    TableauDeBord.afficherTokens(V.tokensRestants);
    TableauDeBord.afficherMvp(V.mvp);
    TableauDeBord.afficherPubliees(V.publiees, V.signalees);
    TableauDeBord.afficherBoucles(V.bouclesFaites, V.cycle);

    Actions.init({ scenario: S, traduire: t, etat: V });
    // Le banc d'essai de l'étape 2 : un bouton par brique animée.
    // Le banc d'essai : avec la vitrine, ou sur demande (index.html?banc=1). La démo reste propre.
    document.body.classList.toggle("mode-banc", modeVitrine || url.get("banc") === "1");
    if (modeVitrine || url.get("banc") === "1") Banc.init({ scenario: S, traduire: t, etat: V, cadre: document.querySelector(".plateau-cadre") });
    // Le lecteur de la démo et sa barre de lecture.
    // (Dans la vitrine, la barre de lecture est inactive.)
    if (!modeVitrine) Lecteur.init({ scenario: S, traduire: t, etat: V, montage });
    else document.querySelectorAll(".lecture-controles button, .lecture-controles input").forEach((b) => (b.disabled = true));
    // Pour les essais : index.html?lire=1 lance la démo tout de suite.
    if (!modeVitrine && url.get("lire") === "1" && !dessiner.dejaLance) { dessiner.dejaLance = true; Lecteur.lire(); }
    // Pour les essais : index.html?moment=33 va directement au moment 33 et le joue.
    if (!modeVitrine && url.get("moment") && !dessiner.dejaLance) { dessiner.dejaLance = true; Lecteur.allerAuMoment(+url.get("moment")); }
  }

  function toutAfficher() {
    traduirePage();
    appliquerTheme();
    appliquerSon();
    dessiner();
  }

  // Le glossaire : tout le vocabulaire du jeu, pendant la démo comme pendant le jeu.
  Glossaire.init({ scenario: S, traduire: t });
  document.getElementById("bouton-glossaire").addEventListener("click", () => Glossaire.ouvrir());

  document.getElementById("bouton-theme").addEventListener("click", () => {
    prefs.theme = prefs.theme === "clair" ? "sombre" : "clair";
    sauver();
    appliquerTheme();
  });
  document.getElementById("bouton-son").addEventListener("click", () => {
    prefs.audio = !prefs.audio;
    sauver();
    appliquerSon();
  });
  document.getElementById("bouton-langue").addEventListener("click", () => {
    prefs.langue = prefs.langue === "fr" ? "en" : "fr";
    sauver();
    toutAfficher();
  });

  // Pour le banc d'essai (bouton « Remettre le plateau ») et, plus tard, le lecteur de la démo.
  // montrer : fait apparaître des parties cachées du plateau, en fondu.
  function montrer(parties) {
    [].concat(parties).forEach((p) => document.querySelectorAll(`[data-partie="${p}"]`).forEach((e) => {
      if (!e.classList.contains("partie-cachee")) return;
      e.classList.remove("partie-cachee");
      e.classList.add("apparait");
      e.addEventListener("animationend", () => e.classList.remove("apparait"), { once: true });
    }));
  }
  window.Demo = { redessiner: dessiner, montrer };

  toutAfficher();
})();
