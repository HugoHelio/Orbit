// Les tests du moteur de règles (js/moteur.js), sans navigateur :
//   node game/plateau/tests/test-moteur.js
// 1. La démo rejouée avec les mêmes cartes retrouve ses scores (375, puis 938) ; le Test dès le cycle 1 (GDD 0.40).
// 2. Un bug bloquant publié sur un Must casse le MVP ; son ticket correctif le répare (GDD 0.36).
// 3. Une partie sauvegardée (JSON) reprend exactement où elle était.
// 4. Des milliers de parties jouées au hasard ne cassent aucune règle.
// 5. Une équipe raisonnable joue 1 000 parties ; 6. au cycle 5, ajouter ou peaufiner ; 7. chaque carte Feedback a son dessin.

const path = require("path");
global.window = global;
require(path.join(__dirname, "../js/scenario-studio.js"));
const Moteur = require(path.join(__dirname, "../js/moteur.js"));
const S = window.SCENARIO;

let echecs = 0, verifs = 0;
function egal(obtenu, attendu, quoi) {
  verifs++;
  const ok = JSON.stringify(obtenu) === JSON.stringify(attendu);
  if (!ok) { echecs++; console.log(`  ✗ ${quoi} : obtenu ${JSON.stringify(obtenu)}, attendu ${JSON.stringify(attendu)}`); }
}
function vrai(cond, quoi) { egal(!!cond, true, quoi); }

// Joue une action qui doit réussir.
function faire(etat, nom, args) {
  const r = Moteur.agir(etat, nom, args);
  if (!r.ok) { echecs++; console.log(`  ✗ ${nom} ${JSON.stringify(args || {})} refusé : ${r.raison}`); }
  return r;
}

// Met des cartes précises sur le dessus d'un paquet (pour rejouer la démo).
function dessus(etat, paquet, ids) {
  etat.pioches[paquet] = ids.concat(etat.pioches[paquet].filter((x) => !ids.includes(x)));
}

// Retire les cartes incontournables (GDD 0.66) : la démo et les anciens tests se jouent sans elles.
// garder : celles que le test a lui-même posées sur la pioche (la démo commence par FB18, incontournable depuis la 0.85).
function sansIncontournables(etat, garder) {
  const sont = S.cartes.feedback.filter((c) => c.incontournable && !(garder || []).includes(c.id)).map((c) => c.id);
  etat.pioches.feedback = etat.pioches.feedback.filter((id) => !sont.includes(id));
}

// ------------------------------------------------------------------ 1. la démo rejouée
const JEU_COURT = S.regles.jeuCourt;
console.log("1. La démo rejouée");
// GDD 1.11 : le fond étoilé (F18) passe au programmeur ; la démo animée garde son récit, où le designer le code
// (js/script-demo.js) : on la rejoue avec la même répartition.
const respF18 = S.fonctionnalites.F18.resp;
S.fonctionnalites.F18.resp = "designer";
{
  const e = Moteur.nouvellePartie(S, { graine: 1 });
  // GDD 0.40 : des cartes dès le cycle 1 (3 efforts de PIX, 5 cartes Fun), toutes bonnes dans la démo.
  dessus(e, "pix", ["T01", "T06", "T05", "T03", "T02", "T04"]);
  dessus(e, "humain", ["H19", "H02"]);
  dessus(e, "fun", ["FN02", "FN03", "FN04", "FN05", "FN06", "FN17", "FN01"]);
  dessus(e, "feedback", ["FB18", "FB19", "FB02", "FB09", "FB12"]);
  sansIncontournables(e, ["FB18", "FB19"]);

  // Cycle 1 : les 5 Must.
  for (const f of ["F02", "F07", "F09", "F06", "F13"]) faire(e, "versBacklog", { f });
  egal(Moteur.raison(e, "assigner", { ticket: "F09", par: "pix" }), "raison.pasCeTemps", "on n'assigne pas au Brief");
  faire(e, "passer");
  faire(e, "assigner", { ticket: "F09", par: "pix" });
  faire(e, "assigner", { ticket: "F13", par: "pix" });
  // GDD 0.38 : des specs détaillées seulement pour une fonctionnalité de 2 efforts ou plus.
  // GDD 0.93 : F09 (la grille) fait 2 efforts, le seul Must qui ne part pas du prototype de Max.
  // GDD 1.0 : F09 a une fiche de specs, qui remplace ses specs détaillées.
  egal(Moteur.raison(e, "prompt", { ticket: "F09", niveau: "detaille", role: "chef" }), "raison.ficheRemplace", "F09 : la fiche remplace les specs détaillées");
  // GDD 0.55 : F13 (Game over) ne fait plus qu'un effort.
  egal(Moteur.raison(e, "prompt", { ticket: "F13", niveau: "detaille", role: "chef" }), "raison.ficheRemplace", "F13 aussi");
  egal(Moteur.raison(e, "assigner", { ticket: "F02", par: "pix" }), null, "GDD 0.98 : PIX a encore 2 efforts libres sur 5 (F09 et F13 en prennent 3)");
  for (const f of ["F02", "F07", "F06"]) faire(e, "assigner", { ticket: f, par: "resp" });
  faire(e, "prompt", { ticket: "F09", niveau: "simple", role: "chef" });
  faire(e, "prompt", { ticket: "F13", niveau: "simple", role: "chef" });
  faire(e, "passer");                                   // Build : PIX fait F09 (2 efforts) et F13
  egal(e.tokens, 39, "PIX a dépensé 3 tokens au cycle 1");
  faire(e, "coder", { ticket: "F07" });
  egal(Moteur.raison(e, "coder", { ticket: "F07" }), "raison.pasAuBuild", "F07 est finie, elle est au Test");
  faire(e, "coder", { ticket: "F02" });
  faire(e, "coder", { ticket: "F06" });
  egal(e.heures, { chef: 3, designer: 3, programmeur: 1 }, "heures après le Build du cycle 1 : Max a codé deux Must, Sam garde 3 heures pour le Test (GDD 0.93)");
  faire(e, "passer");                                   // Test
  egal(Object.keys(e.tickets).filter((id) => e.tickets[id].fun).length, 5, "GDD 0.40 : une carte Fun sous chaque fonctionnalité finie dès le cycle 1");
  egal(e.tickets.F07.efforts[0].carte, null, "au cycle 1, le code d'un développeur n'a pas de carte Qualité");
  egal(e.tickets.F13.efforts.map((x) => !!x.carte), [true], "au cycle 1, le code de PIX a sa carte Qualité");
  faire(e, "scanner", { ticket: "F09", effort: 0 });
  egal(e.tokens, 38, "SCAN sert dès le cycle 1 (1 token)");
  faire(e, "passer");                                   // Release
  faire(e, "publier", { tickets: ["F02", "F07", "F09", "F06", "F13"] });
  egal([e.gamers, e.note, e.score], [250, 1.5, 375], "cycle 1 : 250 gamers, note 1,5, score 375");
  egal(e.fileFeedback, ["FB18", "FB19"], "2 cartes Feedback (paliers de 100 et 200)");

  // Cycle 2.
  faire(e, "passer");
  egal([e.cycle, e.temps, e.evenement], [2, "brief", "E1"], "cycle 2, Brief, événement E1");
  egal(e.fileFeedback, ["FB18", "FB19", "FB02", "FB09"], "E1 : 2 cartes de plus");
  faire(e, "trier");
  faire(e, "trier");
  egal([e.fonct.F17.zone, e.fonct.F18.zone], ["idee", "idee"], "F17 et F18 apparaissent");
  vrai(e.tickets["F06-c"] && e.tickets["F06-c"].correctif, "FB02 crée le correctif de F06");
  egal(e.ecartes, ["FB09"], "le compliment est écarté");
  for (const f of ["F17", "F18", "F10", "F05"]) faire(e, "versBacklog", { f });
  egal(e.backlog, ["F06-c", "F17", "F18", "F10", "F05"], "le Backlog est plein");
  egal(Moteur.raison(e, "versBacklog", { f: "F01" }), "raison.backlogPlein", "pas de 6e place");
  faire(e, "passer");
  faire(e, "assigner", { ticket: "F17", par: "pix" });
  faire(e, "assigner", { ticket: "F18", par: "resp" });
  faire(e, "assigner", { ticket: "F10", par: "resp" });
  egal(Moteur.raison(e, "prompt", { ticket: "F17", niveau: "detaille", role: "chef" }), "raison.ficheRemplace", "F17 a une fiche : plus de specs détaillées (GDD 1.3)");
  faire(e, "prompt", { ticket: "F17", niveau: "simple", role: "chef" });
  faire(e, "passer");                                   // Build : PIX fait les 3 efforts de F17
  egal(e.tickets.F17.efforts.map((x) => x.carte), ["T03", "T02", "T04"], "3 cartes Qualité sous F17");
  egal(e.tickets.F17.fun && e.tickets.F17.fun.carte, "FN17", "la carte Fun de F17");
  faire(e, "coder", { ticket: "F18" });
  faire(e, "coder", { ticket: "F10" });
  // Max pourrait coder le 2e effort de F10 (il lui reste 2 heures) ; il les garde pour la code review.
  egal(e.heures.programmeur, 2, "Max garde 2 heures");
  faire(e, "passer");                                   // Test
  faire(e, "scanner", { ticket: "F17", effort: 0 });
  faire(e, "scanner", { ticket: "F17", effort: 1 });
  faire(e, "scanner", { ticket: "F18", effort: 0 });
  faire(e, "codeReview", { ticket: "F17", effort: 2 });
  egal(Moteur.raison(e, "codeReview", { ticket: "F17", effort: 2 }), "raison.dejaVerifie", "un effort se vérifie une fois");
  egal(Moteur.problemesConnus(e.tickets.F18).map((p) => p.type), ["bloquant"], "F18 : un bug bloquant");
  egal(Moteur.raison(e, "corriger", { ticket: "F18", par: "pix" }), "raison.pixPasSonCode", "GDD 0.76 : PIX ne corrige pas le code de Sam");
  faire(e, "corriger", { ticket: "F18" });                        // Sam corrige le plantage (1 heure)
  faire(e, "testVersion");                                       // toute la version d'un coup (GDD 0.60), 1 heure
  egal([e.tickets.F17.fun.connue, e.tickets.F18.fun.connue, e.heures.designer], [true, true, 0], "les 2 cartes Fun retournées, Sam n'a plus d'heure");
  egal(Moteur.problemesConnus(e.tickets.F17).map((p) => p.type), ["pasfun"], "F17 : un Pas fun, et rien d'autre");
  egal(Moteur.raison(e, "corriger", { ticket: "F17", par: "pix" }), "raison.pixPasLeFun", "PIX ne corrige pas un Pas fun");
  egal(Moteur.raison(e, "corriger", { ticket: "F17" }), "raison.plusDHeure.designer", "le designer n'a plus d'heure");
  egal(Moteur.raison(e, "corriger", { ticket: "F17", quoi: "bug" }), "raison.rienACorriger", "étape des bugs : un Pas fun ne s'y corrige pas");
  faire(e, "passer");                                   // Release
  faire(e, "publier", { tickets: ["F17", "F18"] });
  egal([e.gamers, e.note, e.score], [350, 2.5, 875], "cycle 2 : 350 gamers (F18 : 2 silhouettes, GDD 0.93), note 2,5, score 875");
  egal(e.tokens, 32, "tokens : 42 − 3 − 1 (cycle 1) − 3 (PIX) − 3 (SCAN)");
  egal(e.fileFeedback, ["FB12"], "une carte de plus (palier de 300 gamers)");
  egal(e.tickets["F17-c"], undefined, "GDD 0.37 : un Pas fun publié ne crée pas de correctif tout seul");
  egal(Moteur.etoilesLive(e, "F17"), 2, "F17 rapporte 2 étoiles au lieu de 3");

  // Cycle 3 : une carte surprise signale le Pas fun de F17 ; son correctif lui rend son étoile.
  e.pioches.feedback = e.pioches.feedback.filter((x) => x !== "FB25");
  e.fileFeedback.unshift("FB25");
  faire(e, "passer");
  egal(e.evenement, "E2", "cycle 3 : E2");
  const tri = faire(e, "trier").effets.filter((x) => x.type === "tri");
  egal(tri.map((x) => [x.carte, x.cible, x.issue]), [["FB25", "F17", "correctif"], ["FB12", "F15", "attachee"]],
       "la surprise vise F17 ; FB12 révèle F15");
  vrai(e.tickets["F17-c"] && e.tickets["F17-c"].feedbacks[0] === "FB25", "le correctif de F17 porte la carte surprise");
  faire(e, "passer");
  faire(e, "assigner", { ticket: "F17-c", par: "resp" });
  faire(e, "passer");
  dessus(e, "humain", ["H03"]);
  faire(e, "coder", { ticket: "F17-c" });
  faire(e, "passer");
  faire(e, "passer");
  faire(e, "publier", { tickets: ["F17-c"] });
  egal(Moteur.etoilesLive(e, "F17"), 3, "le correctif publié rend son étoile à F17");
  egal([e.gamers, e.note], [375, 3], "375 gamers, et la carte livrée fait monter la note");
}
S.fonctionnalites.F18.resp = respF18;

// ------------------------------------------------------------------ 1 bis. une surprise sans défaut
console.log("1 bis. Une carte surprise sans défaut à signaler");
{
  const e = Moteur.nouvellePartie(S, { graine: 3 });
  e.fileFeedback = ["FB26"];
  const tri = Moteur.agir(e, "trier").effets.find((x) => x.type === "tri");
  egal([tri.cible, tri.issue], ["aucune", "ecartee"], "rien à signaler : elle compte comme un compliment");
}

