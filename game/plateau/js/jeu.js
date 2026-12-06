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
  const PARTIE = "helioso-orbit-partie";     // la partie en cours
  const url = new URLSearchParams(location.search);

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
    return s;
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
    // Ce que l'écran garde avec la partie (le moteur l'ignore) : le chrono, ce que K6 a déjà dit, le choix de la Release.
    etat.ecran = { chrono: dureeChrono(1), chronoEnPause: true, dits: [], selection: null };
    sauver();
  }

  function dureeChrono(cycle) { return 60 * (R.chrono[cycle] || R.chrono.autres); }

  // --- Ce que montre le plateau : l'état du moteur, traduit pour le dessin ----------------

  // Un temps du cycle = une station (GDD 0.30).
  const STATION = { brief: "backlog", planning: "prompt", build: "build", test: "test", release: "release", review: "feedback" };

  function vueTicket(tk) {
    return {
      f: tk.id,
      station: tk.station,
      par: tk.par === "pix" ? "pix" : "humain",
      // Un effort corrigé a été refait par le responsable : sa case devient ambre.
      efforts: tk.efforts.map((e) => (e.qui === "pix" && !e.corrigee ? "pix" : "humain")),
      cartesTest: tk.efforts.map((e, i) => ({ e, i })).filter((x) => x.e.carte && !x.e.corrigee)
        .map((x) => ({ id: x.e.carte, revelee: x.e.connue, testee: x.e.verifiee, effort: x.i })),
      carteFun: tk.fun && !tk.fun.corrigee ? { id: tk.fun.carte, revelee: tk.fun.connue } : null
    };
  }

  function live() { return Object.keys(etat.fonct).filter((f) => etat.fonct[f].zone === "live"); }
  function cachees() { return Object.keys(etat.fonct).filter((f) => etat.fonct[f].zone === "cachee"); }
  function ticketsEnRoute() { return Object.values(etat.tickets).filter((tk) => tk.station !== "backlog"); }

  // Les zones (Idées et Backlog) : ouvertes au Brief, le Backlog seul au Planning, fermées ensuite.
  function zonesVoulues() {
    if (etat.fini) return false;
    if (etat.temps === "brief") return true;
    if (etat.temps === "planning") return "seul";
    return false;
  }

  function dessiner() {
    Plateau.init(document.getElementById("plateau"), S, t);
    Plateau.basculerZones(zonesVoulues());
    TableauDeBord.init(document.getElementById("tableau"), S, t);

    Plateau.poserIdees(etat.idees, cachees().length);
    Plateau.poserBacklog(etat.backlog);
    Plateau.illuminerStation(etat.fini ? null : STATION[etat.temps]);
    Plateau.poserEvenement(etat.evenement);

    // Les files d'attente : les prompts qui attendent PIX, le travail qui attend au Test, le feedback à trier.
    const route = ticketsEnRoute();
    Plateau.remplirFile("prompt-build", route.filter((tk) => tk.station === "prompt").length);
    Plateau.remplirFile("build-test", route.filter((tk) => tk.station === "test").length);
    Plateau.remplirFile("feedback-backlog", etat.fileFeedback.length);

    // Les heures : celles qui sont posées sur les stations ont quitté le pilotage.
    S.roles.forEach((r) => Plateau.utiliserHeures(r, R.heures - etat.heures[r]));
    for (const st in etat.heuresPosees) Plateau.poserHeures(st, etat.heuresPosees[st]);

    const parStation = {};
    route.forEach((tk) => {
      const i = (parStation[tk.station] = (parStation[tk.station] || 0) + 1) - 1;
      Plateau.poserTicket(vueTicket(tk), i);
    });

    // Les agents : PIX travaille au Build ; SCAN ne sert qu'à partir du cycle 2 (le cycle 1 n'a pas de carte Qualité).
    Plateau.activerAgent("pix", etat.temps === "build");
    Plateau.activerAgent("scan", etat.temps === "test" && etat.cycle >= R.cartesQualiteDesLeCycle);
    document.querySelectorAll('[data-partie="arty"]').forEach((e) => e.classList.add("partie-cachee"));
    if (etat.cycle < R.cartesQualiteDesLeCycle) {
      ["pioche-test", "pioche-humain", "pioche-fun", "pioche-evenement", "pioche-feedback", "scan"].forEach((p) =>
        document.querySelectorAll(`[data-partie="${p}"]`).forEach((e) => e.classList.add("partie-cachee")));
    }
    Plateau.majPioche("evenement", Object.keys(R.evenements).filter((c) => +c > etat.cycle).length);
    Plateau.majPioche("feedback", etat.pioches.feedback.length);
    Plateau.majPioche("test", etat.pioches.pix.length);
    Plateau.majPioche("humain", etat.pioches.humain.length);
    Plateau.majPioche("fun", etat.pioches.fun.length);

    // Vera parle au Brief.
    Plateau.bulleVera(etat.temps === "brief" && !etat.fini && S.textes.fr["vera.V" + etat.cycle] ? "vera.V" + etat.cycle : null);

    // Le tableau de bord et le bandeau du haut.
    TableauDeBord.afficherTemps(document.getElementById("temps"), etat.cycle, etat.temps);
    TableauDeBord.afficherGamers(etat.gamers);
    TableauDeBord.afficherNote(etat.note);
    TableauDeBord.afficherScore(etat.score);
    TableauDeBord.afficherHeures(Plateau.jetons());
    TableauDeBord.afficherTokens(etat.tokens);
    TableauDeBord.afficherMvp(Moteur.mvp(etat));
    const signalees = {};
    live().forEach((f) => { if (etat.fonct[f].signale) signalees[f] = "bug"; });
    TableauDeBord.afficherPubliees(live(), signalees);
    TableauDeBord.afficherBoucles(etat.historique.length, etat.fini ? null : etat.cycle);

    majPanneau();
    majBarre();
  }

  // --- Agir : le moteur décide, l'écran anime, puis redessine -------------------------------

  let occupe = false;

  async function agir(nom, args) {
    if (occupe) return;
    const r = Moteur.agir(etat, nom, args);
    if (!r.ok) {
      avis(t(r.raison));
      return;
    }
    occupe = true;
    PanneauJeu.verrouiller(true);
    sauver();
    try { await animer(r.effets); } catch (err) { console.warn("animation", err); }
    dessiner();
    PanneauJeu.verrouiller(false);
    occupe = false;
    apresAction(nom, r.effets);
  }

  // Les animations déjà prêtes dans la démo. Elles ne changent rien à la partie : le redessin qui suit fait foi.
  async function animer(effets) {
    for (const e of effets) {
      if (e.type === "heures") {
        for (let i = 0; i < e.n; i++) await Anim.envolerHeure(e.role, e.station);
        TableauDeBord.afficherHeures(Plateau.jetons());
      } else if (e.type === "effort") {
        if (!Plateau.ticket(e.ticket)) continue;
        if (e.qui === "pix") {
          const arreter = Anim.travailler("pix", e.ticket);
          await Anim.pause(700);
          Anim.remplirEffort(e.ticket, "pix");
          arreter();
        } else {
          Anim.remplirEffort(e.ticket, "humain");
          await Anim.pause(400);
        }
      } else if (e.type === "tokens") {
        TableauDeBord.afficherTokens(etat.tokens);
      } else if (e.type === "temps") {
        await Anim.allumerStation(STATION[e.temps]);
      } else if (e.type === "publier") {
        if (Plateau.ticket(e.ticket)) await Anim.publierTicket(e.ticket);
      } else if (e.type === "auBacklog" || e.type === "auxIdees") {
        const zone = e.type === "auBacklog" ? "backlog" : "idees";
        const index = zone === "backlog" ? etat.backlog.length - 1 : etat.idees.length - 1;
        if (Plateau.elementTuile(e.f)) await Anim.volerTuile(e.f, zone, index);
      } else if (e.type === "assigner") {
        if (Plateau.elementTuile(e.ticket)) await Anim.volerTuile(e.ticket, "cycle", 0, e.station);
      } else if (e.type === "verifier") {
        const qui = { scan: "verif.qui.scan", review: "verif.qui.review", version: "verif.qui.version" }[e.par];
        if (Plateau.ticket(e.ticket)) {
          const arreter = e.par === "scan" ? Anim.travailler("scan", e.ticket) : Anim.examiner(e.ticket, e.par === "review" ? "review" : "version");
          await Anim.pause(900);
          arreter();
        }
        avis(t2("jeu.avis.verif", { qui: t(qui), f: Plateau.idBase(e.ticket), resultat: t("jeu.resultat." + e.resultat) }));
      } else if (e.type === "corriger") {
        if (Plateau.ticket(e.ticket)) {
          const fleche = await Anim.reculerTicket(e.ticket, "build");
          await Anim.pause(400);
          await Anim.avancerTicket(e.ticket, "test");
          if (fleche) fleche.remove();
        }
      } else if (e.type === "tri") {
        avis(t2("jeu.avis.tri." + e.issue, { carte: e.carte, f: e.cible }));
        await Anim.pause(500);
      }
    }
  }

  // Après une action : K6 parle quand il le faut, le chrono change de cycle.
  function apresAction(nom, effets) {
    if (effets.some((e) => e.type === "temps" && e.temps === "brief")) {
      etat.ecran.chrono = dureeChrono(etat.cycle);
      etat.ecran.selection = null;
      sauver();
    }
    if (effets.some((e) => e.type === "fin")) etat.ecran.chronoEnPause = true;
    parlerDuTemps();
    majChrono();
  }

  // --- K6 : tuteur au cycle 1, discret ensuite ---------------------------------------------

  // Le message de K6 pour le temps en cours. Au cycle 1, il explique chaque geste (une seule fois) ;
  // ensuite, une phrase courte par temps.
  function messageK6() {
    if (etat.fini) return "jeu.k6.fin";
    if (etat.temps === "review") return Moteur.mvp(etat) ? (etat.cycle === 1 ? "jeu.k6.c1.review.mvp" : "jeu.k6.review") : "jeu.k6.review.pasmvp";
    if (etat.cycle === 1) return "jeu.k6.c1." + etat.temps;
    if (etat.cycle === 2 && t("jeu.k6.c2." + etat.temps) !== "jeu.k6.c2." + etat.temps) return "jeu.k6.c2." + etat.temps;
    return "jeu.k6." + etat.temps;
  }

  function parlerDuTemps() {
    const cle = messageK6();
    const texte = t2(cle, { score: formater(etat.score), gamers: formater(etat.gamers) });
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

  function formater(n) { return Math.round(n).toLocaleString(prefs.langue === "fr" ? "fr-FR" : "en-US"); }

  // --- Le panneau d'actions, temps par temps ----------------------------------------------

  const NOM = (role) => t("nom." + S.equipe[role]);
  const respDe = (f) => Plateau.def(f).resp;
  const raison = (cle) => (cle ? t(cle) : null);
  const peut = (nom, args) => raison(Moteur.raison(etat, nom, args));

  function infosEquipe() {
    const infos = S.roles.map((r) => ({ texte: t2("jeu.info.heures", { nom: NOM(r), lettre: t("role." + r + ".court"), n: etat.heures[r] }), genre: "heures" }));
    infos.push({ texte: t2("jeu.info.tokens", { n: etat.tokens, total: R.tokens }), genre: "tokens" });
    return infos;
  }

  function ligneTicket(tk, detail, boutons) {
    const def = Plateau.def(tk.id || tk);
    const id = tk.id || tk;
    return {
      id: Plateau.idBase(id), nom: Plateau.nomF(id), correctif: !!def.correctif, gamer: !!def.ideeGamer,
      detail: detail !== undefined ? detail : t2("jeu.detail.taille", { efforts: def.efforts, etoiles: "★".repeat(def.etoiles) || "—", lettre: t("role." + def.resp + ".court") }),
      boutons
    };
  }

  function panneauBrief() {
    const sections = [];
    if (etat.cycle >= R.cartesQualiteDesLeCycle || etat.fileFeedback.length) {
      sections.push({
        titre: t2("jeu.section.feedback", { n: etat.fileFeedback.length }),
        vide: t("jeu.vide.feedback"),
        lignes: etat.fileFeedback.length ? [{
          nom: t2("jeu.feedback.attente", { n: etat.fileFeedback.length }),
          detail: t("jeu.feedback.aide"),
          boutons: [{ texte: t2("jeu.b.trier", { nom: NOM("chef") }), genre: "resp", raison: peut("trier"), action: () => agir("trier") }]
        }] : []
      });
    }
    sections.push({
      titre: t2("jeu.section.backlog", { n: etat.backlog.length, max: R.backlogPlaces }),
      vide: t("jeu.vide.backlog"),
      lignes: etat.backlog.map((id, i) => ligneTicket(etat.tickets[id], undefined, [
        { texte: "↑", raison: i === 0 ? " " : null, action: () => agir("ordonner", { ticket: id, place: i - 1 }) },
        { texte: t("jeu.b.auxIdees"), raison: peut("versIdees", { ticket: id }), action: () => agir("versIdees", { ticket: id }) }
      ]))
    });
    sections.push({
      titre: t2("jeu.section.idees", { n: etat.idees.length }),
      vide: t("jeu.vide.idees"),
      lignes: etat.idees.map((f) => ligneTicket(f, undefined, [
        { texte: t("jeu.b.auBacklog"), genre: "backlog", raison: peut("versBacklog", { f }), action: () => agir("versBacklog", { f }) }
      ]))
    });
    return { titre: t("jeu.panneau.titre.brief"), aide: t("jeu.panneau.aide.brief"), infos: infosEquipe(), sections };
  }

  // Les efforts que PIX a déjà à faire (tickets qui lui sont confiés et pas finis).
  function chargePix() {
    return etat.filePix.reduce((n, id) => n + etat.tickets[id].total - etat.tickets[id].efforts.length, 0);
  }

  function panneauPlanning() {
    const cap = Moteur.regle(etat, "pixCapacite");
    const assigner = etat.backlog.map((id) => {
      const tk = etat.tickets[id], resp = respDe(id);
      return ligneTicket(tk, undefined, [
        { texte: t2("jeu.b.pix", { n: tk.total }), genre: "pix", raison: peut("assigner", { ticket: id, par: "pix" }), action: () => agir("assigner", { ticket: id, par: "pix" }) },
        { texte: t2("jeu.b.resp", { nom: NOM(resp), lettre: t("role." + resp + ".court"), h: tk.total * R.effortHumain }), genre: "resp", raison: peut("assigner", { ticket: id, par: "resp" }), action: () => agir("assigner", { ticket: id, par: "resp" }) }
      ]);
    });
    const prompts = etat.filePix.map((id) => etat.tickets[id]).filter((tk) => !tk.prompt).map((tk) => {
      const b = [];
      ["simple", "detaille"].forEach((niveau) => ["chef", "designer"].forEach((role) => b.push({
        texte: t2("jeu.b.prompt." + niveau, { nom: NOM(role), h: R.prompt[niveau] }), genre: "prompt",
        raison: peut("prompt", { ticket: tk.id, niveau, role }), action: () => agir("prompt", { ticket: tk.id, niveau, role })
      })));
      return ligneTicket(tk, t("jeu.detail.attendPrompt"), b);
    });
    const prets = etat.filePix.map((id) => etat.tickets[id]).filter((tk) => tk.prompt)
      .map((tk) => ligneTicket(tk, t2("jeu.detail.promptEcrit", { niveau: t("jeu.niveau." + tk.prompt) }), []));
    const charge = chargePix();
    const infos = infosEquipe();
    infos.push({ texte: t2("jeu.info.pix", { n: charge, cap }), genre: charge > cap ? "alerte" : "pix" });
    return {
      titre: t("jeu.panneau.titre.planning"), aide: t("jeu.panneau.aide.planning"), infos,
      sections: [
        { titre: t("jeu.section.assigner"), vide: t("jeu.vide.assigner"), lignes: assigner },
        { titre: t("jeu.section.prompts"), vide: t("jeu.vide.prompts"), lignes: prompts.concat(prets) }
      ]
    };
  }

  function panneauBuild() {
    const humains = ticketsEnRoute().filter((tk) => tk.par === "resp" && tk.station === "build").map((tk) => {
      const resp = respDe(tk.id);
      return ligneTicket(tk, t2("jeu.detail.avancement", { faits: tk.efforts.length, total: tk.total }), [
        { texte: t2("jeu.b.coder", { nom: NOM(resp), h: R.effortHumain }), genre: "resp", raison: peut("coder", { ticket: tk.id }), action: () => agir("coder", { ticket: tk.id }) }
      ]);
    });
    const pix = ticketsEnRoute().filter((tk) => tk.par === "pix" && tk.station !== "test")
      .map((tk) => ligneTicket(tk, t2(tk.prompt ? "jeu.detail.pixAttend" : "jeu.detail.sansPrompt", { faits: tk.efforts.length, total: tk.total }), []));
    const finis = ticketsEnRoute().filter((tk) => tk.station === "test").map((tk) => ligneTicket(tk, t("jeu.detail.fini"), []));
    return {
      titre: t("jeu.panneau.titre.build"), aide: t("jeu.panneau.aide.build"), infos: infosEquipe(),
      sections: [
        { titre: t("jeu.section.coder"), vide: t("jeu.vide.coder"), lignes: humains },
        { titre: t("jeu.section.pix"), vide: t("jeu.vide.pix"), lignes: pix },
        { titre: t("jeu.section.finis"), vide: t("jeu.vide.finis"), lignes: finis }
      ]
    };
  }

  function etatCarte(e) {
    if (!e.carte) return t("jeu.carte.sans");
    if (e.corrigee) return t("jeu.carte.corrigee");
    return e.connue ? t("jeu.resultat." + Moteur.resultat(e.carte)) : t("jeu.carte.cachee");
  }

  function panneauTest() {
    const lignes = ticketsEnRoute().filter((tk) => tk.station === "test").map((tk) => {
      const b = [];
      if (etat.cycle >= R.cartesQualiteDesLeCycle) {
        tk.efforts.forEach((e, i) => {
          if (!e.carte || e.connue) return;
          b.push({ texte: t2("jeu.b.scan", { n: i + 1 }), genre: "pix", raison: peut("scanner", { ticket: tk.id, effort: i }), action: () => agir("scanner", { ticket: tk.id, effort: i }) });
          b.push({ texte: t2("jeu.b.review", { n: i + 1, nom: NOM("programmeur") }), genre: "resp", raison: peut("codeReview", { ticket: tk.id, effort: i }), action: () => agir("codeReview", { ticket: tk.id, effort: i }) });
        });
        if (tk.fun && !tk.fun.connue) b.push({ texte: t2("jeu.b.version", { nom: NOM("designer") }), genre: "fun", raison: peut("testVersion", { ticket: tk.id }), action: () => agir("testVersion", { ticket: tk.id }) });
        if (Moteur.problemesConnus(tk).length) b.push({ texte: t2("jeu.b.corriger", { nom: NOM(respDe(tk.id)) }), genre: "corriger", raison: peut("corriger", { ticket: tk.id }), action: () => agir("corriger", { ticket: tk.id }) });
      }
      const cartes = tk.efforts.map((e, i) => t2("jeu.detail.effort", { n: i + 1, etat: etatCarte(e) })).join(" · ");
      const fun = tk.fun ? " · " + t2("jeu.detail.fun", { etat: tk.fun.corrigee ? t("jeu.carte.corrigee") : tk.fun.connue ? t("jeu.resultat." + Moteur.resultat(tk.fun.carte)) : t("jeu.carte.cachee") }) : "";
      return ligneTicket(tk, cartes + fun, b);
    });
    const infos = infosEquipe();
    if (etat.cycle >= R.cartesQualiteDesLeCycle) infos.push({ texte: t2("jeu.info.scan", { n: Moteur.regle(etat, "scanCapacite") - etat.scanFaits }), genre: "pix" });
    return {
      titre: t("jeu.panneau.titre.test"),
      aide: t(etat.cycle >= R.cartesQualiteDesLeCycle ? "jeu.panneau.aide.test" : "jeu.panneau.aide.test.c1"),
      infos, sections: [{ titre: t("jeu.section.atester"), vide: t("jeu.vide.atester"), lignes }]
    };
  }

  function pretsAPublier() { return ticketsEnRoute().filter((tk) => tk.station === "test" && Moteur.fini(tk)); }

  function selection() {
    if (!etat.ecran.selection) etat.ecran.selection = pretsAPublier().map((tk) => tk.id);
    return etat.ecran.selection;
  }

  function panneauRelease() {
    const sel = selection();
    const basculer = (id) => {
      etat.ecran.selection = sel.includes(id) ? sel.filter((x) => x !== id) : sel.concat(id);
      sauver();
      majPanneau();
      majBarre();
    };
    const lignes = pretsAPublier().map((tk) => {
      const pb = Moteur.problemesConnus(tk);
      const cachees = tk.efforts.filter((e) => e.carte && !e.connue).length + (tk.fun && !tk.fun.connue ? 1 : 0);
      const detail = pb.length ? t2("jeu.detail.problemes", { liste: pb.map((p) => t("jeu.resultat." + p.type)).join(", ") })
        : cachees ? t("jeu.detail.nonVerifie") : t("jeu.detail.verifie");
      return Object.assign(ligneTicket(tk, detail, [
        { texte: t("jeu.b.publier"), genre: "publier", choisi: sel.includes(tk.id), action: () => { if (!sel.includes(tk.id)) basculer(tk.id); } },
        { texte: t("jeu.b.garder"), genre: "garder", choisi: !sel.includes(tk.id), action: () => { if (sel.includes(tk.id)) basculer(tk.id); } }
      ]), { marque: pb.length ? "!" : null });
    });
    return {
      titre: t("jeu.panneau.titre.release"), aide: t("jeu.panneau.aide.release"), infos: infosEquipe(),
      sections: [{ titre: t2("jeu.section.publier", { n: sel.length }), vide: t("jeu.vide.publier"), lignes }]
    };
  }

  function panneauReview() {
    const h = etat.historique[etat.historique.length - 1] || {};
    const lignes = (h.publies || []).map((id) => {
      const f = Plateau.idBase(id);
      return ligneTicket(id, t2("jeu.detail.etoilesLive", { n: Moteur.etoilesLive(etat, f) }), []);
    });
    const infos = [
      { texte: t2("jeu.info.gamers", { n: formater(etat.gamers) }), genre: "gamers" },
      { texte: t2("jeu.info.note", { n: String(etat.note).replace(".", prefs.langue === "fr" ? "," : ".") }), genre: "note" },
      { texte: t2("jeu.info.score", { n: formater(etat.score) }), genre: "score" }
    ];
    const nouvelles = etat.fileFeedback.length;
    const sections = [{ titre: t("jeu.section.publies"), vide: t("jeu.vide.publies"), lignes }];
    if (nouvelles) sections.push({ titre: t2("jeu.section.nouveauxFeedback", { n: nouvelles }), lignes: [], vide: t("jeu.feedback.prochainBrief") });
    if (etat.fini) {
      return {
        titre: t("jeu.fin.titre"), aide: t2("jeu.fin.texte", { score: formater(etat.score) }), infos, sections,
        pied: [{ texte: t("bouton.nouvelle"), principal: true, action: recommencer }]
      };
    }
    return { titre: t2("jeu.panneau.titre.review", { n: etat.cycle }), aide: t("jeu.panneau.aide.review"), infos, sections };
  }

  const PANNEAUX = { brief: panneauBrief, planning: panneauPlanning, build: panneauBuild, test: panneauTest, release: panneauRelease, review: panneauReview };

  function majPanneau() { PanneauJeu.montrer(PANNEAUX[etat.temps]()); }

  // --- La barre du bas : le bouton « suivant » et le chrono ---------------------------------

  function majBarre() {
    const b = document.getElementById("bouton-suivant");
    let cle = "jeu.suivant." + etat.temps;
    if (etat.temps === "review" && etat.cycle >= etat.dernierCycle) cle = "jeu.suivant.fin";
    if (etat.temps === "release") b.textContent = t2("jeu.suivant.release", { n: selection().length });
    else b.textContent = t(cle);
    b.disabled = etat.fini;
    b.classList.toggle("cache", etat.fini);
  }

  function suivant() {
    if (etat.temps === "release") agir("publier", { tickets: selection() });
    else agir("passer");
  }

  // Le chrono : il ne tourne que pendant les temps où l'on travaille (du Brief au Test).
  function chronoActif() { return !etat.fini && ["brief", "planning", "build", "test"].includes(etat.temps); }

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
    if (!etat || etat.ecran.chronoEnPause || !chronoActif() || occupe) return;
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

  document.getElementById("plateau").addEventListener("click", (evt) => {
    if (!etat || etat.fini) return;
    const tuile = evt.target.closest(".tuile");
    if (tuile && etat.temps === "brief") {
      if (tuile.classList.contains("tuile-idee")) agir("versBacklog", { f: tuile.dataset.f });
      else if (tuile.classList.contains("tuile-backlog")) agir("versIdees", { ticket: tuile.dataset.f });
      return;
    }
    const ticket = evt.target.closest(".ticket");
    if (ticket && etat.temps === "build" && etat.tickets[ticket.dataset.f]) agir("coder", { ticket: ticket.dataset.f });
  });

  // --- Les boutons de l'en-tête ---------------------------------------------------------------

  function recommencer() {
    if (!window.confirm(t("jeu.confirmer.nouvelle"))) return;
    nouvellePartie();
    document.getElementById("guide-texte").textContent = "";
    dessiner();
    parlerDuTemps();
    majChrono();
  }

  document.getElementById("bouton-suivant").addEventListener("click", suivant);
  document.getElementById("bouton-panneau").addEventListener("click", () => PanneauJeu.basculer());
  document.getElementById("chrono-pause").addEventListener("click", () => {
    etat.ecran.chronoEnPause = !etat.ecran.chronoEnPause;
    sauver();
    majChrono();
  });
  document.getElementById("bouton-nouvelle").addEventListener("click", recommencer);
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
    parlerDuTemps();
  });

  // --- Le départ ---------------------------------------------------------------------------

  Moteur.charger(S);
  etat = url.get("nouvelle") === "1" ? null : charger();
  if (!etat) nouvellePartie();
  PanneauJeu.init({ element: document.getElementById("jeu-panneau"), traduire: t });
  document.getElementById("marque-logo").replaceChildren(logoOrbit("logo-orbit-petit"));
  traduirePage();
  appliquerTheme();
  appliquerSon();
  dessiner();
  parlerDuTemps();
  majChrono();
  // Pour les essais automatiques (tests/essai-jeu.py) : l'état de la partie.
  window.Jeu = { etat: () => etat, agir, suivant };
})();
