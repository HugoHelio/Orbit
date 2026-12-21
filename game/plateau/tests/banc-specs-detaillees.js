// Étude v50 (GDD 1.6, retour 125) : une fois la fiche du cycle prise, une grosse fonctionnalité qui a une fiche
// retrouve ses specs détaillées (2 heures). Mêmes équipes que le banc du mini débrief : jamais de specs détaillées (false),
// seulement sur les fonctionnalités sans fiche (« sansFiche », ce que permettait la règle d'avant), sur toutes (true).
//   node game/plateau/tests/banc-specs-detaillees.js [parties par profil]

const path = require("path");
const { equipe, PROFILS, generateur, vider } = require(path.join(__dirname, "banc-mini-debrief.js"));
const Moteur = require(path.join(__dirname, "../js/moteur.js"));
const S = window.SCENARIO;
const N = +process.argv[2] || 1000;

for (const nom of ["experte (IA, fiche, vérifie)", "IA à fond, fiches floues", "trop ambitieuse"]) {
  const ligne = [];
  for (const detaille of [false, "sansFiche", true]) {
    let score = 0, note = 0, gamers = 0, mvp1 = 0, specs = 0, heuresSpecs = 0, crashs = 0;
    for (let g = 0; g < N; g++) {
      vider();
      const e = Moteur.nouvellePartie(S, { graine: 60000 + g });
      equipe(e, Object.assign({}, PROFILS[nom], { detaille }), generateur(g * 7 + 1));
      score += e.score; note += e.note; gamers += e.gamers;
      if (e.historique[0] && e.historique[0].mvp) mvp1++;
      specs += e.journal.filter((l) => l.a === "prompt" && l.niveau === "detaille").length;
      heuresSpecs += Moteur.heures(e).heuresSpecs;
      crashs += e.journal.filter((l) => l.a === "publier" && l.bloquant).length;
    }
    ligne.push({ detaille, score: Math.round(score / N), note: (note / N).toFixed(2), gamers: Math.round(gamers / N),
                 mvpCycle1: Math.round((100 * mvp1) / N) + " %", specsDetaillees: (specs / N).toFixed(1),
                 heuresSpecs: (heuresSpecs / N).toFixed(1), crashsPublies: (crashs / N).toFixed(2) });
  }
  console.log("\n" + nom);
  console.table(ligne);
}