// ------------------------------------------------------------------ 1 quater. les chiffres et la parole (GDD 0.51)
console.log("1 quater. Un Pas fun publié sans test : la carte Feedback qui le signale dit pourquoi");
{
  const e = Moteur.nouvellePartie(S, { graine: 5 });
  dessus(e, "pix", ["T01", "T02", "T03"]);
  dessus(e, "fun", ["FN01", "FN20", "FN02", "FN03", "FN04"]);
  for (const f of ["F02", "F13", "F07", "F09", "F06"]) faire(e, "versBacklog", { f });
  faire(e, "passer");
  faire(e, "assigner", { ticket: "F09", par: "pix" });   // GDD 0.93 : la grille fait 2 efforts
  faire(e, "assigner", { ticket: "F13", par: "pix" });
  for (const f of ["F07", "F02", "F06"]) faire(e, "assigner", { ticket: f, par: "resp" });
  faire(e, "prompt", { ticket: "F09", niveau: "simple", role: "chef" });
  faire(e, "prompt", { ticket: "F13", niveau: "simple", role: "chef" });
  faire(e, "passer");
  for (const f of ["F07", "F02", "F06"]) faire(e, "coder", { ticket: f });
  egal(e.tickets.F13.fun.carte, "FN20", "la carte Pas fun est sous F13");
  faire(e, "passer");
  faire(e, "passer");
  faire(e, "publier", { tickets: ["F02", "F13", "F07", "F09", "F06"] });
  egal(e.fonct.F13.live.defauts, [{ carte: "FN20", type: "pasfun", connu: false }], "F13 publiée avec son défaut (pas vu au Test)");
  vrai(!Object.keys(e.tickets).some((id) => id.startsWith("F13")), "pas de correctif tout seul pour un Pas fun");
  faire(e, "passer");                                   // cycle 2, Brief
  // GDD 1.17 : une carte qui raconte un Pas fun précis ne sort que s'il est en ligne (FB31 : le game over de F13).
  vrai(Moteur.jouable(e, "FB31"), "FB31 peut sortir : le Pas fun de F13 est en ligne");
  vrai(!Moteur.jouable(e, "FB28"), "FB28 reste dans la pioche : F02 n'a pas son Pas fun");
  // GDD 1.17 : un problème que l'équipe n'a pas vu au Test attend une carte des gamers (ou le cycle 4).
  egal(Moteur.raison(e, "reparer", { f: "F13" }), "raison.reparerPlusTard", "un Pas fun pas vu au Test ne se répare pas au cycle 2");
  e.fileFeedback = ["FB25"];
  const tri = faire(e, "trier").effets.find((x) => x.type === "tri");
  egal([tri.cible, tri.issue, tri.pourquoi], ["F13", "correctif", [{ carte: "FN20", type: "pasfun", connu: false }]], "la carte Feedback dit pourquoi");
  vrai(!Moteur.jouable(e, "FB31") || e.fonct.F13.live.pasfun, "FB31 suit le Pas fun en ligne");
}

// ------------------------------------------------------------------ 1 quater bis. réparer ce qu'on connaît (GDD 1.17)
console.log("1 quater bis. Un Pas fun trouvé au Test et publié quand même se répare dès le cycle 2");
{
  const e = Moteur.nouvellePartie(S, { graine: 5 });
  dessus(e, "pix", ["T01", "T02", "T03"]);
  dessus(e, "fun", ["FN01", "FN20", "FN02", "FN03", "FN04"]);
  for (const f of ["F02", "F13", "F07", "F09", "F06"]) faire(e, "versBacklog", { f });
  faire(e, "passer");
  faire(e, "assigner", { ticket: "F09", par: "pix" });
  faire(e, "assigner", { ticket: "F13", par: "pix" });
  for (const f of ["F07", "F02", "F06"]) faire(e, "assigner", { ticket: f, par: "resp" });
  faire(e, "prompt", { ticket: "F09", niveau: "simple", role: "chef" });
  faire(e, "prompt", { ticket: "F13", niveau: "simple", role: "chef" });
  faire(e, "passer");
  for (const f of ["F07", "F02", "F06"]) faire(e, "coder", { ticket: f });
  faire(e, "passer");
  e.tickets.F13.fun.connue = true;                      // le designer l'a vu au Test, sans heure pour le corriger
  faire(e, "passer");
  faire(e, "publier", { tickets: ["F02", "F13", "F07", "F09", "F06"] });
  egal(e.fonct.F13.live.defauts, [{ carte: "FN20", type: "pasfun", connu: true }], "F13 publiée avec son Pas fun connu");
  faire(e, "passer");                                   // cycle 2, Brief
  egal(Moteur.raison(e, "reparer", { f: "F13" }), null, "au cycle 2, l'équipe répare ce qu'elle connaît");
  egal(Moteur.raison(e, "reparer", { f: "F02" }), "raison.rienAReparer", "rien à réparer sur F02");
  faire(e, "reparer", { f: "F13" });
  vrai(e.backlog.includes("F13-c"), "le correctif de F13 entre au Backlog");
}

// ------------------------------------------------------------------ 1 quinquies. un seul Pas fun au cycle 1 (GDD 0.53)
console.log("1 quinquies. Au cycle 1, une seule carte Pas fun au plus");
{
  const e = Moteur.nouvellePartie(S, { graine: 6 });
  dessus(e, "pix", ["T01", "T02", "T03"]);
  dessus(e, "fun", ["FN17", "FN18", "FN01", "FN02", "FN03", "FN04"]);
  for (const f of ["F02", "F13", "F07", "F09", "F06"]) faire(e, "versBacklog", { f });
  faire(e, "passer");
  faire(e, "assigner", { ticket: "F09", par: "pix" });
  faire(e, "assigner", { ticket: "F13", par: "pix" });
  for (const f of ["F07", "F02", "F06"]) faire(e, "assigner", { ticket: f, par: "resp" });
  faire(e, "prompt", { ticket: "F09", niveau: "simple", role: "chef" });
  faire(e, "prompt", { ticket: "F13", niveau: "simple", role: "chef" });
  faire(e, "passer");
  egal([e.tickets.F09.fun.carte, e.tickets.F13.fun.carte], ["FN17", "FN01"], "le 2e Pas fun est passé : F13 reçoit la carte suivante");
  egal(e.pioches.fun[e.pioches.fun.length - 1], "FN18", "le Pas fun de trop est retourné sous la pioche");
}

// ------------------------------------------------------------------ 1 sexies. F19 arrive au cycle 2 (GDD 0.54)
console.log("1 sexies. L'intro (F19) n'arrive qu'au cycle 2");
{
  const e = Moteur.nouvellePartie(S, { graine: 3 });
  egal(e.idees.length, 10, "10 idées au départ");
  egal(e.idees.includes("F19"), false, "F19 n'est pas dans les idées du cycle 1");
  egal(Moteur.raison(e, "versBacklog", { f: "F19" }), "raison.pasUneIdee", "F19 ne peut pas aller au Backlog au cycle 1");
  let garde = 0;
  while (e.cycle === 1 && garde++ < 20) {
    if (e.temps === "release") faire(e, "publier", { tickets: [] }); else faire(e, "passer");
  }
  egal(e.cycle, 2, "on arrive au cycle 2");
  egal(e.idees.includes("F19"), true, "F19 rejoint les idées au cycle 2");
  egal(e.fonct.F19.arrivee, 2, "F19 est marquée arrivée au cycle 2 (la carte de départ l'annonce)");
}

// ------------------------------------------------------------------ 1 septies. la communauté demande ce que l'équipe a prévu (GDD 0.56)
console.log("1 septies. Les gamers demandent les idées de l'équipe");
{
  const e = Moteur.nouvellePartie(S, { graine: 4 });
  dessus(e, "pix", ["T01", "T02", "T03"]);
  dessus(e, "fun", ["FN01", "FN02", "FN03", "FN04", "FN05", "FN06"]);
  dessus(e, "humain", ["H01", "H02"]);
  // FB37 attend l'arrivée de F19 (cycle 2), FB34 attend la grille qui descend (F10) ; FB32 et FB36 sortent.
  dessus(e, "feedback", ["FB37", "FB34", "FB32", "FB36"]);
  sansIncontournables(e);
  for (const f of ["F02", "F13", "F07", "F09", "F06"]) faire(e, "versBacklog", { f });
  faire(e, "passer");
  faire(e, "assigner", { ticket: "F09", par: "pix" });   // GDD 0.93 : la grille fait 2 efforts
  faire(e, "assigner", { ticket: "F13", par: "pix" });
  for (const f of ["F07", "F02", "F06"]) faire(e, "assigner", { ticket: f, par: "resp" });
  faire(e, "prompt", { ticket: "F09", niveau: "simple", role: "chef" });
  faire(e, "prompt", { ticket: "F13", niveau: "simple", role: "chef" });
  faire(e, "passer");
  for (const f of ["F07", "F02", "F06"]) faire(e, "coder", { ticket: f });
  faire(e, "passer");
  faire(e, "passer");
  faire(e, "publier", { tickets: ["F02", "F13", "F07", "F09", "F06"] });
  egal(e.fileFeedback, ["FB32", "FB36"], "FB37 (F19 pas encore arrivée) et FB34 (F10 pas en ligne) restent dans la pioche");
  egal(e.note, 1.5, "note 1,5 au MVP");
  // GDD 0.67 : le même MVP avec un bug mineur publié part à 1 (1,5 − 0,5).
  {
    const x = Moteur.nouvellePartie(S, { graine: 3 });
    dessus(x, "pix", ["T01", "T02"]);
    for (const f of ["F02", "F13", "F07", "F09", "F06"]) faire(x, "versBacklog", { f });
    faire(x, "passer");
    faire(x, "assigner", { ticket: "F09", par: "pix" });
    for (const f of ["F13", "F07", "F02", "F06"]) faire(x, "assigner", { ticket: f, par: "resp" });
    faire(x, "prompt", { ticket: "F09", niveau: "simple", role: "chef" });
    faire(x, "passer");
    for (const f of ["F13", "F07", "F02", "F06"]) faire(x, "coder", { ticket: f });
    faire(x, "passer"); faire(x, "passer");
    x.tickets.F02.efforts[0].carte = S.cartes.test.find((c) => Moteur.resultat(c.id) === "mineur").id;
    faire(x, "publier", { tickets: ["F02", "F13", "F07", "F09", "F06"] });
    egal([Moteur.mvp(x), x.note], [true, 1.25], "un bug mineur au MVP : le jeu est jouable, note 1,25 (GDD 0.93 : −0,25)");
  }
  faire(e, "passer");                                   // cycle 2 : E1 tire 2 cartes de plus
  egal(e.fileFeedback.slice(0, 3), ["FB32", "FB36", "FB37"], "F19 est arrivée : FB37 peut sortir");
  e.fileFeedback = ["FB32", "FB36"];
  const tri = faire(e, "trier").effets.filter((x) => x.type === "tri");
  egal(tri.map((x) => [x.carte, x.issue]), [["FB32", "attachee"], ["FB36", "attachee"]], "les deux cartes attendent leur idée");
  faire(e, "versBacklog", { f: "F01" });
  faire(e, "passer");
  faire(e, "assigner", { ticket: "F01", par: "resp" });
  faire(e, "passer");
  faire(e, "coder", { ticket: "F01" });
  faire(e, "passer");
  faire(e, "passer");
  faire(e, "publier", { tickets: ["F01"] });
  egal(e.note, 2, "F01 publiée : la carte qui la demandait fait monter la note");

  const d = Moteur.nouvellePartie(S, { graine: 4 });
  d.fonct.F04.zone = "live";
  d.fileFeedback = ["FB35"];
  const t2 = faire(d, "trier").effets.find((x) => x.type === "tri");
  egal([t2.issue, t2.dejaLivree], ["ecartee", true], "une demande d'une idée publiée entre-temps est écartée");
  vrai(!Object.keys(d.tickets).some((id) => id.startsWith("F04")), "pas de correctif pour une demande déjà livrée");

  // GDD 0.65 : FB08 (« le Croiseur n'est pas plus solide ») ne sort que si F01 est en ligne sans F03.
  [[[], false], [["F01"], true], [["F01", "F03"], false], [["F03"], false]].forEach(([enLigne, attendu]) => {
    const x = Moteur.nouvellePartie(S, { graine: 5 });
    enLigne.forEach((f) => { x.fonct[f].zone = "live"; });
    egal(Moteur.jouable(x, "FB08"), attendu, "FB08 avec " + (enLigne.join(" et ") || "rien") + " en ligne");
  });
}

// ------------------------------------------------------------------ 1 octies bis. Les cartes incontournables (GDD 0.66)
console.log("1 octies bis. Le tir continu (FB03) : un correctif des contrôles");
{
  const e = Moteur.nouvellePartie(S, { graine: 8 });
  Object.assign(e.fonct.F07, { zone: "live", live: { defauts: [], publieAu: 1 } });
  e.idees = e.idees.filter((f) => f !== "F07");
  e.fileFeedback = ["FB03"];
  const tri = faire(e, "trier").effets.find((x) => x.type === "tri");
  egal([tri.issue, tri.correctif], ["correctif", "F07-c"], "FB03 triée : un ticket correctif des contrôles");
  faire(e, "passer");
  faire(e, "assigner", { ticket: "F07-c", par: "resp" });
  faire(e, "passer");
  faire(e, "coder", { ticket: "F07-c" });
  faire(e, "passer");
  faire(e, "passer");
  const t = e.tickets["F07-c"];
  t.efforts.forEach((x) => { x.carte = null; });
  faire(e, "publier", { tickets: ["F07-c"] });
  egal(e.fonct.F07.live.reglees, ["FB03"], "le correctif publié, la build sait que le tir continu est réglé");
}

console.log("1 octies ter. Les aliens des côtés (FB05) : un correctif de la grille (GDD 0.76)");
{
  const e = Moteur.nouvellePartie(S, { graine: 8 });
  Object.assign(e.fonct.F09, { zone: "live", live: { defauts: [], publieAu: 1 } });
  e.idees = e.idees.filter((f) => f !== "F09");
  e.fileFeedback = ["FB05"];
  const tri = faire(e, "trier").effets.find((x) => x.type === "tri");
  egal([tri.issue, tri.correctif], ["correctif", "F09-c"], "FB05 triée : un ticket correctif de la grille");
  // Une partie d'avant la 0.76 : F11 en ligne, en route, ou citée par une carte déjà triée.
  const avant = (zone) => {
    const v = Moteur.nouvellePartie(S, { graine: 8 });
    Object.assign(v.fonct.F09, { zone: "live", live: { defauts: [], publieAu: 1 } });
    v.pioches.feedback = v.pioches.feedback.filter((x) => x !== "FB05");
    v.fonct.F11 = { zone, feedbacks: zone === "live" ? [] : ["FB05"], live: zone === "live" ? { defauts: [] } : null };
    if (zone === "backlog") { v.tickets.F11 = { id: "F11", f: "F11", efforts: [], total: 1, station: "backlog" }; v.backlog.push("F11"); }
    vrai(Moteur.completer(v), "la sauvegarde est mise à jour");
    vrai(!v.fonct.F11 && !v.tickets.F11 && !v.backlog.includes("F11"), "F11 n'est plus dans la partie");
    return v;
  };
  egal(avant("live").fonct.F09.live.reglees, ["FB05"], "F11 en ligne : la grille garde son effet");
  vrai(avant("backlog").pioches.feedback.includes("FB05"), "F11 pas encore publiée : la carte FB05 reviendra");
}

