// Banc d'essai de la charge des rôles (retour 134) : Sam est-il le goulot en fin de partie, et Max a-t-il encore du travail ?
// Avec le vrai moteur et les équipes du banc du mini débrief, on relève, cycle par cycle et rôle par rôle :
// les heures dépensées par activité, les heures restées inutilisées, et ce qui a manqué faute d'heures.
//   node game/plateau/tests/banc-charge-roles.js [parties par profil]

const path = require("path");
const { equipe, PROFILS, generateur, vider } = require(path.join(__dirname, "banc-mini-debrief.js"));
const Moteur = require(path.join(__dirname, "../js/moteur.js"));
const S = window.SCENARIO, F = S.fonctionnalites;
// Variante : RESP="F14:programmeur,F18:programmeur" change le responsable de fonctionnalités, pour comparer.
(process.env.RESP || "").split(",").filter(Boolean).forEach((x) => { const [f, r] = x.split(":"); F[f].resp = r; });
const N = +process.argv[2] || 300;
const ROLES = ["chef", "designer", "programmeur"];
const NOMS = { chef: "Nora", designer: "Sam", programmeur: "Max" };

// Chaque action réussie : les heures qu'elle a prises à chaque rôle, rangées par activité.
const ACTIVITE = { trier: "tri", prompt: "prompt", coder: "code", corriger: "corriger", codeReview: "review",
  testVersion: "testFun", choisirVisuel: "retoucheArty", reparer: "autre" };
const agirVrai = Moteur.agir;
let releve = null;
Moteur.agir = function (e, nom, a) {
  const avant = Object.fromEntries(ROLES.map((r) => [r, e.heures[r]])), c = e.cycle, temps = e.temps;
  // À la fin du cycle (la Release qui passe), les heures restées dans la poche de chacun.
  if (nom === "passer" && temps === "review" && releve) ROLES.forEach((r) => (releve.reste[c][r] += e.heures[r]));
  // Au Test : un problème connu sur un ticket, que son responsable ne peut plus corriger faute d'heure, alors que Max en a.
  if (nom === "passer" && temps === "test" && releve) {
    for (const t of Object.values(e.tickets)) {
      if (t.station !== "test" || t.visuel) continue;
      const pb = Moteur.problemesConnus(t);
      if (!pb.length) continue;
      const resp = F[t.f].resp;
      releve.problemesLaisses[c][resp]++;
      if (resp === "designer" && e.heures.designer < 1 && e.heures.programmeur >= 1) releve.samSecMaxLibre[c]++;
    }
    const nonTeste = Object.values(e.tickets).some((t) => t.station === "test" && t.fun && !t.fun.connue);
    if (nonTeste) releve.funPasTeste[c]++;
  }
  const r = agirVrai.call(Moteur, e, nom, a);
  // Aux cycles 4 et 5 : le travail engagé (efforts des tickets assignés), selon le responsable de la fonctionnalité.
  if (r.ok && releve && nom === "assigner" && c >= 4) {
    const t = e.tickets[a.ticket];
    if (t && !t.visuel && F[t.f]) {
      const k = F[t.f].resp + (t.correctif ? ".correctif" : "") + "." + (a.par === "pix" ? "pix" : "main");
      releve.engage[k] = (releve.engage[k] || 0) + t.total;
      if (!t.correctif) releve.quoi[t.f] = (releve.quoi[t.f] || 0) + 1;
    }
  }
  if (r.ok && releve) {
    const act = ACTIVITE[nom] || "autre";
    ROLES.forEach((ro) => {
      const d = avant[ro] - e.heures[ro];
      if (d > 0) { const x = releve.heures[c][ro]; x[act] = (x[act] || 0) + d; }
    });
  }
  return r;
};

function nouveauReleve() {
  const parCycle = (f) => Object.fromEntries([1, 2, 3, 4, 5].map((c) => [c, f()]));
  return {
    heures: parCycle(() => Object.fromEntries(ROLES.map((r) => [r, {}]))),
    reste: parCycle(() => Object.fromEntries(ROLES.map((r) => [r, 0]))),
    problemesLaisses: parCycle(() => Object.fromEntries(ROLES.map((r) => [r, 0]))),
    samSecMaxLibre: parCycle(() => 0), funPasTeste: parCycle(() => 0), engage: {}, quoi: {}
  };
}

