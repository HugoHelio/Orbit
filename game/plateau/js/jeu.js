// L'écran du jeu (spécification : docs/jeu/spec-jeu-n1.md).
// Trois couches : le moteur de règles (js/moteur.js) décide de ce qui est possible et tient l'état de la partie ;
// cet écran le montre sur le plateau de la démo (js/plateau.js, js/animations.js) et propose les actions
// du temps en cours dans un panneau (js/panneau-jeu.js). K6 guide l'équipe : tuteur au cycle 1, discret ensuite.
//
// Après chaque action : les animations prêtes se jouent (jeton qui vole, effort qui se remplit…),
// puis le plateau est redessiné à partir de l'état du moteur, qui fait toujours foi. La partie est gardée
// en local (localStorage) : on peut fermer la page et reprendre.
// Pour les essais : jeu.html?nouvelle=1 commence une nouvelle partie ; ?graine=42 fixe le hasard.

(function () {
  const S = window.SCENARIO;
  const R = S.regles;
  const MEMOIRE = "helioso-orbit-plateau";   // les préférences (thème, son, langue), communes avec la démo
  const url = new URLSearchParams(location.search);
  // La partie en cours. Une partie d'essai (essais.html, jeu.html?essai=1) a sa propre place : elle n'efface pas la vraie.
  const PARTIE = "helioso-orbit-" + (url.get("essai") ? "essai" : "partie");

  // --- Préférences et textes -----------------------------------------------------------

  const prefs = Object.assign({ theme: "clair", audio: true, langue: "fr" }, JSON.parse(localStorage.getItem(MEMOIRE) || "{}"));
  if (url.get("langue")) prefs.langue = url.get("langue");
  function sauverPrefs() { localStorage.setItem(MEMOIRE, JSON.stringify(prefs)); }

  function t(cle) {
    const txt = (S.textes[prefs.langue] || {})[cle];
    if (txt !== undefined) return txt;
    const fr = S.textes.fr[cle];
    return fr !== undefined ? fr : cle;
  }
  // Un texte avec des trous : t2("jeu.b.coder", { nom: "Max" }).
  function t2(cle, valeurs) {
    let s = t(cle);
    for (const k in valeurs) s = s.split("{" + k + "}").join(valeurs[k]);
    return accorder(s);
  }
  // « 1 effort(s) » devient « 1 effort », « 2 effort(s) » devient « 2 efforts » : chaque « (s) » suit le nombre qui le
  // précède (en français, 0 et 1 sont au singulier ; en anglais, 1 seulement).
  function accorder(texte) {
    let n = 2;
    return texte.replace(/\d+|\(s\)/g, (x) => {
      if (x !== "(s)") { n = +x; return x; }
      return (prefs.langue === "fr" ? n < 2 : n === 1) ? "" : "s";
    });
  }

  function traduirePage() {
    document.documentElement.lang = prefs.langue;
    document.title = `${t("jeu.titre")} · ${t("jeu.scenario")}`;
    document.querySelectorAll("[data-texte]").forEach((e) => (e.textContent = t(e.dataset.texte)));
  }
  function appliquerTheme() {
    document.documentElement.dataset.theme = prefs.theme;
    const b = document.getElementById("bouton-theme");
    b.title = t(prefs.theme === "clair" ? "bouton.theme.sombre" : "bouton.theme.clair");
    b.dataset.etat = prefs.theme;
  }
  function appliquerSon() {
    const b = document.getElementById("bouton-son");
    b.dataset.etat = prefs.audio ? "on" : "off";
    b.title = t(prefs.audio ? "bouton.son.on" : "bouton.son.off");
    Sons.activer(prefs.audio);
  }

  // --- La partie : charger, sauver, recommencer --------------------------------------------

  let etat = null;

  function sauver() { localStorage.setItem(PARTIE, JSON.stringify(etat)); }

  function charger() {
    try {
      const e = JSON.parse(localStorage.getItem(PARTIE) || "null");
      if (e && e.version === 1 && e.scenario === S.id) return e;
    } catch (err) { /* une sauvegarde abîmée : on recommence */ }
    return null;
  }

  function nouvellePartie() {
    const options = { dernierCycle: R.chapitreGratuit };
    if (url.get("graine")) options.graine = +url.get("graine");
    etat = Moteur.nouvellePartie(S, options);
    localStorage.removeItem("orbit.build.records");   // le record de Star Squadron repart de zéro (star-squadron.js)
    // Ce que l'écran garde avec la partie (le moteur l'ignore) : le chrono, le dernier cycle dont le chrono a été lancé,
    // ce que K6 a déjà dit, le choix de la Release.
    etat.ecran = { chrono: dureeChrono(1), chronoEnPause: true, lance: 0, dits: [], desactivees: [] };
    sauver();
  }

  function dureeChrono(cycle) { return 60 * (R.chrono[cycle] || R.chrono.autres); }

  // --- Ce que montre le plateau : l'état du moteur, traduit pour le dessin ----------------

  // Un temps du cycle = une station (GDD 0.30).
  const STATION = { brief: "backlog", planning: "prompt", build: "build", test: "test", release: "release", review: "feedback" };

  function vueTicket(tk, res) {
    return {
      f: tk.id,
      heures: res && res.parTicket[tk.id],
      station: tk.station,
      par: tk.par === "pix" || tk.par === "arty" ? tk.par : "humain",
      retouche: tk.retouche, deuxieme: tk.deuxieme,
      // Un effort corrigé prend la couleur de celui qui l'a refait : PIX ou le responsable (ambre).
      efforts: tk.efforts.map((e) => e.refaitPar || (e.qui === "arty" ? "arty" : e.qui === "pix" && !e.corrigee ? "pix" : "humain")),
      cartesTest: tk.efforts.map((e, i) => ({ e, i })).filter((x) => x.e.carte && !x.e.corrigee)
        .map((x) => ({ id: x.e.carte, revelee: x.e.connue, testee: x.e.verifiee, effort: x.i })),
      carteFun: tk.fun && !tk.fun.corrigee ? { id: tk.fun.carte, revelee: tk.fun.connue } : null
    };
  }

  // Les fonctionnalités que les gamers voient : en ligne et allumées (GDD 1.7 : une fonctionnalité dont on retient le
  // correctif à la Release est éteinte).
  function live() { return Moteur.enLigne(etat); }
  function eteintes() { return Object.keys(etat.fonct).filter((f) => etat.fonct[f].zone === "live" && !Moteur.allumee(etat, f)); }
  function cachees() { return Object.keys(etat.fonct).filter((f) => etat.fonct[f].zone === "cachee"); }
  function ticketsEnRoute() { return Object.values(etat.tickets).filter((tk) => tk.station !== "backlog"); }

  // Ce qui attend une personne : les tickets des agents IA sans specs ni prompt (avant le Build), et les cartes encore cachées
  // sous le travail fini (après le Build : chacune attend SCAN, la code review ou le test de la version).
  function enAttente() {
    const route = ticketsEnRoute();
    const specs = route.filter((tk) => tk.station === "prompt" && !tk.prompt).length;
    const verif = route.filter((tk) => tk.station === "test").reduce((n, tk) =>
      n + tk.efforts.filter((e) => e.carte && !e.connue).length + (tk.fun && !tk.fun.connue ? 1 : 0), 0);
    return { specs, verif };
  }

  // Les zones (Idées et Backlog) : ouvertes au Brief, le Backlog seul au Planning, fermées ensuite.
  function zonesVoulues() {
    if (etat.fini) return false;
    if (etat.temps === "brief") return true;
    if (etat.temps === "planning") return "seul";
    return false;
  }

  // Les heures réservées (retour du 10 déc.) : un ticket confié à un développeur réserve ses heures dès
  // l'assignation (2 heures par effort qui reste à coder), au Planning et au Build. Les règles ne changent pas :
  // les heures se dépensent au Build ; la réserve montre ce qui reste libre au pilotage, pour choisir en connaissance.
  // Les heures libres vont aux tickets dans l'ordre de leur assignation ; celles qui manquent sont des cases vides.
  // sauf : un ticket à laisser de côté (celui dont les heures vont s'envoler vers lui).
  // apres : { role, n, ticket } pour calculer la réserve après une action (n heures dépensées, un effort codé sur ticket).
  function ticketsAReserver(sauf) {
    const ordre = etat.journal.filter((j) => j.a === "assigner" && j.c === etat.cycle).map((j) => j.ticket);
    return Object.values(etat.tickets)
      .filter((tk) => tk.par === "resp" && tk.station === "build" && tk.id !== sauf && !Moteur.fini(tk))
      .sort((a, b) => ordre.lastIndexOf(a.id) - ordre.lastIndexOf(b.id));
  }
  function reservations(sauf, apres) {
    const res = { parTicket: {}, total: {} };
    S.roles.forEach((r) => (res.total[r] = 0));
    if (etat.fini || (etat.temps !== "planning" && etat.temps !== "build")) return res;
    const libres = Object.assign({}, etat.heures);
    if (apres) libres[apres.role] -= apres.n;
    ticketsAReserver(sauf)
      .forEach((tk) => {
        const role = respDe(tk.id);
        const n = (tk.total - tk.efforts.length - (apres && apres.ticket === tk.id ? 1 : 0)) * R.effortHumain;
        const ok = Math.max(0, Math.min(n, libres[role]));
        libres[role] -= ok;
        res.total[role] += ok;
        res.parTicket[tk.id] = Array.from({ length: n }, (_, i) => ({ role, manque: i >= ok }));
      });
    return res;
  }

  // Retour 105 : les heures réservées ne sont qu'un affichage, la règle ne regarde que le total. Une action qui
  // dépense n heures de role (et code un effort de ticket) peut donc prendre des heures dessinées sous d'autres
  // tickets : lesquels, et combien. Le bouton le dit, pour que l'équipe choisisse en connaissance.
  function heuresPrises(role, n, ticket) {
    const avant = reservations(), apres = reservations(null, { role, n, ticket });
    const ok = (r, id) => (r.parTicket[id] || []).filter((h) => !h.manque).length;
    const ids = Object.keys(avant.parTicket).filter((id) => id !== ticket && ok(apres, id) < ok(avant, id));
    return { f: ids.map((id) => Plateau.idBase(id)).join(", "), h: ids.reduce((s, id) => s + ok(avant, id) - ok(apres, id), 0) };
  }
  // Le bouton d'une action qui dépense des heures : s'il prend des heures prévues pour un autre ticket, il le dit
  // (« Sam · 1 h (prend 1 h prévue pour F21) ») et son survol explique que ce ticket en manquera.
  function avecHeuresPrises(b, role, n, ticket) {
    if (b.raison) return b;
    const p = heuresPrises(role, n, ticket);
    if (!p.h) return b;
    const v = { texte: b.texte, f: p.f, h: p.h, nom: NOM(role) };
    return Object.assign(b, {
      texte: t2(ticket ? "jeu.b.heuresPrises.coder" : p.h > 1 ? "jeu.b.heuresPrises.n" : "jeu.b.heuresPrises.un", v),
      titre: t2("jeu.b.heuresPrises.titre", v)
    });
  }

  // Retour 108 : au Planning, les tokens confiés à PIX et ARTY se voient comme engagés avant d'être dépensés.
  function majTokens() {
    TableauDeBord.afficherTokens(etat.tokens, R.tokens + (etat.arty ? R.arty.tokens : 0), Moteur.tokensEngages(etat));
  }

  function dessiner(sansReserve) {
    // Le plateau d'abord : les heures réservées se calculent avec ses fiches (au rechargement d'une partie aussi).
    Plateau.init(document.getElementById("plateau"), S, t);
    const res = reservations(sansReserve);
    Plateau.basculerZones(zonesVoulues());
    TableauDeBord.init(document.getElementById("tableau"), S, t);
    // Le dashboard se lit, on n'y clique pas : son étiquette le dit (la démo n'en a pas besoin).
    const enteteTableau = document.querySelector("#tableau .tableau-entete");
    if (enteteTableau) {
      const e = document.createElement("span");
      e.className = "zone-etiquette";
      e.textContent = t("jeu.zone.dashboard");
      enteteTableau.prepend(e);
    }

    Plateau.poserIdees(etat.idees, cachees().length);
    Plateau.poserPanier((etat.panier || []).length, etat.cycle >= 3);
    Plateau.poserBacklog(etat.backlog);
    Plateau.illuminerStation(etat.fini ? null : STATION[etat.temps]);
    // L'événement du cycle se retourne au lancement du chrono : avant, ni sa carte ni son effet ne se voient.
    const evenementVu = lance() || !chronoActif();
    Plateau.poserEvenement(evenementVu ? etat.evenement : null);
    Plateau.reduireEvenement();      // la petite carte seule (son texte recouvrait « Planning et prompt ») ; tout est au survol

    // Les files d'attente montrent le goulot : ce qui attend une personne (proposition A du 9 déc.).
    // Avant le Build, les tickets de PIX qui attendent leurs specs ; après, les cartes qui attendent leur vérification.
    // Une file n'est jamais « pleine » : ce qui dépasse s'affiche en « +n ».
    const files = enAttente();
    Plateau.remplirFile("prompt-build", files.specs, { calme: true });
    Plateau.remplirFile("build-test", files.verif, { calme: true });
    Plateau.etiqueterFile("prompt-build", t("file.specs"), t("file.specs.aide"));
    Plateau.etiqueterFile("build-test", t("file.verif"), t("file.verif.aide"));
    Plateau.remplirFile("feedback-backlog", etat.fileFeedback.length);
    // La réserve de PIX pour ce cycle : ses efforts faits ou prévus.
    const capPix = evenementVu ? Moteur.regle(etat, "pixCapacite") : Moteur.regleAcquise(etat, "pixCapacite");
    // Retour 125 : au Test, sa case de secours (GDD 0.76), vide tant qu'elle est libre, s'il a du code à vérifier.
    const secoursPix = etat.temps === "test" && Object.values(etat.tickets).some((tk) => tk.efforts.some((e) => e.qui === "pix"))
      ? Moteur.pixSecoursLibre(etat) > 0 : undefined;
    Plateau.reserveAgent("pix", Moteur.pixCharge(etat), capPix,
      t2(secoursPix === undefined ? "pix.reserve.aide" : "pix.reserve.aide.test", { cap: capPix }), secoursPix);
    // La réserve de SCAN : ses tests faits ce cycle.
    const capScan = Moteur.regle(etat, "scanCapacite");
    Plateau.reserveAgent("scan", etat.scanFaits, capScan, t2("scan.reserve.aide", { cap: capScan }));

    // Les heures : celles qui sont posées sur les stations, ou réservées sur un ticket, ont quitté le pilotage.
    const heuresDuCycle = Moteur.heuresDuCycle(etat.cycle);
    Plateau.nombreJetons(heuresDuCycle);
    S.roles.forEach((r) => Plateau.utiliserHeures(r, Math.min(heuresDuCycle, heuresDuCycle - etat.heures[r] + res.total[r])));
    for (const st in etat.heuresPosees) Plateau.poserHeures(st, etat.heuresPosees[st]);

    const parStation = {};
    Plateau.serrerCouloir(ticketsEnRoute().filter((tk) => tk.station === "build" || tk.station === "test").length);
    ticketsEnRoute().forEach((tk) => {
      const i = (parStation[tk.station] = (parStation[tk.station] || 0) + 1) - 1;
      Plateau.poserTicket(vueTicket(tk, res), i);
    });

    // Les agents : PIX travaille au Build, SCAN au Test (dès le cycle 1, GDD 0.40).
    Plateau.activerAgent("pix", etat.temps === "build");
    Plateau.activerAgent("scan", etat.temps === "test");
    document.querySelectorAll('[data-partie="arty"]').forEach((e) => e.classList.toggle("partie-cachee", !etat.arty));
    Plateau.activerAgent("arty", etat.temps === "build" && !!etat.arty);
    // Au cycle 1, le Test est allégé : pas encore de paquet Contrôle Qualité développeurs, ni Événement, ni Feedback.
    document.querySelectorAll(".partie-cachee[data-partie^='pioche-']").forEach((e) => e.classList.remove("partie-cachee"));
    if (etat.cycle < R.paquetDeveloppeursDesLeCycle) {
      ["pioche-humain", "pioche-evenement", "pioche-feedback"].forEach((p) =>
        document.querySelectorAll(`[data-partie="${p}"]`).forEach((e) => e.classList.add("partie-cachee")));
    }
    majPartiesDuPlateau();
    Plateau.majPioche("evenement", Object.keys(R.evenements).filter((c) => +c > etat.cycle).length);
    Plateau.majPioche("feedback", etat.pioches.feedback.length);
    Plateau.majPioche("test", etat.pioches.pix.length);
    Plateau.majPioche("humain", etat.pioches.humain.length);
    Plateau.majPioche("fun", etat.pioches.fun.length);

    // Le message de Vera se lit en grand sur la carte de départ du cycle, pas dans une bulle du plateau
    // (elle était trop petite pour être lue, et prenait la place des Idées).
    Plateau.bulleVera(null);

    // Le tableau de bord et le bandeau du haut.
    TableauDeBord.afficherTemps(document.getElementById("temps"), etat.cycle, etat.temps);
    TableauDeBord.afficherGamers(etat.gamers);
    TableauDeBord.afficherNote(etat.note, noteVisible());
    TableauDeBord.afficherScore(etat.score);
    TableauDeBord.afficherHeures(Plateau.jetons());
    majTokens();
    TableauDeBord.afficherMvp(Moteur.mvp(etat), etat.versions);
    majBoutonJouer();
    majAppelZoneAction();
    const signalees = {};
    live().forEach((f) => { if (etat.fonct[f].signale) signalees[f] = "bug"; });
    TableauDeBord.afficherPubliees(live(), signalees, nonPubliees(), Moteur.nbFonctionnalites(etat), eteintes());
    TableauDeBord.afficherObjectif(Moteur.contenuDemo(etat));
    TableauDeBord.afficherBoucles(etat.historique.length, etat.fini ? null : etat.cycle);

    majZones();
    majPanneau();
    majDepart();
  }

  // --- Agir : le moteur décide, l'écran anime, puis redessine -------------------------------

  let occupe = false;

  async function agir(nom, args) {
    if (occupe) return;
    if (bloque() && nom !== "sonnerie") return;
    // Avant la publication, les problèmes que l'équipe connaît déjà (le moteur retire les tickets publiés).
    if (etat.temps === "release") {
      noteAvant = etat.note;
      connusAvant = {};
      Object.values(etat.tickets).forEach((tk) => (connusAvant[tk.id] = Moteur.problemesConnus(tk)));
    }
    const r = Moteur.agir(etat, nom, args);
    if (!r.ok) {
      avis(t(r.raison));
      return;
    }
    if (nom === "publier") garderVersion();
    await jouerEffets(nom, r.effets);
  }

  async function jouerEffets(nom, effets) {
    occupe = true;
    PanneauJeu.verrouiller(true);
    sauver();
    majPartiesDuPlateau();      // PIX ou une pioche qui arrive au cycle 1 doit être là avant l'animation
    try { await animer(effets); } catch (err) { console.warn("animation", err); }
    dessiner();
    try { await presenterZones(); } catch (err) { console.warn("visite", err); }
    try { await alerteTokens(); } catch (err) { console.warn("tokens", err); }
    PanneauJeu.verrouiller(false);
    occupe = false;
    apresAction(nom, effets);
  }

  // « Tout coder » : chaque développeur code tous les efforts de ses tickets au Build, tant qu'il a les heures.
  // Le moteur applique les actions une à une ; l'écran anime le tout d'un coup. e : l'état sur lequel jouer.
  function codageComplet(e) {
    const effets = [];
    let n = 0;
    Object.values(e.tickets).filter((tk) => tk.par === "resp" && tk.station === "build").forEach((tk) => {
      while (!Moteur.raison(e, "coder", { ticket: tk.id })) {
        const r = Moteur.agir(e, "coder", { ticket: tk.id });
        if (!r.ok) break;
        effets.push(...r.effets);
        n++;
      }
    });
    return { effets, n };
  }

  // Ce que ferait « Tout coder » (sur une copie de la partie) : combien d'efforts, et si tout tient dans les heures.
  function simulerToutCoder() {
    const copie = JSON.parse(JSON.stringify(etat));
    const { n } = codageComplet(copie);
    const restants = Object.values(copie.tickets).filter((tk) => tk.par === "resp" && tk.station === "build" && !Moteur.fini(tk)).length;
    return { n, complet: restants === 0 };
  }

  async function toutCoder() {
    if (occupe || bloque()) return;
    const { effets, n } = codageComplet(etat);
    if (!n) return;
    await jouerEffets("coder", effets);
  }

  // Les animations déjà prêtes dans la démo. Elles ne changent rien à la partie : le redessin qui suit fait foi.
  async function animer(effets) {
    const release = { decouvertes: [], correctifs: [], feedback: [], demoVera: null, demandes: 0, gains: [], bugs: [], tableau: null, publies: [] };
    const peaufinees = [];   // peaufinées sans rien trouver : un seul message, à la fin
    const vols = [];         // les cartes qui volent sous les tickets : l'effort suivant n'attend pas qu'elles arrivent
    for (let k = 0; k < effets.length; k++) {
      const e = effets[k];
      if (e.type === "heures") {
        // Coder au Build : les heures partent du ticket, où elles étaient réservées.
        const suivant = effets[k + 1];
        const code = e.station === "build" && suivant && suivant.type === "effort" && suivant.qui !== "pix" ? suivant.ticket : null;
        for (let i = 0; i < e.n; i++) {
          // Retour 105 : sans heure libre au pilotage, l'heure part d'un ticket où elle était réservée.
          if (code) { if (!(await heureReserveeVers(e.role, code, e.station))) await Anim.envolerHeure(e.role, e.station); }
          else if (!(await Anim.envolerHeure(e.role, e.station))) await heureReserveeVers(e.role, null, e.station);
        }
        TableauDeBord.afficherHeures(Plateau.jetons());
      } else if (e.type === "effort") {
        if (!Plateau.ticket(e.ticket)) continue;
        if (e.qui === "pix") {
          const arreter = Anim.travailler("pix", e.ticket);
          await Anim.pause(550);
          Anim.remplirEffort(e.ticket, "pix");
          arreter();
        } else {
          Anim.remplirEffort(e.ticket, "humain");
          await Anim.pause(250);
        }
        // La carte Qualité vole de sa pioche et se glisse sous l'effort, face cachée.
        if (e.carte) {
          const paquet = e.qui === "pix" ? "test" : "humain";
          vols.push(Pioches.volerDos(paquet, Plateau.elementPioche(paquet), Plateau.elementTicket(e.ticket)));
        }
      } else if (e.type === "carteFun") {
        if (!Plateau.ticket(e.ticket)) continue;
        vols.push(Pioches.volerDos("fun", Plateau.elementPioche("fun"), Plateau.elementTicket(e.ticket)));
      } else if (e.type === "tokens") {
        majTokens();
      } else if (e.type === "temps") {
        await Promise.all(vols.splice(0));   // les cartes en vol arrivent avant le nouveau temps
        // Le titre du temps change tout de suite (PIX se met au travail dès l'entrée du Build).
        TableauDeBord.afficherTemps(document.getElementById("temps"), e.cycle, e.temps);
        await Anim.allumerStation(STATION[e.temps]);
        if (e.temps === "test") await entrerAuTest();
      } else if (e.type === "publier") {
        // Toutes les fonctionnalités publiées partent ensemble vers la Communauté, l'une juste après l'autre (retour 96).
        const lot = [e];
        while (effets[k + 1] && effets[k + 1].type === "publier") lot.push(effets[++k]);
        release.publies.push(...lot);
        await Promise.all(lot.filter((x) => Plateau.ticket(x.ticket)).map((x, i) => Anim.pause(i * 220).then(() => Anim.publierTicket(x.ticket))));
      } else if (e.type === "auBacklog" || e.type === "auxIdees") {
        const zone = e.type === "auBacklog" ? "backlog" : "idees";
        const index = zone === "backlog" ? etat.backlog.length - 1 : etat.idees.length - 1;
        if (Plateau.elementTuile(e.f)) await Anim.volerTuile(e.f, zone, index);
      } else if (e.type === "assigner") {
        if (Plateau.elementTuile(e.ticket)) await Anim.volerTuile(e.ticket, "cycle", 0, e.station);
        if (e.par === "resp") await reserverHeures(e.ticket);
        await prevenirVersionLongue(true);
      } else if (e.type === "serie") {
        // ARTY dessine son premier jet (GDD 0.75) ; l'équipe le regarde ensuite, avec le gros bouton du bas.
        const arreter = Anim.travailler("arty", e.ticket);
        await Anim.pause(1200);
        arreter();
      } else if (e.type === "verifier") {
        await montrerVerification(e);
      } else if (e.type === "version") {
        await montrerTestVersion(e);
      } else if (e.type === "corriger") {
        await montrerCorrection(e);
      } else if (e.type === "rechute") {
        await montrerRechute(e);
      } else if (e.type === "revelerGamers") {
        release.decouvertes.push(e);
      } else if (e.type === "correctifGamers") {
        release.correctifs.push(e);
      } else if (e.type === "feedback") {
        release.feedback.push(e);
      } else if (e.type === "streameuse") {
        release.streameuse = e;
      } else if (e.type === "demoVera") {
        release.demoVera = e;
      } else if (e.type === "note" && e.raison === "feedback") {
        release.demandes++;
        release.gains.push(e);
      } else if (e.type === "note" && e.raison === "finitions") {
        release.finitions = e;
      } else if (e.type === "note" && ["bloquant", "mineur"].includes(e.raison)) {
        release.bugs.push(e);
      } else if (e.type === "peaufinee") {
        if (e.defauts.length) await montrerPeaufinee(e);
        else peaufinees.push(Plateau.nomF(e.ticket));
      } else if (e.type === "tableau") {
        release.tableau = e;
      } else if (e.type === "tri") {
        // Les cartes triées d'un coup (2 par heure) se montrent ensemble (retour 96).
        const lot = [e];
        while (effets[k + 1] && effets[k + 1].type === "tri") lot.push(effets[++k]);
        await montrerTri(lot);
        // GDD 0.86 : une idée pas prévue dans le jeu : l'équipe choisit aussitôt, aux Idées ou au panier.
        for (const x of lot) if (x.issue === "aDecider") await deciderIdee(x.carte);
        // GDD 0.51 : la parole des gamers. La carte Feedback qui signale un défaut dit enfin pourquoi.
        for (const x of lot) {
          for (const p of x.pourquoi || []) {
            await Pioches.montrerCarte({
              id: p.carte, f: x.cible, retourner: true, genre: "probleme", depuis: Plateau.elementPlanete("communaute"), fondContinue: true,
              titre: t2("jeu.ex.pourquoi.titre", { f: x.cible, carte: x.carte }), texte: t("jeu.ex.pourquoi.texte")
            });
          }
        }
      }
    }
    await Promise.all(vols);
    if (peaufinees.length) avis(t2("jeu.avis.peaufinee", { liste: peaufinees.join(", ") }));
    if (release.tableau) await apresRelease(release);
  }

  // GDD 0.64 : peaufiner fait découvrir les problèmes cachés de la fonctionnalité. Leur carte se retourne, c'est réparé.
  async function montrerPeaufinee(e) {
    for (const d of e.defauts) {
      await Pioches.montrerCarte({
        id: d.carte, f: e.f, retourner: true, genre: "ok", depuis: Plateau.elementTicket(e.ticket),
        titre: t2("jeu.ex.peaufinee.titre", { f: e.f, nom: NOM(respDe(e.ticket)) }), texte: t("jeu.ex.peaufinee.texte")
      });
    }
  }

  // Un ticket confié à un développeur arrive au Build : ses heures quittent le pilotage et volent jusqu'à lui.
  async function reserverHeures(id) {
    const liste = reservations().parTicket[id] || [];
    const libres = liste.filter((h) => !h.manque);
    dessiner(id);                    // le ticket est à sa place, sans ses heures
    PanneauJeu.verrouiller(true);
    const O = Plateau.outils;
    let posees = 0;
    await Promise.all(libres.map(async (h, i) => {
      await Anim.pause(i * 170);
      const pris = Plateau.prendreJeton(h.role);
      if (!pris) return;
      TableauDeBord.afficherHeures(Plateau.jetons());
      await Anim.volerJeton(h.role, O.posJetonSoleil(h.role, pris.index), O.posHeureTicket(id, i), 7.5);
      posees++;
      Plateau.majTicket(id, (v) => { v.heures = liste.slice(0, posees).concat(posees === libres.length ? liste.slice(posees) : []); });
    }));
    if (!libres.length) Plateau.majTicket(id, (v) => { v.heures = liste; });
    await Anim.pause(250);
  }

  // Coder un effort : une heure réservée quitte le ticket (ou, à défaut, un autre ticket du même développeur)
  // et se pose sur la station. Les autres tickets cèdent leurs heures du dernier confié au premier, comme le
  // calcul des réservations (retour 105). Renvoie false s'il n'y avait pas d'heure réservée à prendre.
  async function heureReserveeVers(role, f, station) {
    const sur = (id) => {
      const g = Plateau.elementTicket(id);
      const j = g ? [...g.querySelectorAll(`.heure-reservee[data-role="${role}"]:not(.manque)`)] : [];
      return j.length ? { id, index: +j[j.length - 1].dataset.index } : null;
    };
    let pris = f && sur(f);
    if (!pris) {
      for (const tk of ticketsAReserver(f).reverse()) if ((pris = sur(tk.id))) break;
    }
    if (!pris) return false;
    const O = Plateau.outils;
    const depart = O.posHeureTicket(pris.id, pris.index);
    Plateau.majTicket(pris.id, (v) => { v.heures = v.heures.filter((_, i) => i !== pris.index); });
    const posees = Plateau.heuresPosees(station);
    await Anim.volerJeton(role, depart, O.posHeurePosee(station, posees.length), 14);
    Plateau.poserHeures(station, posees.concat({ role, depuis: null }));
    Anim.rejouer(Plateau.elementHeurePosee(station, posees.length), "atterrit");
    return true;
  }

  // --- Les explications : ce qu'on voit, montré en grand (le plateau est petit) ----------------

  // Avant une pop-up : l'écran montre déjà le nouveau temps (plateau, zone d'action, K6), sans qu'on puisse y jouer.
  function rafraichir() {
    dessiner();
    PanneauJeu.verrouiller(true);
    parlerDuTemps();
  }

  // Chaque explication ne vient qu'une fois par partie.
  function dejaVu(cle) {
    etat.ecran.vus = etat.ecran.vus || [];
    if (etat.ecran.vus.includes(cle)) return true;
    etat.ecran.vus.push(cle);
    sauver();
    return false;
  }

  // À l'entrée du Test, la première fois : les cartes cachées sous les tickets, montrées en grand (une carte
  // Contrôle Qualité de PIX, une carte Fun ; au cycle 2, une carte du Contrôle Qualité développeurs), puis la fiche du Test.
  async function entrerAuTest() {
    rafraichir();
    const aTester = ticketsEnRoute().filter((tk) => tk.station === "test");
    const carteDe = (qui) => {
      for (const tk of aTester) {
        const i = tk.efforts.findIndex((x) => x.carte && !x.connue && (qui === "pix" ? x.qui === "pix" : x.qui !== "pix"));
        if (i >= 0) return { carte: tk.efforts[i].carte, ticket: tk.id };
      }
      return null;
    };
    const pix = carteDe("pix"), humain = carteDe("humain");
    const fun = aTester.find((tk) => tk.fun && !tk.fun.connue);
    if (pix && !dejaVu("qualite.test")) await expliquerCarte(pix.carte, pix.ticket, "jeu.ex.qualite.test");
    if (humain && !dejaVu("qualite.humain")) await expliquerCarte(humain.carte, humain.ticket, "jeu.ex.qualite.humain");
    if (fun && !dejaVu("fun")) await expliquerCarte(fun.fun.carte, fun.id, "jeu.ex.fun");
    if (aTester.length && !dejaVu("test")) await ficheTest();
    if (fun) await prevenirVersionLongue(false);
  }

  // GDD 0.60 : à partir de 10 fonctionnalités, tester la version prend 2 heures. On le dit une fois, en grand, dès le
  // Planning (quand la 10e est confiée), pour que l'équipe garde les heures du designer ; sinon, à l'entrée du Test.
  async function prevenirVersionLongue(prevue) {
    const heures = Moteur.heuresTestVersion(etat, prevue);
    if (heures === R.testVersion.heures || dejaVu("version.longue")) return;
    const v = { nom: NOM("designer"), n: Moteur.tailleVersion(etat, prevue), des: R.testVersion.longueDes, h: heures };
    await fiche({
      icone: "!", titre: t2("jeu.ex.versionLongue.titre", v),
      blocs: [{ lignes: [{ image: "sam-portrait.png", titre: t2("jeu.ex.versionLongue.ligne", v), texte: t2("jeu.ex.versionLongue.texte", v) }] }]
    });
  }

  // Retour du 13 déc. : quand le dernier token part, on le dit en grand (SCAN grisé passait pour un bug), avec ce que
  // l'équipe peut encore faire. Une fois par épuisement : des tokens qui reviennent (ARTY, cycle 5) réarment l'alerte.
  function plusDeTokens() { return etat.tokens < Moteur.regle(etat, "coutAgent"); }
  async function alerteTokens() {
    if (!plusDeTokens()) { etat.ecran.vus = (etat.ecran.vus || []).filter((x) => x !== "tokens.vides"); return; }
    if (!["planning", "build", "test"].includes(etat.temps) || dejaVu("tokens.vides")) return;
    await fiche({
      icone: "!", titre: t("jeu.ex.tokens.titre"),
      blocs: [{ lignes: [
        { image: "scan-portrait.png", genre: "probleme", titre: t("jeu.ex.tokens.agents"), texte: t("jeu.ex.tokens.agents.texte") },
        { image: "max-portrait.png", genre: "ok", titre: t2("jeu.ex.tokens.review", { nom: NOM("programmeur") }), texte: t("jeu.ex.tokens.review.texte") },
        { image: "sam-portrait.png", genre: "ok", titre: t("jeu.ex.tokens.corriger"), texte: t("jeu.ex.tokens.corriger.texte") }
      ] }]
    });
  }

  // ARTY arrive au cycle 5 : K6 le présente, son portrait en grand, juste avant le lancement du chrono.
  async function presenterArty() {
    occupe = true;
    document.getElementById("jeu-depart").hidden = true;
    PanneauJeu.attendre(null);
    try {
      await fiche({
        icone: "★", titre: t("jeu.ex.arty.titre"), portrait: "arty-portrait.png",
        blocs: [{ lignes: [{ titre: t("jeu.ex.arty.texte") }, { titre: t("jeu.ex.arty.prompt") }, { titre: t2("jeu.ex.arty.choix", { nom: NOM("designer") }) }, { titre: t2("jeu.ex.arty.tokens", { n: R.arty.tokens }) }] }]
      });
    } catch (err) { console.warn("arty", err); }
    occupe = false;
  }

  // Une carte cachée sous un ticket, montrée en grand, face cachée, avec ce qu'elle veut dire.
  async function expliquerCarte(carte, ticket, cle) {
    const f = Plateau.idBase(ticket);
    await Pioches.montrerCarte({
      id: carte, f, depuis: Plateau.elementCarteTest(carte) || Plateau.elementTicket(ticket), retourner: false, genre: cle === "jeu.ex.fun" ? "fun" : null,
      titre: t2(cle + ".titre", { f }), texte: [t2(cle + ".texte", { f }), t(cle + ".cache")], suite: t(cle + ".suite")
    });
  }

  // Une fiche au centre du plateau : un titre, une phrase, des lignes avec un portrait, et un schéma facultatif.
  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }
  async function fiche(o) {
    const couche = document.getElementById("couche-cartes");
    const fond = h("div", "couche-fond aig-fond fiche-fond jeu-fiche-fond");
    fond.style.cursor = "default";
    couche.insertBefore(fond, couche.firstChild);
    const panneau = h("div", "aiguillage jeu-fiche", undefined, fond);
    const entete = h("div", "aig-entete", undefined, panneau);
    const icone = h("span", "aig-icone" + (o.iconeGenre ? " " + o.iconeGenre : ""), o.icone || "?", entete);
    if (o.iconeHTML) icone.innerHTML = o.iconeHTML;
    h("span", "aig-titre", o.titre, entete);
    if (o.portrait) {
      const grand = h("img", "jeu-fiche-portrait pixel", undefined, panneau);
      grand.src = "../../assets/personnages/" + o.portrait;
      grand.alt = "";
    }
    if (o.question) h("div", "aig-question", o.question, panneau);
    (o.blocs || []).forEach((b) => {
      if (b.sous) h("div", "jeu-fiche-sous", b.sous, panneau);
      const liste = h("div", "jeu-fiche-liste", undefined, panneau);
      b.lignes.forEach((l) => {
        const li = h("div", "jeu-fiche-ligne" + (l.genre ? " " + l.genre : ""), undefined, liste);
        if (l.image) {
          const img = h("img", "jeu-fiche-visage pixel", undefined, li);
          img.src = "../../assets/personnages/" + l.image;
          img.alt = "";
        } else if (l.marque) h("span", "jeu-fiche-marque", l.marque, li);
        const txt = h("div", "jeu-fiche-texte", undefined, li);
        h("strong", "", l.titre, txt);
        if (l.texte) h("span", "", l.texte, txt);
      });
      if (b.boucle) dessinerBoucle(panneau, b.boucle);
    });
    if (o.pied) h("p", "jeu-fiche-pied", o.pied, panneau);
    const bouton = h("button", "couche-bouton aig-aide bouton-continuer", t("pioche.continuer"), fond);
    // Tout doit tenir sans barre de défilement : sur un petit écran, la fiche se réduit.
    const place = fond.clientHeight - bouton.offsetHeight - 40;
    if (panneau.offsetHeight > place) panneau.style.zoom = Math.max(0.6, place / panneau.offsetHeight);
    requestAnimationFrame(() => fond.classList.add("visible"));
    bouton.focus({ preventScroll: true });   // Entrée ou Espace continuent (retour 96)
    await new Promise((ok) => bouton.addEventListener("click", ok, { once: true }));
    fond.classList.remove("visible");
    await Anim.pause(250);
    fond.remove();
  }

  // La boucle de correction en petit schéma : Test → (problème) → Build → Test.
  function dessinerBoucle(parent, etapes) {
    const b = h("div", "jeu-boucle", undefined, parent);
    etapes.forEach((x, i) => {
      if (i) h("span", "jeu-boucle-fleche", "→", b);
      const e = h("div", "jeu-boucle-etape" + (x.genre ? " " + x.genre : ""), undefined, b);
      h("strong", "", x.titre, e);
      if (x.texte) h("span", "", x.texte, e);
    });
  }

  // À l'entrée du Test, la première fois : ce qu'on vérifie, qui le vérifie, et la boucle de correction.
  async function ficheTest() {
    await fiche({
      icone: "✓", titre: t("jeu.ex.test.titre"), question: t("jeu.ex.test.question"),
      blocs: [{
        sous: t("jeu.ex.test.sous.qualite"),
        lignes: [
          { image: "scan-portrait.png", titre: t("jeu.ex.test.scan.titre"), texte: t("jeu.ex.test.scan.texte") },
          { image: "max-portrait.png", titre: t2("jeu.ex.test.review.titre", { nom: NOM("programmeur") }), texte: t("jeu.ex.test.review.texte") }
        ]
      }, {
        sous: t("jeu.ex.test.sous.fun"),
        lignes: [{ image: "sam-portrait.png", titre: t2("jeu.ex.test.version.titre", { nom: NOM("designer") }), texte: t("jeu.ex.test.version.texte") }]
      }, {
        sous: t("jeu.ex.test.sous.boucle"),
        lignes: [],
        boucle: [
          { titre: t("jeu.ex.boucle.test"), texte: t("jeu.ex.boucle.test.texte"), genre: "probleme" },
          { titre: t("jeu.ex.boucle.build"), texte: t("jeu.ex.boucle.build.texte") },
          { titre: t("jeu.ex.boucle.retour"), texte: t("jeu.ex.boucle.retour.texte"), genre: "ok" }
        ]
      }],
      pied: t(etat.cycle === 1 ? "jeu.ex.test.pied.c1" : "jeu.ex.test.pied")
    });
  }

  // Une vérification : la carte vole au centre, se retourne, et la légende dit ce qu'elle veut dire et quoi faire.
  // Retour 96 : un problème demande une décision, il s'ouvre toujours en grand. Une carte OK ou Fun ne s'ouvre en grand
  // que la première fois ; ensuite, elle se retourne sur place, sous son ticket, et un avis le dit, sans arrêter le jeu.
  async function montrerVerification(e) {
    const f = Plateau.idBase(e.ticket);
    const mini = Plateau.elementCarteTest(e.carte);
    if (Plateau.ticket(e.ticket)) {
      const arreter = e.par === "scan" ? Anim.travailler("scan", e.ticket) : Anim.examiner(e.ticket, e.par === "review" ? "review" : "version");
      await Anim.pause(700);
      arreter();
    }
    const probleme = e.resultat !== "ok" && e.resultat !== "fun";
    const nom = NOM(respDe(e.ticket));
    const titre = t2("jeu.ex.verif." + e.par, { f, n: e.effort === "fun" ? "" : e.effort + 1, nom: NOM(e.par === "version" ? "designer" : "programmeur") });
    if (!probleme && mini && dejaVu("verif." + e.resultat)) {
      avis(t2("jeu.avis.verif." + e.resultat, { titre }));
      await Pioches.retournerPres({ id: e.carte, f, depuis: mini });
      return;
    }
    await Pioches.montrerCarte({
      id: e.carte, f, depuis: mini, retourner: true, fondContinue: !probleme,
      genre: probleme ? "probleme" : e.resultat === "fun" ? "fun" : "ok",
      titre,
      texte: t2("jeu.ex.resultat." + e.resultat, { n: formaterNote(Moteur.malus(etat, e.resultat)) }),
      // GDD 0.76 : PIX n'est proposé que pour un bug de son propre code, s'il n'a pas encore corrigé ce cycle.
      // Le responsable n'a plus d'heure : la pop-up ne le propose pas (le bouton serait grisé).
      suite: probleme ? t2("jeu.ex.quefaire" + quiCorrige(e), { f, nom }) : null
    });
  }

  // Qui peut encore corriger ce problème : le responsable (1 heure), PIX (un bug de son code), les deux, ou personne.
  function quiCorrige(e) {
    const pix = e.resultat !== "pasfun" && !peut("corriger", { ticket: e.ticket, par: "pix" });
    const resp = !peut("corriger", { ticket: e.ticket });
    if (!resp) return pix ? ".pixseul" : ".personne";
    return e.resultat === "pasfun" ? ".pasfun" : pix ? ".pix" : "";
  }

  // Le test de la version (GDD 0.60) : toutes les cartes Fun cachées volent au centre et se retournent une à une.
  async function montrerTestVersion(e) {
    if (e.cartes.length === 1) {
      return montrerVerification(Object.assign({ par: "version", effort: "fun" }, e.cartes[0]));
    }
    const arrets = e.cartes.map((c) => (Plateau.ticket(c.ticket) ? Anim.examiner(c.ticket, "version") : () => {}));
    await Anim.pause(800);
    arrets.forEach((arreter) => arreter());
    const rates = e.cartes.filter((c) => c.resultat === "pasfun").map((c) => Plateau.idBase(c.ticket));
    await Pioches.montrerCartes(e.cartes.map((c) => ({ id: c.carte, f: Plateau.idBase(c.ticket), depuis: Plateau.elementCarteTest(c.carte) })), {
      genre: rates.length ? "probleme" : "fun", fondContinue: !rates.length,
      titre: t2("jeu.ex.version.titre", { nom: NOM("designer"), n: e.taille }),
      texte: rates.length ? t2("jeu.ex.version.pasfun", { liste: rates.join(", ") }) : t("jeu.ex.version.bon")
    });
  }

  // GDD 0.59 : la correction a laissé un bug mineur (rare, à partir du cycle 3). On le voit tout de suite.
  async function montrerRechute(e) {
    const f = Plateau.idBase(e.ticket);
    if (etat.temps === "test") { dessiner(); PanneauJeu.verrouiller(true); }   // au Build, les autres tickets s'animent encore
    await Pioches.montrerCarte({
      id: e.carte, f, depuis: Plateau.elementCarteTest(e.carte) || Plateau.elementTicket(e.ticket), retourner: true, genre: "probleme",
      titre: t2("jeu.ex.rechute.titre", { f, nom: e.qui === "pix" ? "PIX" : NOM(respDe(e.ticket)) }),
      texte: t2("jeu.ex.resultat.mineur", { n: formaterNote(Moteur.malus(etat, "mineur")) }), suite: t2("jeu.ex.rechute.suite", { f })
    });
  }

  // La boucle de correction : le ticket recule au Build, PIX ou son responsable refait l'effort, il revient au Test.
  async function montrerCorrection(e) {
    const f = Plateau.idBase(e.ticket), nom = e.qui === "pix" ? "PIX" : NOM(respDe(e.ticket));
    avis(t2("jeu.avis.corriger", { f, nom }));
    if (Plateau.ticket(e.ticket)) {
      const fleche = await Anim.reculerTicket(e.ticket, "build");
      const arreter = e.qui === "pix" ? Anim.travailler("pix", e.ticket) : () => {};
      await Anim.pause(700);
      arreter();
      await Anim.avancerTicket(e.ticket, "test");
      await Anim.pause(250);
      if (fleche) fleche.remove();
    }
    if (!e.reste) etat.ecran.k6 = { cle: "jeu.k6.boucle", valeurs: { f, nom }, temps: etat.temps + etat.cycle };
  }

  // La note n'existe qu'à partir du MVP (GDD 0.49) : avant, le dashboard montre 0 / 5 et « pas encore de note ».
  // Une fois le MVP publié, elle reste visible, même si un bug bloquant le casse ensuite.
  function noteVisible() { return Moteur.mvp(etat) || etat.historique.some((h) => h.mvp); }

  const FEEDBACK_PAR_LOT = 3;   // les cartes des gamers montrées ensemble, au plus (retour 96)

  // Après la Release : ce que les gamers ont découvert, la boucle du feedback, puis la version jouable.
  // Retour 100 : sous un crash, ce qui arrive au reste de la version (elle marche, ou plus de MVP).
  function suiteCrash() { return t(Moteur.mvp(etat) ? "jeu.ex.gamers.crash.suite" : "jeu.ex.gamers.crash.suite.mvp"); }

  async function apresRelease(r) {
    // Ce que l'écran garde pour la Review (son panneau le rappelle).
    etat.ecran.decouvertes = problemesPublies(r);
    etat.ecran.correctifs = r.correctifs.map((c) => c.f);
    sauver();
    TableauDeBord.afficherGamers(r.tableau.gamers);
    TableauDeBord.afficherNote(r.tableau.note, noteVisible());
    TableauDeBord.afficherScore(r.tableau.score);
    TableauDeBord.afficherMvp(r.tableau.mvp, etat.versions);
    rafraichir();
    await presenterResultats();
    // GDD 0.51, « les chiffres et la parole » : un crash arrive comme un rapport automatique (on voit sa carte et
    // sa phrase) ; un bug mineur ou un Pas fun ne se voit que dans les chiffres (une carte Feedback dira pourquoi).
    // Plusieurs crashs : leurs cartes arrivent ensemble (retour 96).
    const crashs = problemesPublies(r).filter((x) => x.decouvert && x.carte && x.resultat === "bloquant");
    const malus = { n: formaterNote(Moteur.regle(etat, "malusBug")) };
    if (crashs.length === 1) {
      await Pioches.montrerCarte({
        id: crashs[0].carte, f: crashs[0].f, retourner: true, genre: "probleme", depuis: Plateau.elementPlanete("communaute"),
        titre: t2("jeu.ex.gamers.crash.titre", { f: crashs[0].f }), texte: t2("jeu.ex.gamers.effet.bloquant", malus),
        suite: suiteCrash()
      });
    } else if (crashs.length) {
      await Pioches.montrerCartes(crashs.map((d) => ({ id: d.carte, f: d.f, depuis: Plateau.elementPlanete("communaute") })), {
        genre: "probleme", titre: t2("jeu.ex.gamers.crash.titre", { f: crashs.map((d) => d.f).join(", ") }),
        texte: t2("jeu.ex.gamers.effet.bloquant.plusieurs", malus), suite: suiteCrash()
      });
    }
    if (r.publies.length || r.demoVera) await ficheGamers(r);
    // La récompense : les gamers écrivent. Les cartes Feedback arrivent ensemble de la Communauté, se lisent en grand,
    // côte à côte, puis rejoignent la file Feedback ; on les triera au prochain Brief (retour 96 : plus une par une).
    // Trois cartes au plus à la fois : au-delà, sur un écran de 13 pouces, la phrase des gamers ne se lit plus.
    if (r.feedback.length) {
      const premiere = !dejaVu("feedback.lu");
      const file = Plateau.elementFile("feedback-backlog"), communaute = Plateau.elementPlanete("communaute");
      const n = r.feedback.length, lots = Math.ceil(n / FEEDBACK_PAR_LOT);
      for (let i = 0; i < lots; i++) {
        const lot = r.feedback.slice(i * FEEDBACK_PAR_LOT, (i + 1) * FEEDBACK_PAR_LOT);
        await Pioches.montrerCartes(lot.map((x) => ({ id: x.carte, depuis: communaute, vers: file })), {
          genre: "feedback", fondContinue: true,
          titre: t2(n === 1 ? "jeu.ex.feedback.titre.un" : lots > 1 ? "jeu.ex.feedback.titres.lot" : "jeu.ex.feedback.titres", { n, i: i + 1, lots }),
          texte: premiere && i === 0 ? t2("jeu.ex.feedback.texte", { gamers: formater(r.tableau.gamers) }) : null,
          suite: premiere && i === lots - 1 ? t(n > 1 ? "jeu.ex.feedback.suite" : "jeu.ex.feedback.suite.un") : null
        });
      }
    }
    // Au cycle 1, l'équipe essaie toujours le MVP : le sien, ou celui qu'elle visera au cycle 2.
    // Retour 100 : une version dont un Must plante se joue aussi (elle plante).
    if ((jouable() && r.publies.length) || etat.cycle === 1) await proposerBuild();
  }

  // Le tri du feedback (Brief) : les cartes triées ensemble (2 par heure) se retournent côte à côte ; sous chacune, ce
  // qu'elle devient ; puis chacune vole là où elle va : dans les Idées (une idée de gamer), au Backlog (un ticket
  // correctif), sur sa fonctionnalité, ou hors du jeu. Retour 96 : un seul « Continuer » pour le lot.
  // GDD 0.86 : le panier. La carte d'une idée pas prévue s'ouvre en grand, avec deux choix : la garder (elle entre dans
  // les Idées) ou la mettre au panier, pour Star Squadron 2. Le moteur applique le choix (ACTIONS.decider).
  async function deciderIdee(id) {
    if (!(etat.aDecider || []).includes(id)) return;
    const carte = S.cartes.feedback.find((c) => c.id === id), d = S.fonctionnalites[carte.idee], nom = t("f." + carte.idee);
    const choix = await Pioches.montrerCarte({
      id, depuis: Plateau.elementFile("feedback-backlog"), retourner: true, genre: "feedback",
      titre: t2("jeu.panier.titre", { nom }),
      texte: t2("jeu.panier.texte", { efforts: d.efforts, interet: interet(d.etoiles), note: formaterNote(R.bonusFeedback) }),
      suite: t("jeu.panier.suite"),
      choix: [
        { texte: t("jeu.panier.idees"), valeur: "idees", genre: "idees", vers: Plateau.elementZone("idees") },
        { texte: t("jeu.panier.panier"), valeur: "panier", genre: "panier", vers: Plateau.elementPanier() }
      ]
    });
    const r = Moteur.agir(etat, "decider", { carte: id, choix });
    if (!r.ok) return;
    sauver();
    Plateau.poserIdees(etat.idees, cachees().length, choix === "idees" ? carte.idee : null);
    Plateau.poserPanier(etat.panier.length, true);
    avis(t2(choix === "idees" ? "jeu.avis.auxIdees" : "jeu.avis.panier", { nom }));
  }

  async function montrerTri(lot) {
    const liste = lot.map((e) => {
      const f = e.cible, nom = e.idee ? t("f." + e.idee) : S.fonctionnalites[f] ? Plateau.nomF(f) : "";
      const carte = S.cartes.feedback.find((c) => c.id === e.carte) || {};
      const issue = e.revelee ? "idee" : e.issue === "ecartee"
        ? (e.surprise ? "surprise" : e.dejaLivree ? "dejaLivree" : carte.type === "compliment" ? "compliment" : "ecartee")
        : e.issue === "correctif" && !e.nouveau ? "rejoint" : e.issue;
      const vers = issue === "idee" ? Plateau.elementZone("idees") : issue === "panier" ? Plateau.elementPanier()
        : issue === "correctif" || issue === "rejoint" ? Plateau.elementZone("backlog")
        : issue === "attachee" ? (Plateau.elementTuile(f) || Plateau.elementTicket(f)) : null;
      return {
        id: e.carte, depuis: Plateau.elementFile("feedback-backlog"), vers,
        etiquette: { titre: t2("jeu.tri." + issue + ".titre", { f, nom }), texte: t2("jeu.tri." + issue + ".texte", { f, nom }), genre: e.issue === "ecartee" || e.issue === "panier" ? null : "feedback" }
      };
    });
    await Pioches.montrerCartes(liste, { fondContinue: true, texte: dejaVu("tri.regle") ? null : t("jeu.tri.regle") });
  }

  // Les problèmes de la version publiée : ceux que les gamers ont découverts, et ceux que l'équipe connaissait.
  let connusAvant = {};
  let noteAvant = null;   // la note juste avant la Release : la fiche des gamers dit si elle a bougé, et pourquoi
  function problemesPublies(r) {
    const liste = [];
    r.publies.forEach((p) => {
      const f = Plateau.idBase(p.ticket);
      (connusAvant[p.ticket] || []).forEach((x) => liste.push({ f, effort: x.effort, resultat: x.type, carte: x.carte, decouvert: false }));
      r.decouvertes.filter((d) => d.ticket === p.ticket && d.resultat !== "ok" && d.resultat !== "fun")
        .forEach((d) => liste.push({ f, effort: d.effort, resultat: d.resultat, carte: d.carte, decouvert: true }));
    });
    return liste;
  }

  // Un problème que l'équipe ne connaissait pas, et qui n'est pas un crash : on ne le voit que dans les chiffres.
  function chiffresSeuls(d) { return d.decouvert && d.resultat !== "bloquant"; }

  // Les gamers jouent à la nouvelle version : ce qu'ils découvrent, et ce qui revient vers l'équipe.
  async function ficheGamers(r) {
    const nomF = (f) => f + " · " + Plateau.nomF(f);
    const problemes = problemesPublies(r);
    const dernier = etat.cycle >= R.cycles;   // après le dernier cycle, plus de prochain Brief : pas de boucle du feedback
    const lignes = problemes.map((d) => chiffresSeuls(d) ? {
      // Un bug mineur ou un Pas fun que personne n'avait vu : les chiffres seuls, sans le pourquoi.
      marque: "!", genre: "probleme",
      titre: t2("jeu.ex.gamers.trouve", { f: nomF(d.f), resultat: t("jeu.ex.chiffres." + d.resultat) }),
      texte: t(dernier ? "jeu.chiffres.fin." + d.resultat : "jeu.ex.chiffres.texte")
    } : {
      marque: "!", genre: "probleme",
      titre: t2("jeu.ex.gamers.trouve", { f: nomF(d.f), resultat: t(d.decouvert ? "jeu.ex.crash" : "jeu.resultat." + d.resultat).replace(/\s*!$/, "") }),
      texte: [guillemets(Pioches.phrase(d.carte, d.f)), t2((d.decouvert ? "jeu.ex.gamers.effet." : "jeu.ex.gamers.connu.") + d.resultat, { n: formaterNote(Moteur.malus(etat, d.resultat)) }),
              // GDD 1.17 : un problème connu, publié quand même, se répare dès le Brief suivant.
              !d.decouvert && !dernier && d.resultat !== "bloquant" ? t("jeu.ex.gamers.connu.reparer") : ""].filter(Boolean).join(" ")
    });
    const fBons = [...new Set(r.publies.filter((p) => !p.peaufine && !p.visuel).map((p) => Plateau.idBase(p.ticket)))].filter((f) => !problemes.some((d) => d.f === f));
    // « Ce que vous n'aviez pas vérifié était bon » : seulement si les gamers ont retourné des cartes.
    if (fBons.length && r.decouvertes.length) lignes.push({ marque: "✓", genre: "ok", titre: t2("jeu.ex.gamers.bons", { liste: fBons.join(", ") }), texte: t("jeu.ex.gamers.bons.texte") });
    if (r.publies.length && !r.decouvertes.length && !problemes.length) lignes.push({ marque: "✓", genre: "ok", titre: t("jeu.ex.gamers.rien"), texte: t("jeu.ex.gamers.rien.texte") });
    // E4 (cycle 5) : la streameuse joue en direct à tout le jeu en ligne (GDD 0.93) : chaque défaut encore en ligne coûte.
    if (r.streameuse && r.tableau.mvp) {
      const st = r.streameuse;
      lignes.push(st.liste.length
        ? { marque: "!", genre: "probleme", titre: t2("jeu.ex.direct.bug", { liste: st.liste.map((d) => d.type === "visuel" ? t2("jeu.ex.direct.visuel", { f: d.f }) : d.type === "courte" ? t("jeu.ex.direct.courte") : d.f).join(", ") }), texte: t2("jeu.ex.direct.bug.texte", { n: formaterNote(-st.delta) }) }
        : { marque: "✓", genre: "ok", titre: t("jeu.ex.direct.ok"), texte: t("jeu.ex.direct.ok.texte") });
    }
    const peaufinees = r.publies.filter((p) => p.peaufine).map((p) => Plateau.nomF(p.ticket));
    if (peaufinees.length && r.tableau.mvp) lignes.push({ marque: "✓", genre: "ok", titre: t2("jeu.ex.peaufinees", { liste: peaufinees.join(", ") }), texte: t("jeu.ex.peaufinees.texte") });
    if (r.finitions && r.tableau.mvp) lignes.push({ marque: "★", genre: "ok", titre: t2("jeu.ex.finitions.toutes", { liste: (r.finitions.liste || []).join(", ") }), texte: t2("jeu.ex.finitions.toutes.texte", { n: formaterNote(r.finitions.delta) }) });
    // Les visuels d'ARTY, premier jet ou retouchés par le designer (GDD 0.75).
    const visuels = r.publies.filter((p) => p.visuel && !p.rate), rates = r.publies.filter((p) => p.visuel && p.rate);
    if (visuels.length && r.tableau.mvp) lignes.push({ marque: "✓", genre: "ok", titre: t2("jeu.ex.visuels", { liste: visuels.map((p) => Plateau.nomF(p.ticket)).join(", ") }), texte: t("jeu.ex.visuels.texte") });
    // GDD 0.95 : un premier jet raté d'ARTY, gardé sans retouche.
    if (rates.length && r.tableau.mvp) lignes.push({ marque: "!", genre: "probleme", titre: t2("jeu.ex.visuels.rate", { liste: rates.map((p) => Plateau.nomF(p.ticket)).join(", ") }), texte: t("jeu.ex.visuels.rate.texte") });
    // Retour du 11 déc. : la note ne monte que quand on livre ce que les gamers ont demandé (une carte Feedback
    // livrée) ; de nouvelles fonctionnalités apportent des gamers, pas de note. La fiche le dit quand la note ne
    // bouge pas (sans problème publié : sinon, les problèmes listés au-dessus parlent déjà), ou quand elle monte.
    if (r.tableau.mvp && noteAvant !== null && noteVisible()) {
      // La note peut aussi monter grâce à la démo de Vera (son bloc le dit) : la ligne ne parle que des demandes livrées.
      // Chaque demande livrée dit ce qu'elle rapporte : la note peut monter ici et baisser à cause d'un bug (retour 92).
      if (r.demandes && noteAvant < R.noteMax) {
        const parF = {};
        r.gains.forEach((g) => { const f = Plateau.idBase(g.ticket); parF[f] = (parF[f] || 0) + g.delta; });
        Object.keys(parF).forEach((f) => lignes.push({ marque: "★", genre: "ok", titre: t2("jeu.ex.note.gain", { f: nomF(f), n: formaterNote(parF[f]) }), texte: t("jeu.ex.note.monte.texte") }));
      } else if (r.tableau.note === noteAvant && r.tableau.note >= R.noteMax) lignes.push({ marque: "★", genre: "ok", titre: t2("jeu.ex.note.max", { n: R.noteMax }), texte: t("jeu.ex.note.max.texte") });
      else if (r.tableau.note === noteAvant && !problemes.length && !(r.demoVera && r.demoVera.delta) && etat.historique.slice(0, -1).some((h) => h.mvp)) lignes.push({ marque: "★", titre: t("jeu.ex.note.stable"), texte: t("jeu.ex.note.stable.texte") });
    }
    const boucle = [
      { titre: t("jeu.ex.fb.release"), texte: t("jeu.ex.fb.release.texte") },
      { titre: t("jeu.ex.fb.communaute"), texte: t2("jeu.ex.fb.communaute.texte", { n: r.feedback.length }) },
      { titre: t("jeu.ex.fb.brief"), texte: t("jeu.ex.fb.brief.texte"), genre: "ok" }
    ];
    const blocs = lignes.length ? [{ sous: t("jeu.ex.gamers.sous.decouvert"), lignes }] : [];
    // E3 (cycle 4, GDD 0.71) : d'abord le verdict des investisseurs de Vera.
    if (r.demoVera) {
      const d = r.demoVera, cle = "jeu.ex.demo." + (d.cause || d.resultat);
      blocs.unshift({ sous: t("jeu.ex.demo.sous"), lignes: [{
        marque: d.cause ? "!" : "✓", genre: d.cause ? "probleme" : "ok",
        titre: t("jeu.ex.demo." + d.resultat + ".titre"),
        texte: t2(cle, { n: d.n, vise: d.vise, liste: d.liste.join(", "), note: formaterNote(Math.abs(d.delta)) })
      }].concat(d.courte ? [{   // GDD 1.18 : sans les vagues, la démo est trop courte
        marque: "!", genre: "probleme", titre: t("jeu.ex.demo.courte.titre"), texte: t2("jeu.ex.demo.courte", { note: formaterNote(-d.courte) })
      }] : []) });
    }
    const sousBoucle = r.correctifs.length
      ? t2("jeu.ex.fb.correctif", { liste: r.correctifs.map((c) => c.f).join(", ") })
      : t("jeu.ex.fb.sous");
    if (!dernier) blocs.push({ sous: sousBoucle, lignes: [], boucle });
    await fiche({
      iconeHTML: Plateau.silhouetteHTML(), titre: t2(r.tableau.mvp ? "jeu.ex.gamers.titre" : "jeu.ex.gamers.titre.pasmvp", { gamers: formater(r.tableau.gamers) }),
      // Rien de caché ne s'est retourné : la phrase sur ce qui n'était pas vérifié n'a pas lieu d'être (retour 94).
      question: !r.tableau.mvp ? t("jeu.ex.gamers.question.pasmvp") : r.decouvertes.length ? t("jeu.ex.gamers.question") : null,
      blocs, pied: dernier ? null : t("jeu.ex.fb.pied")
    });
  }

  // La version publiée, jouable : la build de Star Squadron avec les fonctionnalités live (les 5 Must, plus
  // celles que le moteur des builds sait déjà jouer). Elle est proposée à chaque Review où le jeu est jouable.
  // Au cycle 1, jouer au MVP est obligatoire : les fonctionnalités sont les mêmes pour toutes les équipes,
  // donc une équipe qui atteint le MVP a toujours la même build ; on ne continue qu'après l'avoir essayée.
  // Sans MVP, l'équipe essaie quand même le MVP : les 5 Must, ceux qui lui manquent marqués « À faire ».
  // Les fonctionnalités ajoutées à ce cycle (un correctif ou une fonctionnalité peaufinée n'est pas une nouveauté).
  const publieesCeCycle = () => etat.journal.filter((l) => l.a === "publier" && l.c === etat.cycle && l.ticket === l.f).map((l) => l.f);

  // Retour 100 : la build se joue dès que les 5 Must sont en ligne, même si l'un d'eux plante (le MVP est alors perdu,
  // et la build plante comme le dit la carte). Sans les 5 Must en ligne, l'équipe essaie le MVP à viser.
  function jouable() { return R.musts.every((f) => etat.fonct[f].zone === "live"); }
  // Les fonctionnalités en ligne avec un bug bloquant : elles plantent dans la build (?crash=).
  function plantees() { return live().filter((f) => etat.fonct[f].live && etat.fonct[f].live.bloquant); }
  // Retour 140 : les fonctionnalités en ligne avec un bug mineur (sans crash) : la build le joue (?mineur=). Elle ne le
  // nomme (?mineurConnu=) que si l'équipe le connaissait en publiant, ou si une carte Feedback l'a signalé depuis.
  function bugueesMineur() { return live().filter((f) => etat.fonct[f].live && etat.fonct[f].live.mineur && !etat.fonct[f].live.bloquant); }
  function mineursConnus() {
    return bugueesMineur().filter((f) => etat.fonct[f].signale || (etat.fonct[f].live.defauts || []).some((d) => d.type === "mineur" && d.connu));
  }
  // Les tickets pas publiés (pas les visuels d'ARTY) : { f, nom, etat }. Ils reviendront au Backlog au cycle suivant.
  function pasPubliees() {
    return ticketsEnRoute().filter((tk) => !tk.visuel)
      .map((tk) => ({ f: Plateau.idBase(tk.id), nom: Plateau.nomF(tk.id), etat: etatDuTicket(tk) || t("jeu.reporte.rien") }));
  }

  function optionsBuild() {
    if (!jouable()) {
      return {
        page: "../spaceplan-builds/1-mvp/index.html", f: R.musts,
        manquantes: R.musts.filter((f) => etat.fonct[f].zone !== "live" || etat.fonct[f].live.bloquant),
        textes: "jeu.build.viser", liste: true, retour: "jeu.build.retour", obligatoire: etat.cycle === 1,
        // Retour 152 : sans MVP, on dit bien ce qu'est un MVP, et que le jeu essayé n'est pas celui de l'équipe.
        valeurs: { n: etat.cycle }, encadre: true, bandeau: "jeu.build.viser.bandeau"
      };
    }
    const enLigne = live();
    // La build joue les fonctionnalités publiées en plus des Must, avec leur Pas fun s'il est parti avec elles
    // (le moteur des builds dit lui-même celles qu'il ne sait pas encore jouer). Une fonctionnalité éteinte
    // à la Release (interrupteur Off) n'est pas publiée : elle n'est pas dans la build.
    const extra = enLigne.filter((f) => !R.musts.includes(f));
    // GDD 0.97 (retour 113) : les Must aussi jouent leur Pas fun dans la build.
    const pasfun = enLigne.filter((f) => etat.fonct[f].live && etat.fonct[f].live.pasfun);
    // Dans la build, seules les nouvelles ont un interrupteur On / Off ; les autres sont « Déjà en ligne » (retour 65).
    const nouvelles = publieesCeCycle();
    return {
      page: "../spaceplan-builds/1-mvp/index.html?f=" + extra.join(",") + "&pasfun=" + pasfun.join(",")
        + "&neuf=" + extra.filter((f) => nouvelles.includes(f)).join(",")
        // Les bugs bloquants publiés, Must compris (retour 100) : la build plante comme le dit leur carte.
        + "&crash=" + plantees().join(",")
        + "&mineur=" + bugueesMineur().join(",") + "&mineurConnu=" + mineursConnus().join(",")
        // Les cartes Feedback réglées par un correctif (FB03 : le tir continu, GDD 0.66).
        + "&regle=" + enLigne.flatMap((f) => etat.fonct[f].live.reglees || []).join(",")
        // Les finitions en ligne (GDD 0.74).
        + "&fin=" + R.peaufiner.finitions.filter((f) => etat.fonct[f].live.peaufinee).join(",")
        // Les visuels d'ARTY en ligne, avec le style choisi ; « :r » s'ils sont retouchés (GDD 0.75), « :2 » pour le deuxième choix (GDD 1.4) : « vaisseaux:1:r ».
        + "&art=" + artEnLigne(),
      f: enLigne, nouvelles: etat.cycle > 1 ? nouvelles : [], plantees: plantees(),
      // Retour 131 : ce qui n'est pas publié, sous la liste, avec ce qu'il reste à faire (on s'en souvient au Brief).
      retenues: pasPubliees(),
      textes: !Moteur.mvp(etat) ? "jeu.build.plante" : etat.cycle === 1 ? "jeu.build.mvp" : "jeu.build.version",
      valeurs: { n: etat.cycle }, retour: "jeu.build.retour",
      // Retour du 11 déc. : à chaque version, « Continuer » n'apparaît qu'après avoir joué (un clic trop rapide
      // sur « Continuer » faisait passer la version du cycle 2).
      obligatoire: true
    };
  }
  // GDD 1.22 : chaque version jouable est gardée à la Release, avec les réglages de sa build (js/versions.js).
  // Le cycle est celui de sa publication : une partie commencée avant la 1.22 ne retrouve que sa version en ligne.
  function garderVersion() {
    if (!etat.versions || !jouable()) return;
    const publications = etat.journal.filter((l) => l.a === "publier");
    const o = optionsBuild();
    Versions.garder(etat, { cycle: publications.length ? publications[publications.length - 1].c : etat.cycle, page: o.page, n: o.f.length, plante: o.plantees.length > 0 });
  }

  // Retour 122 : on oublie vite ce qu'il y a dans la version en ligne. Un bouton du dashboard la rouvre à tout moment
  // (le chrono continue : regarder prend du temps, comme dans un vrai studio).
  function majBoutonJouer() {
    const b = document.getElementById("jouer-version");
    if (!b) return;
    const v = document.getElementById("mes-versions"), n = Versions.liste(etat).length;
    v.hidden = n < 2;                 // une seule version : c'est celle du bouton « Jouer à la version en ligne »
    v.textContent = t2("versions.bouton", { n });
    v.onclick = () => { if (!occupe) Versions.ouvrir(etat); };
    b.hidden = !(etat.versions > 0 && jouable());
    b.onclick = () => {
      if (occupe) return;
      BuildJouable.jouer(Object.assign(optionsBuild(), { textes: "jeu.build.enLigne", valeurs: { n: etat.versions }, nouvelles: [], obligatoire: false }));
    };
  }
  // Retour 99 : après avoir joué à sa version, l'équipe revenait au plateau complet sans savoir quoi faire (le bouton
  // « Cycle suivant » est dans le panneau, où l'on a déjà tant cliqué). Au retour du jeu, la pop-up propose donc
  // elle-même le cycle suivant, en gros ; « Voir le plateau d'abord » la ferme sans passer (le panneau garde son bouton).
  let enchainer = false;
  async function proposerBuild() {
    if (Moteur.mvp(etat) && !dejaVu("mvp")) Sons.jouer("nouveau");
    const suite = etat.cycle >= etat.dernierCycle ? texteSuivant() : t2("jeu.build.suite", { n: etat.cycle + 1 });
    const choix = await BuildJouable.montrer(Object.assign(optionsBuild(), { suite, plateau: t("jeu.build.plateau") }));
    enchainer = choix === "suite";
  }

  // Après une action : K6 parle quand il le faut, le chrono change de cycle.
  // La première fois qu'une file d'attente se remplit, au cycle 1, K6 dit en une phrase ce qu'elle montre.
  function presenterFiles() {
    if (etat.cycle !== 1) return;
    const vues = etat.ecran.filesVues || (etat.ecran.filesVues = []);
    const files = enAttente();
    ["specs", "verif"].forEach((id) => {
      if (!files[id] || vues.includes(id)) return;
      // Au Planning, la file des specs s'explique à l'étape des prompts (K6 le dit en y entrant), pas pendant l'assignation.
      if (id === "specs" && etat.temps === "planning") return;
      vues.push(id);
      etat.ecran.k6 = { cle: "jeu.k6.file." + id, temps: etat.temps + etat.cycle };
    });
    sauver();
  }

  function apresAction(nom, effets) {
    if (effets.some((e) => e.type === "temps" && e.temps === "brief")) {
      etat.ecran.chrono = dureeChrono(etat.cycle);
      etat.ecran.chronoEnPause = true;
      etat.ecran.desactivees = [];
      sauver();
    }
    if (effets.some((e) => e.type === "fin")) {
      etat.ecran.chronoEnPause = true;
      etat.ecran.finVue = false;       // une nouvelle carte de fin (chapitre gratuit, puis partie test)
      sauver();
    }
    presenterFiles();
    // Au cycle 1, la première fois que PIX est plein, K6 dit à qui confier la suite (GDD 0.49).
    if (nom === "assigner" && etat.cycle === 1 && etat.temps === "planning" && !etat.ecran.pixPleinDit
        && Moteur.pixLibre(etat) === 0 && etat.backlog.length) {
      etat.ecran.pixPleinDit = true;
      etat.ecran.k6 = { cle: "jeu.k6.pixPlein", temps: etat.temps + etat.cycle, valeurs: { cap: Moteur.regle(etat, "pixCapacite") } };
      sauver();
    }
    parlerDuTemps();
    majChrono();
    majDepart();
    // Retour 99 : l'équipe a choisi, dans la pop-up de sa version, de passer au cycle suivant.
    if (enchainer) {
      enchainer = false;
      if (etat.temps === "review" && !etat.fini) suivant();
    }
  }

  // --- K6 : tuteur au cycle 1, discret ensuite ---------------------------------------------

  // Le message de K6 pour le temps en cours. Au cycle 1, il explique chaque geste (une seule fois) ;
  // ensuite, une phrase courte par temps.
  function messageK6() {
    if (etat.fini) return aDebloquer() ? "jeu.k6.fin" : "jeu.k6.fin.test";
    if (etat.ecran.k6 && etat.ecran.k6.temps === etat.temps + etat.cycle) return etat.ecran.k6.cle;
    if (!lance()) return etat.cycle === 1 ? "jeu.k6.depart.1" : "jeu.k6.depart";
    // Au cycle 1, K6 présente chaque étape et son objectif (« Étape n sur 6 »), puis explique quoi faire.
    if (etat.temps === "review") {
      if (etat.cycle === 1) return Moteur.mvp(etat) ? "jeu.k6.c1.review.mvp" : "jeu.k6.c1.review.pasmvp";
      if (etat.cycle === R.reparer.desLeCycle - 1 && problemesEnLigne()) return "jeu.k6.review.reparer";
      return Moteur.mvp(etat) ? "jeu.k6.review" : "jeu.k6.review.pasmvp";
    }
    if (etat.cycle === 1) return "jeu.k6.c1." + etat.temps;
    // Retour 107 (GDD 0.94) : un problème en ligne se répare dès le cycle 4 (dès le cycle 2 s'il était connu, GDD 1.17) ; K6 l'annonce la veille et le rappelle au Brief.
    if (auxArty()) return "jeu.k6.brief.arty";
    if (etat.temps === "brief" && !auTri() && reparables().length) return "jeu.k6.brief.reparer";
    if (etat.temps === "brief" && triDuCycle() && !auTri()) return "jeu.k6.brief.choix";
    // Les visuels d'ARTY (cycle 5) : K6 n'en parle que si l'équipe les a commandés.
    if (etat.temps === "planning" && ticketsEnRoute().some((tk) => tk.visuel && tk.station === "prompt" && !tk.prompt)) return "jeu.k6.arty.planning";
    if (etat.temps === "build" && visuelsAChoisir().length) return "jeu.k6.arty.build";
    // Retour 136, GDD 1.20 : un ticket déjà codé, revenu du cycle d'avant, est parti tout seul au Test ; K6 le dit.
    if (etat.temps === "planning" && !auxPrompts() && ticketsEnRoute().some((tk) => tk.par === "test")) return "jeu.k6.planning.auTest";
    // Au Test du cycle 2, K6 ne parle des cartes Qualité des développeurs que s'ils ont codé.
    const codeHumain = ticketsEnRoute().some((tk) => tk.efforts.some((x) => x.carte && x.qui !== "pix"));
    if (etat.cycle === 2 && etat.temps === "test" && !codeHumain) return "jeu.k6.test";
    const propre = "jeu.k6.c" + etat.cycle + "." + etat.temps;   // un message propre à ce cycle (cycles 2 et 5)
    if (t(propre) !== propre) return propre;
    return "jeu.k6." + etat.temps;
  }

  function parlerDuTemps() {
    if (Intro.estOuverte()) return;
    if (etat.cycle === 1 && !lance() && etapeVisite < 3) return;      // la barre de K6 n'est pas encore là
    const cle = messageK6();
    const texte = t2(cle, Object.assign({ score: formater(etat.score), gamers: formater(etat.gamers) },
      etat.ecran.k6 && etat.ecran.k6.cle === cle ? etat.ecran.k6.valeurs : {}));
    const el = document.getElementById("guide-texte");
    if (el.textContent === texte) return;
    el.textContent = texte;
    Anim.rejouer(el.closest(".guide-bulle"), "nouveau");
    // K6 ne dit chaque message à voix haute qu'une fois par partie.
    const id = etat.cycle + ":" + cle;
    if (!etat.ecran.dits.includes(id)) {
      etat.ecran.dits.push(id);
      sauver();
      Voix.dire(texte, prefs.langue);
    }
  }

  // --- Les avis (un message court en haut du plateau) ---------------------------------------

  function avis(texte) {
    const couche = document.getElementById("couche-cartes");
    couche.querySelectorAll(".avis").forEach((e) => e.remove());
    const a = document.createElement("div");
    a.className = "avis";
    a.textContent = texte;
    couche.appendChild(a);
    const duree = Math.max(2600, texte.length * 55);
    setTimeout(() => a.classList.add("sortie"), duree);
    setTimeout(() => a.remove(), duree + 500);
  }

  // Une phrase de carte, citée entre guillemets (rien si elle manque).
  function guillemets(x) { return x ? t2("jeu.citation", { x }) : ""; }

  function formater(n) { return Math.round(n).toLocaleString(prefs.langue === "fr" ? "fr-FR" : "en-US"); }

  // --- Le panneau d'actions, temps par temps ----------------------------------------------

  const NOM = (role) => t("nom." + S.equipe[role]);
  const respDe = (f) => Plateau.def(f).resp;
  const raison = (cle) => (cle ? t(cle) : null);
  const peut = (nom, args) => raison(Moteur.raison(etat, nom, args));

  // Les pastilles du panneau ne répètent pas le dashboard (heures, tokens, gamers, note, score) :
  // elles ne disent que ce qu'il ne montre pas (la charge de PIX au Planning, les tests de SCAN au Test).
  function infosEquipe() { return []; }

  function ligneTicket(tk, detail, boutons) {
    const def = Plateau.def(tk.id || tk);
    const id = tk.id || tk;
    return {
      id: Plateau.idBase(id), nom: Plateau.nomF(id), correctif: !!def.correctif, peaufine: !!def.peaufine, visuel: !!def.visuel, gamer: !!def.ideeGamer,
      probleme: problemeDuCorrectif(id),
      detail: detail !== undefined ? detail : def.correctif ? detailCorrectif(id) : t2("jeu.detail.taille", { efforts: def.efforts, interet: interet(def.etoiles), lettre: t("role." + def.resp + ".court") }),
      boutons
    };
  }

  // Un ticket correctif n'attire pas de nouveaux gamers : sa ligne dit ce qu'il apporte. Né d'une carte Feedback, il fait
  // monter la note ; sinon (un crash, un bug vu par Vera), il répare la version en ligne.
  function detailCorrectif(id) {
    const def = Plateau.def(id), noteMonte = ((etat.tickets[id] || {}).feedbacks || []).length > 0 && etat.note < R.noteMax;
    return t2(noteMonte ? "jeu.detail.correctif.note" : "jeu.detail.correctif.repare", { efforts: def.efforts, lettre: t("role." + def.resp + ".court") });
  }

  // Retour 122 : au survol d'un ticket correctif, le problème qu'il répare (on l'oublie vite une fois le cycle lancé) :
  // ce qu'ont dit les gamers, puis le défaut en ligne, s'il y en a un.
  function problemeDuCorrectif(id) {
    const tk = etat.tickets[id];
    if (!tk || !tk.correctif || tk.peaufine) return null;
    const lignes = (tk.feedbacks || []).map((fb) => t("carte." + fb)).filter((x) => x && !x.startsWith("carte.")).map((x) => guillemets(x));
    // Un défaut caché (GDD 0.51) ne se dévoile pas ici : seulement un crash, un défaut signalé, ou réparé par l'équipe.
    const fo = etat.fonct[tk.f] || {}, l = fo.live || {}, connu = fo.signale || tk.origine === "equipe" || tk.origine === "vera";
    const genre = l.bloquant ? "bloquant" : !connu ? null : l.mineur ? "mineur" : l.pasfun ? "pasfun" : null;
    if (genre) {
      const cle = "carte.phrase." + genre + "." + tk.f, propre = t(cle);
      lignes.push(t2("jeu.probleme.enLigne." + genre, { x: propre !== cle ? propre : t("carte.phrase." + genre) }));
    }
    if (tk.origine === "vera" && !lignes.length) lignes.push(t("jeu.probleme.vera"));
    return lignes.length ? t("jeu.probleme.titre") + "\n" + lignes.join("\n") : null;
  }

  // GDD 1.8 (retour 131) : où en est un ticket pas publié. Revenu au Backlog, il garde son travail : sa ligne le dit.
  // null pour un ticket pas commencé (rien à rappeler).
  function etatDuTicket(tk) {
    if (!tk || tk.visuel) return null;
    if (Moteur.fini(tk)) {
      const types = Moteur.problemesConnus(tk).map((p) => p.type);
      const genre = ["bloquant", "mineur", "pasfun"].find((g) => types.includes(g));
      return t(genre ? "jeu.reporte." + genre : "jeu.reporte.prete");
    }
    if (tk.efforts.length) return t2("jeu.reporte.partiel", { n: tk.efforts.length, total: tk.total });
    if (tk.prompt) return t("jeu.reporte.prompt");
    return null;
  }

  function ligneCompacte(id) {
    // GDD 1.14 : une idée déjà commencée montre où en est son travail, gardé pour elle.
    const d = Plateau.def(id), tk = etat.tickets[id] || (etat.fonct[id] && etat.fonct[id].zone === "idee" && etat.fonct[id].travail) || undefined;
    return {
      etat: etatDuTicket(tk), faits: tk ? tk.efforts.length : 0,
      probleme: problemeDuCorrectif(id),
      id: Plateau.idBase(id), nom: Plateau.nomF(id), gamer: !!d.ideeGamer, peaufine: !!d.peaufine, visuel: !!d.visuel, gamers: d.etoiles, efforts: d.efforts,
      titreValeur: d.etoiles ? t2("jeu.detail.valeur", { interet: interet(d.etoiles) }) : "",
      titreEfforts: t2("jeu.detail.efforts", { n: d.efforts }), lettre: t("role." + d.resp + ".court")
    };
  }

  // La Beta (GDD 0.74) : les finitions, les idées de l'équipe pour la streameuse ; et, dès le cycle 4 (GDD 0.94), les
  // problèmes en ligne que l'équipe peut réparer d'elle-même (sans ticket correctif en route).
  const proposables = (action, liste) => liste.filter((f) => [null, "raison.backlogPlein"].includes(Moteur.raison(etat, action, { f })));
  function peaufinables() { return proposables("peaufiner", R.peaufiner.finitions); }
  function reparables() { return proposables("reparer", live()); }
  function problemesEnLigne() { return live().some((f) => { const l = etat.fonct[f].live; return l && (l.bloquant || l.mineur || l.pasfun); }); }
  function sectionPeaufiner() {
    const ligne = (nom, f, suffixe, reste) => {
      const r = peut(nom, { f }), action = () => agir(nom, { f });
      return Object.assign(ligneCompacte(f + suffixe), { action, raison: r,
        boutons: [{ texte: t("jeu.b.auBacklog"), titre: t("jeu.b." + nom + ".titre"), genre: "backlog", raison: r, action }] }, reste);
    };
    const finitions = peaufinables(), problemes = reparables(), sections = [];
    if (finitions.length) sections.push({
      titre: t2("jeu.section.peaufiner", { n: finitions.length }), compacte: true,
      note: t2("jeu.note.peaufiner", { note: formaterNote(R.peaufiner.chacune) }),
      lignes: finitions.map((f) => ligne("peaufiner", f, "-p", { titreValeur: t("jeu.finition." + f) }))
    });
    if (problemes.length) sections.push({
      titre: t2("jeu.section.reparer", { n: problemes.length }), compacte: true, reparer: true, note: t("jeu.note.reparer"),
      lignes: problemes.map((f) => ligne("reparer", f, "-c", { alerte: t("jeu.resultat." + (etat.fonct[f].live.pasfun ? "pasfun" : "mineur")) }))
    });
    return sections;
  }

  // --- ARTY, l'agent artiste (GDD 0.73) : les visuels définitifs, au cycle 5 ---
  // Le nombre de silhouettes d'un visuel (GDD 0.92 : jamais de chiffre de gamers à l'écran).
  function gainVisuel(v) { return Moteur.etoilesVisuel(v); }
  function visuelsPossibles() {
    return Object.keys(R.arty.visuels).filter((quoi) => [null, "raison.pasAssezDeTokens"].includes(Moteur.raison(etat, "visuel", { quoi })));
  }
  // GDD 0.96 : la direction artistique se commande à ARTY, hors du Backlog ; tant que son prompt n'est pas écrit, on annule.
  function sectionVisuels() {
    const liste = visuelsPossibles();
    const commandes = Object.values(etat.tickets).filter((tk) => tk.visuel && tk.par === "arty" && tk.station === "prompt" && !tk.prompt);
    if (!liste.length && !commandes.length) return [];
    return [{
      titre: t("jeu.section.visuels"), compacte: true,
      note: t2("jeu.note.visuels", { nom: NOM("designer") }),
      lignes: liste.map((quoi) => {
        const r = peut("visuel", { quoi }), action = () => agir("visuel", { quoi });
        return Object.assign(ligneCompacte(R.arty.visuels[quoi] + "-v"), { action, raison: r,
          boutons: [{ texte: t("jeu.b.commanderArty"), titre: t("jeu.b.commanderArty.titre"), genre: "arty", raison: r, action }] });
      }).concat(commandes.map((tk) => Object.assign(ligneCompacte(tk.id), {
        boutons: [{ texte: t("jeu.b.annulerArty"), titre: t("jeu.b.annulerArty.titre"), genre: "garder",
          raison: peut("versIdees", { ticket: tk.id }), action: () => agir("versIdees", { ticket: tk.id }) }]
      })))
    }];
  }
  // GDD 0.96 : la direction artistique en ligne habille tout le jeu : vaisseaux, aliens et décor, dans un même style.
  function artEnLigne() {
    return Object.values(R.arty.visuels).map((f) => (etat.fonct[f].live || {}).visuel).filter(Boolean)
      .flatMap((v) => ["vaisseaux", "aliens", "decor"].map((quoi) => quoi + ":" + v.choix + (v.retouche ? ":r" : v.deuxieme ? ":2" : ""))).join(",");
  }
  function visuelsAChoisir() { return Object.values(etat.tickets).filter((tk) => tk.serie && !Moteur.fini(tk)); }
  function detailVisuel(tk) { return t2("jeu.detail.visuel." + (tk.retouche ? "retouche" : tk.deuxieme ? "deuxieme" : "jet"), { nom: NOM("designer") }); }

  // Le premier jet d'ARTY en grand (GDD 0.75), en deux écrans. 1. Trois palettes : on choisit selon ses goûts, c'est
  // gratuit. 2. Garder ce premier jet, ou le faire retoucher par le designer (deux heures de plus, aucun token, plus de
  // gamers). GDD 1.4 : avec une fiche claire du premier coup, un deuxième choix entre les deux, gratuit aussi.
  // Le chrono attend, comme pour toutes les fiches. Rend l'action choisie, ou null (« Plus tard »).
  async function montrerPropositions(tk) {
    const V = S.visuels, A = R.arty, nom = NOM("designer");
    const couche = document.getElementById("couche-cartes");
    const fond = h("div", "couche-fond aig-fond fiche-fond jeu-fiche-fond");
    fond.style.cursor = "default";
    couche.insertBefore(fond, couche.firstChild);
    const dessins = (parent, etape, lettre) => {
      const images = h("div", "arty-images" + (tk.visuel === "direction" ? " decor" : ""), undefined, parent);
      // GDD 0.96 : la direction artistique, les aliens et les vaisseaux sur le décor.
      if (tk.visuel === "direction") images.style.backgroundImage = "url(" + V.dossier + V.decor.replace("{etape}", etape).replace("{p}", lettre) + ")";
      V[tk.visuel].forEach((chemin) => {
        const img = h("img", "", undefined, images);
        img.src = V.dossier + chemin.replace("{etape}", etape).replace("{p}", lettre);
        img.alt = "";
      });
    };
    // Un écran : le titre, la question, des cartes côte à côte, et des boutons en bas. Rend le choix cliqué.
    const ecran = (titre, question, cartes, pied) => new Promise((ok) => {
      fond.replaceChildren();
      const panneau = h("div", "aiguillage jeu-fiche arty-fiche", undefined, fond);
      const entete = h("div", "aig-entete", undefined, panneau);
      const visage = h("img", "jeu-fiche-visage pixel", undefined, entete);
      visage.src = "../../assets/personnages/arty-portrait.png";
      visage.alt = "";
      h("span", "aig-titre", titre, entete);
      h("div", "aig-question", question, panneau);
      const rangee = h("div", "arty-propositions n" + cartes.length, undefined, panneau);
      cartes.forEach((carte) => {
        const b = h("button", "arty-proposition", undefined, rangee);
        b.disabled = !!carte.raison;
        h("strong", "", carte.titre, b);
        dessins(b, carte.etape, carte.lettre);
        if (carte.gain) h("span", "arty-gain", undefined, b).innerHTML = carte.gain;
        if (carte.cout) h("span", "arty-cout", carte.cout, b);
        h("span", "arty-choisir", carte.raison || carte.bouton, b);
        b.addEventListener("click", () => ok(carte.valeur));
      });
      const bas = h("div", "arty-pied", undefined, fond);
      pied.forEach((p) => h("button", "couche-bouton secondaire", p.texte, bas).addEventListener("click", () => ok(p.valeur)));
    });
    requestAnimationFrame(() => fond.classList.add("visible"));
    const plusTard = { texte: t("jeu.arty.plusTard"), valeur: null };
    let args;
    while (args === undefined) {
      const choix = await ecran(t("jeu.arty.titre." + tk.visuel), t2("jeu.arty.question", { nom }),
        // GDD 0.95 : les propositions dans l'ordre tiré pour cette partie (la ratée change de place).
        ((tk.serie && tk.serie.ordre) || V.propositions.map((_, i) => i)).map((choix, i) => ({
          titre: t2("jeu.arty.proposition", { lettre: "ABC"[i] }), etape: "jet", lettre: V.propositions[choix], bouton: t("jeu.arty.choisir"), valeur: choix
        })), [plusTard]);
      if (choix === null) { args = null; break; }
      const lettre = V.propositions[choix], r = A.retouche;
      // Retour 105 : la retouche peut prendre des heures prévues pour un ticket que le designer doit coder.
      const prises = heuresPrises("designer", r.heures, null);
      const suite = await ecran(t("jeu.arty.suite." + tk.visuel), t2("jeu.arty.suite.question" + (tk.ficheClaire ? ".deuxieme" : ""), { nom }), [
        { titre: t("jeu.arty.jet"), etape: "jet", lettre, gain: Plateau.valeurHTML(gainVisuel({}), 6),
          cout: t("jeu.arty.jet.cout"), bouton: t("jeu.arty.garder"), valeur: { choix, retouche: false } },
        ...(tk.ficheClaire ? [{ titre: t("jeu.arty.deuxieme"), etape: "choix2", lettre, gain: Plateau.valeurHTML(gainVisuel({ deuxieme: true }), 6),
          cout: t("jeu.arty.jet.cout"), bouton: t("jeu.arty.garder"), valeur: { choix, retouche: false, deuxieme: true } }] : []),
        { titre: t2("jeu.arty.retouche", { nom }), etape: "retouche", lettre, gain: Plateau.valeurHTML(gainVisuel({ retouche: true }), 6),
          cout: t2(prises.h ? "jeu.arty.retouche.cout.prises" : "jeu.arty.retouche.cout", { nom, h: r.heures, n: r.tokens, f: prises.f }), bouton: t("jeu.arty.retoucher"),
          raison: peut("choisirVisuel", { ticket: tk.id, choix, retouche: true }), valeur: { choix, retouche: true } }
      ], [{ texte: t("jeu.arty.retour"), valeur: undefined }, plusTard]);
      args = suite;
    }
    fond.classList.remove("visible");
    await Anim.pause(250);
    fond.remove();
    return args && Object.assign({ ticket: tk.id }, args);
  }
  async function choisirVisuel(id) {
    if (occupe || bloque()) return;
    occupe = true;
    PanneauJeu.verrouiller(true);
    let args = null;
    try { args = await montrerPropositions(etat.tickets[id]); } catch (err) { console.warn("arty", err); }
    occupe = false;
    PanneauJeu.verrouiller(false);
    if (args) await agir("choisirVisuel", args);
  }

  // Retour du 13 déc. : le Brief se joue en deux étapes quand des cartes Feedback attendent, comme le Planning et le
  // Test. 1. Trier le feedback (le gros bouton du bas : avant, « Trier » était petit, en haut, et « Passer au
  // Planning » attirait l'œil) ; 2. le Backlog. L'étape 2 arrive seule quand tout est trié ; l'équipe peut aussi
  // passer sans tout trier, et y revenir. Un état d'écran, pas une règle.
  function aTrier() { return etat.temps === "brief" && !etat.fini && !Moteur.raison(etat, "trier"); }
  function auTri() { return aTrier() && etat.ecran.sansTri !== etat.cycle; }
  function triDuCycle() { return etat.fileFeedback.length > 0 || etat.journal.some((j) => j.a === "tri" && j.c === etat.cycle); }

  function allerAuTri(oui) {
    etat.ecran.sansTri = oui ? 0 : etat.cycle;
    sauver();
    majPanneau();
    parlerDuTemps();
  }

  // Retour 121 : au cycle 5, ARTY a son étape à lui, après le Backlog (« Valider le Backlog », puis la direction
  // artistique). Cinq cycles ont appris que toute idée prend une place : la commande d'ARTY, hors Backlog, ne se
  // mélange plus aux idées. Un état d'écran, pas une règle.
  function artyAuBrief() { return etat.temps === "brief" && !etat.fini && !auTri() && sectionVisuels().length > 0; }
  function auxArty() { return artyAuBrief() && etat.ecran.arty === etat.cycle; }
  function allerAArty(oui) {
    etat.ecran.arty = oui ? etat.cycle : 0;
    sauver();
    majPanneau();
    parlerDuTemps();
    // Retour 133 : les tokens d'ARTY sont offerts par Vera, la commande est donc passée d'office, une seule fois
    // par cycle (un clic de moins) ; « ↩ Annuler » la retire, et elle ne revient pas toute seule.
    if (oui && etat.ecran.artyAuto !== etat.cycle) {
      etat.ecran.artyAuto = etat.cycle;
      const quoi = visuelsPossibles().find((q) => !peut("visuel", { quoi: q }));
      if (quoi) agir("visuel", { quoi });
      else sauver();
    }
  }

  function suivantDuBrief(s) {
    const n = etat.fileFeedback.length, lot = Math.min(n, R.triParHeure);
    if (auxArty()) return Object.assign(s, { aide: t("jeu.suivant.aide.brief.arty"), retour: { texte: t("jeu.suivant.retour.backlog"), action: () => allerAArty(false) } });
    if (artyAuBrief()) {
      const valider = { texte: t("jeu.suivant.backlog"), aide: t("jeu.suivant.aide.backlog.arty"), valider: true, action: () => allerAArty(true) };
      return aTrier() ? Object.assign(valider, { retour: { texte: t2("jeu.suivant.retour.tri", { n }), action: () => allerAuTri(true) } }) : valider;
    }
    if (!auTri()) return aTrier() ? Object.assign(s, { retour: { texte: t2("jeu.suivant.retour.tri", { n }), action: () => allerAuTri(true) } }) : s;
    return {
      texte: t2(lot > 1 ? "jeu.b.trier" : "jeu.b.trier.un", { nom: NOM("chef"), n: lot }), genre: "feedback", action: () => agir("trier"),
      aide: n > R.fileMax ? t2("jeu.suivant.aide.tri.trop", { max: R.fileMax }) : t("jeu.suivant.aide.tri"),
      autre: { texte: t("jeu.suivant.sansTri"), action: () => allerAuTri(false) }
    };
  }

  // Retour 97 : un bloc par heure de tri (2 cartes), comme un bloc par ticket au Build ; on voit pourquoi il faut
  // y revenir. Nora trie dans l'ordre d'arrivée : seul le bloc du dessus a son bouton actif.
  function lotsATrier() {
    const n = etat.fileFeedback.length, lot = R.triParHeure, lignes = [];
    for (let i = 0; i * lot < n; i++) {
      const k = Math.min(lot, n - i * lot), v = { nom: NOM("chef"), n: k };
      const raison = i === 0 ? peut("trier") : i >= etat.heures.chef ? t("raison.pasAssezDHeures.chef") : t("raison.trier.ordre");
      lignes.push({
        nom: t2(k > 1 ? "jeu.feedback.lot" : "jeu.feedback.lot.un", v), detail: t2(k > 1 ? "jeu.feedback.lot.aide" : "jeu.feedback.lot.aide.un", v), feedback: true,
        boutons: [{ texte: t2("jeu.b.trier.lot", v), genre: "feedback", raison, action: () => agir("trier") }]
      });
    }
    return lignes;
  }

  // GDD 0.86 : les idées pas prévues qui attendent le choix de l'équipe (la question s'ouvre d'elle-même après le tri ;
  // la section reste là si la page a été rechargée entre-temps).
  function sectionADecider() {
    const ids = etat.aDecider || [];
    if (!ids.length) return [];
    return [{
      titre: t2("jeu.section.aDecider", { n: ids.length }),
      lignes: ids.map((id) => {
        const f = S.cartes.feedback.find((c) => c.id === id).idee, d = S.fonctionnalites[f];
        return {
          nom: t("f." + f), detail: t2("jeu.aDecider.detail", { efforts: d.efforts, interet: interet(d.etoiles) }), feedback: true,
          boutons: [{ texte: t("jeu.b.decider"), genre: "feedback", action: () => decider(id) }]
        };
      })
    }];
  }
  async function decider(id) {
    if (occupe) return;
    occupe = true;
    PanneauJeu.verrouiller(true);
    try { await deciderIdee(id); } catch (err) { console.warn("panier", err); }
    dessiner();
    PanneauJeu.verrouiller(false);
    occupe = false;
    apresAction("decider", []);
  }

  function panneauBrief() {
    const n = etat.fileFeedback.length, etapes = artyAuBrief() ? ".arty" : "";
    if (auxArty()) {
      return {
        titre: t("jeu.panneau.titre.brief.arty" + (triDuCycle() ? ".3" : ".2")), aide: t2("jeu.panneau.aide.brief.arty", { nom: NOM("designer") }), infos: infosEquipe(),
        sections: sectionVisuels()
      };
    }
    if (auTri()) {
      return {
        titre: t("jeu.panneau.titre.brief.tri" + etapes), aide: t("jeu.panneau.aide.brief.tri"), infos: infosEquipe(),
        sections: [...sectionADecider(), {
          titre: t2("jeu.section.feedback", { n }),
          lignes: lotsATrier()
        }]
      };
    }
    // Retour 126 : le Backlog toujours en haut, dans un cadre, à la même place ; dessous, ce qu'on peut réparer
    // (retour 107 : avant d'ajouter du contenu) ; puis les cartes à décider, et les idées.
    const sections = [{
      titre: t2("jeu.section.backlog", { n: etat.backlog.length, max: R.backlogPlaces }), classe: "jeu-section-backlog",
      // Au cycle 1, la phrase sous le titre dit déjà quoi faire : pas besoin de « Le Backlog est vide ».
      vide: etat.cycle === 1 ? undefined : t("jeu.vide.backlog"), compacte: true,
      note: etat.cycle === 1 ? t2("jeu.note.backlog.mvp", { n: R.backlogPlaces }) : undefined,
      lignes: etat.backlog.map((id, i) => Object.assign(ligneCompacte(id), { rang: String(i + 1), boutons: [
        { texte: "↑", titre: t("jeu.b.monter"), raison: i === 0 ? " " : null, action: () => agir("ordonner", { ticket: id, place: i - 1 }) },
        { texte: t("jeu.b.auxIdees"), titre: t("jeu.b.auxIdees.titre"), raison: peut("versIdees", { ticket: id }), action: () => agir("versIdees", { ticket: id }) }
      ] }))
    }];
    sections.push(...sectionPeaufiner().filter((x) => x.reparer), ...sectionADecider());
    // Le chef de projet n'a plus d'heure : les cartes qui restent attendent le prochain Brief.
    if (n && !aTrier()) sections.push({ titre: t2("jeu.section.feedback", { n }), vide: peut("trier"), lignes: [] });
    // Une ligne par ticket : on voit toutes les idées d'un coup. Un clic sur une idée l'envoie au Backlog.
    sections.push({
      titre: t2("jeu.section.idees", { n: etat.idees.length }),
      vide: t("jeu.vide.idees"), compacte: true,
      lignes: etat.idees.map((f) => {
        const r = peut("versBacklog", { f }), action = () => agir("versBacklog", { f });
        return Object.assign(ligneCompacte(f), { action, raison: r, boutons: [
          { texte: t("jeu.b.auBacklog"), titre: t("jeu.b.auBacklog.titre"), genre: "backlog", raison: r, action }
        ] });
      })
    });
    sections.push(...sectionPeaufiner().filter((x) => !x.reparer));
    return { titre: t((triDuCycle() ? "jeu.panneau.titre.brief.choix" : "jeu.panneau.titre.brief") + etapes), aide: t("jeu.panneau.aide.brief"), infos: infosEquipe(), sections };
  }

  function panneauPlanning() {
    const cap = Moteur.regle(etat, "pixCapacite");
    const libre = Moteur.pixLibre(etat);
    const res = reservations();
    const assigner = etat.backlog.map((id) => {
      const tk = etat.tickets[id], resp = respDe(id);
      // Les visuels vont à ARTY (GDD 0.73) : un seul bouton.
      if (tk.visuel) return ligneTicket(tk, t("jeu.detail.visuel"), [
        { texte: t2("jeu.b.arty", { n: R.arty.tokensParVisuel }), titre: t("jeu.b.arty.titre"), genre: "arty", raison: peut("assigner", { ticket: id, par: "arty" }), action: () => agir("assigner", { ticket: id, par: "arty" }) }
      ]);
      // PIX fait {cap} efforts par cycle : au-delà, le ticket attend le cycle suivant (le bouton le dit).
      // Au cycle 1 (GDD 0.49), un ticket qui n'entre pas en entier chez PIX ne peut pas lui être confié : le bouton
      // se grise et dit pourquoi (« confiez-le à un développeur »).
      // GDD 1.20 : déjà codé, il part tout seul au Test en entrant au Planning. Le bouton ne sert plus qu'à une partie
      // sauvegardée en plein Planning avant cette règle.
      if (Moteur.fini(tk)) return ligneTicket(tk, t("jeu.detail.versTest"), [
        { texte: t("jeu.b.auTest"), genre: "resp", raison: peut("assigner", { ticket: id, par: "test" }), action: () => agir("assigner", { ticket: id, par: "test" }) }
      ]);
      const reste = tk.total - tk.efforts.length;
      const raisonPix = peut("assigner", { ticket: id, par: "pix" });
      const clePix = Moteur.raison(etat, "assigner", { ticket: id, par: "pix" });
      const bloque = clePix === "raison.pixPlein" || clePix === "raison.pixPresquePlein";
      const quand = libre >= reste ? "" : bloque ? ".bloque" : libre > 0 ? ".partiel" : ".plein";
      // Le développeur aussi : ses heures déjà réservées ne sont plus libres (le bouton le dit).
      const h = reste * R.effortHumain;
      const libresH = Math.max(0, etat.heures[resp] - res.total[resp]);
      const quandH = libresH >= h ? "" : libresH > 0 ? ".partiel" : ".plein";
      const valeursH = { nom: NOM(resp), lettre: t("role." + resp + ".court"), h, libre: quandH ? libresH : libresH - h };
      return ligneTicket(tk, etatDuTicket(tk) || undefined, [
        { texte: t2("jeu.b.pix" + quand, { n: reste, libre, cycle: etat.cycle + 1 }), titre: t2("jeu.b.pix" + quand + ".titre", { cap, libre }), genre: "pix", raison: raisonPix, action: () => agir("assigner", { ticket: id, par: "pix" }) },
        { texte: t2("jeu.b.resp" + quandH, valeursH), titre: t2("jeu.b.resp" + quandH + ".titre", valeursH), genre: "resp", raison: peut("assigner", { ticket: id, par: "resp" }), action: () => agir("assigner", { ticket: id, par: "resp" }) }
      ]);
    });
    const prompts = ticketsAPrompt().filter((tk) => !tk.prompt).map((tk) => {
      const b = [];
      // Des specs détaillées ne sont proposées que pour une grosse fonctionnalité (GDD 0.38).
      // GDD 1.0 : la fiche de specs (une par cycle) les remplace quand elle est libre. GDD 1.6 : une fois la fiche du
      // cycle prise, une grosse fonctionnalité qui en a une retrouve le choix entre 1 et 2 heures.
      const fiche = Moteur.ficheOuverte(etat, tk);
      const niveaux = fiche ? ["fiche"] : tk.total >= R.specsDetailleesDes ? ["simple", "detaille"] : ["simple"];
      // Retour 127 : le même geste pour tous les tickets (qui écrit, combien d'heures) ; la fiche n'est qu'une réaction
      // de l'agent, qui pose ses questions au clic. Rien ne la signale avant.
      niveaux.forEach((niveau) => redacteurs(tk).forEach((role) => b.push(avecHeuresPrises({
        texte: t2("jeu.b.prompt." + niveau, { nom: NOM(role), h: R.prompt[niveau] }), genre: "prompt",
        titre: t(tk.visuel ? "jeu.b.prompt.arty.titre" : "jeu.b.prompt." + (niveau === "fiche" ? "simple" : niveau) + ".titre"),
        raison: peut("prompt", { ticket: tk.id, niveau, role, floues: [] }),
        action: () => fiche ? remplirFiche(tk.id, role) : agir("prompt", { ticket: tk.id, niveau, role })
      }, role, R.prompt[niveau]))));
      return ligneTicket(tk, t(tk.visuel ? "jeu.detail.attendPrompt.arty" : "jeu.detail.attendPrompt"), b);
    });
    // Les tickets confiés aux développeurs ce Planning : on peut encore annuler (GDD 0.49).
    // Un ticket à moitié codé au cycle d'avant y est aussi (sans annulation possible) : il réserve des heures.
    // Une ligne compacte par ticket confié (retour du 11 déc. : tout doit tenir sur un écran de 13 pouces).
    const chezDevs = ticketsEnRoute().filter((tk) => tk.par === "resp" && tk.station === "build")
      .map((tk) => Object.assign(ligneCompacte(tk.id), { boutons: [boutonAnnuler(tk)] }));
    const chezArty = ticketsEnRoute().filter((tk) => tk.par === "arty" && tk.station === "prompt")
      .map((tk) => Object.assign(ligneCompacte(tk.id), { boutons: [boutonAnnuler(tk)] }));
    const prets = ticketsAPrompt().filter((tk) => tk.prompt)
      .map((tk) => ligneTicket(tk, t("jeu.detail.promptEcrit." + (tk.visuel ? "arty" + (tk.ficheClaire ? ".claire" : "") : tk.ficheClaire ? "claire" : tk.prompt)),
        // Retour 132 : tant qu'on est au Planning, un prompt choisi s'annule (ses heures reviennent) ; pas une fiche remplie.
        Moteur.raison(etat, "annulerPrompt", { ticket: tk.id }) ? [] : [{ texte: t("jeu.b.annulerPrompt"), titre: t("jeu.b.annulerPrompt.titre"), genre: "garder",
          action: () => agir("annulerPrompt", { ticket: tk.id }) }]));
    const arty = chezArty.length ? ".arty" : "";      // les textes citent ARTY seulement s'il a du travail
    // La charge de PIX se lit sur le plateau (sa réserve) et sur ses boutons : plus de pastille ici.
    const infos = infosEquipe().concat(infoVersionLongue());
    // Retour du 11 déc. : le Planning se joue en deux étapes dans la zone d'action, pour ne pas tout mélanger.
    // 1. Qui fait quoi ? (l'assignation, avec « Annuler ») ; 2. Specs et prompts (Nora et Sam écrivent pour PIX).
    if (auxPrompts()) {
      return {
        titre: t("jeu.panneau.titre.prompts"), aide: t2("jeu.panneau.aide.prompts" + arty, { chef: NOM("chef"), designer: NOM("designer"), programmeur: NOM("programmeur") }), infos,
        sections: [{ titre: t("jeu.section.prompts" + arty), vide: t("jeu.vide.prompts"), lignes: prompts.concat(prets) }]
      };
    }
    const chezPix = etat.filePix.map((id) => etat.tickets[id])
      .map((tk) => Object.assign(ligneCompacte(tk.id), { boutons: [boutonAnnuler(tk)] }));
    // GDD 1.20 (retour 153) : ce qui est déjà codé part tout seul au Test en entrant au Planning ; la ligne dit pourquoi.
    const versTest = ticketsEnRoute().filter((tk) => tk.par === "test").map((tk) => ligneTicket(tk, t("jeu.detail.versTest"), []));
    return {
      titre: t("jeu.panneau.titre.planning"), aide: t("jeu.panneau.aide.planning"), infos,
      sections: [{ titre: t("jeu.section.assigner"), vide: t("jeu.vide.assigner"), lignes: assigner }]
        .concat(chezPix.length ? [{ titre: t2("jeu.section.chezPix", { n: chezPix.length }), compacte: true, lignes: chezPix }] : [])
        .concat(chezArty.length ? [{ titre: t2("jeu.section.chezArty", { n: chezArty.length }), compacte: true, lignes: chezArty }] : [])
        .concat(chezDevs.length ? [{ titre: t2("jeu.section.chezDevs", { n: chezDevs.length }), compacte: true, lignes: chezDevs }] : [])
        .concat(versTest.length ? [{ titre: t2("jeu.section.versTest", { n: versTest.length }), compacte: true, lignes: versTest }] : [])
    };
  }

  // GDD 1.0 : la fiche de specs en grand (js/fiche-specs.js), puis l'heure de prompt. Le chrono attend, comme pour toutes
  // les fiches. « Plus tard » : rien n'est dépensé.
  async function remplirFiche(id, role) {
    if (occupe || bloque()) return;
    occupe = true;
    PanneauJeu.verrouiller(true);
    let r = null;
    // Retour 127 : la première fois de la partie, K6 dit franchement pourquoi l'agent pose ses questions ici seulement.
    const pourquoi = !etat.ecran.fichePourquoi;
    try { r = await FicheSpecs.ouvrir({ f: etat.tickets[id].visuel || etat.tickets[id].f, role, nom: NOM(role), heures: R.prompt.fiche, pourquoi }); } catch (err) { console.warn("fiche", err); }
    if (pourquoi) { etat.ecran.fichePourquoi = true; sauver(); }
    occupe = false;
    PanneauJeu.verrouiller(false);
    if (r) await agir("prompt", { ticket: id, niveau: "fiche", role, floues: r.floues });
  }

  // Le Planning en deux étapes : l'équipe en est-elle à l'écriture des prompts ? (un état d'écran, pas une règle)
  function auxPrompts() { return etat.temps === "planning" && etat.ecran.prompts === etat.cycle; }
  // Les tickets des agents IA qui ont besoin d'un prompt : ceux de PIX, puis les visuels d'ARTY (GDD 0.75).
  function ticketsAPrompt() {
    return etat.filePix.map((id) => etat.tickets[id]).concat(ticketsEnRoute().filter((tk) => tk.par === "arty" && tk.station === "prompt"));
  }
  function promptsAEcrire() { return ticketsAPrompt().some((tk) => !tk.prompt); }

  function allerAuxPrompts(oui) {
    etat.ecran.prompts = oui ? etat.cycle : 0;
    if (oui) { const vues = etat.ecran.filesVues || (etat.ecran.filesVues = []); if (!vues.includes("specs")) vues.push("specs"); }
    etat.ecran.k6 = oui ? { cle: etat.cycle === 1 ? "jeu.k6.c1.prompts" : ticketsAPrompt().some((tk) => tk.visuel) ? "jeu.k6.prompts.arty" : "jeu.k6.prompts", temps: etat.temps + etat.cycle,
                            valeurs: { chef: NOM("chef"), designer: NOM("designer") } } : null;
    sauver();
    majPanneau();
    parlerDuTemps();
  }

  // Pendant l'écriture des prompts, Nora et Sam ressortent au pilotage ; les autres s'estompent.
  function eclairerRedacteurs() {
    // Au Test, l'étape du fun est celle du designer ; au Brief, le tri est celle du chef de projet : même effet.
    const roles = auxPrompts() ? [...new Set(ticketsAPrompt().flatMap(redacteurs))] : auFun() && funATester() ? ["designer"] : auTri() ? ["chef"] : [];
    const oui = roles.length > 0;
    const soleil = document.querySelector(".soleil");
    if (!soleil) return;
    soleil.classList.toggle("avec-redacteurs", oui);
    soleil.querySelectorAll(".role").forEach((r) => r.classList.toggle("redacteur", roles.includes(r.dataset.role)));
  }

  // Annuler une assignation (GDD 0.49) : le ticket revient en tête du Backlog.
  function boutonAnnuler(tk) {
    return { texte: t("jeu.b.annuler"), titre: t("jeu.b.annuler.titre"), genre: "garder",
             raison: peut("desassigner", { ticket: tk.id }), action: () => agir("desassigner", { ticket: tk.id }) };
  }

  // Retour du 13 déc. : l'action attendue est toujours le gros bouton du bas. Au Build, « Tout coder » d'abord,
  // puis « Passer au Test ».
  function suivantDuBuild(s) {
    const tout = simulerToutCoder();
    // Le premier jet d'ARTY d'abord : le retoucher prend 2 heures au designer (GDD 0.75). « Plus tard » : après le code.
    // On ne passe pas au Test sans l'avoir regardé (le garder ne coûte rien).
    const visuels = visuelsAChoisir(), code = tout.n > 0 && tout.complet;
    if (visuels.length && (etat.ecran.sansArty !== etat.cycle || !code)) {
      return {
        texte: t("jeu.suivant.arty"), genre: "arty", aide: t2("jeu.suivant.aide.arty", { nom: NOM("designer") }),
        action: () => choisirVisuel(visuels[0].id),
        autre: code ? { texte: t("jeu.suivant.sansArty"), action: () => { etat.ecran.sansArty = etat.cycle; sauver(); majPanneau(); } } : null
      };
    }
    if (!tout.n || !tout.complet) return s;
    return {
      texte: t2(tout.n > 1 ? "jeu.b.toutCoder" : "jeu.b.toutCoder.un", { n: tout.n }), genre: "resp",
      aide: t("jeu.suivant.aide.toutCoder"), action: toutCoder,
      autre: coderDAbord() ? null : { texte: t("jeu.suivant.sansCoder"), action: suivant }
    };
  }

  function panneauBuild() {
    // Si les heures suffisent pour tout, un seul bouton « Tout coder » (pas de vrai choix) ;
    // sinon, l'équipe choisit ticket par ticket qui passe en premier.
    const tout = simulerToutCoder();
    const parTicket = !(tout.n > 0 && tout.complet);   // aussi quand plus personne ne peut coder : le bouton grisé dit pourquoi
    const humains = ticketsEnRoute().filter((tk) => tk.par === "resp" && tk.station === "build").map((tk) => {
      const resp = respDe(tk.id);
      // Qui code quoi : le nom du développeur reste sur la ligne, même quand « Tout coder » remplace les boutons.
      return ligneTicket(tk, t2("jeu.detail.avancement.par", { nom: NOM(resp), lettre: t("role." + resp + ".court"), faits: tk.efforts.length, total: tk.total }), parTicket ? [
        avecHeuresPrises({ texte: t2("jeu.b.coder", { nom: NOM(resp), h: R.effortHumain }), genre: "resp", raison: peut("coder", { ticket: tk.id }), action: () => agir("coder", { ticket: tk.id }) },
          resp, R.effortHumain, tk.id)
      ] : []);
    });
    const sectionCoder = { titre: t("jeu.section.coder"), vide: t("jeu.vide.coder"), lignes: humains };
    // « Tout coder » est le gros bouton du bas (suivantDuBuild).
    if (tout.n && !tout.complet) sectionCoder.note = t("jeu.note.choisirCoder");
    const pix = ticketsEnRoute().filter((tk) => tk.par === "pix" && tk.station !== "test")
      .map((tk) => ligneTicket(tk, t2(tk.prompt ? "jeu.detail.pixAttend" : "jeu.detail.sansPrompt", { faits: tk.efforts.length, total: tk.total }), []));
    const finis = ticketsEnRoute().filter((tk) => tk.station === "test").map((tk) => ligneTicket(tk, tk.visuel ? detailVisuel(tk) : t("jeu.detail.fini"), []));
    const arty = visuelsAChoisir().map((tk) => ligneTicket(tk, t("jeu.detail.propositions"), [
      { texte: t("jeu.b.propositions"), genre: "arty", action: () => choisirVisuel(tk.id) }
    ]));
    return {
      titre: t("jeu.panneau.titre.build"), aide: t("jeu.panneau.aide.build"), infos: infosEquipe().concat(infoVersionLongue()),
      sections: [
        ...(arty.length ? [{ titre: t("jeu.section.arty"), lignes: arty }] : []),
        ...(humains.length || !arty.length ? [sectionCoder] : []),
        // Retour du 11 déc. : la section PIX n'apparaît que s'il a du travail en cours (« PIX n'a rien en cours » prenait de la place).
        ...(pix.length ? [{ titre: t("jeu.section.pix"), lignes: pix }] : []),
        { titre: t("jeu.section.finis"), vide: t("jeu.vide.finis"), lignes: finis }
      ]
    };
  }

  function etatCarte(e, tk) {
    if (!e.carte) return t(tk.correctif ? "jeu.carte.correctif" : "jeu.carte.sans");
    if (e.corrigee) return t("jeu.carte.corrigee");
    return e.connue ? t("jeu.resultat." + Moteur.resultat(e.carte)) : t("jeu.carte.cachee");
  }

  // Retour du 13 déc. : le Test se joue en deux étapes dans la zone d'action, comme le Planning. 1. Ça marche ?
  // (SCAN, code review, corriger les bugs) ; 2. C'est fun ? (le designer teste toute la version, GDD 0.60).
  // Le gros bouton du bas mène de l'une à l'autre : avant, « Tester la version » était en haut, et on ne le voyait
  // plus après avoir corrigé les bugs. Un état d'écran, pas une règle : on peut revenir aux bugs.
  function auTest() { return ticketsEnRoute().filter((tk) => tk.station === "test"); }
  function funCache() { return auTest().some((tk) => tk.fun && !tk.fun.connue); }
  function funATester() { return funCache() && !Moteur.raison(etat, "testVersion"); }
  function aUneCarte(tk) { return tk.efforts.some((e) => e.carte || e.corrigee); }
  // Y a-t-il une étape du fun ? Oui si le designer peut tester, si un Pas fun est connu, ou si l'équipe y est déjà.
  function etapeFun() {
    return funATester() || etat.ecran.fun === etat.cycle || auTest().some((tk) => Moteur.problemesConnus(tk).some((p) => p.type === "pasfun"));
  }
  function auFun() {
    return etat.temps === "test" && !etat.fini && etapeFun() && (etat.ecran.fun === etat.cycle || !auTest().some(aUneCarte));
  }

  function allerAuFun(oui) {
    etat.ecran.fun = oui ? etat.cycle : 0;
    etat.ecran.k6 = oui ? { cle: etat.cycle === 1 ? "jeu.k6.c1.fun" : "jeu.k6.fun", temps: etat.temps + etat.cycle, valeurs: { nom: NOM("designer") } } : null;
    sauver();
    majPanneau();
    parlerDuTemps();
  }

  // Le bouton du bas pendant le Test : vers le fun, puis le test de la version, puis la Release.
  function suivantDuTest(s) {
    const h = Moteur.heuresTestVersion(etat);
    if (!auFun()) {
      if (!etapeFun()) return s;
      const bugs = auTest().some((tk) => Moteur.problemesConnus(tk).some((p) => p.type !== "pasfun"));
      const cachees = auTest().some((tk) => tk.efforts.some((e) => e.carte && !e.connue));
      // Retour du 14 déc. (cycle 1), étendu à tous les cycles par le retour 107 : « Tester le fun » reste grisé tant que
      // l'équipe n'a vérifié aucun code (SCAN ou code review) alors qu'elle le peut. Même règle que verifierDAbord.
      // Dès le cycle 3 (GDD 1.21), rien n'est grisé : l'avertissement vient au moment de passer à la Release.
      const bloque = !peutPublierSansVerifier() && codeAVerifier()
        && !etat.journal.some((j) => ["scanner", "codeReview"].includes(j.a) && j.c === etat.cycle);
      return {
        texte: t("jeu.suivant.fun"), action: () => allerAuFun(true), raison: bloque ? t("raison.codeDAbord") : null,
        aide: t(bloque ? "jeu.suivant.aide.test.bloque" : "jeu.suivant.aide.fun" + (bugs ? ".bugs" : cachees ? "" : ".pret"))
      };
    }
    const retour = auTest().some(aUneCarte) ? { texte: t("jeu.suivant.retour.bugs"), action: () => allerAuFun(false) } : null;
    if (!funATester()) return Object.assign(s, { retour });
    return {
      texte: t2("jeu.b.version", { nom: NOM("designer"), h }), genre: "fun", action: () => { etat.ecran.fun = etat.cycle; agir("testVersion"); },
      aide: h > R.testVersion.heures ? t2("jeu.note.versionLongue", { des: R.testVersion.longueDes, h }) : t("jeu.suivant.aide.version"),
      retour, autre: !verifierDAbord() ? { texte: t("jeu.suivant.sansFun"), action: suivant }
        : peutPublierSansVerifier() ? { texte: t("jeu.suivant.sansFun"), action: avertirSansVerifier } : null
    };
  }

  // Au Planning et au Build : une pastille rappelle que le test de la version prendra 2 heures.
  function infoVersionLongue() {
    const h = Moteur.heuresTestVersion(etat, true);
    return h > R.testVersion.heures ? [{ texte: t2("jeu.info.versionLongue", { h, nom: NOM("designer") }) }] : [];
  }

  function panneauTest() {
    const fun2 = auFun();
    const deux = fun2 || etapeFun();
    const tous = auTest();
    // Étape 1 : seulement les tickets qui ont une carte Contrôle Qualité ; étape 2 : ceux qui ont une carte Fun
    // (et ceux qui ont encore un problème connu). Sans étape du fun, une seule liste, comme avant.
    const choisis = tous.filter((tk) => fun2 ? tk.fun || Moteur.problemesConnus(tk).length : aUneCarte(tk));
    const lignes = (choisis.length ? choisis : tous).map((tk) => {
      // Un visuel d'ARTY n'a rien à vérifier : l'équipe l'a déjà regardé.
      if (tk.visuel) return ligneTicket(tk, detailVisuel(tk), []);
      const b = [];
      // Un bug ou un Pas fun se corrige par le responsable (1 heure) ; un bug du code de PIX, aussi par PIX (1 token, une fois
      // par cycle, GDD 0.76).
      const quoi = deux && !fun2 ? "bug" : undefined;
      const problemes = Moteur.problemesConnus(tk).filter((p) => !quoi || p.type !== "pasfun");
      if (Moteur.bugsDePix(tk).length) b.push({ texte: t2("jeu.b.corriger.pix", { n: Moteur.regle(etat, "coutAgent") }), genre: "pix", raison: peut("corriger", { ticket: tk.id, par: "pix" }), action: () => agir("corriger", { ticket: tk.id, par: "pix" }) });
      if (problemes.length) b.push({ texte: t2("jeu.b.corriger", { nom: NOM(respDe(tk.id)) }), genre: "corriger", raison: peut("corriger", { ticket: tk.id, quoi }), action: () => agir("corriger", { ticket: tk.id, quoi }) });
      if (!fun2) tk.efforts.forEach((e, i) => {
        if (!e.carte || e.connue) return;
        b.push({ texte: plusDeTokens() ? t("jeu.b.scan.vide") : t2("jeu.b.scan", { n: i + 1 }), genre: "pix", raison: peut("scanner", { ticket: tk.id, effort: i }), action: () => agir("scanner", { ticket: tk.id, effort: i }) });
        b.push({ texte: t2("jeu.b.review", { n: i + 1, nom: NOM("programmeur") }), genre: "resp", raison: peut("codeReview", { ticket: tk.id, effort: i }), action: () => agir("codeReview", { ticket: tk.id, effort: i }) });
      });
      const cartes = tk.efforts.map((e, i) => t2("jeu.detail.effort", { n: i + 1, etat: etatCarte(e, tk) })).join(" · ");
      const fun = tk.fun ? t2("jeu.detail.fun", { etat: tk.fun.corrigee ? t("jeu.carte.corrigee") : tk.fun.connue ? t("jeu.resultat." + Moteur.resultat(tk.fun.carte)) : t("jeu.carte.cachee") }) : "";
      const bugs = problemes.some((p) => p.type !== "pasfun");
      return ligneTicket(tk, (fun2 ? [fun, bugs ? cartes : ""] : [cartes, deux ? "" : fun]).filter(Boolean).join(" · "), b);
    });
    const infos = infosEquipe();
    if (!fun2 && plusDeTokens()) infos.push({ texte: t("jeu.info.scan.vide"), genre: "alerte" });
    else if (!fun2) infos.push({ texte: t2("jeu.info.scan", { n: Moteur.regle(etat, "scanCapacite") - etat.scanFaits }), genre: "pix" });
    // L'effort de secours de PIX (GDD 0.76), s'il a du code au Test.
    if (!fun2 && !plusDeTokens() && tous.some((tk) => tk.efforts.some((e) => e.qui === "pix"))) infos.push({ texte: t("jeu.info.pixSecours" + (Moteur.pixSecoursLibre(etat) ? "" : ".pris")), genre: "pix" });
    const noms = { designer: NOM("designer"), programmeur: NOM("programmeur"), h: Moteur.heuresTestVersion(etat) };
    if (fun2) {
      const pasfun = tous.some((tk) => Moteur.problemesConnus(tk).length);
      return {
        titre: t(tous.some(aUneCarte) ? "jeu.panneau.titre.test.fun" : "jeu.panneau.titre.test.funseul"), infos,
        aide: funATester() ? t2("jeu.panneau.aide.test.fun", noms) : t(pasfun ? "jeu.panneau.aide.test.pasfun" : "jeu.panneau.aide.test.funfini"),
        sections: [{ titre: t2("jeu.section.version", { n: Moteur.tailleVersion(etat) }), lignes }]
      };
    }
    // Pas d'étape du fun si le designer n'a plus assez d'heures : on le dit.
    const note = funCache() && !funATester() ? t2("jeu.note.plusDeFun", noms) : undefined;
    return {
      titre: t(deux ? "jeu.panneau.titre.test.bugs" : "jeu.panneau.titre.test"),
      aide: t2("jeu.panneau.aide.test.bugs" + (plusDeTokens() ? ".vide" : ""), noms),
      infos, sections: [{ titre: t("jeu.section.atester"), note, vide: t("jeu.vide.atester"), lignes }]
    };
  }

  function pretsAPublier() { return ticketsEnRoute().filter((tk) => tk.station === "test" && Moteur.fini(tk)); }

  // La Release publie la version entière : toutes les fonctionnalités finies, sauf celles que l'équipe a
  // désactivées (feature flag). GDD 0.44 : toute fonctionnalité finie peut l'être (pas vérifiée, problème connu,
  // ou simplement pas prête à montrer) ; elle attend la version suivante.
  function desactivees() {
    return (etat.ecran.desactivees || []).filter((id) => pretsAPublier().some((tk) => tk.id === id && peutEtreOff(tk)));
  }
  // GDD 1.7 : l'interrupteur est celui de la fonctionnalité. Off sur une nouvelle : elle attend la version suivante. Off sur
  // le correctif d'une fonctionnalité en ligne : elle s'éteint dans le jeu en ligne. Un Must ne s'éteint pas.
  function eteindrait(tk) { return Moteur.eteignable(etat, tk); }
  function peutEtreOff(tk) { return !tk.correctif || tk.peaufine || tk.visuel || eteindrait(tk); }
  function aEteindre() { return desactivees().filter((id) => eteindrait(etat.tickets[id])); }

  // Les fonctionnalités finies mais pas publiées : à la Release, celles qu'on désactive ; à la Review, celles
  // qui ont attendu (elles restent au Test et repartent dans la version suivante).
  function nonPubliees() {
    if (etat.fini) return [];
    if (etat.temps === "release") return desactivees();
    if (etat.temps === "review") return pretsAPublier().map((tk) => tk.id);
    return [];
  }

  // GDD 1.18 : sur la carte E3 ou E4, si les vagues ne sont pas en ligne, l'avertissement : la partie sera trop courte.
  function avertirJeuCourt(ev, regles) {
    const malus = (regles.demo && regles.demo.courte) || (regles.streameuse && regles.streameuse.courte);
    return malus && Moteur.jeuCourt(etat) ? t2("jeu.ev." + ev + ".courte", { note: formaterNote(malus) }) : null;
  }

  // E3 (cycle 4) : à la Release, où en sera la démo de Vera avec les interrupteurs actuels (retour 93).
  // On publie sur une copie de la partie, sans les cartes encore cachées : la prévision ne dit que ce que l'équipe sait.
  function previsionDemo() {
    if (etat.temps !== "release" || !Moteur.contenuDemo(etat)) return null;
    const copie = JSON.parse(JSON.stringify(etat));
    let risque = false;
    selection().forEach((id) => {
      const tk = copie.tickets[id];
      tk.efforts.forEach((e) => { if (e.carte && !e.connue) { e.carte = null; risque = true; } });
      if (tk.fun && !tk.fun.connue) { tk.fun = null; risque = true; }
    });
    const r = Moteur.agir(copie, "publier", { tickets: selection(), eteindre: aEteindre() });
    const d = r.ok && r.effets.find((e) => e.type === "demoVera");
    if (!d) return null;
    return t2("jeu.release.demo." + (d.cause || d.resultat), { n: d.n, vise: d.vise, liste: d.liste.join(", "), note: formaterNote(Math.abs(d.delta)) })
      + (d.courte ? " " + t2("jeu.release.demo.courte", { note: formaterNote(-d.courte) }) : "")
      + (risque ? " " + t("jeu.release.demo.risque") : "");
  }

  function selection() {
    const off = desactivees();
    return pretsAPublier().map((tk) => tk.id).filter((id) => !off.includes(id));
  }

  function panneauRelease() {
    const off = desactivees();
    const basculer = (id) => {
      etat.ecran.desactivees = off.includes(id) ? off.filter((x) => x !== id) : off.concat(id);
      sauver();
      majPanneau();
    };
    const lignes = pretsAPublier().map((tk) => {
      const pb = Moteur.problemesConnus(tk);
      const eteinte = off.includes(tk.id);
      const cachees = tk.efforts.filter((e) => e.carte && !e.connue).length + (tk.fun && !tk.fun.connue ? 1 : 0);
      const fige = !peutEtreOff(tk);
      const detail = eteinte ? t(eteindrait(tk) ? "jeu.detail.eteinte" : "jeu.detail.desactivee")
        : pb.length ? t2("jeu.detail.problemes", { liste: pb.map((p) => t2("jeu.detail.probleme", { resultat: t("jeu.resultat." + p.type).replace(/\s*!$/, ""), phrase: Pioches.phrase(p.carte, tk.id) })).join(" · ") })
        : cachees ? t("jeu.detail.nonVerifie") : tk.visuel ? detailVisuel(tk) : t2("jeu.detail.verifie", { nom: NOM("designer") });
      // Un petit interrupteur On / Off sur chaque fonctionnalité, dans sa ligne : l'équipe choisit ce qu'elle publie.
      const genre = fige ? ".must" : eteindrait(tk) ? ".correctif" : "";
      const interrupteur = {
        allume: !eteinte, on: t("jeu.interrupteur.on"), off: t("jeu.interrupteur.off"), fige,
        titre: t((eteinte ? "jeu.interrupteur.titre.off" : "jeu.interrupteur.titre.on") + genre), action: () => { if (!fige) basculer(tk.id); }
      };
      return Object.assign(ligneTicket(tk, detail, []), { marque: pb.length && !eteinte ? "!" : null, eteinte, interrupteur });
    });
    return {
      titre: t("jeu.panneau.titre.release"), aide: t("jeu.panneau.aide.release"), infos: infosEquipe(),
      sections: [{ titre: t2("jeu.section.publier", { n: selection().length }), vide: t("jeu.vide.publier"), lignes }]
    };
  }

  function panneauReview() {
    const h = etat.historique[etat.historique.length - 1] || {};
    const lignes = (h.publies || []).map((id) => {
      const f = Plateau.idBase(id);
      return ligneTicket(id, t2(Moteur.mvp(etat) ? "jeu.detail.gamersLive" : "jeu.detail.gamersLive.pasmvp", { interet: interet(Moteur.etoilesLive(etat, f)) }), []);
    });
    const infos = [];
    const nouvelles = etat.fileFeedback.length;
    const sections = [{ titre: t("jeu.section.publies"), vide: t("jeu.vide.publies"), lignes }];
    // Ce que les gamers ont découvert (les cartes que l'équipe n'avait pas retournées), et ce qui revient vers l'équipe.
    const problemes = etat.ecran.decouvertes || [];
    const dernier = etat.cycle >= R.cycles;
    if (lignes.length) {
      sections.push({
        titre: t("jeu.section.decouvertes"), vide: t("jeu.vide.decouvertes"),
        lignes: problemes.map((d) => ({
          id: d.f, nom: Plateau.nomF(d.f), marque: "!",
          detail: chiffresSeuls(d) ? t((dernier ? "jeu.chiffres.fin." : "jeu.detail.chiffres.") + d.resultat) :
            t2(d.decouvert ? "jeu.detail.decouverte" : "jeu.detail.connu", { resultat: t(d.decouvert ? "jeu.ex.crash" : "jeu.resultat." + d.resultat).replace(/\s*!$/, "") }) +
            (dernier ? "" : " " + t((etat.ecran.correctifs || []).includes(d.f) && d.resultat === "bloquant" ? "jeu.detail.correctifAuto" : "jeu.detail.attendFeedback")),
          boutons: []
        }))
      });
    }
    if (nouvelles && !dernier) sections.push({ titre: t2("jeu.section.nouveauxFeedback", { n: nouvelles }), lignes: [], vide: t("jeu.feedback.prochainBrief") });
    if (etat.fini) {
      return {
        titre: t(aDebloquer() ? "jeu.fin.titre" : "jeu.fin.test.titre"),
        aide: t2(aDebloquer() ? "jeu.fin.texte" : "jeu.fin.test.texte", { score: formater(etat.score) }), infos, sections,
        pied: [{ texte: aDebloquer() ? t2("jeu.fin.debloquer", { n: etat.cycle + 1 }) : t("jeu.fin.bilan"), principal: true, action: () => { etat.ecran.finVue = false; sauver(); majDepart(); } }]
      };
    }
    // Rejouer à la version en ligne, tant que la Review est ouverte.
    const cleRejouer = !jouable() ? "jeu.build.viser.rejouer" : !Moteur.mvp(etat) ? "jeu.build.plante.rejouer"
      : etat.cycle === 1 ? "jeu.build.mvp.rejouer" : "jeu.build.version.rejouer";
    const pied = jouable() || etat.cycle === 1
      ? [{ texte: t(cleRejouer), action: () => BuildJouable.jouer(optionsBuild()) }]
      : [];
    return { titre: t2("jeu.panneau.titre.review", { n: etat.cycle }), aide: t("jeu.panneau.aide.review"), infos, sections, pied };
  }

  const PANNEAUX = { brief: panneauBrief, planning: panneauPlanning, build: panneauBuild, test: panneauTest, release: panneauRelease, review: panneauReview };

  function majPanneau() {
    const c = PANNEAUX[etat.temps]();
    if (!etat.fini) c.suivant = { texte: texteSuivant(), aide: t("jeu.suivant.aide." + etat.temps), action: suivant };
    if (c.suivant && etat.temps === "planning") {
      if (auxPrompts()) {
        c.suivant.aide = t("jeu.suivant.aide.prompts" + (ticketsAPrompt().some((tk) => tk.visuel) ? ".arty" : ""));
        c.suivant.retour = { texte: t("jeu.suivant.retour.planning"), action: () => allerAuxPrompts(false) };
      } else if (etat.backlog.length && !etat.fini) {
        // Retour 94 : des tickets que personne ne prend restent au Backlog (et au dernier cycle, ils ne seront jamais faits).
        const n = etat.backlog.length;
        c.suivant.aide = t2("jeu.suivant.aide.sansPersonne" + (etat.cycle >= R.cycles ? ".fin" : "") + (n === 1 ? ".un" : ""), { n });
        if (promptsAEcrire()) c.suivant = { texte: t("jeu.suivant.prompts"), aide: c.suivant.aide, action: () => allerAuxPrompts(true) };
      } else if (promptsAEcrire()) {
        c.suivant = { texte: t("jeu.suivant.prompts"), aide: t("jeu.suivant.aide.planning"), action: () => allerAuxPrompts(true) };
      }
    }
    if (c.suivant && etat.temps === "test") c.suivant = suivantDuTest(c.suivant);
    if (c.suivant && etat.temps === "build") c.suivant = suivantDuBuild(c.suivant);
    if (c.suivant && etat.temps === "brief") c.suivant = suivantDuBrief(c.suivant);
    const demo = c.suivant && previsionDemo();
    if (demo) c.suivant.aide = demo;
    const vide = rienEnCours();
    if (c.suivant && (c.suivant.action === suivant || c.suivant.valider) && vide) {
      c.suivant.raison = t("raison.rienEnCours." + etat.temps);
      c.suivant.aide = t("jeu.suivant.aide." + etat.temps + ".bloque");
    }
    if (c.suivant && (c.suivant.action === suivant || c.suivant.valider) && choisirDAbord()) {
      c.suivant.raison = t("raison.choisirDAbord");
      c.suivant.aide = t("jeu.suivant.aide.brief.choisir");
      c.suivant.autre = { texte: t("jeu.suivant.sansIdee"), action: c.suivant.action };
    }
    if (c.suivant && c.suivant.action === suivant && verifierDAbord()) {
      if (peutPublierSansVerifier()) c.suivant.action = avertirSansVerifier;
      else {
        c.suivant.raison = t("raison.verifierDAbord");
        c.suivant.aide = t("jeu.suivant.aide.test.bloque");
      }
    }
    if (c.suivant && c.suivant.action === suivant && promptDAbord()) {
      c.suivant.raison = t("raison.promptDAbord");
      c.suivant.aide = t("jeu.suivant.aide.prompts.bloque");
    }
    if (c.suivant && c.suivant.action === suivant && coderDAbord()) {
      c.suivant.raison = t("raison.coderDAbord");
      c.suivant.aide = t("jeu.suivant.aide.build.bloque");
    }
    PanneauJeu.montrer(c);
    eclairerRedacteurs();
  }

  // Retour du 10 déc. : au Build, « Passer au Test » reste grisé tant que les développeurs n'ont rien codé
  // alors qu'ils le peuvent (sinon, un clic trop rapide sur le gros bouton, et seul PIX aurait travaillé).
  // Après un premier effort codé, l'équipe peut garder des heures pour le Test (code review, test de la version).
  function coderDAbord() {
    if (etat.temps !== "build" || etat.fini) return false;
    if (etat.journal.some((j) => j.a === "coder" && j.c === etat.cycle)) return false;
    return Object.values(etat.tickets).some((tk) => tk.par === "resp" && tk.station === "build" && !Moteur.raison(etat, "coder", { ticket: tk.id }));
  }

  // Retour du 11 déc. : au Brief et au Planning, le bouton du temps suivant reste grisé tant que l'équipe n'a rien
  // fait avancer (sinon, on passe au Build sans aucune fonctionnalité). Au Brief : tant que le Backlog est vide
  // alors qu'il reste des idées ou du feedback ; au Planning : tant qu'aucun ticket n'est confié alors que le
  // Backlog en a. Un ticket déjà en route (specs, Build, Test, d'un cycle précédent) suffit pour avancer.
  function rienEnCours() {
    if (etat.fini || !["brief", "planning"].includes(etat.temps)) return false;
    if (Object.values(etat.tickets).some((tk) => ["prompt", "build", "test"].includes(tk.station))) return false;
    if (etat.temps === "brief") return !etat.backlog.length && (etat.idees.length > 0 || etat.fileFeedback.length > 0 || peaufinables().length > 0 || reparables().length > 0 || visuelsPossibles().length > 0);
    return etat.backlog.length > 0;
  }

  // Retour du 14 déc. : au Brief, des tickets correctifs arrivent tout seuls au Backlog. Tant qu'il n'y a qu'eux et que
  // l'équipe n'a rien choisi ce cycle alors qu'il reste des idées et de la place, « Passer au Planning » reste grisé ;
  // un petit lien permet de ne faire que les correctifs.
  function choisirDAbord() {
    if (etat.temps !== "brief" || etat.fini || auTri()) return false;
    if (!etat.backlog.length || etat.backlog.length >= R.backlogPlaces || !etat.idees.length) return false;
    if (etat.journal.some((j) => ["versBacklog", "peaufiner", "reparer", "visuel"].includes(j.a) && j.c === etat.cycle)) return false;
    return etat.backlog.every((id) => Plateau.def(id).correctif);
  }

  // Retour du 14 déc. : à l'étape des prompts, « Passer au Build » reste grisé tant qu'aucun prompt n'est écrit ce
  // cycle alors que Nora ou Sam peuvent en écrire un (sans prompt, PIX ne code rien).
  function promptDAbord() {
    if (!auxPrompts() || etat.fini) return false;
    if (etat.journal.some((j) => j.a === "prompt" && j.c === etat.cycle)) return false;
    return ticketsAPrompt().some((tk) => !tk.prompt &&
      redacteurs(tk).some((role) => !Moteur.raison(etat, "prompt", { ticket: tk.id, niveau: "simple", role })));
  }
  // Qui peut écrire le prompt d'un ticket : Nora et Sam, et Max pour ses propres fonctionnalités (GDD 1.11).
  function redacteurs(tk) {
    return ["chef", "designer"].concat(!tk.visuel && respDe(tk.f) === "programmeur" ? ["programmeur"] : []);
  }

  // Retour du 11 déc. (cycle 1), étendu à tous les cycles par le retour 107 : au Test, « Passer à la Release » reste
  // grisé tant que l'équipe n'a rien vérifié (SCAN, code review ou test de la version) alors qu'elle le peut.
  function verifierDAbord() {
    if (etat.temps !== "test" || etat.fini) return false;
    if (etat.journal.some((j) => ["scanner", "codeReview", "testVersion"].includes(j.a) && j.c === etat.cycle)) return false;
    return !Moteur.raison(etat, "testVersion") || codeAVerifier();
  }

  // GDD 1.21 : dès le cycle 3, publier sans rien vérifier est un choix, après un avertissement (décidé le 19 déc.).
  function peutPublierSansVerifier() { return etat.cycle >= R.publierSansVerifier.desLeCycle; }

  // L'avertissement : « Vérifier d'abord » (le choix mis en avant ; Échap et un clic à côté aussi) ou « Publier quand même ».
  function avertirSansVerifier() {
    if (occupe || document.querySelector(".sans-verifier")) return;
    const fond = h("div", "avis-fond sans-verifier", undefined, document.body);
    const fermer = () => { fond.remove(); document.removeEventListener("keydown", echap); };
    const echap = (e) => { if (e.key === "Escape") fermer(); };
    document.addEventListener("keydown", echap);
    fond.addEventListener("click", (e) => { if (e.target === fond) fermer(); });
    const boite = h("div", "avis-boite", undefined, fond);
    boite.setAttribute("role", "alertdialog");
    boite.setAttribute("aria-modal", "true");
    boite.setAttribute("aria-labelledby", "sans-verifier-titre");
    h("h2", "avis-titre", t("jeu.sansVerifier.titre"), boite).id = "sans-verifier-titre";
    h("p", "avis-intro", t("jeu.sansVerifier.texte"), boite);
    const pied = h("div", "avis-pied", undefined, boite);
    h("button", "couche-bouton depart-retour", t("jeu.sansVerifier.publier"), pied).addEventListener("click", () => { fermer(); suivant(); });
    const verifier = h("button", "couche-bouton annonce-appel", t("jeu.sansVerifier.verifier"), pied);
    verifier.addEventListener("click", () => { fermer(); if (auFun() && auTest().some(aUneCarte)) allerAuFun(false); });
    verifier.focus();
  }

  // Reste-t-il un effort que SCAN ou le programmeur peut vérifier maintenant ?
  function codeAVerifier() {
    return Object.values(etat.tickets).some((tk) => tk.station === "test" && (
      tk.efforts.some((e, i) => !Moteur.raison(etat, "scanner", { ticket: tk.id, effort: i }) || !Moteur.raison(etat, "codeReview", { ticket: tk.id, effort: i }))));
  }

  // --- Le bouton « suivant » (en bas de la zone d'action) et le chrono -----------------------

  function texteSuivant() {
    if (etat.temps === "release") return t2("jeu.suivant.release", { n: selection().length });
    if (etat.temps === "review" && etat.cycle >= etat.dernierCycle) return t(etat.cycle < R.cyclesPrets ? "jeu.suivant.fin" : "jeu.suivant.fin.test");
    return t("jeu.suivant." + etat.temps);
  }

  // Le bouton vit dans le panneau et se redessine avec lui ; tant qu'on ne joue pas, le voile du panneau le couvre.

  function suivant() {
    if (etat.temps === "release") agir("publier", { tickets: selection(), eteindre: aEteindre() });
    else if (etat.temps === "review" && !etat.fini) finirCycle();
    else agir("passer");
  }

  // GDD 0.99 : avant de quitter un cycle, le mini débrief (js/mini-debrief.js), une seule fois par cycle.
  async function finirCycle() {
    if (occupe || MiniDebrief.estOuvert()) return;
    const blocages = etat.ecran.blocages || (etat.ecran.blocages = {});
    if (!blocages[etat.cycle]) {
      Voix.couper();
      const reponse = await MiniDebrief.demander({ etat, suite: texteSuivant });
      if (!reponse) return;                    // fermé sans répondre (nouvelle partie)
      blocages[etat.cycle] = reponse;
      sauver();
    }
    agir("passer");
  }

  // Le chrono : il ne tourne que pendant les temps où l'on travaille (du Brief au Test).
  function chronoActif() { return !etat.fini && ["brief", "planning", "build", "test"].includes(etat.temps); }

  // Le chrono du cycle a-t-il été lancé ? Tant qu'il ne l'est pas, ou qu'il est en pause, l'équipe ne joue pas.
  function lance() { return (etat.ecran.lance || 0) >= etat.cycle; }
  function bloque() { return chronoActif() && (!lance() || etat.ecran.chronoEnPause); }

  async function lancerChrono() {
    if (occupe) return;
    if (etat.evenement) await retournerEvenement();
    if (etat.arty && etat.cycle === R.arty.desLeCycle && !dejaVu("arty")) await presenterArty();
    etat.ecran.lance = etat.cycle;
    etat.ecran.chronoEnPause = false;
    sauver();
    Sons.jouer("cycle");
    dessiner();
    majChrono();
    parlerDuTemps();
  }

  // K6 retourne la carte Événement du cycle (dès le cycle 2), en grand, après le message de Vera ; elle se pose ensuite
  // à côté d'elle. Le chrono ne tourne pas encore : on a le temps de la lire.
  // n cartes Feedback, face cachée, volent de la Communauté vers la file Feedback, l'une juste après l'autre.
  function arriverFeedback(n) {
    const de = Plateau.elementPlanete("communaute"), vers = Plateau.elementFile("feedback-backlog");
    return Promise.all(Array.from({ length: n }, (_, i) => Anim.pause(i * 200).then(() => Pioches.volerDos("feedback", de, vers))));
  }

  async function retournerEvenement() {
    const ev = etat.evenement;
    occupe = true;
    document.getElementById("jeu-depart").hidden = true;
    // Les cartes Feedback que l'événement apporte (E1) : sans gamers, il n'en apporte pas.
    const n = etat.journal.filter((j) => j.a === "feedback" && j.pourquoi === "evenement" && j.c === etat.cycle).length;
    // E3 (GDD 0.63) : Vera vient d'essayer le jeu ; les bugs qu'elle a vus, et leurs tickets correctifs.
    const duCycle = (a) => etat.journal.filter((j) => j.a === a && j.c === etat.cycle);
    const vera = duCycle("correctifVera");
    const regles = R.evenements[etat.cycle];
    // E3 : à côté de la carte, le point de départ de l'équipe (ce qu'elle a déjà en ligne), et non un résultat.
    const contenu = Moteur.contenuDemo(etat);
    const cle = "jeu.ev." + ev + (regles.feedback && !n ? ".sans" : contenu && contenu.n >= contenu.vise ? ".atteint" : "");
    try {
      await Pioches.montrerCarte({
        id: ev, retourner: true, depuis: Plateau.elementPioche("evenement"), vers: Plateau.elementPlanete("nebulous"),
        titre: t("jeu.ev.titre"), texte: [t2(cle, contenu || {}), avertirJeuCourt(ev, regles), dejaVu("evenement.regle") ? null : t("jeu.ev.regle")]
      });
      await arriverFeedback(n);
      if (vera.length) {
        PanneauJeu.attendre(null);   // le voile « Lancez le chrono » couvrirait la fiche ; elle couvre déjà le panneau
        await fiche({
          icone: "!", iconeGenre: "probleme", titre: t("jeu.ex.vera.titre"), question: t("jeu.ex.vera.question"),
          blocs: [{ lignes: vera.map((j) => ({
            marque: "!", genre: "probleme", titre: j.f + " · " + Plateau.nomF(j.f),
            texte: [j.carte ? guillemets(Pioches.phrase(j.carte, j.f)) : null, t(j.nouveau ? "jeu.ex.vera.nouveau" : "jeu.ex.vera.enRoute")].filter(Boolean).join(" ")
          })) }],
          pied: t2("jeu.ex.vera.pied", { note: formaterNote(regles.demo.bonus) })
        });
      }
      // GDD 0.63 : la carte Feedback de plus des cycles 4 et 5 rejoint la file.
      await arriverFeedback(feedbackEnPlus());
    } catch (err) { console.warn("evenement", err); }
    occupe = false;
  }

  function basculerPause() {
    if (!lance()) return lancerChrono();
    etat.ecran.chronoEnPause = !etat.ecran.chronoEnPause;
    sauver();
    majDepart();
    majChrono();
  }

  // --- La carte de départ d'un cycle ---------------------------------------------------------
  // Au cycle 1, l'intro (js/intro.js) puis la visite des zones la remplacent.
  // Aux cycles suivants, elle donne le message de Vera et la durée du cycle. Son bouton lance le chrono : alors seulement, on joue.

  function element(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }

  // Les cartes Feedback que la communauté a envoyées en plus au début de ce cycle (GDD 0.63).
  function feedbackEnPlus() {
    return etat.journal.filter((j) => j.a === "feedback" && j.pourquoi === "communaute" && j.c === etat.cycle).length;
  }

  function messageVera() { return S.textes.fr["vera.V" + etat.cycle] ? t("vera.V" + etat.cycle) : null; }

  function blocVera(parent) {
    const msg = messageVera();
    if (!msg) return;
    const v = element("figure", "depart-vera", undefined, parent);
    const img = element("img", "depart-vera-portrait pixel", undefined, v);
    img.src = "../../assets/personnages/" + S.personnages.vera;
    img.alt = "";
    const txt = element("blockquote", "depart-vera-texte", undefined, v);
    element("p", undefined, msg, txt);
    // Dès le cycle 2, Vera annonce le type du prochain événement (sans dire lequel), s'il y a un cycle suivant à jouer.
    const suivant = etat.cycle > 1 && etat.cycle < R.cyclesPrets && R.evenements[etat.cycle + 1];
    const carte = suivant && S.cartes.evenement.find((c) => c.id === suivant.carte);
    if (carte) element("p", "depart-vera-annonce", t("vera.annonce." + carte.type), txt);
    element("figcaption", "depart-vera-qui", t("jeu.depart.vera.qui"), txt);
  }

  // --- Le cycle 1 : l'écran se remplit petit à petit (GDD 0.80) -------------------------------------
  // Chaque zone apparaît quand elle sert, avec son numéro et une bulle (js/visite.js) : le plateau, la zone d'action,
  // puis K6 et le chrono avant de jouer ; les heures et les tokens au Planning ; les gamers, la note et le score quand la version est publiée.
  // Dès le cycle 2, tout est là. Rien n'est sauvegardé : ce qui se voit dépend du temps du cycle.

  let etapeVisite = 0;        // avant le chrono : 1 le plateau, 2 la zone d'action, 3 K6 et le chrono
  let enVisite = false;

  // Les zones de l'écran (une classe « sans-… » sur la page) et les parties du plateau (data-partie) encore cachées.
  function zonesCachees() {
    const zones = [], parties = [];
    if (etat.cycle > 1 || etat.fini) return { zones, parties };
    const avant = (temps) => S.temps.indexOf(etat.temps) < S.temps.indexOf(temps);
    if (!lance() && etapeVisite < 2) zones.push("action");
    if (!lance() && etapeVisite < 3) zones.push("barre");
    if (avant("planning")) { zones.push("tableau"); parties.push("pix"); }
    if (avant("build")) parties.push("pioche-test", "pioche-fun");      // PIX pose leurs cartes dès le Build
    if (avant("test")) parties.push("scan");
    if (avant("release")) parties.push("vera", "communaute");
    if (avant("review")) zones.push("resultats");                       // ils arrivent avec la version publiée
    return { zones, parties };
  }

  let partiesAvant = [];
  function majPartiesDuPlateau() {
    const { parties } = zonesCachees();
    ["pix", "scan", "vera", "communaute", "pioche-test", "pioche-fun"].forEach((p) => {
      const cachee = parties.includes(p), arrive = !cachee && partiesAvant.includes(p);
      document.querySelectorAll(`#plateau [data-partie="${p}"]`).forEach((e) => {
        e.classList.toggle("partie-cachee", cachee);
        if (arrive) e.classList.add("apparait");
      });
    });
    partiesAvant = parties;
  }
  function majZones() {
    const { zones } = zonesCachees();
    ["action", "barre", "tableau", "resultats"].forEach((z) => document.body.classList.toggle("sans-" + z, zones.includes(z)));
  }

  // Avant le chrono : trois bulles, une zone à la fois, puis l'équipe lance le chrono.
  async function visiterDepart() {
    if (enVisite || url.get("apercu")) return;      // un aperçu montre son explication, rien d'autre
    enVisite = true;
    const min = Math.round(dureeChrono(1) / 60);
    const cases = '<span class="jeu-compacte-case"></span>';
    const etapes = [
      { cible: "#plateau", cote: "dedans", titre: t("jeu.visite.plateau.titre"),
        lignes: [t2("jeu.visite.plateau.1", { n: etat.idees.length }), t("jeu.visite.plateau.2")], bouton: t("jeu.visite.suivant") + " →" },
      { cible: "#jeu-panneau", cote: "gauche", titre: t("jeu.visite.action.titre"),
        lignes: [t("jeu.visite.action.1"), t("jeu.visite.action.2"),
          { signe: Plateau.valeurHTML(2), texte: t("jeu.visite.action.gamers") }, { signe: cases + cases, texte: t("jeu.visite.action.efforts") }],
        bouton: t("jeu.visite.suivant") + " →" },
      { cible: ".barre-jeu", cote: "dessus", titre: t("jeu.visite.barre.titre"),
        lignes: [t("jeu.visite.barre.1"), t("jeu.visite.barre.2")], bouton: t2("jeu.depart.lancer", { min }) }
    ];
    etapeVisite = 1;
    await Anim.pause(450);       // l'intro finit de s'effacer
    while (etapeVisite <= etapes.length) {
      majZones();
      if (etapeVisite === 3) parlerDuTemps();
      const e = etapes[etapeVisite - 1];
      if (etapeVisite > 1) Sons.jouer("nouveau");
      const choix = await Visite.montrer(Object.assign({}, e, {
        cible: document.querySelector(e.cible), numero: String(etapeVisite), retour: etapeVisite > 1 ? t("jeu.depart.retour") : null
      }));
      etapeVisite += choix === "retour" ? -1 : 1;
    }
    enVisite = false;
    lancerChrono();
  }

  // Pendant le cycle 1 : le dashboard arrive au Planning (le chrono attend), puis se complète dès que la version est publiée.
  function bulleDashboard(cle, lignes) {
    Sons.jouer("nouveau");
    return Visite.montrer({
      cible: document.getElementById("tableau"), cote: "gauche", numero: "4", titre: t("jeu.visite." + cle + ".titre"), lignes, bouton: t("jeu.visite.compris")
    });
  }
  async function presenterZones() {
    if (etat.cycle !== 1 || etat.temps !== "planning" || dejaVu("zone.tableau")) return;
    await bulleDashboard("tableau", [t("jeu.visite.tableau.1"), t("jeu.visite.tableau.2"), t2("jeu.visite.tableau.3", { n: etat.tokens })]);
  }
  async function presenterResultats() {
    if (etat.cycle !== 1 || dejaVu("zone.resultats")) return;
    await bulleDashboard("resultats", [t(Moteur.mvp(etat) ? "jeu.visite.resultats.mvp" : "jeu.visite.resultats.pasmvp"), t("jeu.visite.resultats.score")]);
  }

  // Au Brief du cycle 1, la zone d'action brille jusqu'à la première idée mise au Backlog : c'est là qu'on joue.
  // Appelée au dessin du plateau et quand la carte de départ se ferme (le chrono se lance sans redessiner).
  function majAppelZoneAction() {
    document.body.classList.toggle("zone-action-appel",
      etat.cycle === 1 && etat.temps === "brief" && !etat.backlog.length && !etat.fini && !bloque());
  }

  function majDepart(forcer) {
    if (etat.temps !== "review") MiniDebrief.fermer();      // une nouvelle partie, par exemple
    if (Intro.estOuverte()) return;      // l'écran-titre couvre tout : la suite s'ouvre quand l'équipe entre
    const carte = document.getElementById("jeu-depart");
    // À la fin du chapitre gratuit, la même place accueille la carte de fin (jusqu'à « Voir le plateau »).
    // Après le dernier cycle, pas de carte : la soirée du Nebulous Festival (GDD 0.77, une seule fois), puis le débrief (GDD 0.78).
    const finale = etat.fini && !etat.ecran.finVue && !soireeDuFestival();
    if (!soireeDuFestival()) { Festival.fermer(); Debrief.fermer(); }
    else if (!etat.ecran.finVue && !Festival.estOuvert() && !Debrief.estOuvert()) {
      if (etat.ecran.festivalVu) ouvrirDebrief(); else ouvrirFestival("scene");
    }
    const visite = etat.cycle === 1 && chronoActif() && !lance();
    const montrer = (chronoActif() && !lance() && !visite) || finale;
    carte.hidden = !montrer;
    majAppelZoneAction();
    PanneauJeu.attendre(!bloque() || visite ? null : !lance()
      ? { texte: t("jeu.attente.depart") }
      : { texte: t("jeu.attente.pause"), bouton: { texte: t("jeu.attente.reprendre"), action: basculerPause } });
    if (visite) visiterDepart();
    if (!montrer) { carte.replaceChildren(); return; }
    const cleCarte = finale ? "fin" : String(etat.cycle);
    if (!forcer && carte.dataset.cycle === cleCarte && carte.dataset.langue === prefs.langue && carte.childElementCount) return;
    carte.dataset.cycle = cleCarte;
    carte.dataset.langue = prefs.langue;
    if (finale) { carte.replaceChildren(carteDeFin()); return; }
    carte.dataset.langue = prefs.langue;

    const min = Math.round(dureeChrono(etat.cycle) / 60);
    const boite = element("div", "depart-carte");
    // Retour 151 : le nom du cycle en titre ; les minutes dans l'étiquette et sur le bouton.
    element("div", "accueil-etiquette", t2("jeu.depart.cycle", { n: etat.cycle, min }), boite);
    element("h2", "accueil-titre", t("cycle." + etat.cycle + ".titre"), boite);
    blocVera(boite);
    // GDD 0.54 : une nouvelle idée de l'équipe arrive avec le cycle (F19 au cycle 2) ; la carte l'annonce.
    Object.keys(etat.fonct).filter((f) => etat.fonct[f].arrivee === etat.cycle).forEach((f) => {
      element("p", "depart-intro", t2("jeu.depart.nouvelleIdee", { nom: Plateau.nomF(f) }), boite);
    });

    const pied = element("div", "depart-pied", undefined, boite);
    element("button", "couche-bouton annonce-appel", t2("jeu.depart.lancer", { min }), pied).addEventListener("click", lancerChrono);
    carte.replaceChildren(boite);
  }

  // La soirée du festival (js/festival.js) : à la fin du dernier cycle, ou depuis le débrief (« Diplômes et affiche »).
  function soireeDuFestival() { return etat.fini && etat.cycle >= R.cycles; }
  function ouvrirFestival(ecran) {
    Voix.couper();
    Festival.ouvrir({ etat, ecran, build: jouable() ? optionsBuild().page : null, finir: () => { etat.ecran.festivalVu = true; sauver(); majDepart(); } });
  }
  // Le débrief (js/debrief.js) : trois écrans, puis le plateau. On y revient avec « Revoir le débrief ».
  function ouvrirDebrief() {
    Voix.couper();
    Debrief.ouvrir({
      etat, sauver,
      jouer: jouable() ? () => BuildJouable.jouer(optionsBuild()) : null,
      souvenirs: () => ouvrirFestival("souvenirs"),
      terminer: ouvrirFin
    });
  }
  // Retour 133 : la fin de la partie, sur la table du studio (js/intro.js) : merci, puis rejouer ou revoir.
  function ouvrirFin() {
    etat.ecran.finVue = true;
    sauver();
    majDepart();
    Intro.ouvrir({
      fin: true, reprendre: false, nouvelle: recommencer,
      noms: Festival.noms(),
      versions: Versions.liste(etat).length ? { n: Versions.liste(etat).length, ouvrir: () => Versions.ouvrir(etat) } : null,
      debrief: () => { etat.ecran.finVue = false; sauver(); majDepart(); },
      plateau: () => { dessiner(); majDepart(); },
      finir: () => { dessiner(); parlerDuTemps(); majChrono(); }
    });
  }

  // La fin du chapitre gratuit : la même partie continue avec une licence. Pendant la bêta publique (GDD 1.19),
  // un seul bouton l'ouvre à tous, gratuitement (par : « beta »).
  function aDebloquer() { return etat.fini && etat.cycle < R.cyclesPrets; }
  async function debloquer(par) {
    if (occupe) return;
    etat.ecran.finVue = true;          // la carte de fin se ferme, puis la carte de départ du cycle suivant s'ouvre
    majDepart();
    await agir("debloquer", { par });
  }

  // La carte de fin du chapitre gratuit : le bilan, cycle par cycle, et la suite de l'aventure.
  // L'intérêt pour les gamers, en mot (faible, moyen, fort…) : jamais un nombre de gamers (GDD 0.92).
  function interet(n) { return t("jeu.interet." + Math.max(0, Math.min(4, n || 0))); }
  function formaterNote(n) { return n.toLocaleString(prefs.langue === "fr" ? "fr-FR" : "en-US", { maximumFractionDigits: 2 }); }

  function carteDeFin() {
    const boite = element("div", "depart-carte fin-carte");
    element("div", "accueil-etiquette", t("jeu.fin.etiquette"), boite);
    const versions = etat.historique.filter((x) => (x.publies || []).length).length;
    element("h2", "accueil-titre", t2("jeu.fin.carte.titre", { studio: t("studio.nom") }), boite);
    element("p", "depart-intro", t2(versions ? "jeu.fin.carte.intro" : "jeu.fin.carte.intro.rien", { n: versions, cycles: etat.cycle, jeu: t("studio.projet") }), boite);
    const chiffres = element("div", "fin-chiffres", undefined, boite);
    [["gamers", formater(etat.gamers)], ["note", formaterNote(etat.note) + " / 5"], ["score", formater(etat.score)],
     ["live", live().length + " / " + Moteur.nbFonctionnalites(etat)]].forEach(([cle, valeur]) => {
      const c = element("div", "fin-chiffre", undefined, chiffres);
      element("strong", undefined, valeur, c);
      element("span", undefined, t("jeu.fin.chiffre." + cle), c);
    });
    const cycles = element("ol", "fin-cycles", undefined, boite);
    etat.historique.forEach((x, i) => {
      const mvpAtteint = x.mvp && !(i > 0 && etat.historique[i - 1].mvp);
      const li = element("li", undefined, undefined, cycles);
      element("strong", undefined, t2("jeu.fin.cycle", { n: x.cycle }), li);
      element("span", undefined, t2("jeu.fin.cycle.texte" + (mvpAtteint ? ".mvp" : ""),
        { n: (x.publies || []).length, gamers: formater(x.gamers), score: formater(x.score) }), li);
    });
    element("p", "depart-question", t("jeu.fin.suite"), boite);
    const choix = element("div", "depart-pied fin-licence", undefined, boite);
    element("button", "couche-bouton annonce-appel", t("jeu.fin.beta") + " →", choix)
      .addEventListener("click", () => debloquer("beta"));
    element("p", "fin-licence-note", t("jeu.fin.beta.note"), boite);
    const pied = element("div", "depart-pied", undefined, boite);
    element("button", "couche-bouton depart-retour", t("beta.avis.bouton"), pied).addEventListener("click", () => AvisBeta.ouvrir());
    const voir = element("button", "couche-bouton depart-retour", t("jeu.fin.voir"), pied);
    // Retour du 11 déc. : après le bilan, on peut encore jouer à la version publiée.
    if (jouable()) {
      const jouer = element("button", "couche-bouton depart-retour", t("jeu.fin.jouer"), pied);
      jouer.addEventListener("click", () => BuildJouable.jouer(optionsBuild()));
    }
    voir.addEventListener("click", () => { etat.ecran.finVue = true; sauver(); majDepart(); });
    return boite;
  }

  function majChrono() {
    const s = Math.max(0, Math.round(etat.ecran.chrono));
    document.getElementById("chrono-temps").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    const c = document.getElementById("chrono");
    c.classList.toggle("bientot", s <= 120 && chronoActif());
    c.classList.toggle("arrete", !chronoActif() || etat.ecran.chronoEnPause);
    const p = document.getElementById("chrono-pause");
    p.textContent = etat.ecran.chronoEnPause ? "▶" : "❚❚";
    p.title = t(etat.ecran.chronoEnPause ? "jeu.chrono.reprendre" : "jeu.chrono.pause");
    p.disabled = !chronoActif();
  }

  setInterval(() => {
    if (!etat || Intro.estOuverte() || etat.ecran.chronoEnPause || !chronoActif() || occupe) return;
    etat.ecran.chrono -= 1;
    if (etat.ecran.chrono <= 0) {
      etat.ecran.chrono = 0;
      avis(t("jeu.avis.sonnerie"));
      Sons.jouer("cycle");
      agir("sonnerie");
    }
    if (etat.ecran.chrono % 10 === 0) sauver();
    majChrono();
  }, 1000);

  // --- Les clics sur le plateau : une idée va au Backlog, un ticket du Backlog revient aux Idées ---------

  // Relire l'événement du cycle : un clic sur sa petite carte, à côté de Vera, ou sur la pioche « Événements ».
  // Elle se rouvre en grand, même pendant une pause ; le chrono attend qu'on la ferme.
  async function relireEvenement() {
    const posee = document.querySelector(".evenement-pose rect");
    if (occupe || !posee || !etat.evenement) return;
    occupe = true;
    PanneauJeu.verrouiller(true);
    try { await Pioches.montrerCarte({ id: etat.evenement, retourner: true, depuis: posee, fermer: true }); }
    catch (err) { console.warn("evenement", err); }
    PanneauJeu.verrouiller(false);
    occupe = false;
  }
  const surEvenement = (evt) => evt.target.closest(".evenement-pose, .pioche-evenement");
  document.getElementById("plateau").addEventListener("keydown", (evt) => {
    if ((evt.key === "Enter" || evt.key === " ") && surEvenement(evt)) { evt.preventDefault(); relireEvenement(); }
  });

  document.getElementById("plateau").addEventListener("click", (evt) => {
    if (etat && surEvenement(evt)) return relireEvenement();
    if (!etat || etat.fini || bloque()) return;
    const tuile = evt.target.closest(".tuile");
    if (tuile && etat.temps === "brief") {
      if (tuile.classList.contains("tuile-idee")) agir("versBacklog", { f: tuile.dataset.f });
      else if (tuile.classList.contains("tuile-backlog")) agir("versIdees", { ticket: tuile.dataset.f });
      return;
    }
    const ticket = evt.target.closest(".ticket");
    const tk = ticket && etat.tickets[ticket.dataset.f];
    if (tk && tk.serie && etat.temps === "build" && !Moteur.fini(tk)) return void choisirVisuel(tk.id);
    if (tk && etat.temps === "build") agir("coder", { ticket: ticket.dataset.f });
  });

  // --- Les boutons de l'en-tête ---------------------------------------------------------------

  function recommencer() {
    if (!window.confirm(t("jeu.confirmer.nouvelle"))) return false;
    nouvellePartie();
    document.getElementById("guide-texte").textContent = "";
    etapeVisite = 0;
    return true;
  }
  // L'entrée dans le jeu (js/intro.js) : l'écran-titre à chaque ouverture ; Vera, l'équipe et la mission tant que
  // le premier chrono n'est pas lancé.
  function ouvrirIntro() {
    Intro.ouvrir({
      reprendre: etat.cycle > 1 || lance(),
      nouvelle: recommencer,
      finir: () => { dessiner(); parlerDuTemps(); majChrono(); }
    });
  }

  document.getElementById("chrono-pause").addEventListener("click", basculerPause);
  document.getElementById("bouton-nouvelle").addEventListener("click", () => {
    if (!recommencer()) return;
    Voix.couper();
    ouvrirIntro();
    dessiner();
    majChrono();
  });
  Glossaire.init({ scenario: S, traduire: t });
  document.getElementById("bouton-glossaire").addEventListener("click", () => Glossaire.ouvrir());
  document.getElementById("bouton-theme").addEventListener("click", () => {
    prefs.theme = prefs.theme === "clair" ? "sombre" : "clair";
    sauverPrefs();
    appliquerTheme();
  });
  document.getElementById("bouton-son").addEventListener("click", () => {
    prefs.audio = !prefs.audio;
    sauverPrefs();
    appliquerSon();
  });
  document.getElementById("bouton-langue").addEventListener("click", () => {
    prefs.langue = prefs.langue === "fr" ? "en" : "fr";
    sauverPrefs();
    traduirePage();
    appliquerTheme();
    appliquerSon();
    document.getElementById("guide-texte").textContent = "";
    dessiner();
    Festival.rafraichir();
    Debrief.rafraichir();
    MiniDebrief.rafraichir();
    Intro.rafraichir();
    parlerDuTemps();
  });

  // --- Le départ ---------------------------------------------------------------------------

  Moteur.charger(S);
  // Le tempo du jeu (retour 96) : les mouvements du plateau vont 25 % plus vite que dans la démo.
  Anim.tempo = 1.25;
  etat = url.get("nouvelle") === "1" ? null : charger();
  if (!etat) nouvellePartie();
  // Une partie avec licence, arrêtée au dernier cycle prêt à l'époque, continue quand un nouveau cycle est prêt.
  if (Moteur.prolonger(etat)) sauver();
  // Une partie commencée avant une mise à jour du jeu reçoit ce qui lui manque (F21, ARTY : GDD 0.73).
  if (Moteur.completer(etat)) sauver();
  if (etat.ecran && !Versions.liste(etat).length) { garderVersion(); sauver(); }
  PanneauJeu.init({ element: document.getElementById("jeu-panneau"), traduire: t });
  // Les cartes en grand et la build jouable : les mêmes que dans la démo (js/pioches.js, js/build-jouable.js).
  Pioches.initVue({ scenario: S, traduire: t, cadre: document.querySelector(".plateau-cadre"), couche: document.getElementById("couche-cartes") });
  BuildJouable.init({ traduire: t, langue: () => prefs.langue });
  Versions.init({ traduire: t, nombre: formater });
  Festival.init({ scenario: S, traduire: t, langue: () => prefs.langue });
  Debrief.init({ scenario: S, traduire: t, langue: () => prefs.langue });
  AvisBeta.init({ traduire: t, langue: () => prefs.langue, contexte: () => ({ cycle: etat.cycle, score: etat.score }) });
  MiniDebrief.init({ traduire: t, langue: () => prefs.langue });
  FicheSpecs.init({ scenario: S, traduire: t });
  Intro.init({ scenario: S, traduire: t });
  PetitEcran.init({ traduire: t, changerLangue: () => document.getElementById("bouton-langue").click() });
  document.getElementById("marque-logo").replaceChildren(logoOrbit("logo-orbit-petit"));
  traduirePage();
  appliquerTheme();
  appliquerSon();
  // Une partie d'essai (essais.html) ou un aperçu arrive droit au passage demandé, sans l'écran-titre.
  if (url.get("intro") || !(url.get("essai") || url.get("apercu"))) ouvrirIntro();
  dessiner();
  parlerDuTemps();
  majChrono();
  // Pour les essais automatiques (tests/essai-jeu.py) : l'état de la partie.
  window.Jeu = { etat: () => etat, agir, suivant, occupe: () => occupe };
  // Pour revoir une explication du Test sans rejouer (essais) : jeu.html?apercu=test, qualite ou fun.
  const apercu = url.get("apercu");
  if (apercu) setTimeout(() => {
    const tk = Object.values(etat.tickets).filter((x) => x.station === "test" || x.station === "build");
    const pix = tk.map((x) => ({ x, e: x.efforts.find((e) => e.carte && e.qui === "pix") })).find((o) => o.e);
    const fun = tk.find((x) => x.fun);
    if (apercu === "avis") AvisBeta.ouvrir();
    else if (apercu === "fin-chapitre") { const c = document.getElementById("jeu-depart"); c.hidden = false; c.replaceChildren(carteDeFin()); }   // la carte de fin du chapitre gratuit            // le formulaire d'avis de la bêta (jeu.html?apercu=avis)
    else if (apercu === "test") ficheTest();
    else if (S.fiches[apercu.slice(6)]) FicheSpecs.ouvrir({ f: apercu.slice(6), role: "chef", nom: NOM("chef"), heures: R.prompt.fiche, pourquoi: true });   // une fiche de specs (jeu.html?apercu=fiche-F13)
    else if (apercu === "qualite" && pix) expliquerCarte(pix.e.carte, pix.x.id, "jeu.ex.qualite.test");
    else if (apercu === "fun" && fun) expliquerCarte(fun.fun.carte, fun.id, "jeu.ex.fun");
    else if (/^FB\d+$/.test(apercu)) Pioches.montrerCarte({ id: apercu, retourner: true });   // une carte Feedback (jeu.html?apercu=FB01)
  }, 300);
})();