// ------------------------------------------------------------------ 1 nonies. PIX corrige, et moins de bugs en série (GDD 0.59)
console.log("1 nonies. PIX corrige au Test ; un seul problème par fonctionnalité ; 5 % de bugs après une correction");
{
  const garde = S.regles.rechute;
  // Une partie amenée au Test du cycle voulu, avec F17 (3 efforts) codée par PIX.
  const auTest = (cycle, cartes, fun) => {
    const e = Moteur.nouvellePartie(S, { graine: 8 });
    while (e.cycle < cycle) faire(e, "passer");
    e.fonct.F17.zone = "idee"; e.idees.push("F17");
    faire(e, "versBacklog", { f: "F17" });
    faire(e, "passer");
    faire(e, "assigner", { ticket: "F17", par: "pix" });
    faire(e, "prompt", { ticket: "F17", niveau: "simple", role: "chef" });
    dessus(e, "pix", cartes); dessus(e, "fun", fun);
    faire(e, "passer"); faire(e, "passer");
    return e;
  };
  const toutVoir = (e) => { for (let i = 0; i < 3; i++) faire(e, "scanner", { ticket: "F17", effort: i }); faire(e, "testVersion"); };
  const types = (e) => Moteur.problemesConnus(e.tickets.F17).map((p) => p.type);

  // Cycle 2 : un seul problème, même corrigé par la suite ; les cartes passées retournent sous la pioche.
  let e = auTest(2, ["T16", "T18", "T17", "T01", "T02"], ["FN17", "FN18", "FN01"]);
  toutVoir(e);
  egal(types(e), ["bloquant"], "cycle 2 : un seul problème sur F17");
  egal(e.pioches.pix.length + 3, 20, "aucune carte PIX perdue");
  egal(e.pioches.fun.length + 1, 20, "aucune carte Fun perdue");
  S.regles.rechute = 1;
  const tokens = e.tokens, pixFaits = e.pixFaits, heures = JSON.stringify(e.heures);
  faire(e, "corriger", { ticket: "F17", par: "pix" });
  egal([e.tokens, e.pixFaits, JSON.stringify(e.heures)], [tokens - 1, pixFaits, heures], "PIX corrige pour 1 token, sans heure ni effort du cycle");
  egal(types(e), [], "cycle 2 : une correction réussit toujours");
  egal(Moteur.raison(e, "corriger", { ticket: "F17", par: "pix" }), "raison.rienACorriger", "plus rien à corriger");

  // Cycle 3 : plusieurs problèmes possibles ; PIX corrige les bugs, pas le fun.
  e = auTest(3, ["T16", "T01", "T18"], ["FN17"]);
  toutVoir(e);
  egal(types(e), ["bloquant", "mineur", "pasfun"], "cycle 3 : plusieurs problèmes possibles");
  egal(Moteur.pixSecoursLibre(e), 1, "au nouveau cycle, PIX retrouve son effort de secours");
  let r = faire(e, "corriger", { ticket: "F17", par: "pix" });
  egal([Moteur.pixSecoursLibre(e), Moteur.raison(e, "corriger", { ticket: "F17", par: "pix" })], [0, "raison.pixSecoursPris"], "un seul bug par cycle (GDD 0.76)");
  egal(types(e), ["mineur", "mineur", "pasfun"], "cycle 3 : s'il reste un bug, il est mineur et visible");
  vrai(r.effets.some((x) => x.type === "rechute"), "l'écran est prévenu");
  S.regles.rechute = 0;
  for (let i = 0; i < 2; i++) { e.pixSecours = 0; faire(e, "corriger", { ticket: "F17", par: "pix" }); }
  egal(Moteur.raison(e, "corriger", { ticket: "F17", par: "pix" }), "raison.pixPasLeFun", "PIX ne corrige pas un Pas fun");
  faire(e, "corriger", { ticket: "F17" });
  egal(types(e), [], "le designer, lui, le corrige");
  e = auTest(3, ["T16", "T01", "T02"], ["FN01"]);
  faire(e, "scanner", { ticket: "F17", effort: 0 });
  e.tokens = 0;
  egal(Moteur.raison(e, "corriger", { ticket: "F17", par: "pix" }), "raison.plusDeTokens", "sans token, PIX ne corrige pas");
  S.regles.rechute = 1;
  faire(e, "corriger", { ticket: "F17" });
  egal(types(e), ["mineur"], "un développeur n'est pas infaillible non plus");

  // GDD 0.60 : la version de 10 fonctionnalités ou plus se teste en 2 heures.
  for (const [enLigne, heuresAttendues] of [[8, 1], [9, 2]]) {
    const v = auTest(3, ["T01", "T02", "T03"], ["FN01"]);
    Object.keys(v.fonct).filter((f) => f !== "F17").slice(0, enLigne).forEach((f) => { v.fonct[f].zone = "live"; v.fonct[f].live = { defauts: [] }; });
    egal([Moteur.tailleVersion(v), Moteur.heuresTestVersion(v)], [enLigne + 1, heuresAttendues], (enLigne + 1) + " fonctionnalités dans la version");
    const avant = v.heures.designer;
    v.heures.designer = heuresAttendues - 1;
    egal(Moteur.raison(v, "testVersion"), heuresAttendues === 2 ? "raison.versionLongue" : "raison.plusDHeure.designer", "pas assez d'heures pour tester la version");
    v.heures.designer = avant;
    faire(v, "testVersion");
    egal(avant - v.heures.designer, heuresAttendues, "le test de la version coûte " + heuresAttendues + " h");
    egal(Moteur.raison(v, "testVersion"), "raison.dejaTeste", "la version ne se teste qu'une fois");
  }

  // Un ticket correctif ne tire pas de carte Qualité : il réussit, ou son bug mineur se voit tout de suite.
  for (const [cycle, attendu] of [[2, []], [3, ["mineur"]]]) for (const par of ["pix", "resp"]) {
    const c = Moteur.nouvellePartie(S, { graine: 9 });
    while (c.cycle < cycle) faire(c, "passer");
    c.fonct.F06.zone = "live"; c.fonct.F06.live = { mineur: true, defauts: [] }; c.idees = c.idees.filter((f) => f !== "F06");
    c.versions = 1; c.fileFeedback = ["FB02"];
    faire(c, "trier"); faire(c, "passer");
    faire(c, "assigner", { ticket: "F06-c", par });
    if (par === "pix") faire(c, "prompt", { ticket: "F06-c", niveau: "simple", role: "chef" });
    faire(c, "passer");
    if (par === "resp") faire(c, "coder", { ticket: "F06-c" });
    egal(Moteur.problemesConnus(c.tickets["F06-c"]).map((p) => p.type), attendu, `correctif au cycle ${cycle} (${par})`);
  }
  S.regles.rechute = garde;
}

// ------------------------------------------------------------------ 1 duodecies. F21 et ARTY (GDD 0.73 et 0.75)
console.log("1 duodecies. Plusieurs types d'aliens (F21), et ARTY au cycle 5");
S.regles.jeuCourt = null;   // GDD 1.18 : ces essais ne portent pas sur les vagues (voir « 1 decies bis »)
{
  // FB17 fait apparaître F21.
  const e = Moteur.nouvellePartie(S, { graine: 3 });
  egal(e.fonct.F21.zone, "cachee", "F21 est cachée au départ");
  e.fileFeedback = ["FB17"];
  faire(e, "trier");
  egal(e.fonct.F21.zone, "idee", "FB17 triée, F21 apparaît dans les Idées");
}
{
  const R = S.regles, A = R.arty;
  // Une partie au Brief du cycle 5, avec le MVP en ligne.
  const auCycle5 = (graine) => {
    const e = Moteur.nouvellePartie(S, { graine });
    for (const f of R.musts) { e.fonct[f].zone = "live"; e.fonct[f].live = { bloquant: false, mineur: false, pasfun: false, publieAu: 1, defauts: [] }; }
    e.idees = e.idees.filter((f) => !R.musts.includes(f));
    e.cycle = 4; e.temps = "review"; e.tokens = 0;
    faire(e, "passer");
    return e;
  };
  const avant = Moteur.nouvellePartie(S, { graine: 1 });
  egal(Moteur.raison(avant, "visuel", { quoi: "direction" }), "raison.artyPlusTard", "pas d'ARTY avant le cycle 5");

  // GDD 0.96 : la direction artistique, un seul ticket pour tout le jeu, hors du Backlog.
  for (let g = 0; g < 60; g++) {
    const e = auCycle5(g);
    egal([e.cycle, e.arty, e.tokens], [5, true, A.tokens], "ARTY arrive au cycle 5 avec ses tokens");
    const gamers = Moteur.gamersSiPublie(e), hist = e.backlog.length;
    faire(e, "visuel", { quoi: "direction" });
    egal(e.backlog.length, hist, "la direction artistique ne prend pas de place au Backlog");
    egal([e.tickets["F02-v"].par, e.tickets["F02-v"].station], ["arty", "prompt"], "… elle va droit chez ARTY, et attend son prompt");
    egal(Moteur.raison(e, "visuel", { quoi: "direction" }), "raison.visuelDejaPris", "une seule fois");
    faire(e, "versIdees", { ticket: "F02-v" });
    vrai(!e.tickets["F02-v"] && e.backlog.length === hist && e.fonct.F02.zone === "live", "commande annulée au Brief : F02 reste en ligne");
    e.tokens = A.tokensParVisuel - 1;
    egal(Moteur.raison(e, "visuel", { quoi: "direction" }), "raison.pasAssezDeTokens", "il faut les tokens d'ARTY");
    e.tokens = A.tokens;
    faire(e, "visuel", { quoi: "direction" });
    // Le Backlog plein n'empêche pas la commande.
    if (g === 0) {
      const p = JSON.parse(JSON.stringify(e));
      delete p.tickets["F02-v"];
      p.backlog = Array.from({ length: R.backlogPlaces }, (_, i) => "X" + i);
      egal(Moteur.raison(p, "visuel", { quoi: "direction" }), null, "Backlog plein : ARTY reste possible");
    }
    faire(e, "passer");
    egal(Moteur.raison(e, "assigner", { ticket: "F02-v", par: "pix" }), "raison.pasAuBacklog", "elle n'est pas à assigner");
    egal(Moteur.tokensEngages(e), Math.min(e.tokens, A.tokensParVisuel), "ses tokens sont engagés au Planning");
    if (g % 3 === 0) {
      const p = JSON.parse(JSON.stringify(e));
      faire(p, "desassigner", { ticket: "F02-v" });
      vrai(!p.tickets["F02-v"] && p.backlog.length === hist, "annulée au Planning : rien ne revient au Backlog");
    }
    egal(Moteur.tailleVersion(e, true), 5, "un visuel n'est pas une fonctionnalité de plus");
    const t = e.tickets["F02-v"], chef = e.heures.chef, heures = e.heures.designer;
    egal(Moteur.raison(e, "prompt", { ticket: t.id, niveau: "simple", role: "programmeur" }), "raison.promptParChefOuDesigner", "le prompt : chef ou designer");
    egal(Moteur.raison(e, "prompt", { ticket: t.id, niveau: "detaille", role: "chef" }), "raison.ficheRemplace", "… ou sa fiche, jamais des specs détaillées");
    if (g % 2) {
      faire(e, "passer");
      egal([e.tokens, !!t.serie, t.station], [A.tokens, false, "prompt"], "sans prompt, ARTY ne dessine pas et ne coûte rien");
      continue;
    }
    faire(e, "prompt", { ticket: t.id, niveau: "simple", role: "chef" });
    egal(e.heures.chef, chef - 1, "un prompt pour ARTY : 1 heure");
    // Retour 132 : au Planning, le prompt choisi pour ARTY s'annule (l'heure revient), puis se choisit de nouveau.
    faire(e, "annulerPrompt", { ticket: t.id });
    egal([e.heures.chef, t.prompt], [chef, null], "le prompt d'ARTY s'annule, l'heure revient");
    faire(e, "prompt", { ticket: t.id, niveau: "simple", role: "chef" });
    faire(e, "passer");
    egal(e.tokens, A.tokens - A.tokensParVisuel, "ARTY dessine tout le jeu : ses tokens");
    egal(Moteur.raison(e, "choisirVisuel", { ticket: t.id, choix: 3 }), "raison.choixInconnu", "seulement trois styles");
    // Garder le premier jet est gratuit ; le retoucher prend 2 heures du designer, sans token (GDD 0.93), en une passe.
    // GDD 0.95 : l'une des trois propositions est ratée ; l'ordre change, la ratée gardée sans retouche est un défaut en ligne.
    egal(t.serie.ordre.slice().sort(), [0, 1, 2], "les trois propositions, dans un ordre tiré pour la partie");
    {
      const z = JSON.parse(JSON.stringify(e)), zr = JSON.parse(JSON.stringify(e));
      faire(z, "choisirVisuel", { ticket: t.id, choix: A.rate, retouche: false });
      faire(zr, "choisirVisuel", { ticket: t.id, choix: A.rate, retouche: true });
      egal([z.tickets[t.id].rate, zr.tickets[t.id].rate], [true, false], "la ratée, gardée : l'erreur passe ; retouchée : corrigée");
      faire(z, "passer"); faire(z, "passer");
      faire(z, "publier", { tickets: ["F02-v"] });
      egal(z.fonct.F02.live.visuel.rate, true, "le dessin raté est en ligne");
      egal(z.gamers - gamers, (A.etoiles - 1) * R.gamersParEtoile, "un dessin raté : une silhouette de moins");
      egal(Moteur.defautsEnLigne(z).filter((d) => d.type === "visuel").length, 1, "la streameuse le compte, une seule fois");
    }
    const x = JSON.parse(JSON.stringify(e));
    faire(x, "choisirVisuel", { ticket: t.id, choix: 0, retouche: false });
    egal([x.heures.designer, x.tokens, x.tickets[t.id].station], [heures, A.tokens - A.tokensParVisuel, "test"], "garder le premier jet ne coûte rien");
    const y1 = JSON.parse(JSON.stringify(e));
    y1.heures.designer = 1;
    egal(Moteur.raison(y1, "choisirVisuel", { ticket: t.id, choix: 0, retouche: true }), "raison.pasAssezDHeures.designer", "pas de retouche sans 2 heures");
    faire(e, "choisirVisuel", { ticket: t.id, choix: 1, retouche: true });
    egal([e.heures.designer, e.tokens, t.station], [heures - 2, A.tokens - A.tokensParVisuel, "test"], "retoucher tout le jeu : 2 heures du designer, sans token");
    for (const [y, visuel, etoiles] of [[x, { choix: 0, retouche: false, deuxieme: false, rate: false }, A.etoiles], [e, { choix: 1, retouche: true, deuxieme: false, rate: false }, A.retouche.etoiles]]) {
      faire(y, "passer");
      egal(Moteur.raison(y, "testVersion"), "raison.pasDeCarteFun", "un visuel n'a pas de carte Fun");
      faire(y, "passer");
      const note = y.note, r = faire(y, "publier", { tickets: ["F02-v"] });
      egal(y.fonct.F02.live.visuel, visuel, "le style choisi est en ligne");
      egal(y.gamers - gamers, etoiles * R.gamersParEtoile, "la direction artistique publiée : plus de gamers, encore plus retouchée");
      egal(y.note, note, "la note ne bouge pas");
      vrai(r.effets.some((z) => z.type === "publier" && z.visuel === "direction" && z.retouche === visuel.retouche), "l'effet dit ce qui est publié");
    }
  }
  // GDD 1.4 : la fiche d'ARTY. Claire du premier coup : un deuxième choix, gratuit, même pour le style raté.
  for (const floues of [[], [1]]) {
    const e = auCycle5(7);
    faire(e, "visuel", { quoi: "direction" });
    if (e.fonct.F03.zone === "idee") faire(e, "versBacklog", { f: "F03" });
    faire(e, "passer");
    faire(e, "assigner", { ticket: "F03", par: "pix" });
    const id = "F02-v", designer = e.heures.designer;
    vrai(Moteur.ficheOuverte(e, e.tickets[id]) && !Moteur.ficheOuverte(e, e.tickets.F03), "ARTY a une commande : la fiche du cycle est la sienne");
    const sans = JSON.parse(JSON.stringify(e));
    faire(sans, "desassigner", { ticket: id });
    vrai(Moteur.ficheOuverte(sans, sans.tickets.F03), "commande annulée : la fiche revient à PIX");
    faire(e, "prompt", { ticket: id, niveau: "fiche", role: "designer", floues });
    egal(e.heures.designer, designer - 1, "la fiche d'ARTY : 1 heure");
    vrai(!Moteur.ficheOuverte(e, e.tickets.F03), "… et une seule fiche au cycle 5");
    faire(e, "passer");
    const deuxieme = { ticket: id, choix: A.rate, deuxieme: true };
    if (floues.length) { egal(Moteur.raison(e, "choisirVisuel", deuxieme), "raison.choixInconnu", "une ligne corrigée : pas de deuxième choix"); continue; }
    egal(Moteur.raison(e, "choisirVisuel", Object.assign({ retouche: true }, deuxieme)), "raison.choixInconnu", "deuxième choix ou retouche, pas les deux");
    const heures = e.heures.designer, tokens = e.tokens, gamers = Moteur.gamersSiPublie(e);
    faire(e, "choisirVisuel", deuxieme);
    egal([e.heures.designer, e.tokens, e.tickets[id].rate], [heures, tokens, false], "le deuxième choix : ni heure ni token, et sans erreur");
    faire(e, "passer"); faire(e, "passer");
    faire(e, "publier", { tickets: [id] });
    egal(e.fonct.F02.live.visuel, { choix: A.rate, retouche: false, deuxieme: true, rate: false }, "le deuxième choix est en ligne");
    egal(Moteur.etoilesVisuel(e.fonct.F02.live.visuel), A.deuxieme.etoiles, "ses silhouettes");
    vrai(A.etoiles < A.deuxieme.etoiles && A.deuxieme.etoiles < A.retouche.etoiles, "entre le premier jet et la retouche");
  }
  // Une partie sauvegardée avant la 0.75 : un visuel déjà chez ARTY attend maintenant son prompt.
  const ancienne = auCycle5(2);
  faire(ancienne, "visuel", { quoi: "direction" });
  faire(ancienne, "passer");
  ancienne.tickets["F02-v"].station = "build";
  vrai(Moteur.completer(ancienne), "elle est complétée");
  egal(ancienne.tickets["F02-v"].station, "prompt", "le visuel attend son prompt");

  // Une partie sauvegardée avant la 0.73, au cycle 5 : elle reçoit F21 et ARTY, une seule fois.
  const vieille = auCycle5(1);
  delete vieille.fonct.F21; delete vieille.arty; vieille.tokens = 6;
  vrai(Moteur.completer(vieille), "une vieille partie est complétée");
  egal([vieille.fonct.F21.zone, vieille.tokens], ["cachee", 6 + A.tokens], "F21 et les tokens d'ARTY");
  vrai(!Moteur.completer(vieille), "… une seule fois");
}

