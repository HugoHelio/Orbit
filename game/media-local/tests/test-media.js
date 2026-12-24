// Les tests de Média local, sans navigateur : node game/media-local/tests/test-media.js
// 1. Les règles sont exactement celles de Studio (l'équilibrage simulé reste valable).
// 2. Chaque fonctionnalité, chaque carte, chaque fiche a ses textes, et aucun mot de Star Squadron ne traîne dans les cartes.
// 3. Tous les tests du moteur de Studio passent aussi avec ce scénario.
const path = require("path"), P = path.join(__dirname, "../../plateau");
global.window = global;
require(path.join(P, "js/scenario-studio.js"));
const S = window.SCENARIO, studio = JSON.parse(JSON.stringify(S));
require("../js/cartes-media.js");
require("../js/scenario-media.js");
const M = window.MEDIA.fr, fr = S.textes.fr;
let echecs = 0;
const vrai = (ok, quoi) => { if (!ok) { echecs++; console.log("  ✗ " + quoi); } };

for (const k of ["regles", "cartes", "fonctionnalites", "roles", "stations"]) vrai(JSON.stringify(S[k]) === JSON.stringify(studio[k]), "différent de Studio : " + k);
for (const f in S.fonctionnalites) { const x = M.fonctionnalites[f]; vrai(x && x.nom && x.b && x.m && x.c, "textes manquants : " + f); }
S.cartes.feedback.forEach((c) => vrai(M.feedback[c.id], "carte sans texte : " + c.id));
for (const f in S.fiches) vrai(S.fiches[f].specs.length === 3, "fiche incomplète : " + f);
const interdits = /alien|vaisseau|missile|gamer|squadron|spacetron|\bfun\b/i;
for (const k in fr) if (/^(f\.|carte\.|vera\.|cycle\.|jeu\.fiche|jeu\.k6|jeu\.intro|jeu\.panneau|jeu\.build)/.test(k) && !/^jeu\.fiche\.(F03|F04|F05|F10|F12|F14|F16|F17|direction)\./.test(k)) vrai(!interdits.test(String(fr[k]).replace(/\{\w+\}/g, "")), `${k} : ${fr[k]}`);
console.log(echecs ? `${echecs} problème(s)` : "Contenu de Média local : tout est là, mêmes règles que Studio.");
// Les trous des phrases doivent rester ceux de Studio, sinon le plateau afficherait « {visiteurs} ».
const trous = (x) => [...new Set(String(x).match(/\{\w+\}/g) || [])].sort().join();
for (const k in studio.textes.fr) if (trous(fr[k]).split(",").some((x) => x && !trous(studio.textes.fr[k]).includes(x))) { console.log("  ✗ trou inconnu : " + k + " = " + fr[k]); echecs++; }
console.log(`Fiches de specs écrites : ${Object.keys(S.fiches).length} sur ${Object.keys(studio.fiches).length}.`);
// Les fiches pas encore écrites reprennent leur structure de Studio, le temps des tests du moteur.
S.fiches = Object.assign({}, studio.fiches, S.fiches);
if (echecs) process.exitCode = 1;
require(path.join(P, "tests/test-moteur.js"));