const profils = (process.argv[3] ? [process.argv[3]] : ["experte (IA, fiche, vérifie)", "IA à fond, fiches floues", "garde le code pour elle"]);
for (const nom of profils) {
  const total = nouveauReleve();
  const ideesC4 = { designer: 0, programmeur: 0 }, livrees = { designer: 0, programmeur: 0 };
  let score = 0, note = 0, note5 = 0, defauts = 0;
  for (let g = 0; g < N; g++) {
    vider();
    releve = nouveauReleve();
    const e = Moteur.nouvellePartie(S, { graine: 70000 + g });
    // Ce qui reste à faire au début du cycle 4 : les idées et le Backlog, par responsable.
    const passer = Moteur.agir;
    let vu4 = false;
    Moteur.agir = function (et, n, a) {
      if (!vu4 && et.cycle === 4 && et.temps === "brief") {
        vu4 = true;
        Object.keys(et.fonct).forEach((f) => { if (F[f] && !F[f].horsJeu && ["idee", "backlog"].includes(et.fonct[f].zone)) ideesC4[F[f].resp]++; });
      }
      return passer.call(Moteur, et, n, a);
    };
    equipe(e, PROFILS[nom], generateur(g * 7 + 1));
    Moteur.agir = passer;
    Object.keys(e.fonct).forEach((f) => { if (F[f] && e.fonct[f].zone === "live") livrees[F[f].resp]++; });
    score += e.score; note += e.note; if (e.note >= 5) note5++;
    Object.keys(e.fonct).forEach((f) => { const l = e.fonct[f].live; if (e.fonct[f].zone === "live" && l && (l.mineur || l.pasfun || l.bloquant)) defauts++; });
    for (const c of [1, 2, 3, 4, 5]) {
      ROLES.forEach((r) => {
        for (const k in releve.heures[c][r]) total.heures[c][r][k] = (total.heures[c][r][k] || 0) + releve.heures[c][r][k];
        total.reste[c][r] += releve.reste[c][r];
        total.problemesLaisses[c][r] += releve.problemesLaisses[c][r];
      });
      total.samSecMaxLibre[c] += releve.samSecMaxLibre[c];
      if (c === 5) {
        for (const k in releve.engage) total.engage[k] = (total.engage[k] || 0) + releve.engage[k];
        for (const k in releve.quoi) total.quoi[k] = (total.quoi[k] || 0) + releve.quoi[k];
      }
      total.funPasTeste[c] += releve.funPasTeste[c];
    }
  }
  releve = null;
  console.log(`\n=== ${nom} (${N} parties) : heures moyennes par cycle ===`);
  for (const c of [1, 2, 3, 4, 5]) {
    const lignes = ROLES.map((r) => {
      const x = total.heures[c][r], acts = Object.keys(x).map((k) => `${k} ${(x[k] / N).toFixed(1)}`).join(", ");
      return `${NOMS[r].padEnd(5)} reste ${(total.reste[c][r] / N).toFixed(1)} h | ${acts}`;
    });
    console.log(`cycle ${c}`);
    lignes.forEach((l) => console.log("   " + l));
    console.log(`   problèmes connus laissés au Test : Sam ${(total.problemesLaisses[c].designer / N).toFixed(2)}, Max ${(total.problemesLaisses[c].programmeur / N).toFixed(2)}`
      + ` | dont Sam sans heure et Max libre : ${(total.samSecMaxLibre[c] / N).toFixed(2)} | fun pas testé : ${Math.round(100 * total.funPasTeste[c] / N)} %`);
  }
  console.log("efforts engagés aux cycles 4 et 5 (par partie), selon le responsable : " + Object.keys(total.engage).sort().map((k) => `${k} ${(total.engage[k] / N).toFixed(1)}`).join(", "));
  console.log("fonctionnalités nouvelles lancées aux cycles 4 et 5 (% des parties) : " + Object.keys(total.quoi).sort().map((f) => `${f} (${F[f].resp === "designer" ? "Sam" : "Max"}) ${Math.round(100 * total.quoi[f] / N)}`).join(", "));
  console.log(`idées restantes au début du cycle 4 : à Sam ${(ideesC4.designer / N).toFixed(1)}, à Max ${(ideesC4.programmeur / N).toFixed(1)}`);
  console.log(`score ${Math.round(score / N)}, note ${(note / N).toFixed(2)}, note 5 : ${Math.round(100 * note5 / N)} %, défauts en ligne à la fin ${(defauts / N).toFixed(2)}`);
  console.log(`en ligne en fin de partie : de Sam ${(livrees.designer / N).toFixed(1)}, de Max ${(livrees.programmeur / N).toFixed(1)}`);
}