// ------------------------------------------------------------------ 2. le MVP cassé, puis réparé
S.regles.jeuCourt = JEU_COURT;

console.log("1 ter. PIX plein au cycle 1, et une assignation qui s'annule (GDD 0.49)");
{
  const e = Moteur.nouvellePartie(S, { graine: 2 });
  for (const f of ["F02", "F07", "F09", "F05", "F13"]) faire(e, "versBacklog", { f });
  faire(e, "passer");
  faire(e, "assigner", { ticket: "F13", par: "pix" });                // 1 effort (GDD 0.55)
  egal(Moteur.raison(e, "assigner", { ticket: "F06", par: "pix" }), "raison.pasAuBacklog", "F06 n'est pas au Backlog");
  faire(e, "assigner", { ticket: "F05", par: "pix" });                // 3 efforts : il reste 1 place sur 5 chez PIX (GDD 0.98)
  egal(Moteur.raison(e, "assigner", { ticket: "F09", par: "pix" }), "raison.pixPresquePlein", "1 place libre, F09 en demande 2 (GDD 0.93)");
  faire(e, "assigner", { ticket: "F02", par: "pix" });                // 1 effort : PIX est plein
  egal(Moteur.pixLibre(e), 0, "PIX a ses 5 efforts");
  egal(Moteur.raison(e, "assigner", { ticket: "F09", par: "pix" }), "raison.pixPlein", "cycle 1 : on ne confie plus rien à PIX");
  egal(Moteur.raison(e, "assigner", { ticket: "F09", par: "resp" }), null, "mais un développeur peut le prendre");
  faire(e, "desassigner", { ticket: "F02" });
  egal([e.backlog[0], e.tickets.F02.par, e.filePix], ["F02", null, ["F13", "F05"]], "F02 revient en tête du Backlog");
  egal(Moteur.raison(e, "assigner", { ticket: "F09", par: "pix" }), "raison.pixPresquePlein", "1 place libre de nouveau");
  faire(e, "assigner", { ticket: "F09", par: "resp" });
  faire(e, "desassigner", { ticket: "F09" });
  egal(e.backlog[0], "F09", "une assignation à un développeur s'annule aussi");
  // Retour 132 : pendant tout le Planning, on ajuste. Un prompt s'annule, ses heures reviennent ; une assignation aussi,
  // avec son prompt. Après le Planning, plus rien ne s'annule.
  const nora = e.heures.chef, sam = e.heures.designer;
  faire(e, "prompt", { ticket: "F13", niveau: "simple", role: "chef" });
  egal(e.heures.chef, nora - 1, "1 heure de Nora");
  faire(e, "annulerPrompt", { ticket: "F13" });
  egal([e.heures.chef, e.tickets.F13.prompt, (e.heuresPosees.prompt || []).length], [nora, null, 0], "le prompt s'annule : l'heure revient à Nora");
  egal(Moteur.raison(e, "annulerPrompt", { ticket: "F13" }), "raison.pasDePromptAAnnuler", "rien à annuler deux fois");
  faire(e, "prompt", { ticket: "F13", niveau: "simple", role: "designer" });
  egal(e.heures.designer, sam - 1, "Sam l'écrit à la place");
  faire(e, "desassigner", { ticket: "F13" });
  egal([e.backlog[0], e.heures.designer, e.tickets.F13.prompt, e.journal.filter((l) => l.a === "prompt" && l.c === 1).length], ["F13", sam, null, 0],
       "l'assignation s'annule avec son prompt : l'heure de Sam revient, le prompt n'a jamais été écrit");
  // GDD 1.11 : Max écrit aussi le prompt de ses propres fonctionnalités, pas celui des autres.
  egal(Moteur.raison(e, "prompt", { ticket: "F05", niveau: "simple", role: "programmeur" }), null, "Max écrit le prompt de F05, son code");
  faire(e, "assigner", { ticket: "F13", par: "pix" });
  egal(Moteur.raison(e, "prompt", { ticket: "F13", niveau: "simple", role: "programmeur" }), "raison.promptParChefOuDesigner", "pas celui de F13, au designer");
  // La fiche de specs, elle, est remplie avec PIX : elle est écrite, ni elle ni son assignation ne s'annulent.
  faire(e, "prompt", { ticket: "F13", niveau: "fiche", role: "chef", floues: [] });
  egal([Moteur.raison(e, "annulerPrompt", { ticket: "F13" }), Moteur.raison(e, "desassigner", { ticket: "F13" })],
       ["raison.ficheEcrite", "raison.ficheEcrite"], "une fiche remplie ne s'annule pas");
  faire(e, "passer");
  egal(Moteur.raison(e, "annulerPrompt", { ticket: "F13" }), "raison.pasCeTemps", "au Build, le prompt est parti");
}

console.log("1 octies. Débloquer la suite, et PIX à 6 efforts au cycle 3 (GDD 0.57 et 0.98)");
{
  const e = Moteur.nouvellePartie(S, { graine: 3, dernierCycle: S.regles.chapitreGratuit });
  egal(Moteur.raison(e, "debloquer", { par: "ecole" }), "raison.pasCeTemps", "rien à débloquer en cours de partie");
  while (!e.fini) faire(e, "passer");
  egal([e.cycle, Moteur.raison(e, "passer")], [2, "raison.partieFinie"], "le chapitre gratuit finit au cycle 2");
  egal(Moteur.raison(e, "debloquer", {}), "raison.choixInconnu", "il faut dire par quelle licence");
  const tokens = e.tokens, idees = e.idees.length;
  faire(e, "debloquer", { par: "ecole" });
  egal([e.cycle, e.temps, e.fini, e.licence], [3, "brief", false, "ecole"], "la même partie continue au Brief du cycle 3");
  egal([e.tokens, e.idees.length, e.historique.length], [tokens, idees, 2], "rien n'est perdu");
  egal([e.evenement, Moteur.regle(e, "pixCapacite")], ["E2", 6], "E2 : PIX fait 6 efforts ce cycle");
  dessus(e, "pix", ["T01", "T02", "T03", "T04", "T05", "T06", "T07"]);
  for (const f of ["F05", "F10", "F03"]) faire(e, "versBacklog", { f });   // 3 + 2 + 2 efforts
  faire(e, "passer");
  for (const f of ["F05", "F10", "F03"]) { faire(e, "assigner", { ticket: f, par: "pix" }); faire(e, "prompt", { ticket: f, niveau: "simple", role: "chef" }); }
  faire(e, "passer");
  egal([e.pixFaits, e.tickets.F03.efforts.length, e.tokens], [6, 1, tokens - 6], "6 efforts faits, le 7e attend");
  while (!e.fini) faire(e, "passer");
  egal([e.cycle, Moteur.raison(e, "debloquer", { par: "ecole" })], [S.regles.cyclesPrets, "raison.rienADebloquer"], "la partie test s'arrête au dernier cycle prêt");
}

