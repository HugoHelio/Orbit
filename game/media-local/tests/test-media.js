// Les tests de Média local, sans navigateur : node game/media-local/tests/test-media.js
// 1. Les règles sont exactement celles de Studio (l'équilibrage simulé reste valable).
// 2. Chaque fonctionnalité, chaque carte, chaque fiche a ses textes, et aucun mot de Star Squadron ne traîne dans les cartes.
// 3. Tous les tests du moteur de Studio passent aussi avec ce scénario.
const path = require("path"), P = path.join(__dirname, "../../plateau");
global.window = global;
require(path.join(P, "js/scenario-studio.js"));
const S = window.SCENARIO, studio = JSON.parse(JSON.stringify(S));
require("../js/cartes-media.js");
require("../js/cartes-media-en.js");
require("../js/scenario-media-en.js");
require("../js/scenario-media.js");
const M = window.MEDIA.fr, fr = S.textes.fr;
let echecs = 0;
const vrai = (ok, quoi) => { if (!ok) { echecs++; console.log("  ✗ " + quoi); } };

for (const k of ["regles", "cartes", "fonctionnalites", "roles", "stations"]) vrai(JSON.stringify(S[k]) === JSON.stringify(studio[k]), "différent de Studio : " + k);
for (const f in S.fonctionnalites) { const x = M.fonctionnalites[f]; vrai(x && x.nom && x.b && x.m && x.c, "textes manquants : " + f); }
S.cartes.feedback.forEach((c) => vrai(M.feedback[c.id], "carte sans texte : " + c.id));
for (const f in S.fiches) vrai(S.fiches[f].specs.length === 3, "fiche incomplète : " + f);
const interdits = /alien|vaisseau|missile|gamer|squadron|spacetron|nebulous|galaxie|vitrines|fleuve|investisseur|\bfun\b/i;
for (const k in fr) if (/^(f\.|carte\.|vera\.|cycle\.|jeu\.(?!epilogue|titre)|versions\.|glo\.|tableau\.)/.test(k)) vrai(!interdits.test(String(fr[k]).replace(/\{\w+\}/g, "")), `${k} : ${fr[k]}`);
vrai(Object.keys(S.fiches).join() === Object.keys(studio.fiches).join(), "il manque une fiche");
console.log(echecs ? `${echecs} problème(s)` : "Contenu de Média local : tout est là, mêmes règles que Studio.");
// Les trous des phrases doivent rester ceux de Studio, sinon le plateau afficherait « {visiteurs} ».
const trous = (x) => [...new Set(String(x).match(/\{\w+\}/g) || [])].sort().join();
for (const k in studio.textes.fr) if (trous(fr[k]).split(",").some((x) => x && !trous(studio.textes.fr[k]).includes(x))) { console.log("  ✗ trou inconnu : " + k + " = " + fr[k]); echecs++; }
console.log(`Fiches de specs écrites : ${Object.keys(S.fiches).length} sur ${Object.keys(studio.fiches).length}.`);

// L'anglais : la même structure que le français, partout, et aucun mot de Studio ni de français oublié.
const EN = window.MEDIA.en, en = S.textes.en, forme = (x) => (Array.isArray(x) ? x.map(forme) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, forme(x[k])])) : typeof x);
const pareil = (a, b, quoi) => vrai(JSON.stringify(forme(a)) === JSON.stringify(forme(b)), "structure différente en anglais : " + quoi);
for (const k of ["fonctionnalites", "feedback", "fiches", "vera", "evenements", "cycles"]) pareil(M[k], EN[k], k);
for (const k in EN.textes) vrai(k in fr, "phrase anglaise sans jumelle : " + k);
const interditsEN = /alien|spaceship|\bships? banks|missile|gamer|squadron|spacetron|nebulous|galaxy|investor|publisher|\bfun\b|festival/i, francais = /[«»]|\b(le|les|une|des|votre|vous|est|pour|avec|dans)\b/;
for (const k in en) if (/^(f\.|carte\.|vera\.|cycle\.|versions\.|glo\.|tableau\.|jeu\.(?!epilogue|titre))/.test(k)) {
  const x = String(en[k]).replace(/\{\w+\}/g, "");
  vrai(!interditsEN.test(x) && (k === "carte.phrase.mineur.F23" || !francais.test(x)), `anglais, ${k} : ${en[k]}`);
  if (trous(en[k]).split(",").some((y) => y && !trous(studio.textes.en[k] || studio.textes.fr[k] || fr[k]).includes(y))) vrai(false, `anglais, trou inconnu : ${k} = ${en[k]}`);
}
global.location = { search: "" };
for (const f of ["donnees", "organisateurs", "donnees-en"]) require("../site/" + f + ".js");
for (const k in window.VILLE.fr) if (!["t", "secrets", "missions", "envies"].includes(k)) pareil(window.VILLE.fr[k], window.VILLE.en[k], "VILLE." + k);
for (const k of ["t", "secrets"]) pareil(window.VILLE.fr[k], window.VILLE.en[k], "VILLE." + k);
window.VILLE.fr.missions.forEach((x, i) => pareil(x, window.VILLE.en.missions[i], "demande " + x.id));
for (const k in window.VILLE.fr.t) vrai(trous([window.VILLE.fr.t[k]].flat().join()) === trous([window.VILLE.en.t[k]].flat().join()) || k === "lettreMineur", "trous différents : " + k);
for (const k in window.ORGANISATEURS.fr) vrai(window.ORGANISATEURS.en[k], "organisateur sans anglais : " + k);
console.log(echecs ? `${echecs} problème(s)` : "L'anglais : tout est là.");
if (echecs) process.exitCode = 1;
require(path.join(P, "tests/test-moteur.js"));
