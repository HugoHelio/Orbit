// Le moteur de règles d'Orbit : Studio (GDD 0.37, section 0 ; spécification : docs/jeu/spec-jeu-n1.md).
//
// Il ne dessine rien. Il tient l'état de la partie (un objet simple, qu'on peut sauvegarder tel quel)
// et applique les actions de l'équipe. Pour chaque action, il dit si elle est possible et, sinon,
// pourquoi (une clé de texte « raison. » du fichier du scénario), pour griser un bouton avec sa raison.
// Il renvoie la liste de ce qui s'est passé (les « effets »), pour que l'écran l'anime.
//
// Tous les chiffres des règles sont dans le fichier du scénario (bloc « regles »).
// Les tirages utilisent une graine : une partie se rejoue à l'identique.
// Chaque décision est écrite dans le journal de partie (pour le débrief).
//
// Utilisation :
//   const etat = Moteur.nouvellePartie(SCENARIO, { graine: 42 });
//   Moteur.raison(etat, "coder", { ticket: "F02" })   // null si possible, sinon une clé de texte
//   Moteur.agir(etat, "coder", { ticket: "F02" })     // { ok, raison, effets }

(function (racine) {
  "use strict";

  const TEMPS = ["brief", "planning", "build", "test", "release", "review"];
  // Pour garder la meilleure de 2 cartes (specs détaillées) : plus le rang est bas, mieux c'est.
  const RANG = { ok: 0, mineur: 1, bloquant: 2 };
  const ROLES = ["chef", "designer", "programmeur"];

  // ------------------------------------------------------------------ le hasard, avec une graine

  // Mulberry32 : un générateur simple dont tout l'état tient dans un nombre (etat.hasard), sauvegardé avec la partie.
  function aleatoire(etat) {
    let a = (etat.hasard = (etat.hasard + 0x6d2b79f5) | 0);
    a = Math.imul(a ^ (a >>> 15), a | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  }

  function melanger(etat, liste) {
    for (let i = liste.length - 1; i > 0; i--) {
      const j = Math.floor(aleatoire(etat) * (i + 1));
      [liste[i], liste[j]] = [liste[j], liste[i]];
    }
    return liste;
  }

  // ------------------------------------------------------------------ les données du scénario

  // Le moteur garde le scénario à part (il ne va pas dans la sauvegarde).
  let S = null, R = null, CARTES = null;

  function charger(scenario) {
    if (S === scenario) return;
    S = scenario;
    R = scenario.regles;
    CARTES = {};
    for (const c of scenario.cartes.test) CARTES[c.id] = Object.assign({ paquet: "pix" }, c);
    for (const c of scenario.cartes.feedback) CARTES[c.id] = Object.assign({ paquet: "feedback" }, c);
  }

  // Le résultat d'une carte Qualité ou Fun : "ok", "bloquant", "mineur", "fun" ou "pasfun".
  function resultat(id) {
    const c = CARTES[id];
    if (!c) return "ok";
    return c.type === "bug" ? c.gravite : c.type;
  }

  function fonctionnalite(f) { return S.fonctionnalites[f]; }

  // Les règles du cycle en cours : celles du scénario, changées par la carte Événement du cycle.
  function regle(etat, nom) {
    const ev = etat.evenement && effetEvenement(etat.evenement);
    if (ev && ev[nom] !== undefined) return ev[nom];
    return regleAcquise(etat, nom);
  }
  // GDD 0.88 : la règle sans la carte du cycle en cours. Une carte « permanente » d'un cycle passé (E2, la mise à jour
  // de PIX) garde son effet pour le reste de la partie.
  function regleAcquise(etat, nom) {
    for (let c = etat.cycle - 1; c >= 1; c--) {
      const e = R.evenements[c];
      if (e && e.permanent && e[nom] !== undefined) return e[nom];
    }
    return R[nom];
  }
  function effetEvenement(id) {
    for (const c in R.evenements) if (R.evenements[c].carte === id) return R.evenements[c];
    return R.rechange && R.rechange[id];
  }

  // ------------------------------------------------------------------ une nouvelle partie

  function nouvellePartie(scenario, options) {
    charger(scenario);
    options = options || {};
    const graine = options.graine !== undefined ? options.graine : Math.floor(Math.random() * 2147483647);
    const etat = {
      version: 1,
      scenario: scenario.id,
      graine: graine,
      hasard: graine,
      cycle: 1,
      temps: "brief",
      fini: false,
      dernierCycle: options.dernierCycle || R.cycles,   // le chapitre gratuit s'arrête au cycle 2
      heures: {},
      tokens: R.tokens,
      note: R.noteDepart,
      gamers: 0,
      score: 0,
      maxGamers: 0,
      versions: 0,       // le nombre de versions publiées (une Release qui publie au moins une fonctionnalité)
      paliers: 0,              // les paliers de 100 gamers déjà atteints (une carte Feedback chacun)
      heuresPosees: {},        // les heures du cycle, posées sur les stations : { build: ["programmeur", ...] }
      pixFaits: 0,             // efforts de PIX ce cycle
      pixSecours: 0,           // bugs que PIX a corrigés au Test ce cycle (son effort de secours, GDD 0.76)
      scanFaits: 0,            // tests de SCAN ce cycle
      evenement: null,         // la carte Événement du cycle
      // Chaque fonctionnalité : sa zone (cachee, idee, backlog, cycle, live), les cartes Feedback qui l'attendent,
      // et, une fois live, ce que les gamers y trouvent (bug bloquant, Pas fun).
      fonct: {},
      idees: [],               // l'ordre des Idées visibles
      backlog: [],             // l'ordre des tickets du Backlog (fonctionnalités et correctifs)
      tickets: {},             // les tickets en route : au Backlog ou dans le cycle
      filePix: [],             // les tickets confiés à PIX, dans l'ordre de leurs prompts
      fileFeedback: [],        // les cartes Feedback non triées (la file Feedback → Backlog)
      ecartes: [],             // les cartes Feedback écartées (hors liste, compliments)
      aDecider: [],            // GDD 0.86 : les cartes d'une idée pas prévue, triées, qui attendent le choix de l'équipe
      panier: [],              // GDD 0.86 : les cartes mises au panier, pour Star Squadron 2
      pioches: { pix: [], humain: [], fun: [], feedback: [] },
      defausses: { pix: [], humain: [], fun: [] },
      nCorrectifs: {},         // pour numéroter les correctifs d'une même fonctionnalité
      journal: [],
      historique: []           // une ligne par cycle : gamers, note, score, ce qui a été publié
    };
    for (const r of ROLES) etat.heures[r] = heuresDuCycle(1);
    for (const f of Object.keys(scenario.fonctionnalites)) {
      const d = scenario.fonctionnalites[f];
      // GDD 0.54 : une idée de l'équipe qui arrive plus tard (arriveAuCycle) attend de côté, hors des idées de gamers.
      // GDD 0.86 : une idée pas prévue dans le jeu (horsJeu) reste dehors, tant que l'équipe ne la fait pas entrer.
      const zone = d.horsJeu ? "horsjeu" : d.ideeGamer ? "cachee" : (d.arriveAuCycle || 1) > 1 ? "plustard" : "idee";
      etat.fonct[f] = { zone: zone, feedbacks: [], live: null };
      if (zone === "idee") etat.idees.push(f);
    }
    // Les idées de départ sont mélangées : leur ordre ne trahit pas les Must.
    melanger(etat, etat.idees);
    for (const c of scenario.cartes.test) etat.pioches[c.paquet || "pix"].push(c.id);
    for (const c of scenario.cartes.feedback) etat.pioches.feedback.push(c.id);
    for (const p in etat.pioches) melanger(etat, etat.pioches[p]);
    noter(etat, "partie", { graine: graine });
    return etat;
  }

  // ------------------------------------------------------------------ outils

  function noter(etat, action, details) {
    etat.journal.push(Object.assign({ c: etat.cycle, t: etat.temps, a: action }, details || {}));
  }

  // Une partie sauvegardée avant une mise à jour du jeu : on y ajoute ce qui n'existait pas (une nouvelle fonctionnalité,
  // l'arrivée d'ARTY au cycle 5). Renvoie true si elle a changé.
  function completer(etat) {
    let change = false;
    for (const f in S.fonctionnalites) {
      if (etat.fonct[f]) continue;
      etat.fonct[f] = { zone: S.fonctionnalites[f].horsJeu ? "horsjeu" : "cachee", feedbacks: [], live: null };
      change = true;
    }
    if (!etat.aDecider) { etat.aDecider = []; change = true; }
    if (!etat.panier) { etat.panier = []; change = true; }
    // GDD 0.76 : une fonctionnalité retirée du jeu (F11, la grille jusqu'aux bords, devenue le correctif de FB05).
    // Si elle était en ligne, la build garde son effet : FB05 compte comme réglée sur F09.
    for (const f of Object.keys(etat.fonct)) {
      if (S.fonctionnalites[f]) continue;
      const enLigne = etat.fonct[f].zone === "live", grille = etat.fonct.F09;
      if (f === "F11" && enLigne && grille.live) grille.live.reglees = (grille.live.reglees || []).concat("FB05");
      // Sinon, si la carte était triée, elle retourne dans la pioche : elle reviendra demander le correctif.
      if (f === "F11" && enLigne) for (const p of [etat.pioches.feedback, etat.fileFeedback]) { const i = p.indexOf("FB05"); if (i >= 0) p.splice(i, 1); }
      if (f === "F11" && !enLigne && etat.fonct[f].feedbacks.includes("FB05")) etat.pioches.feedback.push("FB05");
      for (const id of Object.keys(etat.tickets)) {
        if (etat.tickets[id].f !== f) continue;
        delete etat.tickets[id];
        etat.backlog = etat.backlog.filter((x) => x !== id);
        etat.filePix = etat.filePix.filter((x) => x !== id);
      }
      etat.idees = etat.idees.filter((x) => x !== f);
      delete etat.fonct[f];
      change = true;
    }
    if (!etat.fini && R.arty && etat.cycle >= R.arty.desLeCycle && !etat.arty) { accueillirArty(etat, []); change = true; }
    // GDD 1.8 : une partie reprise au Brief, sauvegardée avant la règle, retrouve au Backlog ce qui n'était pas publié.
    if (!etat.fini && etat.temps === "brief" && revenirAuBacklog(etat, [])) change = true;
    // GDD 0.75 : un visuel confié à ARTY avant que les prompts existent attend maintenant le sien.
    for (const t of Object.values(etat.tickets)) {
      if (t.par === "arty" && t.station === "build" && !t.prompt && !t.serie) { t.station = "prompt"; change = true; }
    }
    return change;
  }

  // GDD 0.73 : ARTY, l'agent artiste, rejoint l'équipe au cycle 5 avec ses tokens.
  function accueillirArty(etat, effets) {
    etat.arty = true;
    etat.tokens += R.arty.tokens;
    effets.push({ type: "arty", tokens: R.arty.tokens });
    noter(etat, "arty", { tokens: R.arty.tokens });
  }

  // Tire une carte d'un paquet ; un paquet vide reprend sa défausse, mélangée.
  function piocher(etat, paquet) {
    const p = etat.pioches[paquet];
    if (!p.length && etat.defausses[paquet] && etat.defausses[paquet].length) {
      p.push(...etat.defausses[paquet]);
      etat.defausses[paquet] = [];
      melanger(etat, p);
    }
    return p.length ? p.shift() : null;
  }

  function depenser(etat, effets, role, n, station) {
    etat.heures[role] -= n;
    for (let i = 0; i < n; i++) (etat.heuresPosees[station] = etat.heuresPosees[station] || []).push(role);
    effets.push({ type: "heures", role: role, n: n, station: station });
  }

  // Les visuels d'ARTY sont l'affaire du designer, quelle que soit la fonctionnalité qu'ils habillent.
  function responsable(ticket) { return ticket.visuel ? "designer" : fonctionnalite(ticket.f).resp; }

  // Le ticket ajoute une fonctionnalité au jeu (ni un correctif, ni les visuels d'une fonctionnalité déjà en ligne).
  function nouvelle(ticket) { return !ticket.correctif && !ticket.visuel; }

  function creerTicket(etat, f, correctif, origine, peaufine) {
    let id = f;
    if (peaufine) id = f + "-p";
    else if (correctif) {
      const n = (etat.nCorrectifs[f] || 0) + 1;
      etat.nCorrectifs[f] = n;
      id = n === 1 ? f + "-c" : f + "-c" + n;
    }
    const t = {
      id: id, f: f, correctif: !!correctif, origine: origine || "equipe",
      station: "backlog", par: null, prompt: null,
      total: correctif ? 1 : fonctionnalite(f).efforts,
      efforts: [], fun: null,
      feedbacks: [],           // pour un correctif : les cartes Feedback qu'il livre
      entree: etat.cycle, boucles: 0
    };
    if (peaufine) t.peaufine = true;
    etat.tickets[id] = t;
    etat.backlog.push(id);
    return t;
  }

  // GDD 0.73 : un ticket « Visuels ». GDD 0.96 : un seul, la direction artistique (« F02-v »), pour tout le jeu. Il ne
  // passe pas par le Backlog (il n'y prend pas de place) : il va droit chez ARTY, et attend son prompt.
  function creerVisuel(etat, quoi) {
    const f = R.arty.visuels[quoi];
    const t = {
      id: f + "-v", f: f, visuel: quoi, correctif: false, origine: "equipe", station: "prompt", par: "arty", prompt: null,
      total: 1, efforts: [], fun: null, feedbacks: [], serie: null, entree: etat.cycle, boucles: 0
    };
    etat.tickets[t.id] = t;
    return t;
  }
  // GDD 0.96 : la commande à ARTY s'annule tant que son prompt n'est pas écrit.
  function annulable(t) { return !!t && !!t.visuel && t.par === "arty" && t.station === "prompt" && !t.prompt; }

  // La fonctionnalité publiée la plus récente dont un défaut (bug mineur ou Pas fun) n'est pas encore signalé.
  function defautNonSignale(etat) {
    let meilleure = null;
    for (const f in etat.fonct) {
      const fo = etat.fonct[f];
      if (!allumee(etat, f) || fo.signale || correctifEnRoute(etat, f)) continue;
      if (!(fo.live.bloquant || fo.live.mineur || fo.live.pasfun)) continue;
      if (!meilleure || fo.live.publieAu > etat.fonct[meilleure].live.publieAu) meilleure = f;
    }
    return meilleure;
  }

  // Le correctif d'une fonctionnalité qui attend encore au Backlog (on y ajoute les nouvelles cartes).
  function correctifAuBacklog(etat, f) {
    return etat.backlog.map((id) => etat.tickets[id]).find((t) => t.correctif && t.f === f) || null;
  }
  function correctifEnRoute(etat, f) {
    return Object.values(etat.tickets).find((t) => t.correctif && t.f === f) || null;
  }

  // GDD 1.7 (retour 128) : l'interrupteur de la Release est celui de la fonctionnalité, comme un vrai feature flag.
  // Une fonctionnalité en ligne dont on retient le correctif (Off) est éteinte : elle reste publiée (son code est là),
  // mais les gamers ne la voient plus, ni elle ni ses défauts, et elle n'attire plus personne. Son correctif la rallume.
  function allumee(etat, f) {
    const fo = etat.fonct[f];
    return !!fo && fo.zone === "live" && !(fo.live && fo.live.eteinte);
  }
  function enLigne(etat) { return Object.keys(etat.fonct).filter((f) => allumee(etat, f)); }
  // Le ticket qu'on peut éteindre à la Release : le correctif d'une fonctionnalité en ligne (pas une finition, pas un
  // visuel), hors Must (sans eux, il n'y a plus de jeu).
  function eteignable(etat, t) {
    return !!t && t.correctif && !t.peaufine && !t.visuel && !R.musts.includes(t.f) && etat.fonct[t.f].zone === "live";
  }

  // Un bug, bloquant ou mineur, est en ligne sur cette fonctionnalité (un Pas fun n'est pas un bug).
  function bugEnLigne(etat, f) {
    const fo = etat.fonct[f];
    return allumee(etat, f) && !!(fo.live.bloquant || fo.live.mineur);
  }

  // E3 (GDD 0.63) : au Brief, Vera essaie le jeu avant sa démo. Chaque bug en ligne renvoie un ticket correctif,
  // sauf s'il en a déjà un en route. Le journal garde ce qu'elle a trouvé : l'écran le montre avec la carte Événement.
  function essaiDeVera(etat, effets) {
    for (const f in etat.fonct) {
      if (!bugEnLigne(etat, f)) continue;
      const enRoute = correctifEnRoute(etat, f);
      const t = enRoute || creerTicket(etat, f, true, "vera");
      const bug = (etat.fonct[f].live.defauts || []).find((d) => d.type !== "pasfun");
      etat.fonct[f].signale = true;
      effets.push({ type: "correctifVera", ticket: t.id, f: f, nouveau: !enRoute });
      noter(etat, "correctifVera", { ticket: t.id, f: f, nouveau: !enRoute, carte: bug ? bug.carte : null });
    }
  }

  // Ce que les investisseurs comptent (GDD 0.71) : les fonctionnalités en ligne, sans crash. null hors du cycle de la démo.
  function contenuDemo(etat, crashs) {
    const demo = regle(etat, "demo");
    if (!demo) return null;
    const visibles = enLigne(etat);
    const enPanne = visibles.filter((f) => etat.fonct[f].live.bloquant || (crashs || []).includes(f));
    return { n: visibles.length - enPanne.length, vise: demo.fonctionnalites, crashs: enPanne };
  }

  // La démo de Vera, à la Release : « decus » (un crash, pas de MVP ou pas assez de contenu), « convaincus » (il reste un
  // bug mineur) ou « conquis » (aucun bug). Un Pas fun n'est pas un bug. Les listes : publiés maintenant avec un bug.
  function jugerDemo(etat, bugs, crashs) {
    const c = contenuDemo(etat, crashs);
    if (!c) return null;
    const demo = regle(etat, "demo");
    const mineurs = Object.keys(etat.fonct).filter((f) => bugEnLigne(etat, f) || bugs.includes(f)).filter((f) => !c.crashs.includes(f));
    const cause = c.crashs.length ? "crash" : c.n < c.vise ? "contenu" : !mvp(etat) ? "mvp" : null;
    const resultat = cause ? "decus" : mineurs.length ? "convaincus" : "conquis";
    return { resultat: resultat, cause: cause, n: c.n, vise: c.vise, liste: cause === "crash" ? c.crashs : mineurs,
             delta: cause ? -demo.malus : mineurs.length ? demo.mineur || 0 : demo.bonus,
             courte: demo.courte && jeuCourt(etat) ? -demo.courte : 0 };
  }

  // GDD 1.18 : un jeu trop court. Sans les vagues (R.jeuCourt.sans) en ligne, une partie s'arrête après une grille,
  // en quelques secondes : trop court pour la démo de Vera et pour la streameuse. Seulement avec un MVP.
  function jeuCourt(etat) {
    return !!(R && R.jeuCourt && mvp(etat) && !allumee(etat, R.jeuCourt.sans));
  }

  function fini(t) { return t.efforts.length >= t.total; }

  // Les problèmes connus et pas encore corrigés d'un ticket (cartes retournées : bug ou Pas fun).
  function problemesConnus(t) {
    const p = [];
    t.efforts.forEach((e, i) => {
      if (e.carte && e.connue && !e.corrigee && resultat(e.carte) !== "ok") p.push({ effort: i, type: resultat(e.carte), carte: e.carte });
    });
    if (t.fun && t.fun.connue && !t.fun.corrigee && resultat(t.fun.carte) === "pasfun") p.push({ effort: "fun", type: "pasfun", carte: t.fun.carte });
    return p;
  }

  // ------------------------------------------------------------------ les étoiles, les gamers, le score

  // GDD 0.75 : un visuel d'ARTY retouché par le designer attire plus de gamers que son premier jet.
  // GDD 0.95 : un premier jet raté, gardé tel quel, attire moins (une silhouette de moins).
  // GDD 1.4 : le deuxième choix (une fiche claire du premier coup), entre les deux.
  function etoilesVisuel(v) {
    return !v ? 0 : v.retouche ? R.arty.retouche.etoiles : v.deuxieme ? R.arty.deuxieme.etoiles : R.arty.etoiles - (v.rate ? 1 : 0);
  }
  // Les dessins à montrer (S.visuels, « {etape} ») pour un visuel : le premier jet, le deuxième choix ou la retouche.
  function etapeVisuel(v) { return v.retouche ? "retouche" : v.deuxieme ? "choix2" : "jet"; }

  function etoilesLive(etat, f) {
    const l = etat.fonct[f].live;
    if (!l || l.bloquant) return 0;
    // GDD 0.64 : une fonctionnalité peaufinée attire des gamers de plus.
    return fonctionnalite(f).etoiles - (l.pasfun ? 1 : 0) + (l.peaufinee ? etoilesFinition(f) : 0) + etoilesVisuel(l.visuel);
  }

  // GDD 0.93 : chaque finition a sa valeur (un nombre seul : la même pour toutes, la règle 0.74).
  function etoilesFinition(f) {
    const e = R.peaufiner.etoiles;
    return typeof e === "number" ? e : e[f] || 0;
  }

  // Le MVP : les 5 Must publiés, sans bug bloquant.
  function mvp(etat) {
    return R.musts.every((f) => etat.fonct[f].zone === "live" && !etat.fonct[f].live.bloquant);
  }

  function calculerGamers(etat) {
    if (!mvp(etat)) return 0;
    let etoiles = 0;
    for (const f of enLigne(etat)) etoiles += etoilesLive(etat, f);
    return etoiles * R.gamersParEtoile;
  }

  // ------------------------------------------------------------------ les actions

  // Chaque action : dans quels temps elle se joue, ce qui l'empêche (verif), ce qu'elle fait (faire).
  const ACTIONS = {};

  // --- Brief : trier le feedback, choisir les idées --------------------------------------

  ACTIONS.trier = {
    temps: ["brief"],
    verif(etat) {
      if (!etat.fileFeedback.length) return "raison.rienATrier";
      if (etat.heures.chef < 1) return "raison.plusDHeure.chef";
      return null;
    },
    faire(etat, a, effets) {
      depenser(etat, effets, "chef", 1, "backlog");
      const cartes = etat.fileFeedback.splice(0, R.triParHeure);
      for (const id of cartes) {
        const carte = CARTES[id];
        let f = carte.cible;
        const res = { type: "tri", carte: id, cible: f };
        if (carte.type === "surprise") {
          // GDD 0.37 : un gamer a trouvé un problème dans la dernière version. La carte vise un défaut publié
          // pas encore signalé (le plus récent d'abord) ; s'il n'y en a pas, elle compte comme un compliment.
          f = defautNonSignale(etat);
          res.cible = f || "aucune";
          res.surprise = true;
        }
        if (S.fonctionnalites[f] && etat.fonct[f].zone === "live"
            && ((carte.manque || []).includes(f) || (etat.fonct[f].live.reglees || []).includes(id)
                || (carte.siPasFun && !etat.fonct[f].live.pasfun))) {
          // GDD 1.17 : … ou le Pas fun qu'elle raconte a été réparé entre-temps.
          // GDD 1.0 : … ou le problème qu'elle signale est déjà réglé (une fiche de specs, la carte attendait au tri).
          // GDD 0.56 : la carte demandait une idée de l'équipe, publiée depuis (la carte a attendu au tri) :
          // il n'y a plus rien à faire, elle est écartée comme un compliment.
          etat.ecartes.push(id);
          res.issue = "ecartee";
          res.dejaLivree = true;
        } else if (f === "panier" && carte.vera) {
          // GDD 0.86 : Vera refuse l'idée (FB23 : la version 1 sera hors ligne) : la carte va droit au panier.
          etat.panier.push(id);
          res.issue = "panier";
          res.vera = true;
        } else if (f === "panier") {
          // GDD 0.86 : une idée pas prévue dans le jeu : l'équipe choisit (ACTIONS.decider), aux Idées ou au panier.
          etat.aDecider.push(id);
          res.issue = "aDecider";
          res.idee = carte.idee;
        } else if (!S.fonctionnalites[f]) {
          // Hors liste, compliment, idée pour plus tard : savoir dire non.
          etat.ecartes.push(id);
          res.issue = "ecartee";
        } else {
          const fo = etat.fonct[f];
          if (fo.zone === "cachee") {
            // Une idée de gamer : elle apparaît dans les Idées.
            fo.zone = "idee";
            etat.idees.push(f);
            res.revelee = true;
          }
          if (fo.zone === "live") {
            // La fonctionnalité est live : un ticket correctif part de la Communauté vers le Backlog.
            let c = correctifAuBacklog(etat, f);
            // GDD 0.51 : la première carte Feedback qui signale un défaut dit pourquoi (la phrase de sa carte).
            if (!fo.signale && fo.live && (fo.live.defauts || []).length) res.pourquoi = fo.live.defauts.slice();
            if (!c) { c = creerTicket(etat, f, true, "feedback"); res.correctif = c.id; res.nouveau = true; }
            else res.correctif = c.id;
            c.feedbacks.push(id);
            fo.signale = true;
            res.issue = "correctif";
          } else {
            // La carte attend la fonctionnalité : la note montera quand elle sera publiée.
            fo.feedbacks.push(id);
            res.issue = "attachee";
          }
        }
        effets.push(res);
        noter(etat, "tri", res);
      }
    }
  };

  // GDD 0.86 : le panier. Une idée que le jeu ne prévoit pas, demandée par les gamers : l'équipe la garde (elle entre
  // dans les Idées ; publiée, sa carte fait monter la note) ou la met au panier, pour Star Squadron 2. Ne coûte rien.
  ACTIONS.decider = {
    temps: ["brief"],
    verif(etat, a) {
      if (!(etat.aDecider || []).includes(a.carte)) return "raison.rienADecider";
      return a.choix === "idees" || a.choix === "panier" ? null : "raison.choixInconnu";
    },
    faire(etat, a, effets) {
      etat.aDecider.splice(etat.aDecider.indexOf(a.carte), 1);
      const f = CARTES[a.carte].idee;
      if (a.choix === "idees") {
        const fo = etat.fonct[f];
        fo.zone = "idee";
        fo.feedbacks.push(a.carte);
        etat.idees.push(f);
      } else {
        etat.panier.push(a.carte);
      }
      effets.push({ type: "decider", carte: a.carte, f: f, choix: a.choix });
      noter(etat, "decider", { carte: a.carte, f: f, choix: a.choix });
    }
  };

  ACTIONS.versBacklog = {
    temps: ["brief"],
    verif(etat, a) {
      const fo = etat.fonct[a.f];
      if (!fo || fo.zone !== "idee") return "raison.pasUneIdee";
      if (etat.backlog.length >= R.backlogPlaces) return "raison.backlogPlein";
      return null;
    },
    faire(etat, a, effets) {
      const fo = etat.fonct[a.f];
      fo.zone = "backlog";
      etat.idees.splice(etat.idees.indexOf(a.f), 1);
      // GDD 1.14 : une idée déjà commencée retrouve son ticket, avec tout son travail (voir versIdees).
      let t = fo.travail;
      if (t) {
        delete fo.travail;
        t.station = "backlog";
        t.par = null;
        etat.tickets[t.id] = t;
        etat.backlog.push(t.id);
      } else t = creerTicket(etat, a.f, false, "equipe");
      if (a.place !== undefined) ordonner(etat, t.id, a.place);
      effets.push({ type: "auBacklog", f: a.f });
      noter(etat, "versBacklog", { f: a.f });
    }
  };

  ACTIONS.versIdees = {
    temps: ["brief"],
    verif(etat, a) {
      const t = etat.tickets[a.ticket];
      if (annulable(t)) return null;            // GDD 0.96 : la commande à ARTY s'annule
      if (!t || t.station !== "backlog") return "raison.pasAuBacklog";
      // Une finition, ou un correctif décidé par l'équipe, se retire, sauf si une carte Feedback l'a rejoint entre-temps.
      if (t.correctif && !((t.peaufine || t.repare) && !t.feedbacks.length)) return "raison.correctifReste";
      return null;
    },
    faire(etat, a, effets) {
      const t = etat.tickets[a.ticket];
      if (etat.backlog.includes(t.id)) etat.backlog.splice(etat.backlog.indexOf(t.id), 1);
      delete etat.tickets[t.id];
      if (t.visuel) {
        effets.push({ type: "visuelRetire", f: t.f });
        noter(etat, "visuelRetire", { visuel: t.visuel });
        return;
      }
      if (t.repare) {
        etat.nCorrectifs[t.f]--;       // son numéro se libère
        effets.push({ type: "reparerRetire", f: t.f });
        noter(etat, "reparerRetire", { f: t.f });
        return;
      }
      if (t.peaufine) {
        effets.push({ type: "peaufinerRetire", f: t.f });
        noter(etat, "peaufinerRetire", { f: t.f });
        return;
      }
      // GDD 1.14 (retour 136) : un ticket déjà commencé (du code ou un prompt, par exemple revenu du cycle d'avant
      // avec un Pas fun à corriger) garde son travail dans les Idées. Remis au Backlog, il le retrouve : rien ne se perd.
      if (t.efforts.length || t.prompt) etat.fonct[t.f].travail = t;
      etat.fonct[t.f].zone = "idee";
      etat.idees.push(t.f);
      effets.push({ type: "auxIdees", f: t.f });
      noter(etat, "versIdees", { f: t.f });
    }
  };

  // GDD 0.74, la Beta : une finition, une idée de l'équipe pour la streameuse. C'est un ticket correctif particulier
  // (1 effort, « F07-p ») : son responsable le code, jamais PIX ; une fois publié, la fonctionnalité attire des gamers de
  // plus (et ses problèmes cachés sont réparés au passage). Elle ne gêne pas un correctif déjà en route.
  ACTIONS.peaufiner = {
    temps: ["brief"],
    verif(etat, a) {
      const fo = etat.fonct[a.f];
      if (etat.cycle < R.peaufiner.desLeCycle) return "raison.peaufinerPlusTard";
      if (!fo || fo.zone !== "live") return "raison.pasEnLigne";
      if (!R.peaufiner.finitions.includes(a.f)) return "raison.pasFinition";
      if (!mvp(etat)) return "raison.peaufinerSansMvp";
      if (fo.live.peaufinee || etat.tickets[a.f + "-p"]) return "raison.dejaPeaufinee";
      if (etat.backlog.length >= R.backlogPlaces) return "raison.backlogPlein";
      return null;
    },
    faire(etat, a, effets) {
      const t = creerTicket(etat, a.f, true, "equipe", true);
      effets.push({ type: "peaufiner", ticket: t.id, f: a.f });
      noter(etat, "peaufiner", { f: a.f });
    }
  };

  // GDD 0.74 et 0.94 : dès le cycle 4 (R.reparer), l'équipe répare d'elle-même un problème en ligne (les chiffres le lui
  // ont montré), sans attendre qu'une carte Feedback le signale : un ticket correctif ordinaire, sans bonus.
  // GDD 1.17 : un problème que l'équipe connaissait (trouvé au Test, publié quand même) se répare dès le cycle 2.
  function problemeConnuEnLigne(fo) {
    return (fo.live.defauts || []).some((d) => d.connu && (d.type === "pasfun" ? fo.live.pasfun : fo.live[d.type]));
  }

  ACTIONS.reparer = {
    temps: ["brief"],
    verif(etat, a) {
      const fo = etat.fonct[a.f];
      if (!fo || fo.zone !== "live") return "raison.pasEnLigne";
      if (!(fo.live.bloquant || fo.live.mineur || fo.live.pasfun)) return "raison.rienAReparer";
      if (etat.cycle < R.reparer.desLeCycle && !(etat.cycle >= (R.reparer.connusDesLeCycle || R.reparer.desLeCycle) && problemeConnuEnLigne(fo)))
        return "raison.reparerPlusTard";
      if (correctifEnRoute(etat, a.f)) return "raison.correctifEnRoute";
      if (etat.backlog.length >= R.backlogPlaces) return "raison.backlogPlein";
      return null;
    },
    faire(etat, a, effets) {
      const t = creerTicket(etat, a.f, true, "equipe");
      t.repare = true;
      effets.push({ type: "reparer", ticket: t.id, f: a.f });
      noter(etat, "reparer", { f: a.f });
    }
  };

  // GDD 0.73, ARTY : au cycle 5, commander les visuels définitifs. GDD 0.96 : la direction artistique, hors Backlog, une fois.
  ACTIONS.visuel = {
    temps: ["brief"],
    verif(etat, a) {
      const f = R.arty.visuels[a.quoi];
      if (!f) return "raison.choixInconnu";
      if (etat.cycle < R.arty.desLeCycle) return "raison.artyPlusTard";
      if (!mvp(etat)) return "raison.peaufinerSansMvp";
      if (etat.fonct[f].live.visuel || etat.tickets[f + "-v"]) return "raison.visuelDejaPris";
      if (etat.tokens < R.arty.tokensParVisuel) return "raison.pasAssezDeTokens";
      return null;
    },
    faire(etat, a, effets) {
      const t = creerVisuel(etat, a.quoi);
      effets.push({ type: "visuel", ticket: t.id, visuel: a.quoi });
      noter(etat, "visuel", { visuel: a.quoi });
    }
  };

  function ordonner(etat, id, place) {
    const i = etat.backlog.indexOf(id);
    etat.backlog.splice(i, 1);
    etat.backlog.splice(Math.max(0, Math.min(place, etat.backlog.length)), 0, id);
  }

  ACTIONS.ordonner = {
    temps: ["brief", "planning"],
    verif(etat, a) { return etat.backlog.includes(a.ticket) ? null : "raison.pasAuBacklog"; },
    faire(etat, a, effets) {
      ordonner(etat, a.ticket, a.place);
      effets.push({ type: "ordre", backlog: etat.backlog.slice() });
    }
  };

  // --- Planning : l'assignation des tâches, puis les specs et les prompts -------------------

  // Les efforts que PIX peut encore prendre ce cycle (sa capacité, moins ce qu'il a fait et ce qu'on lui a confié).
  function pixCharge(etat) {   // ce que PIX a fait ce cycle, plus ce qu'on lui a confié et qu'il n'a pas fait
    return etat.pixFaits + etat.filePix.reduce((n, id) => n + etat.tickets[id].total - etat.tickets[id].efforts.length, 0);
  }
  function pixLibre(etat) { return Math.max(0, regle(etat, "pixCapacite") - pixCharge(etat)); }
  // Retour 108 : les tokens engagés au Planning, que PIX et ARTY dépenseront en entrant au Build (pas encore dépensés).
  function tokensEngages(etat) {
    if (etat.fini || etat.temps !== "planning") return 0;
    const reste = etat.filePix.reduce((n, id) => n + etat.tickets[id].total - etat.tickets[id].efforts.length, 0);
    const pix = Math.min(Math.max(0, regle(etat, "pixCapacite") - etat.pixFaits), reste) * regle(etat, "coutAgent");
    const arty = R.arty ? artyEnAttente(etat).length * R.arty.tokensParVisuel : 0;
    return Math.min(etat.tokens, pix + arty);
  }

  ACTIONS.assigner = {
    temps: ["planning"],
    verif(etat, a) {
      const t = etat.tickets[a.ticket];
      if (!t || t.station !== "backlog") return "raison.pasAuBacklog";
      if (!["pix", "resp", "arty", "test"].includes(a.par)) return "raison.choixInconnu";
      // GDD 1.8 : un ticket revenu au Backlog déjà codé n'a plus rien à coder : il retourne au Test (corriger, publier).
      if (a.par === "test") return fini(t) && !t.visuel ? null : "raison.pasFini";
      if (fini(t) && !t.visuel) return "raison.dejaCode";
      // GDD 0.73 : les visuels vont à ARTY, et ARTY ne fait que des visuels. Les tokens des tickets qu'il a déjà sont pris.
      if (!!t.visuel !== (a.par === "arty")) return t.visuel ? "raison.visuelPourArty" : "raison.artyVisuels";
      if (a.par === "arty") return etat.tokens < (artyEnAttente(etat).length + 1) * R.arty.tokensParVisuel ? "raison.pasAssezDeTokens" : null;
      // GDD 0.64 : PIX corrige les bugs, mais il ne peaufine pas.
      if (a.par === "pix" && t.peaufine) return "raison.pixPasPeaufiner";
      // GDD 0.49 : au cycle 1, un ticket qui n'entre pas en entier chez PIX va à un développeur.
      if (a.par === "pix" && etat.cycle <= (R.pixSansDebordJusquAuCycle || 0) && pixLibre(etat) < t.total - t.efforts.length) {
        return pixLibre(etat) > 0 ? "raison.pixPresquePlein" : "raison.pixPlein";
      }
      return null;
    },
    faire(etat, a, effets) {
      const t = etat.tickets[a.ticket];
      etat.backlog.splice(etat.backlog.indexOf(t.id), 1);
      t.par = a.par;
      if (nouvelle(t)) etat.fonct[t.f].zone = "cycle";
      if (a.par === "test") {
        t.station = "test";
      } else if (a.par === "pix") {
        t.station = "prompt";
        etat.filePix.push(t.id);
      } else {
        t.station = a.par === "arty" ? "prompt" : "build";   // GDD 0.75 : ARTY aussi attend un prompt
      }
      effets.push({ type: "assigner", ticket: t.id, par: a.par, station: t.station });
      noter(etat, "assigner", { ticket: t.id, par: a.par });
    }
  };

  // GDD 0.49 : pendant le Planning, une assignation s'annule tant que rien n'est fait (ni specs ni prompt pour
  // PIX, aucun effort codé) : le ticket revient en tête du Backlog. Un clic trop rapide se rattrape.
  ACTIONS.desassigner = {
    temps: ["planning"],
    verif(etat, a) {
      const t = etat.tickets[a.ticket];
      if (!t || !t.par || t.station === "backlog") return "raison.pasAssigne";
      // Retour 132 : pendant le Planning, on ajuste. Une assignation s'annule, avec le prompt choisi pour elle (ses
      // heures reviennent). Seule une fiche de specs remplie avec PIX est vraiment écrite : elle ne s'annule pas.
      const l = promptDuPlanning(etat, t);
      if (l && l.niveau === "fiche") return "raison.ficheEcrite";
      if (annulable(t)) return null;            // GDD 0.96 : la commande à ARTY s'annule (hors Backlog)
      if (etat.backlog.length >= R.backlogPlaces) return "raison.backlogPlein";
      return null;
    },
    faire(etat, a, effets) {
      const t = etat.tickets[a.ticket];
      if (promptDuPlanning(etat, t)) ACTIONS.annulerPrompt.faire(etat, { ticket: t.id }, effets);
      if (t.visuel) {
        delete etat.tickets[t.id];
        effets.push({ type: "visuelRetire", f: t.f });
        noter(etat, "visuelRetire", { visuel: t.visuel });
        return;
      }
      const i = etat.filePix.indexOf(t.id);
      if (i >= 0) etat.filePix.splice(i, 1);
      t.par = null;
      t.station = "backlog";
      if (nouvelle(t)) etat.fonct[t.f].zone = "backlog";
      etat.backlog.unshift(t.id);
      effets.push({ type: "desassigner", ticket: t.id });
      noter(etat, "desassigner", { ticket: t.id });
    }
  };

  // GDD 1.0, les fiches de specs : une fiche appartient à une fonctionnalité (S.fiches), jamais à un correctif ni à une
  // finition. Elle s'ouvre quand le ticket est chez PIX, et l'équipe n'en complète qu'une par cycle : les autres tickets
  // gardent leur prompt simple. L'écran propose toujours la fiche ; une équipe automatique peut s'en passer.
  // « si » (GDD 1.3) : la fiche n'existe que si cette autre fonctionnalité est en ligne (F16 parle de la 7e vague).
  // GDD 1.4 : la commande à ARTY a la sienne (S.fiches.direction).
  function ficheDe(t) { return t && (t.visuel || nouvelle(t)) && (S.fiches || {})[t.visuel || t.f]; }
  function aFiche(etat, t) {
    const fiche = ficheDe(t);
    return !!fiche && (!fiche.si || etat.fonct[fiche.si].zone === "live");
  }
  function ficheOuverte(etat, t) {
    // Une fiche par cycle : si ARTY a une commande, c'est la sienne, et PIX garde ses prompts simples (GDD 1.4).
    if (t && !t.visuel && Object.values(etat.tickets).some((x) => x.visuel && ficheDe(x))) return false;
    return aFiche(etat, t) && t.par === (t.visuel ? "arty" : "pix") && !t.prompt
      && etat.journal.filter((l) => l.a === "prompt" && l.niveau === "fiche" && l.c === etat.cycle).length < R.fichesParCycle;
  }

  // Qui écrit un prompt : le chef de projet ou le designer, pour tous les tickets ; GDD 1.11 (retour 134) : le
  // programmeur aussi, pour ses propres fonctionnalités (il connaît son code). Jamais pour ARTY (le visuel est au designer).
  function peutEcrirePrompt(t, role) { return role === "chef" || role === "designer" || role === responsable(t); }
  ACTIONS.prompt = {
    temps: ["planning"],
    verif(etat, a) {
      const t = etat.tickets[a.ticket];
      if (!t || (t.par !== "pix" && t.par !== "arty")) return "raison.pasPourPix";
      if (t.prompt) return "raison.dejaUnPrompt";
      if (!peutEcrirePrompt(t, a.role)) return "raison.promptParChefOuDesigner";
      const cout = R.prompt[a.niveau];
      if (!cout) return "raison.choixInconnu";
      // GDD 1.0 : la fiche de specs (S.fiches). « floues » : les lignes que l'équipe a dû corriger après une question de PIX.
      if (a.niveau === "fiche") {
        if (!ficheOuverte(etat, t)) return "raison.pasDeFiche";
        const n = ficheDe(t).specs.length;
        if (!Array.isArray(a.floues) || !a.floues.every((i) => i >= 0 && i < n)) return "raison.choixInconnu";
      }
      // La fiche remplace les specs détaillées, quand elle est libre. GDD 1.6 (retour 125) : une fois la fiche du cycle
      // prise, une grosse fonctionnalité qui en a une retrouve ses specs détaillées (2 heures).
      if (a.niveau === "detaille" && ficheOuverte(etat, t)) return "raison.ficheRemplace";
      // GDD 0.38 : des specs détaillées (2 heures) seulement pour une grosse fonctionnalité (2 efforts ou plus).
      if (a.niveau === "detaille" && t.total < R.specsDetailleesDes) return "raison.specsDetailleesPetit";
      if (etat.heures[a.role] < cout) return "raison.plusDHeure." + a.role;
      return null;
    },
    faire(etat, a, effets) {
      const t = etat.tickets[a.ticket];
      depenser(etat, effets, a.role, R.prompt[a.niveau], "prompt");
      t.prompt = a.niveau;
      const fiche = a.niveau === "fiche" ? { floues: a.floues.length } : {};
      if (a.niveau === "fiche") t.ficheClaire = !a.floues.length;
      effets.push(Object.assign({ type: "prompt", ticket: t.id, niveau: a.niveau, role: a.role }, fiche));
      noter(etat, "prompt", Object.assign({ ticket: t.id, niveau: a.niveau, role: a.role }, fiche));
    }
  };

  // Retour 132 : le prompt écrit à ce Planning (sa ligne du journal), ou null. Un prompt d'un cycle d'avant (le ticket
  // est revenu au Backlog avec son travail, GDD 1.8) est payé : il ne s'annule pas.
  function promptDuPlanning(etat, t) {
    if (!t || !t.prompt || etat.temps !== "planning") return null;
    for (let i = etat.journal.length - 1; i >= 0; i--) {
      const l = etat.journal[i];
      if (l.c !== etat.cycle) break;
      if (l.a === "prompt" && l.ticket === t.id) return l;
    }
    return null;
  }

  // Retour 132 : au Planning, cliquer « Nora · 2 h » n'est qu'un choix : le prompt s'écrit quand l'équipe passe au
  // Build. Tant qu'on est au Planning, ce choix s'annule (on hésite entre Nora et Sam, entre 1 et 2 heures) : ses heures
  // reviennent, et sa ligne quitte le journal. Une fiche de specs, remplie avec PIX, est écrite : elle reste.
  ACTIONS.annulerPrompt = {
    temps: ["planning"],
    verif(etat, a) {
      const l = promptDuPlanning(etat, etat.tickets[a.ticket]);
      return !l ? "raison.pasDePromptAAnnuler" : l.niveau === "fiche" ? "raison.ficheEcrite" : null;
    },
    faire(etat, a, effets) {
      const t = etat.tickets[a.ticket], l = promptDuPlanning(etat, t), n = R.prompt[l.niveau];
      etat.heures[l.role] += n;
      const posees = etat.heuresPosees.prompt || [];
      for (let k = 0; k < n; k++) { const i = posees.lastIndexOf(l.role); if (i >= 0) posees.splice(i, 1); }
      t.prompt = null;
      etat.journal.splice(etat.journal.indexOf(l), 1);
      effets.push({ type: "annulerPrompt", ticket: t.id, role: l.role, n: n });
      noter(etat, "annulerPrompt", { ticket: t.id, niveau: l.niveau, role: l.role });
    }
  };

  // --- Build : les humains codent ; PIX code tout seul en entrant au Build ---------------

  // GDD 0.40 : le Test dès le cycle 1. Un effort de PIX tire toujours une carte Qualité ; un effort d'un
  // développeur, à partir du cycle 2 (au cycle 1, Test allégé : son code est réputé vérifié).
  // Les paquets Qualité et Fun : la première carte sans problème. Celles qu'on passe retournent sous la pioche
  // (elle garde ses cartes). S'il n'y en a plus, la défausse est mélangée dessous.
  function sansProbleme(carte) { return !carte || resultat(carte) === "ok" || resultat(carte) === "fun"; }
  function echanger(etat, paquet, carte) {
    const p = etat.pioches[paquet];
    p.push(carte);
    let i = p.findIndex(sansProbleme);
    if (i < 0 && etat.defausses[paquet].length) {
      p.push(...melanger(etat, etat.defausses[paquet]));
      etat.defausses[paquet] = [];
      i = p.findIndex(sansProbleme);
    }
    if (i < 0) return p.pop();
    p.push(...p.splice(0, i));
    return p.shift();
  }

  // GDD 0.59 : aux cycles 1 et 2, une fonctionnalité n'a qu'un seul problème au plus (bug ou Pas fun, même corrigé).
  // Deux problèmes d'affilée sur la même fonctionnalité, c'est pénible quand on apprend.
  function unSeulProbleme(etat, t, paquet, carte) {
    if (sansProbleme(carte) || etat.cycle > (R.unSeulProblemeJusquAuCycle || 0)) return carte;
    const deja = t.efforts.some((e) => !sansProbleme(e.carte)) || (t.fun && !sansProbleme(t.fun.carte));
    return deja ? echanger(etat, paquet, carte) : carte;
  }

  // GDD 0.59 : corriger un bug (au Test, ou par un ticket correctif) réussit presque toujours. À partir du cycle
  // R.rechuteDesLeCycle, une petite chance, la même pour PIX et pour un développeur, qu'il reste un bug mineur.
  // Renvoie sa carte, prise dans la pioche (ou la défausse) de celui qui a corrigé ; null si tout va bien.
  function rechute(etat, qui) {
    if (!R.rechute || etat.cycle < R.rechuteDesLeCycle || aleatoire(etat) >= R.rechute) return null;
    const paquet = qui === "pix" ? "pix" : "humain";
    for (const p of [paquet, paquet === "pix" ? "humain" : "pix"]) {
      for (const tas of [etat.pioches[p], etat.defausses[p]]) {
        const i = tas.findIndex((id) => resultat(id) === "mineur");
        if (i >= 0) return tas.splice(i, 1)[0];
      }
    }
    return null;
  }

  function defausser(etat, carte) { etat.defausses[CARTES[carte].paquet].push(carte); }

  function carteQualite(etat, qui, detaille) {
    const paquet = qui === "pix" ? "pix" : "humain";
    if (paquet === "humain" && etat.cycle < R.paquetDeveloppeursDesLeCycle) return null;
    let carte = piocher(etat, paquet);
    if (detaille && carte) {
      // Specs détaillées : 2 cartes, on garde la meilleure ; l'autre retourne sous le paquet.
      const autre = piocher(etat, paquet);
      if (autre) {
        if (RANG[resultat(autre)] < RANG[resultat(carte)]) {
          etat.pioches[paquet].push(carte);
          carte = autre;
        } else {
          etat.pioches[paquet].push(autre);
        }
      }
    }
    return carte;
  }

  // La carte Fun d'une fonctionnalité finie. GDD 0.53 : au cycle 1, une seule carte Pas fun au plus ;
  // un Pas fun de trop retourne sous la pioche et l'on tire la suivante (la pioche garde ses cartes).
  function piocherFun(etat) {
    const max = etat.cycle === 1 ? regle(etat, "pasFunMaxCycle1") : undefined;
    const deja = (etat.pasFunTires || {})[etat.cycle] || 0;
    let carte = piocher(etat, "fun");
    if (max !== undefined && deja >= max) {
      for (let essais = etat.pioches.fun.length; carte && resultat(carte) === "pasfun" && essais > 0; essais--) {
        etat.pioches.fun.push(carte);
        carte = piocher(etat, "fun");
      }
    }
    if (carte && resultat(carte) === "pasfun") {
      etat.pasFunTires = etat.pasFunTires || {};
      etat.pasFunTires[etat.cycle] = deja + 1;
    }
    return carte;
  }

  function signalerRechute(etat, t, effort, qui, effets) {
    effets.push({ type: "rechute", ticket: t.id, effort: effort, qui: qui, carte: t.efforts[effort].carte });
    noter(etat, "rechute", { ticket: t.id, effort: effort, qui: qui });
  }

  function ajouterEffort(etat, t, qui, effets) {
    if (t.correctif) {
      // GDD 0.59 : une correction ne tire pas de carte Qualité. S'il reste un bug, il se voit tout de suite.
      const reste = rechute(etat, qui);
      t.efforts.push({ qui: qui, carte: reste, connue: true, verifiee: true, corrigee: false });
      effets.push({ type: "effort", ticket: t.id, qui: qui, index: t.efforts.length - 1, carte: null });
      // Peaufiner fait découvrir les problèmes cachés de la fonctionnalité : on les montre, ils sont réparés.
      if (t.peaufine) {
        const defauts = (etat.fonct[t.f].live.defauts || []).slice();
        effets.push({ type: "peaufinee", ticket: t.id, f: t.f, defauts: defauts });
        noter(etat, "peaufinee", { f: t.f, defauts: defauts.map((d) => d.type) });
      }
      if (reste) signalerRechute(etat, t, t.efforts.length - 1, qui, effets);
    } else {
      let carte = carteQualite(etat, qui, qui === "pix" && (t.prompt === "detaille" || !!t.ficheClaire));
      if (carte) carte = unSeulProbleme(etat, t, CARTES[carte].paquet, carte);
      // Sans carte (un développeur au cycle 1), l'effort est réputé vérifié.
      t.efforts.push({ qui: qui, carte: carte, connue: !carte, verifiee: !carte, corrigee: false });
      effets.push({ type: "effort", ticket: t.id, qui: qui, index: t.efforts.length - 1, carte: carte });
    }
    if (fini(t)) {
      t.station = "test";
      // La carte Fun, sous chaque fonctionnalité finie (dès le cycle 1) ; un correctif n'en a pas.
      if (!t.correctif) {
        const tiree = piocherFun(etat);
        const fun = tiree && unSeulProbleme(etat, t, "fun", tiree);
        if (fun !== tiree && etat.pasFunTires) etat.pasFunTires[etat.cycle]--;   // le Pas fun est retourné sous la pioche
        if (fun) {
          t.fun = { carte: fun, connue: false, corrigee: false };
          effets.push({ type: "carteFun", ticket: t.id, carte: fun });
        }
      }
      effets.push({ type: "fini", ticket: t.id });
    }
  }

  ACTIONS.coder = {
    temps: ["build"],
    verif(etat, a) {
      const t = etat.tickets[a.ticket];
      if (!t || t.par !== "resp" || t.station !== "build") return "raison.pasAuBuild";
      if (fini(t)) return "raison.dejaFini";
      const r = responsable(t);
      if (etat.heures[r] < R.effortHumain) return "raison.pasAssezDHeures." + r;
      return null;
    },
    faire(etat, a, effets) {
      const t = etat.tickets[a.ticket];
      depenser(etat, effets, responsable(t), R.effortHumain, "build");
      ajouterEffort(etat, t, "humain", effets);
      noter(etat, "coder", { ticket: t.id, carte: t.efforts[t.efforts.length - 1].carte });
    }
  };

  // PIX travaille dans l'ordre des prompts, jusqu'à sa capacité du cycle et tant qu'il reste des tokens.
  function pixTravaille(etat, effets) {
    const cap = regle(etat, "pixCapacite");
    const cout = regle(etat, "coutAgent");
    for (const id of etat.filePix.slice()) {
      const t = etat.tickets[id];
      if (!t.prompt) continue;   // sans specs ni prompt, PIX ne sait pas quoi faire : le ticket attend
      if (etat.pixFaits >= cap || etat.tokens < cout) break;
      t.station = "build";
      while (!fini(t) && etat.pixFaits < cap && etat.tokens >= cout) {
        etat.tokens -= cout;
        etat.pixFaits++;
        effets.push({ type: "tokens", n: cout, par: "pix" });
        ajouterEffort(etat, t, "pix", effets);
        noter(etat, "pix", { ticket: t.id, carte: t.efforts[t.efforts.length - 1].carte });
      }
      if (fini(t)) etat.filePix.splice(etat.filePix.indexOf(id), 1);
    }
  }

  // GDD 0.73 : ARTY dessine en entrant au Build, avant PIX (ses tokens étaient comptés au Planning). GDD 0.75 : il lui
  // faut un prompt, comme PIX ; il montre un premier jet, en trois palettes.
  function artyEnAttente(etat) { return Object.values(etat.tickets).filter((t) => t.par === "arty" && !fini(t) && !t.serie); }
  function artyTravaille(etat, effets) {
    for (const t of artyEnAttente(etat)) {
      if (!t.prompt || etat.tokens < R.arty.tokensParVisuel) continue;
      etat.tokens -= R.arty.tokensParVisuel;
      t.station = "build";
      // GDD 0.95 : l'ordre des trois propositions change à chaque partie (la ratée n'est pas toujours à la même place).
      t.serie = { ordre: melanger(etat, [...Array(R.arty.propositions).keys()]) };
      effets.push({ type: "tokens", n: R.arty.tokensParVisuel, par: "arty" });
      effets.push({ type: "serie", ticket: t.id, visuel: t.visuel });
      noter(etat, "serie", { visuel: t.visuel });
    }
  }

  // GDD 0.75 : l'équipe choisit une palette (gratuit), puis garde le premier jet, ou le designer le retouche avec ARTY
  // (des heures et un token en plus, et plus de gamers). Le visuel est fini : il attend la Release.
  ACTIONS.choisirVisuel = {
    temps: ["build"],
    verif(etat, a) {
      const t = etat.tickets[a.ticket], r = R.arty.retouche;
      if (!t || !t.serie || fini(t)) return "raison.pasDePropositions";
      if (!(a.choix >= 0 && a.choix < R.arty.propositions)) return "raison.choixInconnu";
      // GDD 1.4 : le deuxième choix, seulement si la fiche était claire du premier coup. La retouche vaut pour les deux.
      if (a.deuxieme && (!t.ficheClaire || a.retouche)) return "raison.choixInconnu";
      if (a.retouche && etat.heures.designer < r.heures) return "raison.pasAssezDHeures.designer";
      if (a.retouche && etat.tokens < r.tokens) return "raison.plusDeTokens";
      return null;
    },
    faire(etat, a, effets) {
      const t = etat.tickets[a.ticket], r = R.arty.retouche;
      if (a.retouche) {
        depenser(etat, effets, "designer", r.heures, "build");
        etat.tokens -= r.tokens;
        effets.push({ type: "tokens", n: r.tokens, par: "arty" });
      }
      t.choix = a.choix;
      t.retouche = !!a.retouche;
      t.deuxieme = !!a.deuxieme;
      // GDD 0.95 : garder le premier jet raté (sans retouche) laisse passer l'erreur d'ARTY.
      t.rate = a.choix === R.arty.rate && !t.retouche && !t.deuxieme;
      // L'équipe a regardé le dessin : c'est la vérification, il n'y a pas d'autre carte à retourner.
      t.efforts.push({ qui: "arty", carte: null, connue: true, verifiee: true, corrigee: false });
      t.station = "test";
      effets.push({ type: "visuelChoisi", ticket: t.id, visuel: t.visuel, choix: a.choix, retouche: t.retouche, deuxieme: t.deuxieme });
      noter(etat, "choisirVisuel", { visuel: t.visuel, choix: a.choix, retouche: t.retouche, deuxieme: t.deuxieme, rate: t.rate });
    }
  };

  // --- Test : deux questions, trois vérifications, puis corriger ---------------------------

  function effortAVerifier(etat, a) {
    const t = etat.tickets[a.ticket];
    if (!t || t.station !== "test") return [null, "raison.pasAuTest"];
    const e = t.efforts[a.effort];
    if (!e) return [null, "raison.pasDEffort"];
    if (!e.carte || e.verifiee || e.connue) return [null, "raison.dejaVerifie"];
    return [e, null];
  }

  ACTIONS.scanner = {
    temps: ["test"],
    verif(etat, a) {
      const [, r] = effortAVerifier(etat, a);
      if (r) return r;
      if (etat.scanFaits >= regle(etat, "scanCapacite")) return "raison.scanPlein";
      if (etat.tokens < regle(etat, "coutAgent")) return "raison.plusDeTokens";
      return null;
    },
    faire(etat, a, effets) {
      const [e] = effortAVerifier(etat, a);
      const cout = regle(etat, "coutAgent");
      etat.tokens -= cout;
      etat.scanFaits++;
      e.verifiee = true;
      e.connue = true;
      effets.push({ type: "tokens", n: cout, par: "scan" });
      effets.push({ type: "verifier", par: "scan", ticket: a.ticket, effort: a.effort, carte: e.carte, resultat: resultat(e.carte) });
      noter(etat, "scanner", { ticket: a.ticket, effort: a.effort, resultat: resultat(e.carte) });
    }
  };

  ACTIONS.codeReview = {
    temps: ["test"],
    verif(etat, a) {
      const [, r] = effortAVerifier(etat, a);
      if (r) return r;
      if (etat.heures.programmeur < 1) return "raison.plusDHeure.programmeur";
      return null;
    },
    faire(etat, a, effets) {
      const [e] = effortAVerifier(etat, a);
      depenser(etat, effets, "programmeur", 1, "test");
      e.verifiee = true;
      e.connue = true;
      effets.push({ type: "verifier", par: "review", ticket: a.ticket, effort: a.effort, carte: e.carte, resultat: resultat(e.carte) });
      noter(etat, "codeReview", { ticket: a.ticket, effort: a.effort, resultat: resultat(e.carte) });
    }
  };

  // La taille de la version (GDD 0.60) : les fonctionnalités en ligne et celles qui sont finies, au Test.
  // prevue : on compte aussi celles qui sont encore en route (pour prévenir l'équipe dès le Planning).
  function tailleVersion(etat, prevue) {
    const dans = new Set(Object.keys(etat.fonct).filter((f) => etat.fonct[f].zone === "live"));
    Object.values(etat.tickets).forEach((t) => {
      if (nouvelle(t) && (t.station === "test" || (prevue && ["prompt", "build"].includes(t.station)))) dans.add(t.f);
    });
    return dans.size;
  }

  function heuresTestVersion(etat, prevue) {
    const v = R.testVersion;
    return tailleVersion(etat, prevue) >= v.longueDes ? v.heuresLongue : v.heures;
  }

  // Le test de la version (GDD 0.60) : le designer joue toute la version et retourne d'un coup toutes les cartes Fun
  // encore cachées. 1 heure, ou 2 quand la version compte 10 fonctionnalités ou plus (R.testVersion).
  ACTIONS.testVersion = {
    temps: ["test"],
    verif(etat) {
      const auTest = Object.values(etat.tickets).filter((t) => t.station === "test" && t.fun);
      if (!auTest.length) return "raison.pasDeCarteFun";
      if (auTest.every((t) => t.fun.connue)) return "raison.dejaTeste";
      const cout = heuresTestVersion(etat);
      if (etat.heures.designer < cout) return etat.heures.designer > 0 ? "raison.versionLongue" : "raison.plusDHeure.designer";
      return null;
    },
    faire(etat, a, effets) {
      const heures = heuresTestVersion(etat), taille = tailleVersion(etat);
      depenser(etat, effets, "designer", heures, "test");
      const cartes = Object.values(etat.tickets).filter((t) => t.station === "test" && t.fun && !t.fun.connue).map((t) => {
        t.fun.connue = true;
        return { ticket: t.id, carte: t.fun.carte, resultat: resultat(t.fun.carte) };
      });
      effets.push({ type: "version", taille, heures, cartes });
      noter(etat, "testVersion", { heures, taille, resultats: cartes.map((c) => ({ ticket: c.ticket, resultat: c.resultat })) });
    }
  };

  // Corriger un problème trouvé : 1 heure du responsable, ou 1 token pour PIX (par: "pix", GDD 0.59). PIX ne corrige
  // que les bugs : le fun reste l'affaire du responsable. Cela ne compte pas dans les efforts de PIX du cycle : c'est son
  // effort de secours (GDD 0.76), un seul par cycle, et seulement pour un bug de son propre code (il a déjà le prompt).
  // Le ticket recule au Build, ce qui est fautif est refait, la carte est défaussée, et il revient au Test.
  // Le plus grave d'abord. quoi: "bug" : seulement les bugs (la première étape du Test à l'écran, avant le fun).
  function aCorriger(t, a) { return problemesConnus(t).filter((p) => a.quoi !== "bug" || p.type !== "pasfun"); }
  function bugsDePix(t) { return problemesConnus(t).filter((p) => p.type !== "pasfun" && t.efforts[p.effort].qui === "pix"); }
  function pixSecoursLibre(etat) { return Math.max(0, regle(etat, "pixSecours") - (etat.pixSecours || 0)); }
  ACTIONS.corriger = {
    temps: ["test"],
    verif(etat, a) {
      const t = etat.tickets[a.ticket];
      if (!t || t.station !== "test") return "raison.pasAuTest";
      const problemes = aCorriger(t, a);
      if (!problemes.length) return "raison.rienACorriger";
      if (a.par === "pix") {
        if (problemes.every((p) => p.type === "pasfun")) return "raison.pixPasLeFun";
        if (!bugsDePix(t).length) return "raison.pixPasSonCode";
        if (!pixSecoursLibre(etat)) return "raison.pixSecoursPris";
        return etat.tokens < regle(etat, "coutAgent") ? "raison.plusDeTokens" : null;
      }
      if (etat.heures[responsable(t)] < 1) return "raison.plusDHeure." + responsable(t);
      return null;
    },
    faire(etat, a, effets) {
      const t = etat.tickets[a.ticket];
      const ordre = { bloquant: 0, pasfun: 1, mineur: 2 };
      const qui = a.par === "pix" ? "pix" : "humain";
      const p = (qui === "pix" ? bugsDePix(t) : aCorriger(t, a))
        .sort((x, y) => ordre[x.type] - ordre[y.type])[0];
      if (qui === "pix") {
        const cout = regle(etat, "coutAgent");
        etat.tokens -= cout;
        etat.pixSecours = (etat.pixSecours || 0) + 1;
        effets.push({ type: "tokens", n: cout, par: "pix" });
      } else depenser(etat, effets, responsable(t), 1, "build");
      let reste = null;
      if (p.effort === "fun") {
        etat.defausses.fun.push(t.fun.carte);
        t.fun.corrigee = true;
      } else {
        const e = t.efforts[p.effort];
        reste = rechute(etat, qui);
        defausser(etat, e.carte);
        e.refaitPar = qui;
        if (reste) e.carte = reste;        // un bug mineur reste, et l'équipe le voit tout de suite
        else e.corrigee = true;
      }
      t.boucles++;
      effets.push({ type: "corriger", ticket: t.id, effort: p.effort, probleme: p.type, qui: qui, reste: !!reste });
      noter(etat, "corriger", { ticket: t.id, probleme: p.type, qui: qui });
      if (reste) signalerRechute(etat, t, p.effort, qui, effets);
    }
  };

  // --- Release et Review -----------------------------------------------------------------

  ACTIONS.publier = {
    temps: ["release"],
    verif(etat, a) {
      for (const id of (a.tickets || []).concat(a.eteindre || [])) {
        const t = etat.tickets[id];
        if (!t || t.station !== "test" || !fini(t)) return "raison.pasPret";
      }
      for (const id of a.eteindre || []) {
        if ((a.tickets || []).includes(id) || !eteignable(etat, etat.tickets[id])) return "raison.pasEteignable";
      }
      return null;
    },
    faire(etat, a, effets) {
      // GDD 1.7 : les correctifs retenus (Off) éteignent leur fonctionnalité en ligne ; ils restent au Test.
      for (const id of a.eteindre || []) {
        const t = etat.tickets[id], fo = etat.fonct[t.f];
        if (fo.live.eteinte) continue;
        fo.live.eteinte = true;
        effets.push({ type: "eteindre", ticket: id, f: t.f });
        noter(etat, "eteindre", { ticket: id, f: t.f });
      }
      release(etat, a.tickets || [], effets);
      review(etat, effets);
    }
  };

  // GDD 0.93 : un crash coûte malusBug, un bug mineur malusMineur (moitié moins).
  function malusDe(etat, type) {
    const m = type === "mineur" ? regle(etat, "malusMineur") : undefined;
    return m !== undefined ? m : regle(etat, "malusBug");
  }

  function release(etat, ids, effets) {
    const publies = [];
    const bugsDuCycle = [];    // les fonctionnalités publiées maintenant avec un bug
    const crashsDuCycle = [];  // … et celles dont un bug est bloquant
    for (const id of ids) {
      const t = etat.tickets[id];
      // Les problèmes que l'équipe n'avait pas vus : ce sont les gamers qui les trouvent (GDD 0.78, le débrief).
      const surprises = t.efforts.concat(t.fun || []).filter((e) => e.carte && !e.connue && resultat(e.carte) !== "ok" && resultat(e.carte) !== "fun").length;
      // Retour 140 : ce que l'équipe connaissait avant de publier (la build ne nomme que ces bugs-là ; les autres,
      // elle les découvre en jouant, comme ses gamers).
      const connusAvant = new Set(t.efforts.filter((e) => e.connue));
      const funConnuAvant = !!(t.fun && t.fun.connue);   // GDD 1.17 : un Pas fun trouvé au Test et publié quand même
      // Les cartes encore cachées se retournent devant les gamers.
      t.efforts.forEach((e, i) => {
        if (e.carte && !e.connue) {
          e.connue = true;
          effets.push({ type: "revelerGamers", ticket: id, effort: i, carte: e.carte, resultat: resultat(e.carte) });
        }
      });
      if (t.fun && !t.fun.connue) {
        t.fun.connue = true;
        effets.push({ type: "revelerGamers", ticket: id, effort: "fun", carte: t.fun.carte, resultat: resultat(t.fun.carte) });
      }
      const bugs = t.efforts.filter((e) => e.carte && !e.corrigee && resultat(e.carte) !== "ok");
      const bloquant = bugs.some((e) => resultat(e.carte) === "bloquant");
      const mineur = bugs.some((e) => resultat(e.carte) === "mineur");
      const pasfun = !!(t.fun && !t.fun.corrigee && resultat(t.fun.carte) === "pasfun");
      for (const e of bugs) {
        const malus = malusDe(etat, resultat(e.carte));
        etat.note -= malus;
        effets.push({ type: "note", delta: -malus, raison: resultat(e.carte), ticket: id });
        if (!bugsDuCycle.includes(t.f)) bugsDuCycle.push(t.f);
        if (resultat(e.carte) === "bloquant" && !crashsDuCycle.includes(t.f)) crashsDuCycle.push(t.f);
      }
      const fo = etat.fonct[t.f];
      let livres = [];
      if (t.visuel) {
        // Les visuels définitifs habillent une fonctionnalité déjà en ligne : elle attire des gamers de plus.
        fo.live.visuel = { choix: t.choix, retouche: !!t.retouche, deuxieme: !!t.deuxieme, rate: !!t.rate };
      } else if (!t.correctif) {
        fo.zone = "live";
        // GDD 0.51 : les cartes des défauts publiés restent avec la fonctionnalité ; la carte Feedback qui les signale
        // dira pourquoi (la phrase de ces cartes).
        const defauts = bugs.map((e) => ({ carte: e.carte, type: resultat(e.carte), connu: connusAvant.has(e) }))
          .concat(pasfun ? [{ carte: t.fun.carte, type: "pasfun", connu: funConnuAvant }] : []);
        fo.live = { bloquant: bloquant, mineur: mineur, pasfun: pasfun, publieAu: etat.cycle, defauts };
        livres = fo.feedbacks.splice(0);
        // GDD 1.0 : une fiche de specs règle d'avance des cartes Feedback (F06 : les bonnes zones de collision). Elles
        // quittent la pioche, et la build le montre. Sans la fiche, rien ne change.
        const regle = t.prompt === "fiche" && S.fiches[t.f].regle;
        if (regle) {
          fo.live.reglees = regle.slice();
          etat.pioches.feedback = etat.pioches.feedback.filter((fb) => !regle.includes(fb));
        }
      } else if (!bloquant) {
        // Le correctif est publié et marche : la fonctionnalité retrouve ses étoiles. S'il part avec un bug mineur à lui
        // (sa carte Qualité, ou une correction qui en a laissé un, GDD 0.59), ce bug-là est en ligne avec elle.
        fo.live.bloquant = false;
        fo.live.mineur = mineur;
        fo.live.pasfun = false;
        fo.live.defauts = bugs.map((e) => ({ carte: e.carte, type: resultat(e.carte), connu: connusAvant.has(e) }));
        if (t.peaufine) fo.live.peaufinee = true;
        fo.live.publieAu = etat.cycle;
        fo.live.eteinte = false;
        fo.signale = false;
        livres = t.feedbacks.splice(0);
        // Les cartes Feedback réglées par un correctif : la build jouable le montre (FB03, le tir continu).
        fo.live.reglees = (fo.live.reglees || []).concat(livres);
      } else {
        // Le correctif lui-même a un bug bloquant : rien n'est réparé ; ses cartes Feedback attendent le suivant.
        // L'équipe l'a mis sur On : la fonctionnalité se rallume, avec son crash.
        fo.live.eteinte = false;
        fo.reporter = (fo.reporter || []).concat(t.feedbacks.splice(0));
      }
      for (const fb of livres) {
        etat.note += R.bonusFeedback;
        effets.push({ type: "note", delta: R.bonusFeedback, raison: "feedback", carte: fb, ticket: id });
      }
      delete etat.tickets[id];
      const i = etat.filePix.indexOf(id);
      if (i >= 0) etat.filePix.splice(i, 1);
      publies.push(id);
      effets.push({ type: "publier", ticket: id, f: t.f, bloquant: bloquant, pasfun: pasfun, peaufine: !!t.peaufine, visuel: t.visuel || null, retouche: !!t.retouche, rate: !!t.rate });
      noter(etat, "publier", { ticket: id, f: t.f, bugs: bugs.length, bloquant: bloquant, pasfun: pasfun,
                              delai: etat.cycle - t.entree, boucles: t.boucles, feedbacks: livres.length, surprises: surprises });
      // GDD 0.37 : un crash (bug bloquant), toute la communauté le voit : un ticket correctif part aussitôt.
      // Un bug mineur ou un Pas fun attend qu'une carte Feedback le signale (« tous » : l'ancienne règle 0.36).
      const aSignaler = fo.live.bloquant || (R.correctifAuto === "tous" && fo.live.pasfun);
      if (aSignaler && !correctifEnRoute(etat, t.f)) {
        const c = creerTicket(etat, t.f, true, "gamers");
        if (fo.reporter) { c.feedbacks.push(...fo.reporter); fo.reporter = null; }
        fo.signale = true;
        effets.push({ type: "correctifGamers", ticket: c.id, f: t.f });
        noter(etat, "correctifGamers", { ticket: c.id, f: t.f });
      }
    }
    // GDD 0.93 : chaque finition publiée fait monter la note (0.74 : seulement les deux ensemble, « toutes »).
    const P = R.peaufiner;
    if (P.chacune) {
      const finies = P.finitions.filter((f) => etat.fonct[f].live && etat.fonct[f].live.peaufinee && !(etat.finitionsPrimees || []).includes(f));
      if (finies.length) {
        etat.finitionsPrimees = (etat.finitionsPrimees || []).concat(finies);
        etat.note += P.chacune * finies.length;
        effets.push({ type: "note", delta: P.chacune * finies.length, raison: "finitions", liste: finies });
      }
    } else if (!etat.finitionsPrimees && P.finitions.every((f) => etat.fonct[f].live && etat.fonct[f].live.peaufinee)) {
      etat.finitionsPrimees = true;
      etat.note += P.toutes;
      effets.push({ type: "note", delta: P.toutes, raison: "finitions" });
    }
    // E3 (cycle 4, GDD 0.71) : Vera montre l'Alpha à ses investisseurs. L'effet est à part : l'écran dit le résultat et sa cause.
    const demo = jugerDemo(etat, bugsDuCycle, crashsDuCycle);
    if (demo) {
      etat.note += demo.delta;
      effets.push(Object.assign({ type: "demoVera" }, demo));
      noter(etat, "demoVera", demo);
    }
    // La communauté se sent ignorée : trop de cartes Feedback non triées.
    if (etat.fileFeedback.length > R.fileMax) {
      etat.note -= R.malusFile;
      effets.push({ type: "note", delta: -R.malusFile, raison: "communauteIgnoree" });
    }
    etat.note = Math.max(R.noteMin, Math.min(R.noteMax, etat.note));
    // GDD 1.18 : une démo trop courte coûte de la note après le plafond (un jeu à 5 étoiles dure plus qu'une grille).
    if (demo && demo.courte) {
      etat.note = Math.max(R.noteMin, etat.note + demo.courte);
      noter(etat, "demoCourte", { delta: demo.courte });
    }
    // GDD 0.93 : la streameuse (E4) joue en direct à tout le jeu en ligne. Chaque défaut encore en ligne lui coûte de la
    // note, après le plafond : un jeu à 5 étoiles n'a aucun défaut en ligne le soir du festival.
    const st = regle(etat, "streameuse");
    if (st && mvp(etat)) {
      const liste = defautsEnLigne(etat).map((d) => Object.assign(d, { delta: -(d.type === "bloquant" ? st.bloquant : st.defaut) }));
      // GDD 1.18 : sans les vagues, la partie est finie en quelques secondes : un défaut de plus (« Déjà fini ? »).
      if (st.courte && jeuCourt(etat)) liste.push({ f: R.jeuCourt.sans, type: "courte", delta: -st.courte });
      const delta = liste.reduce((n, d) => n + d.delta, 0);
      etat.note = Math.max(R.noteMin, etat.note + delta);
      effets.push({ type: "streameuse", liste: liste, delta: delta });
      noter(etat, "streameuse", { liste: liste.map((d) => d.f + ":" + d.type), delta: delta });
    }
    etat.publiesDuCycle = publies;
    if (publies.length) etat.versions = (etat.versions || 0) + 1;
  }

  // Les défauts en ligne, un par fonctionnalité, le plus grave : « bloquant », sinon « mineur », sinon « pasfun ».
  function defautsEnLigne(etat) {
    return enLigne(etat).flatMap((f) => {
      const l = etat.fonct[f].live;
      const d = [{ f: f, type: l.bloquant ? "bloquant" : l.mineur ? "mineur" : l.pasfun ? "pasfun" : null }];
      if (l.visuel && l.visuel.rate) d.push({ f: f, type: "visuel" });   // GDD 0.95 : un dessin raté d'ARTY
      return d;
    }).filter((d) => d.type);
  }

  // Le point du cycle (retour 124, étude v49) : à la Release, où le travail a-t-il coincé ? Des faits du cycle, rangés
  // dans trois cases (avant le code, le code, après le code), chacune avec sa tension, dans une même unité : « un effort
  // qui a coincé » (R.miniDebrief.poids). La case la plus chargée ressort ; sous le seuil, « rien » ; à égalité, la plus en
  // amont (ce qui bloque en amont bloque tout le reste). Gardé dans le journal : le débrief final le relit.
  function pointDuCycle(etat) {
    const P = R.miniDebrief, c = etat.cycle;
    const J = (a) => etat.journal.filter((l) => l.a === a && l.c === c);
    const tickets = Object.values(etat.tickets);
    const cap = regle(etat, "pixCapacite"), pixFaits = etat.pixFaits || 0;
    // Avant le code : les efforts que PIX pouvait faire et n'a pas faits, faute de prompt ; ses questions sur la fiche.
    const sansPrompt = tickets.filter((t) => t.par === "pix" && !t.prompt && t.station !== "backlog")
      .reduce((n, t) => n + t.total - t.efforts.length, 0);
    const pixPerdu = Math.min(Math.max(0, cap - pixFaits), sansPrompt);
    const fiches = J("prompt").filter((l) => l.niveau === "fiche");
    const questions = fiches.reduce((n, l) => n + (l.floues || 0), 0);
    // Le code : les tickets restés au Build, pas finis.
    const pasFinis = tickets.filter((t) => t.station === "build" && !fini(t));
    const effortsRestants = pasFinis.reduce((n, t) => n + t.total - t.efforts.length, 0);
    // Après le code : les tickets restés au Test, ce que les gamers ont trouvé, les crashs, les problèmes connus publiés.
    const pub = J("publier");
    const surprises = pub.reduce((n, l) => n + (l.surprises || 0), 0);
    const crashs = pub.filter((l) => l.bloquant).length;
    // Un crash publié à un cycle d'avant et toujours pas réparé : toujours en ligne, tous les gamers le voient.
    const publiesIci = pub.map((l) => l.f);
    const crashsAnciens = Object.keys(etat.fonct).filter((x) => allumee(etat, x) && etat.fonct[x].live.bloquant && !publiesIci.includes(x)).length;
    const connus = Math.max(0, pub.reduce((n, l) => n + l.bugs + (l.pasfun ? 1 : 0), 0) - surprises);
    const probleme = (r) => r !== "ok" && r !== "fun";
    const trouves = J("scanner").concat(J("codeReview")).filter((l) => probleme(l.resultat)).length
      + J("testVersion").reduce((n, l) => n + l.resultats.filter((x) => probleme(x.resultat)).length, 0);
    const f = { pixFaits, cap, pixPerdu, questions, fiche: fiches.length > 0, ficheClaire: fiches.some((l) => !l.floues),
                pasFinis: pasFinis.length, effortsRestants, codeMain: J("coder").length,
                restesTest: tickets.filter((t) => t.station === "test").length, surprises, crashs, crashsAnciens, connus, trouves, publies: pub.length };
    const w = P.poids;
    const tension = {
      specs: f.pixPerdu * w.pixPerdu + f.questions * w.question,
      code: f.effortsRestants * w.effortRestant,
      verif: f.restesTest * w.resteTest + f.surprises * w.surprise + (f.crashs + f.crashsAnciens) * w.crash + f.connus * w.connu
    };
    const max = Math.max(tension.specs, tension.code, tension.verif);
    const coince = max < P.seuil ? "rien" : ["specs", "code", "verif"].find((k) => tension[k] === max);
    // L'enjeu du cycle, dit en une ligne en haut de l'écran.
    const enjeu = { cle: P.enjeux[c] };
    if (enjeu.cle === "mvp") enjeu.ok = mvp(etat);
    else if (enjeu.cle === "demandes") enjeu.n = pub.reduce((n, l) => n + (l.feedbacks || 0), 0);
    else if (enjeu.cle === "pix") Object.assign(enjeu, { n: pixFaits, cap });
    else if (enjeu.cle === "vera") {
      const d = J("demoVera")[0];
      if (d) Object.assign(enjeu, { n: d.n, vise: d.vise, resultat: d.resultat, cause: d.cause });
      else enjeu.cle = null;
    } else if (enjeu.cle === "beta") enjeu.n = enLigne(etat).length;
    return Object.assign(f, { tension, coince, enjeu });
  }
  // Le point d'un cycle : celui du journal ; pour une partie commencée avant, calculé maintenant si l'on est à sa Review.
  function point(etat, cycle) {
    const l = etat.journal.find((x) => x.a === "point" && x.c === cycle);
    if (l) return l;
    return etat.cycle === cycle && etat.temps === "review" ? pointDuCycle(etat) : null;
  }

  function review(etat, effets) {
    noter(etat, "point", pointDuCycle(etat));
    etat.temps = "review";
    etat.gamers = calculerGamers(etat);
    etat.score = Math.round(etat.gamers * etat.note);
    etat.maxGamers = Math.max(etat.maxGamers, etat.gamers);
    effets.push({ type: "tableau", gamers: etat.gamers, note: etat.note, score: etat.score, mvp: mvp(etat) });
    // Une carte Feedback à chaque nouveau palier de 100 gamers.
    // Après le dernier cycle, plus personne ne trierait ces cartes : on n'en tire pas.
    const paliers = etat.cycle < R.cycles ? Math.floor(etat.maxGamers / R.palierFeedback) : 0;
    while (etat.paliers < paliers) {
      etat.paliers++;
      tirerFeedback(etat, effets, "palier");
    }
    etat.historique.push({ cycle: etat.cycle, gamers: etat.gamers, note: etat.note, score: etat.score,
                           mvp: mvp(etat), publies: etat.publiesDuCycle || [], tokens: etat.tokens });
    noter(etat, "review", { gamers: etat.gamers, note: etat.note, score: etat.score });
  }

  // Une carte Feedback ne parle que de ce que les gamers ont joué (GDD 0.42) : si sa phrase suppose une
  // fonctionnalité pas encore en ligne (champ « requiert » du scénario), elle reste dans la pioche et
  // on tire la suivante. Elle pourra sortir plus tard, une fois la fonctionnalité publiée.
  // De même, une carte qui parle d'une version précédente (« C'était mieux avant ») attend qu'il y en ait une
  // (GDD 0.46, champ « versionsMin ») : jamais au MVP, la première version publiée.
  // GDD 0.56 : une carte qui demande une idée de l'équipe (champ « manque ») ne réclame pas ce qui existe déjà :
  // elle reste dans la pioche si cette idée est déjà en ligne, ou pas encore arrivée dans les Idées (F19 au cycle 1).
  function jouable(etat, id) {
    const c = CARTES[id];
    return (c.requiert || []).every((f) => allumee(etat, f))
      && (c.manque || []).every((f) => etat.fonct[f] && etat.fonct[f].zone !== "live" && etat.fonct[f].zone !== "plustard")
      && (etat.versions || 0) >= (c.versionsMin || 0)
      && etat.cycle >= (c.desLeCycle || 1)
      && (!c.siPasFun || pasFunEnLigne(etat, c.cible));
  }

  // GDD 1.17 : une carte qui raconte le Pas fun précis de sa fonctionnalité (champ « siPasFun » : FB14, l'écu au S qu'on
  // lit 5) ne sort que si ce Pas fun est dans la version en ligne. Les gamers ne parlent que de ce qu'ils ont vu.
  function pasFunEnLigne(etat, f) {
    const fo = etat.fonct[f];
    return !!(fo && fo.zone === "live" && fo.live && fo.live.pasfun);
  }

  // GDD 0.66 : une carte incontournable (champ « incontournable » : un numéro de cycle) signale un défaut que les gamers
  // ne peuvent pas rater (FB03, le tir continu ; FB05, les aliens des côtés). Dès la Review de ce cycle, elle passe
  // devant les autres.
  function pressee(etat, id) {
    const n = CARTES[id].incontournable;
    return !!n && (etat.cycle > n || (etat.cycle === n && etat.temps === "review")) && jouable(etat, id);
  }

  function tirerFeedback(etat, effets, pourquoi) {
    let i = etat.pioches.feedback.findIndex((id) => pressee(etat, id));
    if (i < 0) i = etat.pioches.feedback.findIndex((id) => jouable(etat, id));
    if (i < 0) return;
    const id = etat.pioches.feedback.splice(i, 1)[0];
    etat.fileFeedback.push(id);
    effets.push({ type: "feedback", carte: id, pourquoi: pourquoi });
    noter(etat, "feedback", { carte: id, pourquoi: pourquoi });
  }

  // --- Passer au temps suivant -----------------------------------------------------------

  ACTIONS.passer = {
    temps: TEMPS,
    verif(etat) {
      if (etat.fini) return "raison.partieFinie";
      if (etat.temps === "brief" && (etat.aDecider || []).length) return "raison.aDecider";
      return null;
    },
    faire(etat, a, effets) {
      if (etat.temps === "release") {
        // Passer la Release sans rien choisir : on ne publie rien.
        ACTIONS.publier.faire(etat, { tickets: [] }, effets);
        return;
      }
      if (etat.temps === "review") {
        if (etat.cycle >= etat.dernierCycle) {
          etat.fini = true;
          effets.push({ type: "fin", score: etat.score, cycle: etat.cycle });
          noter(etat, "fin", { score: etat.score });
          return;
        }
        nouveauCycle(etat, effets);
        return;
      }
      entrer(etat, TEMPS[TEMPS.indexOf(etat.temps) + 1], effets);
    }
  };

  // GDD 0.57 : la fin du chapitre gratuit n'est pas la fin de la partie. Avec une licence (la sienne, ou celle de son
  // école), l'équipe continue la même partie au cycle suivant. C'est la seule action possible une fois la partie finie.
  // Le jeu s'arrête ensuite au dernier cycle prêt (R.cyclesPrets), tant que les suivants ne sont pas codés.
  ACTIONS.debloquer = {
    temps: ["review"],
    apresFin: true,
    verif(etat, a) {
      if (!etat.fini || etat.cycle >= R.cyclesPrets) return "raison.rienADebloquer";
      return ["licence", "ecole", "beta"].includes(a.par) ? null : "raison.choixInconnu";   // GDD 1.19 : « beta », la bêta publique
    },
    faire(etat, a, effets) {
      etat.fini = false;
      etat.licence = a.par;
      etat.dernierCycle = R.cyclesPrets;
      noter(etat, "debloquer", { par: a.par });
      nouveauCycle(etat, effets);
    }
  };

  // Une partie avec licence, sauvegardée quand moins de cycles étaient prêts (elle s'était arrêtée au dernier d'alors) :
  // elle continue jusqu'au dernier cycle prêt aujourd'hui. Finie, elle se rouvre à sa Review, sans redemander la licence.
  function prolonger(etat) {
    if (!etat.licence || etat.dernierCycle >= R.cyclesPrets) return false;
    etat.dernierCycle = R.cyclesPrets;
    etat.fini = false;
    noter(etat, "prolonger", { jusquA: R.cyclesPrets });
    return true;
  }

  // À la sonnerie du chrono : on passe directement à la Release, avec ce qui est prêt.
  ACTIONS.sonnerie = {
    temps: ["brief", "planning", "build", "test"],
    verif() { return null; },
    faire(etat, a, effets) {
      noter(etat, "sonnerie");
      entrer(etat, "release", effets);
    }
  };

  function entrer(etat, temps, effets) {
    etat.temps = temps;
    effets.push({ type: "temps", temps: temps, cycle: etat.cycle });
    if (temps === "planning") partirAuTest(etat, effets);
    if (temps === "build") {
      artyTravaille(etat, effets);
      pixTravaille(etat, effets);
    }
  }

  // GDD 1.20 (retour 153) : un ticket déjà codé, revenu au Backlog (GDD 1.8), part tout seul au Test en entrant au
  // Planning : il n'a plus rien à coder, seulement à être vérifié, corrigé et publié. Avant, il fallait cliquer
  // « Au Test → », et des équipes le laissaient au Backlog cycle après cycle sans le savoir.
  function partirAuTest(etat, effets) {
    for (const id of etat.backlog.slice()) {
      if (!ACTIONS.assigner.verif(etat, { ticket: id, par: "test" })) ACTIONS.assigner.faire(etat, { ticket: id, par: "test" }, effets);
    }
  }

  // Les heures de chaque joueur pour un cycle (GDD 0.40 : 5 au cycle 1, pour vérifier et corriger).
  function heuresDuCycle(cycle) {
    return (R.heuresParCycle && R.heuresParCycle[cycle]) || R.heures;
  }

  // GDD 1.8 (retour 131) : comme à la fin d'un vrai sprint, rien ne reste en route d'un cycle à l'autre. Tout ticket
  // pas publié (retenu sur Off au Test, à moitié codé, ou qui attendait son prompt) revient en tête du Backlog, avec
  // son travail : ses efforts codés, ses cartes, son prompt. Ce qui est déjà codé d'abord. Il garde sa place même si
  // le Backlog déborde : c'est le prix du travail pas fini. Les visuels d'ARTY (au dernier cycle) ne sont pas concernés.
  function revenirAuBacklog(etat, effets) {
    const ordre = { test: 0, build: 1, prompt: 2 };
    const revenus = Object.values(etat.tickets).filter((t) => t.station !== "backlog" && !t.visuel)
      .sort((a, b) => ordre[a.station] - ordre[b.station]);
    if (!revenus.length) return false;
    for (const t of revenus) {
      t.par = null;
      t.station = "backlog";
      if (nouvelle(t)) etat.fonct[t.f].zone = "backlog";
    }
    etat.filePix = etat.filePix.filter((id) => etat.tickets[id].station !== "backlog");
    etat.backlog = revenus.map((t) => t.id).concat(etat.backlog);
    effets.push({ type: "retourBacklog", tickets: revenus.map((t) => t.id) });
    noter(etat, "retourBacklog", { tickets: revenus.map((t) => t.id) });
    return true;
  }

  function nouveauCycle(etat, effets) {
    etat.cycle++;
    for (const r of ROLES) etat.heures[r] = heuresDuCycle(etat.cycle);
    etat.heuresPosees = {};
    etat.pixFaits = 0;
    etat.pixSecours = 0;
    etat.scanFaits = 0;
    etat.publiesDuCycle = [];
    const ev = R.evenements[etat.cycle];
    etat.evenement = ev ? ev.carte : null;
    revenirAuBacklog(etat, effets);
    // GDD 0.54 : une nouvelle idée de l'équipe rejoint les Idées au début de son cycle (F19, l'intro, au cycle 2).
    for (const f in etat.fonct) {
      const fo = etat.fonct[f];
      if (fo.zone !== "plustard" || (S.fonctionnalites[f].arriveAuCycle || 1) > etat.cycle) continue;
      fo.zone = "idee";
      fo.arrivee = etat.cycle;
      etat.idees.push(f);
      effets.push({ type: "nouvelleIdee", f: f });
      noter(etat, "nouvelleIdee", { f: f });
    }
    if (R.arty && etat.cycle === R.arty.desLeCycle) accueillirArty(etat, effets);
    entrer(etat, "brief", effets);
    if (ev) {
      effets.push({ type: "evenement", carte: ev.carte });
      noter(etat, "evenement", { carte: ev.carte });
      // E1 : des cartes Feedback de plus, si le jeu a des gamers.
      if (ev.feedback && (!ev.siGamers || etat.gamers > 0)) {
        for (let i = 0; i < ev.feedback; i++) tirerFeedback(etat, effets, "evenement");
      }
      if (ev.essaiDeVera) essaiDeVera(etat, effets);
    }
    // GDD 0.63 : en fin de partie, la communauté écrit davantage, si le jeu a des gamers.
    const plus = etat.gamers > 0 ? (R.feedbackPlus || {})[etat.cycle] || 0 : 0;
    for (let i = 0; i < plus; i++) tirerFeedback(etat, effets, "communaute");
    // GDD 0.66 : une carte incontournable pas encore sortie arrive maintenant, en plus des autres.
    while (etat.gamers > 0 && etat.pioches.feedback.some((id) => pressee(etat, id))) tirerFeedback(etat, effets, "incontournable");
  }

  // ------------------------------------------------------------------ la soirée du festival (GDD 0.77)

  // Le verdict du jury de Nebulous : le premier résultat (dans l'ordre du scénario) dont les seuils sont atteints.
  // Les prix : les premiers de la liste que la partie mérite, « max » au plus ; le prix de repli si elle n'en mérite aucun.
  // Tout se calcule à partir de la partie finie : rien n'est gardé dans l'état.
  function festival(etat) {
    const P = R.festival;
    const jouable = mvp(etat);
    const resultat = P.resultats.find((r) => (!r.mvp || jouable)
      && etat.gamers >= (r.gamers || 0) && etat.note >= (r.note || 0)).id;
    const compter = (nom) => etat.journal.filter((l) => l.a === nom).length;
    const publies = etat.journal.filter((l) => l.a === "publier");
    const live = enLigne(etat).map((f) => etat.fonct[f].live);
    const mesures = {
      visuels: live.filter((l) => l.visuel).length,
      feedbacks: publies.reduce((n, l) => n + (l.feedbacks || 0), 0),
      pix: compter("pix"),
      scan: compter("scanner"),
      crashs: publies.filter((l) => l.bloquant).length,
      fonctionnalites: live.filter((l) => !l.bloquant).length,
      bugs: live.filter((l) => l.bloquant || l.mineur).length,
      cycleMvp: (etat.historique.find((h) => h.mvp) || { cycle: 99 }).cycle
    };
    // Une condition du scénario : « min » (au moins) et « max » (au plus), mesure par mesure.
    const merite = (p) => Object.keys(p.min || {}).every((m) => mesures[m] >= p.min[m])
      && Object.keys(p.max || {}).every((m) => mesures[m] <= p.max[m]);
    const prix = jouable ? P.prix.filter(merite).slice(0, P.prixMax).map((p) => p.id) : [];
    return { resultat: resultat, prix: prix.length ? prix : [P.prixDeRepli], mesures: mesures };
  }

  // ------------------------------------------------------------------ le débrief (GDD 0.78)

  // GDD 0.89, la grande leçon : où sont passées les heures de l'équipe. Avant le code (specs et prompts), le code à la
  // main, et après le code (code review, test de la version, corrections faites par une personne).
  // Pour un cycle (le mini débrief, GDD 0.99), ou pour toute la partie si « cycle » est absent.
  function heures(etat, cycle) {
    const J = (nom) => etat.journal.filter((l) => l.a === nom && (!cycle || l.c === cycle));
    return {
      heuresSpecs: J("prompt").reduce((n, l) => n + (R.prompt[l.niveau] || 1), 0),
      heuresCode: J("coder").length * R.effortHumain,
      heuresVerif: J("codeReview").length + J("testVersion").reduce((n, l) => n + (l.heures || 0), 0)
        + J("corriger").filter((l) => l.qui !== "pix").length,
      codePix: J("pix").length
    };
  }

  // Ce que la partie a été, d'après son journal : des chiffres, puis un film d'une ligne par cycle.
  // Le jeu ne choisit pas les « moments » de l'équipe : il rappelle des faits (deux au plus par cycle), elle choisit.
  // Rien n'est gardé dans l'état.
  function debrief(etat) {
    const P = R.debrief, H = etat.historique;
    const J = (nom) => etat.journal.filter((l) => l.a === nom);
    const probleme = (r) => r !== "ok" && r !== "fun";
    const publies = J("publier");
    const chiffres = Object.assign({
      gamers: etat.gamers, note: etat.note, score: etat.score,
      fonctionnalites: enLigne(etat).length,
      codeEquipe: J("coder").length,
      problemesEquipe: J("scanner").concat(J("codeReview")).filter((l) => probleme(l.resultat)).length
        + J("testVersion").reduce((n, l) => n + l.resultats.filter((r) => probleme(r.resultat)).length, 0),
      // Une partie commencée avant la 0.78 n'a pas « surprises » : on compte ses problèmes publiés.
      problemesGamers: publies.reduce((n, l) => n + (l.surprises !== undefined ? l.surprises : l.bugs + (l.pasfun ? 1 : 0)), 0),
      demandes: publies.reduce((n, l) => n + (l.feedbacks || 0), 0),
      panier: (etat.panier || []).length
    }, heures(etat));
    // GDD 0.98 : ce que disent ces heures. « main » : surtout du code à la main ; « ia » : PIX a codé, et les heures sont
    // surtout passées avant et après le code ; null : égalité, ou pas de PIX (rien à conclure, les chiffres suffisent).
    const autour = chiffres.heuresSpecs + chiffres.heuresVerif;
    const bilanHeures = chiffres.heuresCode > autour ? "main" : autour > chiffres.heuresCode && chiffres.codePix ? "ia" : null;
    const ecart = (i) => (i ? H[i].gamers - H[i - 1].gamers : 0);      // au premier cycle, pas d'avant
    const iMvp = H.findIndex((h) => h.mvp);
    let mieux = -1;
    H.forEach((h, i) => { if (iMvp >= 0 && i > iMvp && ecart(i) > 0 && (mieux < 0 || ecart(i) > ecart(mieux))) mieux = i; });
    const film = H.map((h, i) => {
      const duCycle = publies.filter((l) => l.c === h.cycle), crashs = duCycle.filter((l) => l.bloquant);
      const demo = J("demoVera").find((l) => l.c === h.cycle);
      const neuves = duCycle.filter((l) => l.ticket === l.f).length;
      const faits = [
        i === iMvp && { cle: "mvp", gamers: h.gamers },
        crashs.length === 1 && { cle: "crash", f: crashs[0].f },
        crashs.length > 1 && { cle: "crashs", n: crashs.length },
        demo && { cle: "demo." + demo.resultat },
        h.cycle === R.cycles && { cle: "festival", resultat: festival(etat).resultat },
        ecart(i) < 0 && { cle: "perte", n: -ecart(i) },
        i === mieux && { cle: "progression", n: ecart(i) }
      ].filter(Boolean).slice(0, P.faitsParCycle);
      // Rien de spécial : la ligne dit simplement ce que l'équipe a publié.
      if (!faits.length) faits.push({ cle: !neuves ? "rien" : neuves > 1 ? "publie" : "publie.un", n: neuves, gamers: h.gamers });
      return { cycle: h.cycle, faits: faits };
    });
    return { chiffres: chiffres, film: film, bilanHeures: bilanHeures };
  }

  // ------------------------------------------------------------------ l'interface du moteur

  function raison(etat, nom, args) {
    const action = ACTIONS[nom];
    if (!action) return "raison.actionInconnue";
    if (etat.fini && !action.apresFin) return "raison.partieFinie";
    if (!action.temps.includes(etat.temps)) return "raison.pasCeTemps";
    return action.verif(etat, args || {});
  }

  function agir(etat, nom, args) {
    const r = raison(etat, nom, args);
    if (r) return { ok: false, raison: r, effets: [] };
    const effets = [];
    ACTIONS[nom].faire(etat, args || {}, effets);
    return { ok: true, raison: null, effets: effets };
  }

  const Moteur = {
    TEMPS: TEMPS,
    nouvellePartie: nouvellePartie,
    raison: raison,
    agir: agir,
    prolonger: (etat) => prolonger(etat),
    completer: (etat) => completer(etat),
    // Lectures pratiques pour l'écran (elles ne changent rien).
    charger: charger,
    regle: (etat, nom) => regle(etat, nom),
    regleAcquise: (etat, nom) => regleAcquise(etat, nom),
    resultat: (id) => resultat(id),
    mvp: (etat) => mvp(etat),
    allumee: allumee,
    jeuCourt: (etat) => jeuCourt(etat),
    enLigne: enLigne,
    eteignable: eteignable,
    contenuDemo: (etat) => contenuDemo(etat),
    festival: (etat) => festival(etat),
    debrief: (etat) => debrief(etat),
    heures: (etat, cycle) => heures(etat, cycle),
    jouable: (etat, id) => jouable(etat, id),
    heuresDuCycle: (cycle) => heuresDuCycle(cycle),
    gamersSiPublie: (etat) => calculerGamers(etat),
    etoilesLive: (etat, f) => etoilesLive(etat, f),
    etoilesFinition: (f) => etoilesFinition(f),
    malus: (etat, type) => malusDe(etat, type),
    defautsEnLigne: (etat) => defautsEnLigne(etat),
    etoilesVisuel: (v) => etoilesVisuel(v),
    problemesConnus: problemesConnus,
    bugsDePix: bugsDePix,
    pixSecoursLibre: pixSecoursLibre,
    tailleVersion: tailleVersion,
    heuresTestVersion: heuresTestVersion,
    aFiche: aFiche,
    point: point,
    ficheOuverte: ficheOuverte,
    etapeVisuel: etapeVisuel,
    pixLibre: (etat) => pixLibre(etat),
    pixCharge: (etat) => pixCharge(etat),
    tokensEngages: tokensEngages,
    // Le nombre de fonctionnalités du jeu : une idée pas prévue (GDD 0.86) ne compte que si l'équipe l'a fait entrer.
    nbFonctionnalites: (etat) => Object.keys(etat.fonct).filter((f) => etat.fonct[f].zone !== "horsjeu").length,
    fini: fini
  };

  if (typeof module !== "undefined" && module.exports) module.exports = Moteur;
  else racine.Moteur = Moteur;
})(typeof window !== "undefined" ? window : globalThis);