console.log("1 decies. Le cycle 4 : la démo pour les investisseurs (E3)");
S.regles.jeuCourt = null;   // GDD 1.18 : ces essais ne portent pas sur les vagues (voir « 1 decies bis »)
{
  // GDD 0.63. Le MVP est en ligne depuis le cycle 1 ; au cycle 3, F07 a un bug mineur (pas signalé), F09 un bug bloquant
  // dont le correctif est déjà en route, F13 un Pas fun (ce n'est pas un bug). On passe au cycle suivant.
  const live = (o) => ({ zone: "live", feedbacks: [], live: Object.assign({ bloquant: false, mineur: false, pasfun: false, publieAu: 1, defauts: [] }, o) });
  const correctif = (f, carte) => ({ id: f + "-c", f, correctif: true, station: "test", par: "pix", prompt: "simple", total: 1,
    efforts: [{ qui: "pix", carte, connue: true, verifiee: true, corrigee: false }], fun: null, feedbacks: [], entree: 4, boucles: 0 });
  // GDD 0.71 : les investisseurs veulent 11 fonctionnalités (12 avant la 0.76) ; « autres » : celles qui s'ajoutent aux 5 Must.
  const AUTRES = Object.keys(S.fonctionnalites).filter((f) => !S.regles.musts.includes(f));
  const partie = (cycle, bugs, autres) => {
    const e = Moteur.nouvellePartie(S, { graine: 4 });
    sansIncontournables(e);
    while (e.cycle < cycle - 1 || e.temps !== "review") faire(e, "passer");
    for (const f of S.regles.musts.concat(AUTRES.slice(0, autres === undefined ? 6 : autres))) e.fonct[f] = live({});
    if (bugs) {
      e.fonct.F07 = live({ mineur: true, defauts: [{ carte: "T18", type: "mineur" }] });
      e.fonct.F09 = live({ bloquant: true, defauts: [{ carte: "T16", type: "bloquant" }] });
      e.fonct.F09.signale = true;
      e.tickets["F09-c"] = correctif("F09", "T01");
      e.fonct.F13 = live({ pasfun: true });
    }
    e.note = 4; e.gamers = 250; e.versions = 2;
    const r = faire(e, "passer");
    // GDD 1.8 : le correctif de F09, resté au Test, revient d'abord au Backlog ; l'équipe le renvoie au Test.
    if (e.tickets["F09-c"]) {
      vrai(e.backlog[0] === "F09-c" && e.tickets["F09-c"].station === "backlog", "GDD 1.8 : le correctif pas publié revient en tête du Backlog");
      e.tickets["F09-c"].station = "test"; e.tickets["F09-c"].par = "test";
      e.backlog = e.backlog.filter((x) => x !== "F09-c");
    }
    return { e, r };
  };
  const { e, r } = partie(4, true);
  egal(e.evenement, "E3", "E3 tombe au cycle 4");
  {
    // GDD 1.20 (retour 153) : en entrant au Planning, ce qui est déjà codé part tout seul au Test.
    const p = JSON.parse(JSON.stringify(e));
    p.tickets["F09-c"].station = "backlog"; p.tickets["F09-c"].par = null; p.backlog.unshift("F09-c");
    p.aDecider = []; p.temps = "brief";
    const rp = faire(p, "passer");
    egal([p.temps, p.tickets["F09-c"].station, p.tickets["F09-c"].par, p.backlog.includes("F09-c")], ["planning", "test", "test", false],
      "GDD 1.20 : le correctif déjà codé part tout seul au Test au début du Planning");
    vrai(rp.effets.some((x) => x.type === "assigner" && x.ticket === "F09-c" && x.par === "test"), "GDD 1.20 : l'écran le voit partir");
    egal(p.tickets["F07-c"].station, "backlog", "GDD 1.20 : un ticket pas encore codé reste au Backlog");
  }
  egal(Moteur.regle(e, "pixCapacite"), 6, "GDD 0.88 : la mise à jour de E2 reste, PIX garde 6 efforts au cycle 4");
  egal(Moteur.regleAcquise(Object.assign({}, e, { cycle: 2 }), "pixCapacite"), 5, "avant le cycle 3, PIX a 5 efforts");
  egal(r.effets.filter((x) => x.type === "correctifVera").map((x) => [x.ticket, x.nouveau]).sort(), [["F07-c", true], ["F09-c", false]], "un ticket par bug en ligne, sauf s'il est déjà en route");
  egal([e.backlog, e.fonct.F07.signale, e.fonct.F13.signale || false], [["F07-c"], true, false], "F07 au Backlog ; le Pas fun de F13 n'intéresse pas Vera");
  egal(r.effets.filter((x) => x.type === "feedback").map((x) => x.pourquoi), ["communaute"], "cycle 4 : une carte Feedback de plus");
  // Les deux correctifs sont prêts, et bons : la démo se passe bien.
  const bons = JSON.parse(JSON.stringify(e));
  bons.backlog = []; bons.tickets["F07-c"] = correctif("F07", "T01"); bons.temps = "release"; bons.fileFeedback = [];
  const rb = faire(bons, "publier", { tickets: ["F07-c", "F09-c"] });
  const demo = (r) => r.effets.filter((x) => x.type === "demoVera").map((x) => [x.resultat, x.cause, x.n, x.delta, x.liste]);
  egal([bons.note, demo(rb)], [4.5, [["conquis", null, 11, 0.5, []]]], "11 fonctionnalités, aucun bug : +0,5 (le Pas fun de F13 ne compte pas)");
  egal(Moteur.contenuDemo(e), { n: 10, vise: 11, crashs: ["F09"] }, "au Brief, F09 plante : elle ne compte pas");
  // On ne répare que F09 : F07 reste en ligne avec son bug mineur ; les investisseurs sont convaincus (GDD 0.93 : +0,25).
  const un = JSON.parse(JSON.stringify(e));
  un.temps = "release"; un.fileFeedback = [];
  egal(demo(faire(un, "publier", { tickets: ["F09-c"] })), [["convaincus", null, 11, 0.25, ["F07"]]], "un bug mineur passe : +0,25");
  egal(un.note, 4.25, "un bug mineur en ligne : la démo rapporte quand même 0,25");
  // Rien de publié : le crash de F09 est encore là, et il n'y a que 10 fonctionnalités. Une seule baisse.
  const rien = JSON.parse(JSON.stringify(e));
  rien.temps = "release"; rien.fileFeedback = [];
  egal(demo(faire(rien, "publier", { tickets: [] })), [["decus", "crash", 10, -0.5, ["F09"]]], "un crash : les investisseurs sont déçus");
  egal(rien.note, 3.5, "un crash et pas assez de contenu : la démo ne coûte qu'une fois");
  // Un bug publié pendant le cycle compte aussi, en plus de son prix habituel.
  const raté = JSON.parse(JSON.stringify(e));
  raté.backlog = []; raté.tickets["F07-c"] = correctif("F07", "T18"); raté.temps = "release"; raté.fileFeedback = [];
  egal(demo(faire(raté, "publier", { tickets: ["F07-c", "F09-c"] }))[0].slice(0, 2), ["convaincus", null], "un bug mineur publié maintenant se voit aussi");
  egal(raté.note, 4, "4 − 0,25 (bug mineur publié) + 0,25 (démo réussie avec un bug mineur)");
  // Un correctif qui plante pendant ce cycle est un crash, même si l'ancien bug était mineur.
  const plante = JSON.parse(JSON.stringify(e));
  plante.backlog = []; plante.tickets["F07-c"] = correctif("F07", "T16"); plante.temps = "release"; plante.fileFeedback = [];
  egal(demo(faire(plante, "publier", { tickets: ["F07-c", "F09-c"] })), [["decus", "crash", 10, -0.5, ["F07"]]], "un correctif qui plante");
  // Un jeu propre, mais 10 fonctionnalités ; puis 11, mais sans MVP.
  const maigre = partie(4, false, 5).e;
  maigre.temps = "release"; maigre.fileFeedback = [];
  egal([demo(faire(maigre, "publier", { tickets: [] })), maigre.note], [[["decus", "contenu", 10, -0.5, []]], 3.5], "10 fonctionnalités : pas assez de contenu");
  const sansMvp = partie(4, false, 7).e;
  sansMvp.fonct.F07 = { zone: "idee", feedbacks: [], live: null }; sansMvp.temps = "release"; sansMvp.fileFeedback = [];
  egal(demo(faire(sansMvp, "publier", { tickets: [] }))[0].slice(0, 3), ["decus", "mvp", 11], "11 fonctionnalités sans MVP : raté");
  const c3 = partie(3, true);
  egal(Moteur.contenuDemo(c3.e), null, "au cycle 3 : pas d'objectif");
  egal(c3.r.effets.filter((x) => x.type === "correctifVera" || x.type === "feedback").length, 0, "au cycle 3 : ni démo, ni carte de plus");
  const propre = partie(4, false);
  egal(propre.r.effets.filter((x) => x.type === "correctifVera").length, 0, "sans bug en ligne, Vera ne renvoie rien");
}
{
  // Une partie avec licence qui s'était arrêtée au cycle 3 (le dernier prêt à l'époque) continue au cycle 4.
  const e = Moteur.nouvellePartie(S, { graine: 5, dernierCycle: S.regles.chapitreGratuit });
  while (!e.fini) faire(e, "passer");
  egal([Moteur.prolonger(e), e.fini], [false, true], "sans licence, le chapitre gratuit reste fini");
  faire(e, "debloquer", { par: "licence" });
  e.dernierCycle = 3;
  while (!e.fini) faire(e, "passer");
  egal([Moteur.prolonger(e), e.cycle, e.temps, e.fini, e.dernierCycle], [true, 3, "review", false, S.regles.cyclesPrets], "elle se rouvre à sa Review");
  faire(e, "passer");
  egal([e.cycle, e.temps, e.evenement], [4, "brief", "E3"], "et passe au cycle 4");
  egal(Moteur.prolonger(e), false, "rien à prolonger deux fois");
}

S.regles.jeuCourt = JEU_COURT;

console.log("1 decies bis. Sans les vagues, la démo et le direct sont trop courts (GDD 1.18)");
{
  const live = (o) => ({ zone: "live", feedbacks: [], live: Object.assign({ bloquant: false, mineur: false, pasfun: false, publieAu: 1, defauts: [] }, o) });
  const AUTRES = Object.keys(S.fonctionnalites).filter((f) => !S.regles.musts.includes(f) && f !== "F12");
  const partie = (cycle, vagues) => {
    const e = Moteur.nouvellePartie(S, { graine: 4 });
    sansIncontournables(e);
    while (e.cycle < cycle - 1 || e.temps !== "review") faire(e, "passer");
    for (const f of S.regles.musts.concat(AUTRES.slice(0, 5), vagues ? ["F12"] : [AUTRES[5]])) e.fonct[f] = live({});
    e.note = 5; e.gamers = 250; e.versions = 2;
    faire(e, "passer");
    e.tickets = {}; e.backlog = []; e.fileFeedback = [];
    while (e.temps !== "release") faire(e, "passer");
    return e;
  };
  for (const vagues of [true, false]) {
    const e = partie(4, vagues);
    vrai(Moteur.jeuCourt(e) === !vagues, "le jeu est court sans les vagues");
    const d = faire(e, "publier", { tickets: [] }).effets.find((x) => x.type === "demoVera");
    egal([d.resultat, d.courte, e.note], vagues ? ["conquis", 0, 5] : ["conquis", -0.25, 4.75], "démo de Vera à 5 étoiles, " + (vagues ? "avec" : "sans") + " les vagues");
    const z = partie(5, vagues);
    const st = faire(z, "publier", { tickets: [] }).effets.find((x) => x.type === "streameuse");
    egal([st.liste.map((x) => x.type), z.note], vagues ? [[], 5] : [["courte"], 4.75], "la streameuse, " + (vagues ? "avec" : "sans") + " les vagues : " + (vagues ? "5" : "« Déjà fini ? »"));
  }
}

console.log("1 undecies. Le cycle 5 : la Beta, les finitions et les réparations (GDD 0.74)");
S.regles.jeuCourt = null;   // GDD 1.18 : ces essais ne portent pas sur les vagues (voir « 1 decies bis »)
{
  const live = (x) => ({ zone: "live", feedbacks: [], live: Object.assign({ bloquant: false, mineur: false, pasfun: false, publieAu: 1, defauts: [] }, x) });
  const beta = (cycle) => {
    const e = Moteur.nouvellePartie(S, { graine: 4 });
    while (e.cycle < cycle - 1 || e.temps !== "review") faire(e, "passer");
    for (const f of S.regles.musts) { e.fonct[f] = live({}); e.idees = e.idees.filter((x) => x !== f); }
    e.fonct.F13 = live({ pasfun: true, defauts: [{ carte: "FN17", type: "pasfun" }] });
    e.fonct.F09 = live({ mineur: true, defauts: [{ carte: "T18", type: "mineur" }] });
    e.note = 3; e.gamers = 225; e.maxGamers = 250; e.paliers = 2; e.versions = 2;
    faire(e, "passer");
    e.tickets = {}; e.backlog = []; e.fileFeedback = [];
    return e;
  };
  const problemes = (e) => {
    e.fonct.F07 = live({ pasfun: true, defauts: [{ carte: "FN17", type: "pasfun" }] });
    e.fonct.F13 = live({});
    e.gamers = 225;
    return e;
  };
  egal(Moteur.raison(beta(4), "peaufiner", { f: "F07" }), "raison.peaufinerPlusTard", "au cycle 4, pas encore de finitions");
  egal(Moteur.raison(beta(3), "reparer", { f: "F13" }), "raison.reparerPlusTard", "au cycle 3, pas de réparation décidée par l'équipe");
  // GDD 0.94 : dès le cycle 4, l'équipe répare d'elle-même un problème en ligne.
  { const e4 = problemes(beta(4)); egal(Moteur.raison(e4, "reparer", { f: "F07" }), null, "au cycle 4, l'équipe peut réparer un Pas fun en ligne"); }
  const e = problemes(beta(5));
  egal([e.evenement, Moteur.regle(e, "malusBug")], ["E4", 1], "E4 tombe au cycle 5 : un bug publié coûte 1 de note");
  egal(Moteur.raison(e, "peaufiner", { f: "F09" }), "raison.pasFinition", "seulement les finitions pour la streameuse");
  egal(Moteur.raison(e, "reparer", { f: "F02" }), "raison.rienAReparer", "on ne répare que ce qui a un problème");
  for (const f of ["F07", "F06"]) faire(e, "peaufiner", { f });
  faire(e, "reparer", { f: "F09" });
  egal(e.backlog, ["F07-p", "F06-p", "F09-c"], "deux finitions et une réparation au Backlog");
  egal(Moteur.raison(e, "peaufiner", { f: "F07" }), "raison.dejaPeaufinee", "une seule fois par finition");
  egal(Moteur.raison(e, "reparer", { f: "F09" }), "raison.correctifEnRoute", "une seule réparation à la fois");
  faire(e, "versIdees", { ticket: "F09-c" });
  faire(e, "versIdees", { ticket: "F06-p" });
  egal([e.backlog.length, e.fonct.F09.zone, e.idees.includes("F09"), e.idees.includes("F06")], [1, "live", false, false], "elles se retirent ; F09 et F06 restent en ligne");
  faire(e, "peaufiner", { f: "F06" });
  faire(e, "reparer", { f: "F09" });
  for (const f of e.idees.slice(0, 2)) faire(e, "versBacklog", { f });
  e.fonct.F13.live.mineur = true;
  egal(Moteur.raison(e, "reparer", { f: "F13" }), "raison.backlogPlein", "les mêmes 5 places que les nouveautés");
  e.fonct.F13.live.mineur = false;
  faire(e, "passer");
  egal(Moteur.raison(e, "assigner", { ticket: "F07-p", par: "pix" }), "raison.pixPasPeaufiner", "PIX ne fait pas de finition");
  const T = ["F07-p", "F06-p", "F09-c"];
  for (const id of T) faire(e, "assigner", { ticket: id, par: "resp" });
  faire(e, "passer");
  e.hasard = 2;   // une graine où aucune correction ne laisse de bug (vérifié juste en dessous)
  const r = T.map((ticket) => faire(e, "coder", { ticket }).effets);
  egal(r.slice(0, 2).map((x) => x.find((y) => y.type === "peaufinee").defauts.map((d) => d.type)), [["pasfun"], []], "une finition répare au passage le problème caché");
  egal(r.flat().filter((x) => x.type === "rechute" || x.type === "carteFun").length, 0, "ni bug restant, ni carte Fun");
  faire(e, "passer"); faire(e, "passer");
  const pub = faire(e, "publier", { tickets: T }).effets;
  egal([e.gamers, e.note], [325, 3.5], "250 (le Pas fun est réparé) + 25 (le vaisseau s'incline) + 50 (les tirs) ; +0,25 par finition (GDD 0.93)");
  egal(pub.filter((x) => x.raison === "finitions").map((x) => [x.delta, x.liste]), [[0.5, ["F07", "F06"]]], "les finitions publiées ensemble : un seul effet");
  egal([e.fonct.F09.live.mineur, e.fonct.F07.live.pasfun, e.fonct.F06.live.peaufinee, !!e.fonct.F09.live.peaufinee], [false, false, true, false], "tout est réparé");
  faire(e, "passer");
  egal([e.fini, e.cycle], [true, 5], "la partie finit après le cycle 5");
  egal(Moteur.raison(e, "debloquer", { par: "licence" }), "raison.rienADebloquer", "rien de plus à débloquer");

  // Une seule finition : +25 gamers et +0,25 ; la streameuse trouve le Pas fun de F13 et le bug de F09 (−0,25 chacun).
  const u = beta(5);
  faire(u, "peaufiner", { f: "F07" }); faire(u, "passer"); faire(u, "assigner", { ticket: "F07-p", par: "resp" }); faire(u, "passer");
  u.hasard = 2; faire(u, "coder", { ticket: "F07-p" }); faire(u, "passer"); faire(u, "passer"); faire(u, "publier", { tickets: ["F07-p"] });
  egal([u.gamers, u.note], [250, 2.75], "une seule finition : 3 + 0,25 − 0,5 (deux défauts en ligne au festival)");

  // Une carte Feedback rejoint une finition, ou une réparation : elle ne se retire plus.
  const FB = (f) => S.cartes.feedback.find((x) => x.cible === f).id;
  const c = beta(5);
  faire(c, "reparer", { f: "F09" });
  c.fileFeedback = [FB("F09")];
  faire(c, "trier");
  egal([c.backlog, c.tickets["F09-c"].feedbacks.length], [["F09-c"], 1], "pas de second ticket pour F09");
  egal(Moteur.raison(c, "versIdees", { ticket: "F09-c" }), "raison.correctifReste", "il reste au Backlog");
  // Un correctif déjà en route n'empêche pas la finition : le tir réglé (FB03) et le vaisseau qui s'incline.
  const d = beta(5);
  d.fileFeedback = [FB("F07")];
  faire(d, "trier");
  faire(d, "peaufiner", { f: "F07" });
  egal(d.backlog, ["F07-c", "F07-p"], "le correctif et la finition, deux tickets");
  d.fonct.F02.live.bloquant = true;
  egal(Moteur.raison(d, "peaufiner", { f: "F06" }), "raison.peaufinerSansMvp", "d'abord le MVP");
  // GDD 1.7 (retour 128) : l'interrupteur est celui de la fonctionnalité. Off sur le correctif de F17, en ligne avec un
  // bug mineur : F17 s'éteint ; la streameuse ne voit plus ce bug, les gamers ne la voient plus ; le correctif reste au Test.
  const eteinte = (off) => {
    const g = beta(5);
    g.temps = "release";
    g.fonct.F17 = live({ mineur: true, defauts: [{ carte: "T20", type: "mineur" }] });
    g.tickets["F17-c"] = { id: "F17-c", f: "F17", correctif: true, station: "test", par: "pix", total: 1, efforts: [{ qui: "pix", carte: "T18", connue: true }], feedbacks: [], entree: 5, boucles: 0 };
    g.tickets["F09-c"] = { id: "F09-c", f: "F09", correctif: true, station: "test", par: "pix", total: 1, efforts: [{ qui: "pix", carte: "T18", connue: true }], feedbacks: [], entree: 5, boucles: 0 };
    egal(Moteur.raison(g, "publier", { tickets: [], eteindre: ["F09-c"] }), "raison.pasEteignable", "un Must ne s'éteint pas");
    faire(g, "publier", { tickets: ["F09-c"], eteindre: off ? ["F17-c"] : [] });
    return g;
  };
  const avec = eteinte(false), sans = eteinte(true);
  egal([sans.fonct.F17.zone, sans.fonct.F17.live.eteinte, Moteur.allumee(sans, "F17"), sans.tickets["F17-c"].station], ["live", true, false, "test"], "F17 éteinte, son correctif attend au Test");
  egal(sans.note - avec.note, 0.25, "la streameuse ne compte plus le bug de F17");
  egal(avec.gamers - sans.gamers, Moteur.etoilesLive(avec, "F17") * S.regles.gamersParEtoile, "F17 n'attire plus de gamers");
  egal(Moteur.enLigne(sans).includes("F17"), false, "ni dans la build, ni au festival");
  sans.temps = "release"; sans.fini = false;
  faire(sans, "publier", { tickets: ["F17-c"] });
  egal(sans.fonct.F17.live.eteinte, false, "son correctif publié la rallume");

  // Un bug mineur publié au festival coûte 0,5 (le double) ; puis la streameuse compte les défauts en ligne (GDD 0.93).
  const b = beta(5);
  b.temps = "release";
  b.tickets["F07-c"] = { id: "F07-c", f: "F07", correctif: true, station: "test", par: "resp", total: 1, efforts: [{ qui: "humain", carte: "T18", connue: true }], feedbacks: [], entree: 5, boucles: 0 };
  faire(b, "publier", { tickets: ["F07-c"] });
  egal(b.note, 1.75, "3 − 0,5 (bug mineur publié) − 0,75 (F07, F09 et F13 ont un défaut en ligne)");
  // GDD 0.93 : la note 5 se mérite. Un jeu sans défaut en ligne garde ses 5 étoiles ; un seul Pas fun : 4,75.
  for (const [defaut, attendu] of [[null, 5], ["pasfun", 4.75], ["bloquant", 4.5]]) {
    const z = beta(5);
    z.fonct.F13 = live({}); z.fonct.F09 = live({});
    if (defaut) z.fonct.F18 = live({ [defaut]: true, defauts: [{ carte: "T16", type: defaut }] });   // pas un Must : le MVP tient
    z.note = 5; z.temps = "release";
    const fx = faire(z, "publier", { tickets: [] }).effets.find((x) => x.type === "streameuse");
    egal([z.note, fx.liste.length], [attendu, defaut ? 1 : 0], "la streameuse et la note 5 : " + (defaut || "aucun défaut"));
  }
}

S.regles.jeuCourt = JEU_COURT;

console.log("2. Le MVP cassé, puis réparé");
{
  const e = Moteur.nouvellePartie(S, { graine: 2 });
  // Cycle 1 : 4 Must seulement (F13 manque) : 0 gamer.
  dessus(e, "pix", ["T01"]);
  dessus(e, "fun", ["FN01", "FN02", "FN03", "FN04", "FN05", "FN06"]);
  for (const f of ["F02", "F07", "F09", "F06"]) faire(e, "versBacklog", { f });
  faire(e, "passer");
  faire(e, "assigner", { ticket: "F09", par: "pix" });
  faire(e, "prompt", { ticket: "F09", niveau: "simple", role: "chef" });
  for (const f of ["F02", "F07", "F06"]) faire(e, "assigner", { ticket: f, par: "resp" });
  faire(e, "passer");
  faire(e, "coder", { ticket: "F02" });
  faire(e, "coder", { ticket: "F07" });
  faire(e, "coder", { ticket: "F06" });
  faire(e, "passer"); faire(e, "passer");
  faire(e, "publier", { tickets: ["F02", "F07", "F09", "F06"] });
  egal([e.gamers, e.score, e.fileFeedback.length], [0, 0, 0], "sans MVP : 0 gamer, 0 point, aucun feedback");
  // Cycle 2 : E1 n'apporte rien (pas de gamers). F13 par PIX, avec un bug bloquant forcé.
  dessus(e, "pix", ["T17", "T01"]);
  faire(e, "passer");
  egal(e.fileFeedback.length, 0, "E1 sans gamers : pas de feedback");
  faire(e, "versBacklog", { f: "F13" });
  faire(e, "passer");
  faire(e, "assigner", { ticket: "F13", par: "pix" });
  faire(e, "prompt", { ticket: "F13", niveau: "simple", role: "chef" });
  faire(e, "passer"); faire(e, "passer"); faire(e, "passer");
  faire(e, "publier", { tickets: ["F13"] });            // publié sans vérifier : les gamers trouvent le bug
  egal(e.gamers, 0, "bug bloquant sur un Must publié : MVP cassé, 0 gamer");
  egal(e.note, 1, "−0,5 de note pour le bug publié : 1,5 → 1");
  vrai(e.tickets["F13-c"], "le bug bloquant renvoie un ticket correctif");
  // Cycle 3 : le correctif (par le designer, responsable de F13).
  dessus(e, "humain", ["H01"]);
  faire(e, "passer"); faire(e, "passer");
  faire(e, "assigner", { ticket: "F13-c", par: "resp" });
  faire(e, "passer");
  faire(e, "coder", { ticket: "F13-c" });
  egal(e.tickets["F13-c"].fun, null, "un correctif n'a pas de carte Fun");
  faire(e, "passer"); faire(e, "passer");
  faire(e, "publier", { tickets: ["F13-c"] });
  vrai(Moteur.mvp(e), "le correctif publié répare le MVP");
  egal(e.gamers, 250, "250 gamers");
}

// ------------------------------------------------------------------ 3. sauvegarde et reprise
console.log("3. Sauvegarde et reprise");
{
  const a = Moteur.nouvellePartie(S, { graine: 7 });
  const b = JSON.parse(JSON.stringify(a));
  const joueur = joueurAuHasard(99);
  const joueur2 = joueurAuHasard(99);
  joueur(a); joueur2(b);
  egal(a.journal, b.journal, "deux parties de même graine, mêmes choix : même journal");
  const c = Moteur.nouvellePartie(S, { graine: 8 });
  const j = joueurAuHasard(5);
  for (let i = 0; i < 40; i++) j.unPas(c);
  const copie = JSON.parse(JSON.stringify(c));
  const j1 = joueurAuHasard(6), j2 = joueurAuHasard(6);
  j1(c); j2(copie);
  egal(c.historique, copie.historique, "une partie reprise depuis sa sauvegarde finit pareil");
}

// Un petit générateur de nombres au hasard, avec une graine (le même que celui du moteur).
function generateur(graine) {
  let a = graine | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------ 4. des parties au hasard
// Un joueur au hasard : à chaque pas, il essaie une action tirée parmi toutes celles qu'on peut imaginer,
// et passe parfois au temps suivant (ou laisse sonner le chrono).
function joueurAuHasard(graine) {
  const r = generateur(graine);
  const choisir = (l) => l[Math.floor(r() * l.length)];
  function candidates(e) {
    const c = [];
    const ids = Object.keys(e.tickets);
    for (const f of e.idees) c.push(["versBacklog", { f }]);
    if (e.cycle === 5) for (const f of Object.keys(e.fonct)) if (e.fonct[f].zone === "live") c.push([r() < 0.5 ? "peaufiner" : "reparer", { f }]);
    if (e.cycle === 4) for (const f of Object.keys(e.fonct)) if (e.fonct[f].zone === "live") c.push(["reparer", { f }]);
    for (const id of e.backlog) {
      c.push(["versIdees", { ticket: id }]);
      c.push(["assigner", { ticket: id, par: r() < 0.45 ? "pix" : r() < 0.9 ? "resp" : "test" }]);
      c.push(["ordonner", { ticket: id, place: Math.floor(r() * 5) }]);
    }
    for (const id of ids) {
      c.push(["prompt", { ticket: id, niveau: r() < 0.4 ? "fiche" : r() < 0.7 ? "simple" : "detaille", role: r() < 0.6 ? "chef" : "designer", floues: r() < 0.5 ? [] : [1] }]);
      if (r() < 0.2) c.push(["desassigner", { ticket: id }]);
      if (r() < 0.1) c.push(["annulerPrompt", { ticket: id }]);
      c.push(["coder", { ticket: id }]);
      c.push(["corriger", r() < 0.5 ? { ticket: id } : { ticket: id, par: "pix" }]);
      for (let i = 0; i < 3; i++) {
        c.push(["scanner", { ticket: id, effort: i }]);
        c.push(["codeReview", { ticket: id, effort: i }]);
      }
    }
    c.push(["trier", {}]);
    for (const id of e.aDecider) c.push(["decider", { carte: id, choix: r() < 0.5 ? "idees" : "panier" }]);
    c.push(["testVersion", {}]);
    if (e.temps === "release") c.push(["publier", { tickets: ids.filter((id) => e.tickets[id].station === "test" && r() < 0.8) }]);
    return c;
  }
  function unPas(e) {
    if (e.fini) return false;
    if (r() < 0.12) Moteur.agir(e, r() < 0.05 ? "sonnerie" : "passer");
    else { const [n, a] = choisir(candidates(e)); Moteur.agir(e, n, a); }
    return true;
  }
  const jouer = (e) => { let n = 0; while (unPas(e) && n++ < 5000); };
  jouer.unPas = unPas;
  return jouer;
}

console.log("3 bis. Les fiches de specs (GDD 1.0)");
{
  const R = S.regles;
  for (const f in S.fiches) {
    for (const l of ["fr", "en"]) {
      const cles = ["titre", "contexte", "intention"].concat(...S.fiches[f].specs.map((s, i) => [i + ".q", i + ".claire", i + ".floue", i + ".question"]));
      for (const c of cles) vrai(S.textes[l]["jeu.fiche." + f + "." + c], `texte ${l} de la fiche ${f} : ${c}`);
    }
    if (S.fiches[f].agent === "arty") { vrai(S.regles.arty.visuels[f] && Moteur.aFiche(null, { f: S.regles.arty.visuels[f], visuel: f }), `la fiche « ${f} » est une commande à ARTY`); continue; }
    const e = Moteur.nouvellePartie(S, { graine: 5 });
    if (S.fiches[f].si) {
      vrai(!Moteur.aFiche(e, { f }), `${f} : pas de fiche tant que ${S.fiches[f].si} n'est pas en ligne`);
      e.fonct[f].zone = "idee"; e.idees.push(f);
      faire(e, "versBacklog", { f }); faire(e, "passer"); faire(e, "assigner", { ticket: f, par: "pix" });
      const essayer = (niveau) => Moteur.raison(e, "prompt", { ticket: f, niveau, role: "chef", floues: [] });
      egal([essayer("fiche"), essayer("detaille")], ["raison.pasDeFiche", null], `${f} sans ${S.fiches[f].si} : un prompt simple ou des specs détaillées`);
      e.fonct[S.fiches[f].si].zone = "live";
      egal([essayer("fiche"), essayer("detaille")], [null, "raison.ficheRemplace"], `${f} avec ${S.fiches[f].si} : la fiche`);
      e.fonct[S.fiches[f].si].zone = "live";
    }
    vrai(Moteur.aFiche(e, { f }) && !Moteur.aFiche(e, { f, correctif: true }), `${f} a une fiche, pas son correctif`);
  }
  // Au Planning du cycle 1, F06, F13 et F09 chez PIX ; les deux premières cartes de sa pioche : un crash, puis un OK.
  // floues : les lignes corrigées de la fiche de F06 ; null : un prompt simple. par : « resp » pour la coder à la main.
  const partie = (floues, par) => {
    const e = Moteur.nouvellePartie(S, { graine: 5 });
    dessus(e, "pix", ["T16", "T01", "T02", "T03", "T04", "T05"]);
    for (const f of ["F06", "F13", "F09", "F02", "F07"]) faire(e, "versBacklog", { f });
    faire(e, "passer");
    for (const f of ["F06", "F13", "F09"]) faire(e, "assigner", { ticket: f, par: f === "F06" ? par || "pix" : "pix" });
    if (!par) faire(e, "prompt", floues ? { ticket: "F06", niveau: "fiche", role: "designer", floues } : { ticket: "F06", niveau: "simple", role: "designer" });
    return e;
  };
  egal(Moteur.resultat("T16"), "bloquant", "T16 est bien un crash");

  const claire = partie([]);
  egal(claire.heures.designer, R.heuresParCycle[1] - 1, "la fiche coûte une heure à celui qui l'écrit");
  egal(Moteur.raison(claire, "prompt", { ticket: "F13", niveau: "fiche", role: "chef", floues: [] }), "raison.pasDeFiche", "une seule fiche par cycle");
  egal(Moteur.raison(claire, "prompt", { ticket: "F13", niveau: "simple", role: "chef" }), null, "les autres tickets gardent leur prompt simple");
  // GDD 1.6 : la fiche du cycle prise, une grosse fonctionnalité qui a une fiche retrouve ses specs détaillées.
  egal(Moteur.raison(claire, "prompt", { ticket: "F09", niveau: "detaille", role: "chef" }), null, "F09 (2 efforts), fiche déjà prise : specs détaillées possibles");
  egal(Moteur.raison(claire, "prompt", { ticket: "F13", niveau: "detaille", role: "chef" }), "raison.specsDetailleesPetit", "F13 (1 effort) : toujours pas de specs détaillées");
  egal(Moteur.heures(claire, 1).heuresSpecs, 1, "le débrief compte l'heure de la fiche");
  faire(claire, "passer");
  egal(Moteur.resultat(claire.tickets.F06.efforts[0].carte), "ok", "claire du premier coup : deux cartes, on garde la meilleure");

  const floue = partie([0, 2]);
  egal(Moteur.raison(floue, "prompt", { ticket: "F13", niveau: "fiche", role: "chef", floues: [] }), "raison.pasDeFiche", "une fiche corrigée compte aussi");
  egal(floue.heures.designer, R.heuresParCycle[1] - 1, "corriger une ligne ne coûte rien de plus");
  faire(floue, "passer");
  egal(floue.tickets.F06.efforts[0].carte, "T16", "des lignes corrigées : une seule carte, comme d'habitude");
  const neuve = partie(null);
  egal(Moteur.raison(neuve, "prompt", { ticket: "F13", niveau: "fiche", role: "chef", floues: [7] }), "raison.choixInconnu", "une ligne qui n'existe pas");
  egal(Moteur.raison(neuve, "prompt", { ticket: "F13", niveau: "fiche", role: "chef" }), "raison.choixInconnu", "la fiche dit toujours ses lignes corrigées");

  // Les zones de collision : F06 codée par PIX avec sa fiche règle FB01 et FB02 d'avance ; sinon rien ne change.
  const publier = (e) => {
    if (e.tickets.F06.par === "resp") faire(e, "coder", { ticket: "F06" });
    faire(e, "passer");
    e.tickets.F06.efforts.forEach((x) => { if (x.carte) x.carte = "T01"; });
    faire(e, "passer");
    faire(e, "publier", { tickets: ["F06"] });
    return e;
  };
  const dansLeJeu = (e) => ["FB01", "FB02"].filter((c) => e.pioches.feedback.includes(c) || e.fileFeedback.includes(c)).length;
  egal([publier(claire).fonct.F06.live.reglees, dansLeJeu(claire)], [["FB01", "FB02"], 0], "fiche claire : les bonnes zones, FB01 et FB02 ne sortiront pas");
  egal([publier(floue).fonct.F06.live.reglees, dansLeJeu(floue)], [["FB01", "FB02"], 0], "fiche corrigée : les bonnes zones aussi");
  faire(neuve, "passer");
  egal([publier(neuve).fonct.F06.live.reglees, dansLeJeu(neuve)], [undefined, 2], "sans la fiche : rien ne change");
  const main = partie([], "resp");
  faire(main, "passer");
  egal([publier(main).fonct.F06.live.reglees, dansLeJeu(main)], [undefined, 2], "codée par un développeur : rien ne change");
  // La carte attendait déjà au tri : elle est écartée, sans ticket correctif.
  faire(claire, "passer");
  claire.fileFeedback = ["FB01"];
  faire(claire, "trier");
  // Une nouvelle fiche au cycle 2 (GDD 1.1).
  if (claire.fonct.F03.zone === "idee") faire(claire, "versBacklog", { f: "F03" });
  faire(claire, "passer");
  faire(claire, "assigner", { ticket: "F03", par: "pix" });
  egal(Moteur.raison(claire, "prompt", { ticket: "F03", niveau: "detaille", role: "chef" }), "raison.ficheRemplace", "F03 : la fiche remplace les specs détaillées");
  faire(claire, "prompt", { ticket: "F03", niveau: "fiche", role: "chef", floues: [] });
  egal([claire.cycle, claire.tickets.F03.ficheClaire], [2, true], "une fiche au cycle 1, une autre au cycle 2");
  vrai(!claire.tickets["F06-c"] && claire.ecartes.includes("FB01"), "FB01 au tri après la fiche : déjà réglée, pas de correctif");
}

console.log("4. 2 000 parties au hasard");
{
  let parties = 0, maxScore = 0, avecMvp = 0;
  for (let g = 0; g < 2000; g++) {
    const e = Moteur.nouvellePartie(S, { graine: 1000 + g });
    const j = joueurAuHasard(g + 1);
    let ok = true, n = 0;
    while (j.unPas(e) && n++ < 5000) {
      const h = Object.values(e.heures);
      // GDD 0.59 : aux cycles 1 et 2, jamais deux problèmes sur une fonctionnalité, même cachés.
      if (e.cycle <= 2 && Object.values(e.tickets).some((t) => t.efforts.map((x) => x.carte).concat(t.fun ? t.fun.carte : null)
        .filter((x) => x && !["ok", "fun"].includes(Moteur.resultat(x))).length > 1)) { ok = false; console.log(`  ✗ partie ${g} : deux problèmes sur un ticket au cycle ${e.cycle}`); break; }
      if (h.some((v) => v < 0) || e.tokens < 0 || e.note < 1 || e.note > 5 || e.backlog.length > 9) {
        ok = false;
        console.log(`  ✗ partie ${g} : règle cassée`, e.heures, e.tokens, e.note, e.backlog.length);
        break;
      }
    }
    verifs++;
    if (!ok || !e.fini) { echecs++; if (ok) console.log(`  ✗ partie ${g} pas finie`); continue; }
    parties++;
    maxScore = Math.max(maxScore, e.score);
    if (e.historique.some((h) => h.mvp)) avecMvp++;
    vrai(((e.pasFunTires || {})[1] || 0) <= 1, `partie ${g} : un seul Pas fun au plus au cycle 1`);
    // Le score affiché est toujours gamers × note, et les gamers suivent les étoiles publiées.
    egal(e.score, Math.round(e.gamers * e.note), `partie ${g} : score = gamers × note`);
    egal(e.gamers, Moteur.gamersSiPublie(e), `partie ${g} : gamers recalculés`);
  }
  console.log(`  ${parties} parties finies ; ${avecMvp} ont atteint le MVP ; meilleur score au hasard : ${maxScore}`);
}

// ------------------------------------------------------------------ 5. une équipe raisonnable
// Elle joue comme « l'équipe experte » du simulateur : les Must d'abord, PIX vérifié par SCAN, feedback trié,
// les bugs corrigés. Les chiffres ne sont pas ceux du simulateur au point près (ses équipes se trompent parfois,
// et il répare un défaut publié pour 1 heure, sans ticket), mais ils doivent rester du même ordre.
const versions10 = { tests: 0, longs: 0, parCycle: {} };   // GDD 0.60 : les versions de 10 fonctionnalités ou plus
// beta : ce qu'elle fait au cycle 5 (étude v23) : "ajouter", "strict" (elle peaufine, rien de neuf) ou "ecoute"
// (elle peaufine, et livre seulement ce que les gamers ont demandé).
function equipeRaisonnable(e, beta) {
  const R = S.regles, F = S.fonctionnalites;
  const agir = (n, a) => Moteur.agir(e, n, a).ok;
  const valeur = (f) => F[f].etoiles / F[f].efforts;
  while (!e.fini) {
    const tickets = () => Object.values(e.tickets);
    if (e.temps === "brief") {
      while (e.fileFeedback.length && e.heures.chef > 1 && agir("trier"));
      // GDD 0.86 : une idée pas prévue dans le jeu va au panier (4 efforts pour +25 gamers : savoir dire non).
      for (const id of e.aDecider.slice()) agir("decider", { carte: id, choix: "panier" });
      const idees = e.idees.slice().sort((a, b) => (R.musts.includes(b) - R.musts.includes(a)) || valeur(b) - valeur(a));
      const gel = e.cycle === 5 && Moteur.mvp(e) && beta && beta !== "ajouter";
      if (gel) {
        if (beta === "ecoute") for (const f of idees) if (e.fonct[f].feedbacks.length) agir("versBacklog", { f });
        const enLigne = Object.keys(e.fonct).filter((f) => e.fonct[f].zone === "live");
        const probleme = (f) => (e.fonct[f].live.mineur || e.fonct[f].live.pasfun ? 1 : 0);
        const places = { designer: 2, programmeur: 2 };   // pas plus que ce que chacun peut coder (4 heures)
        for (const t of tickets()) if (t.station !== "test") places[F[t.f].resp] -= t.par === "pix" ? 0 : 1;
        for (const f of R.peaufiner.finitions) if (places[F[f].resp] > 0 && agir("peaufiner", { f })) places[F[f].resp]--;
        for (const f of enLigne.filter(probleme)) if (places[F[f].resp] > 0 && agir("reparer", { f })) places[F[f].resp]--;
        if (beta === "finir") for (const f of idees) if (places[F[f].resp] >= F[f].efforts && agir("versBacklog", { f })) places[F[f].resp] -= F[f].efforts;
      } else for (const f of idees) if (e.backlog.length < R.backlogPlaces) agir("versBacklog", { f });
    } else if (e.temps === "planning") {
      let pix = tickets().filter((t) => t.par === "pix").reduce((n, t) => n + t.total - t.efforts.length, 0);
      const heures = { designer: e.heures.designer, programmeur: e.heures.programmeur - 1 };   // il garde 1 heure pour la code review
      // Les gros tickets d'abord : chaque humain prend ce qu'il peut coder, PIX fait le reste.
      // GDD 1.8 : ce qui revient au Backlog déjà codé retourne au Test.
      for (const id of e.backlog.slice()) if (Moteur.fini(e.tickets[id])) agir("assigner", { ticket: id, par: "test" });
      for (const id of e.backlog.slice().sort((a, b) => e.tickets[b].total - e.tickets[a].total)) {
        const t = e.tickets[id], resp = F[t.f].resp, reste = t.total - t.efforts.length;
        if (heures[resp] >= 2 * reste) {
          agir("assigner", { ticket: id, par: "resp" }); heures[resp] -= 2 * reste;
        } else if (!t.correctif && pix + reste <= R.pixCapacite && e.tokens - reste >= 4 && e.heures.chef >= 1) {
          agir("assigner", { ticket: id, par: "pix" }); agir("prompt", { ticket: id, niveau: "simple", role: "chef" }); pix += reste;
        }
      }
    } else if (e.temps === "build") {
      for (const t of tickets()) while (t.par === "resp" && e.heures[F[t.f].resp] >= (F[t.f].resp === "programmeur" ? 3 : 2) && agir("coder", { ticket: t.id }));
    } else if (e.temps === "test") {
      for (const t of tickets()) t.efforts.forEach((x, i) => agir("scanner", { ticket: t.id, effort: i }) || agir("codeReview", { ticket: t.id, effort: i }));
      const grande = Moteur.tailleVersion(e) >= 10, avant = e.heures.designer;
      if (agir("testVersion")) { versions10.tests++; versions10.longs += grande; vrai(avant - e.heures.designer === (grande ? 2 : 1), "1 heure, ou 2 dès 10 fonctionnalités"); }
      if (grande) versions10.parCycle[e.cycle] = (versions10.parCycle[e.cycle] || 0) + 1;
      for (const t of tickets()) while (agir("corriger", { ticket: t.id, par: "pix" }) || agir("corriger", { ticket: t.id }));
    } else if (e.temps === "release") {
      const prets = tickets().filter((t) => t.station === "test" && !Moteur.problemesConnus(t).some((p) => p.type === "bloquant"));
      agir("publier", { tickets: prets.map((t) => t.id) });
      continue;
    }
    agir("passer");
  }
  return e;
}

console.log("5. Une équipe raisonnable, 1 000 parties de 5 cycles");
{
  const scores = [], c1 = [];
  let tirees = 0, corrections = 0, restes = 0;
  for (let g = 0; g < 1000; g++) {
    const e = equipeRaisonnable(Moteur.nouvellePartie(S, { graine: 5000 + g }));
    scores.push(e.score);
    c1.push(e.historique[0].score);
    // GDD 0.46 : les cartes Surprise (FB25 à FB27) parlent d'une version précédente : jamais avant
    // une 2e version publiée (jamais à la Review du MVP).
    let versions = 0, dernier = 0;
    for (const j of e.journal) {
      if (j.a === "corriger" && j.c >= 3 && j.probleme !== "pasfun") corrections++;
      if (j.a === "rechute") { restes++; if (j.c < 3) { echecs++; console.log(`  ✗ partie ${g} : un bug après correction au cycle ${j.c}`); } }
      if (j.a === "publier" && j.c !== dernier) { versions++; dernier = j.c; }
      if (j.a === "feedback" && ["FB25", "FB26", "FB27"].includes(j.carte)) { tirees++; if (versions < 2) { echecs++; console.log(`  ✗ partie ${g} : ${j.carte} tirée à la version ${versions}`); } }
    }
  }
  verifs++;
  console.log(`  tests de la version : ${versions10.tests}, dont ${versions10.longs} à 2 heures ; versions de 10 fonctionnalités ou plus au Test, par cycle : ${JSON.stringify(versions10.parCycle)}`);
  console.log(`  cartes Surprise tirées : ${tirees}, toutes après la 2e version`);
  console.log(`  dès le cycle 3 : ${corrections} bugs corrigés au Test, ${restes} corrections (tickets correctifs compris) ont laissé un bug mineur`);
  scores.sort((a, b) => a - b);
  const moyenne = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  console.log(`  score moyen ${moyenne} (10 % pires ${scores[100]}, médiane ${scores[500]}, 10 % meilleurs ${scores[900]}) ; ` +
              `simulateur (GDD 0.55), équipe experte : 3 131`);
  // GDD 0.40 : au cycle 1, un bug bloquant sur un Must peut maintenant priver l'équipe du MVP.
  const mvpC1 = c1.filter((s) => s > 0).length;
  console.log(`  MVP au cycle 1 : ${mvpC1 / 10} % des parties`);
  vrai(mvpC1 >= 850, "l'équipe raisonnable atteint presque toujours le MVP au cycle 1");
  vrai(moyenne > 1500 && moyenne < 5000, "un score moyen du même ordre que le simulateur");
}

console.log("6. La Beta : ajouter ou finir le jeu, 1 000 parties identiques jusqu'au cycle 4 (étude v23)");
{
  const moyenne = {};
  for (const beta of ["ajouter", "strict", "ecoute", "finir"]) {
    let s = 0, gamers = 0, note = 0, c4 = 0;
    for (let g = 0; g < 1000; g++) {
      const e = equipeRaisonnable(Moteur.nouvellePartie(S, { graine: 9000 + g }), beta);
      s += e.score; gamers += e.gamers; note += e.note; c4 += e.historique[3].score;
    }
    moyenne[beta] = s / 1000;
    console.log(`  ${beta} : score ${Math.round(s / 1000)}, ${Math.round(gamers / 1000)} gamers, note ${(note / 1000).toFixed(2)} (fin du cycle 4 : ${Math.round(c4 / 1000)})`);
  }
  vrai(moyenne.ecoute > moyenne.ajouter, "finir le jeu et écouter rapporte plus que tout ajouter");
}

// 6 bis. Les cartes incontournables (GDD 0.66).
console.log("6 bis. Le tir continu (FB03), les aliens des côtés (FB05), les vagues (FB04), le score (FB07) et les explosions (FB18) sont toujours signalés, 300 parties");
{
  let parties = 0, fb5 = 0;
  for (let g = 0; g < 300; g++) {
    const e = equipeRaisonnable(Moteur.nouvellePartie(S, { graine: 70000 + g }));
    const premier = e.historique.find((x) => x.gamers > 0);
    const sortie = (id) => e.journal.find((l) => l.a === "feedback" && l.carte === id);
    if (!premier || premier.cycle > 1) continue;
    parties++;
    vrai(sortie("FB03") && sortie("FB03").c === 1, "FB03 sort à la première Review avec des gamers");
    if (sortie("FB05")) fb5++;
    vrai(sortie("FB05") && sortie("FB05").c <= 3, "FB05 sort au plus tard au début du cycle 3");
    // GDD 0.84 : une seule grille, puis « Gagné ! » : les gamers réclament des vagues, au plus tard au début du cycle 3.
    vrai(sortie("FB04") && sortie("FB04").c <= 3, "FB04 sort au plus tard au début du cycle 3");
    // GDD 0.85 : le score (FB07) et les explosions (FB18), que les équipes ne voyaient presque jamais.
    vrai(sortie("FB07") && sortie("FB07").c <= 3, "FB07 (le score) sort au plus tard au début du cycle 3");
    vrai(sortie("FB18") && sortie("FB18").c <= 4, "FB18 (les explosions) sort au plus tard au début du cycle 4");
    // GDD 0.89 : la victoire sans récompense (FB11, F16), qui ne sortait que dans 1 partie sur 5.
    vrai(sortie("FB11") && sortie("FB11").c <= 4, "FB11 (la récompense) sort au plus tard au début du cycle 4");
    // GDD 0.89 : les heures du débrief (avant le code, le code, après le code) sont des nombres positifs.
    const ch = Moteur.debrief(e).chiffres;
    vrai([ch.heuresSpecs, ch.heuresCode, ch.heuresVerif].every((n) => Number.isFinite(n) && n >= 0) && ch.heuresSpecs > 0, "le débrief compte les heures de specs, de code et de vérification");
    // GDD 0.99 : les heures des mini débriefs, cycle par cycle, font bien celles du débrief final.
    const parCycle = [1, 2, 3, 4, 5].map((c) => Moteur.heures(e, c));
    ["heuresSpecs", "heuresCode", "heuresVerif", "codePix"].forEach((k) =>
      egal(parCycle.reduce((n, x) => n + x[k], 0), ch[k], "les mini débriefs comptent toutes les heures (" + k + ")"));
    // Retour 124 : un point par cycle, gardé dans le journal ; une case, ou « rien » ; l'enjeu du cycle a son texte.
    e.historique.forEach((x) => {
      const p = Moteur.point(e, x.cycle);
      vrai(p && ["specs", "code", "verif", "rien"].includes(p.coince), "le point du cycle " + x.cycle);
      if (p && p.enjeu.cle === "vera" && p.enjeu.resultat === "decus") for (const lg of ["fr", "en"]) vrai(S.textes[lg]["jeu.mini.enjeu.vera.decus." + p.enjeu.cause], "la cause de la démo ratée a son texte");
    });
    // GDD 0.98 : la phrase du débrief ne contredit jamais les heures affichées.
    const autour = ch.heuresSpecs + ch.heuresVerif;
    egal(Moteur.debrief(e).bilanHeures, ch.heuresCode > autour ? "main" : autour > ch.heuresCode && ch.codePix ? "ia" : null, "la phrase du débrief suit les heures");
  }
  console.log(`  ${parties} parties avec un MVP au cycle 1 ; FB05 sortie dans ${fb5}`);
}

// 6 ter. La soirée du Nebulous Festival (GDD 0.77) : le verdict suit les seuils, et chaque équipe a au moins un prix.
console.log("6 ter. La soirée du festival : le verdict et les prix, 300 parties");
{
  const partie = (gamers, note) => {
    const e = Moteur.nouvellePartie(S, { graine: 1 });
    for (const f of S.regles.musts) Object.assign(e.fonct[f], { zone: "live", live: { bloquant: false, mineur: false, pasfun: false } });
    return Object.assign(e, { gamers, note });
  };
  const verdict = (g, n) => Moteur.festival(partie(g, n)).resultat;
  egal(verdict(500, 4), "selection", "500 gamers et 4 de note : la sélection officielle");
  egal(verdict(475, 5), "presente", "moins de 500 gamers : présenté, même avec une très bonne note");
  egal(verdict(500, 3.5), "coeur", "500 gamers et 3,5 de note : le coup de cœur du public");
  egal(verdict(900, 2.5), "presente", "une note sous 3 : présenté");
  const sansMvp = partie(0, 1);
  sansMvp.fonct[S.regles.musts[0]].live.bloquant = true;
  egal(Moteur.festival(sansMvp).resultat, "essai", "un Must qui plante : pas de jeu jouable le soir du festival");
  egal(Moteur.festival(sansMvp).prix.join(), S.regles.festival.prixDeRepli, "… mais un prix quand même");
  const connus = S.regles.festival.prix.map((p) => p.id).concat(S.regles.festival.prixDeRepli);
  for (const l of ["fr", "en"]) {
    for (const p of connus) vrai(S.textes[l][`jeu.festival.prix.${p}.titre`] && S.textes[l][`jeu.festival.prix.${p}.texte`], `le prix ${p} a ses textes (${l})`);
    for (const r of S.regles.festival.resultats) vrai(S.textes[l][`jeu.festival.resultat.${r.id}.titre`] && S.textes[l][`jeu.festival.resultat.${r.id}.texte`], `le résultat ${r.id} a ses textes (${l})`);
  }
  const compte = {};
  for (let g = 0; g < 300; g++) {
    const e = equipeRaisonnable(Moteur.nouvellePartie(S, { graine: 80000 + g })), avant = JSON.stringify(e);
    const f = Moteur.festival(e);
    compte[f.resultat] = (compte[f.resultat] || 0) + 1;
    vrai(f.prix.length >= 1 && f.prix.length <= S.regles.festival.prixMax && new Set(f.prix).size === f.prix.length, "un ou deux prix, différents");
    vrai(JSON.stringify(e) === avant, "le verdict ne change rien à la partie");
  }
  console.log("  " + JSON.stringify(compte));
}

console.log("6 quater. Le débrief : les chiffres et le film, 300 parties");
{
  let deuxFaits = 0;
  for (let g = 0; g < 300; g++) {
    const e = equipeRaisonnable(Moteur.nouvellePartie(S, { graine: 90000 + g })), avant = JSON.stringify(e);
    const d = Moteur.debrief(e), J = (a) => e.journal.filter((l) => l.a === a);
    vrai(JSON.stringify(e) === avant, "le débrief ne change rien à la partie");
    egal(d.film.length, e.historique.length, "une ligne par cycle");
    d.film.forEach((l, i) => {
      vrai(l.faits.length >= 1 && l.faits.length <= S.regles.debrief.faitsParCycle, "un ou deux faits par cycle");
      if (l.faits.length > 1) deuxFaits++;
      for (const f of l.faits) {
        const h = e.historique[i];
        if (f.cle !== "festival") for (const lg of ["fr", "en"]) vrai(S.textes[lg]["jeu.debrief.fait." + f.cle], `le fait ${f.cle} a son texte (${lg})`);
        if (f.cle === "mvp") vrai(h.mvp && !e.historique.slice(0, i).some((x) => x.mvp) && f.gamers === h.gamers, "le MVP : le premier cycle où il est en ligne");
        if (f.cle === "crash") vrai(J("publier").some((p) => p.c === l.cycle && p.bloquant && p.f === f.f), "un crash vraiment publié ce cycle-là");
        if (f.cle === "progression") egal(f.n, Math.max(...e.historique.slice(1).map((x, k) => (e.historique[k].mvp || e.historique.slice(0, k).some((y) => y.mvp) ? x.gamers - e.historique[k].gamers : 0))), "la plus forte progression");
      }
    });
    const c = d.chiffres;
    vrai(Object.values(c).every((n) => Number.isFinite(n) && n >= 0), "des chiffres partout");
    // Ce que les gamers ont trouvé, l'équipe ne l'avait pas vu : jamais plus que ce qui a été publié avec un problème.
    vrai(c.problemesGamers <= J("publier").reduce((n, l) => n + l.bugs + (l.pasfun ? 1 : 0), 0), "les gamers ne trouvent que des problèmes publiés");
  }
  vrai(deuxFaits > 0, "certains cycles rappellent deux faits");
}

console.log("6 quinquies. Le panier : une idée pas prévue, aux Idées ou au panier (GDD 0.86)");
{
  const PANIER = S.cartes.feedback.filter((c) => c.cible === "panier");
  egal(PANIER.map((c) => c.id).sort(), ["FB06", "FB13", "FB20", "FB23"], "4 cartes vont au panier ou aux Idées");
  // Aucune n'est tirée avant le cycle 3, et les idées pas prévues ne comptent pas tant qu'elles restent dehors.
  for (let g = 0; g < 300; g++) {
    const e = equipeRaisonnable(Moteur.nouvellePartie(S, { graine: 9000 + g }));
    for (const j of e.journal) if (j.a === "feedback" && PANIER.some((c) => c.id === j.carte)) vrai(j.c >= 3, `partie ${g} : ${j.carte} pas avant le cycle 3`);
    egal(Moteur.nbFonctionnalites(e), Object.keys(S.fonctionnalites).length - 3, `partie ${g} : 3 idées pas prévues restées dehors`);
    vrai(["F22", "F23", "F24"].every((f) => e.fonct[f].zone === "horsjeu"), `partie ${g} : jamais révélées`);
  }
  // Une partie au Brief du cycle 3, avec FB13 et FB23 à trier.
  const e = Moteur.nouvellePartie(S, { graine: 3 });
  e.cycle = 3; e.temps = "brief"; e.heures.chef = 4;
  e.fileFeedback = ["FB13", "FB23", "FB20"];
  const tri = faire(e, "trier").effets.filter((x) => x.type === "tri");
  egal(tri.map((x) => x.issue), ["aDecider", "panier"], "FB13 attend le choix de l'équipe, FB23 va au panier (Vera)");
  vrai(tri[1].vera, "c'est Vera qui refuse le classement en ligne");
  egal(e.panier, ["FB23"], "FB23 au panier");
  egal(Moteur.raison(e, "passer"), "raison.aDecider", "on ne quitte pas le Brief sans décider");
  faire(e, "decider", { carte: "FB13", choix: "idees" });
  vrai(e.idees.includes("F22") && e.fonct.F22.zone === "idee", "F22 entre dans les Idées");
  egal(e.fonct.F22.feedbacks, ["FB13"], "sa carte attend : publiée, la note montera");
  egal(Moteur.nbFonctionnalites(e), Object.keys(S.fonctionnalites).length - 2, "F22 compte désormais dans le jeu");
  egal(Moteur.raison(e, "passer"), null, "le Brief peut finir");
  faire(e, "trier");
  faire(e, "decider", { carte: "FB20", choix: "panier" });
  egal(e.panier, ["FB23", "FB20"], "FB20 au panier");
  vrai(e.fonct.F23.zone === "horsjeu", "F23 reste dehors");
  egal(Moteur.raison(e, "decider", { carte: "FB20", choix: "idees" }), "raison.rienADecider", "un choix, une seule fois");
  egal(Moteur.debrief(e).chiffres.panier, 2, "le débrief compte le panier");
  for (const f of ["F22", "F23", "F24"]) for (const k of ["f.", "carte.phrase.bloquant.", "carte.phrase.mineur.", "carte.phrase.pasfun."])
    for (const lg of ["fr", "en"]) vrai(S.textes[lg][k + f], `${k}${f} (${lg})`);
}

// 6 sexies. GDD 1.14 (retour 136) : un ticket déjà commencé, renvoyé aux Idées, garde son travail et le retrouve.
console.log("6 sexies. Un ticket commencé, renvoyé aux Idées, garde son travail");
{
  const e = Moteur.nouvellePartie(S, { graine: 7 });
  faire(e, "versBacklog", { f: "F09" });              // le Brief du cycle 1 : l'idée F09 va au Backlog
  faire(e, "passer");                                   // → Planning
  faire(e, "assigner", { ticket: "F09", par: "pix" });
  faire(e, "prompt", { ticket: "F09", niveau: "simple", role: "chef", floues: [] });
  const avant = JSON.stringify(e.tickets.F09.prompt);
  // On revient au Brief d'un cycle suivant pour retirer le ticket, sans le coder.
  e.tickets.F09.station = "backlog"; e.tickets.F09.par = null; e.temps = "brief";
  if (!e.backlog.includes("F09")) e.backlog.unshift("F09");
  faire(e, "versIdees", { ticket: "F09" });
  vrai(!e.tickets.F09 && e.fonct.F09.zone === "idee" && e.fonct.F09.travail, "aux Idées, le travail est gardé à part");
  faire(e, "versBacklog", { f: "F09" });
  vrai(e.tickets.F09 && JSON.stringify(e.tickets.F09.prompt) === avant && !e.fonct.F09.travail, "remis au Backlog, il retrouve son prompt");
  egal(e.tickets.F09.station, "backlog", "il attend au Backlog");
}

// 7. Chaque carte Feedback a son dessin : sans lui, la carte montrait un écran noir (retour du 12 déc. 2026).
require(path.join(__dirname, "../js/schemas-feedback.js"));
S.cartes.feedback.forEach((c) => vrai(window.SchemasFeedback.ids.includes(c.id), `la carte ${c.id} a son dessin`));

console.log(echecs ? `\n${echecs} échec(s) sur ${verifs} vérifications.` : `\nTout est bon : ${verifs} vérifications.`);
process.exit(echecs ? 1 : 0);
