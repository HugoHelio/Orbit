// Banc d'essai du mini débrief (retour 124, étude v49) : « Ce cycle, où le travail a-t-il coincé ? »
// Avec le vrai moteur, des équipes de profils différents jouent des parties entières. À chaque Review, on relève
// les faits de chaque case (avant le code, le code, après le code), on calcule la tension de chaque case,
// et on compte quelle case ressort, cycle par cycle et profil par profil.
//   node game/plateau/tests/banc-mini-debrief.js [parties par profil]

const path = require("path");
global.window = global;
require(path.join(__dirname, "../js/scenario-studio.js"));
const Moteur = require(path.join(__dirname, "../js/moteur.js"));
const S = window.SCENARIO, R = S.regles, F = S.fonctionnalites;
const N = +process.argv[2] || 300;

function generateur(graine) {
  let a = graine | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Le calcul est celui du jeu (Moteur.point, réglages dans regles.miniDebrief) : le banc et l'écran ne divergent jamais.
const CASE = { specs: "avant", code: "code", verif: "apres", rien: "rien" };
function tension(x) { return { case_: CASE[x.coince] }; }

// ---------------------------------------------------------------- les profils d'équipe
// o.ia : part du travail confiée à PIX (0 : tout à la main ; 1 : PIX d'abord) ; o.fiche : écrit la fiche quand il y en a une ;
// o.floue : chance qu'une ligne de la fiche soit floue ; o.oubli : chance d'oublier le prompt d'un ticket de PIX ;
// o.verif : vérifie (SCAN, code review, test de la version) ; o.corrige : corrige ce qu'elle trouve ;
// o.backlog : remplit le Backlog jusqu'à ce nombre ; o.publieTout : publie même un crash connu.
function equipe(e, o, r) {
  const agir = (n, a) => Moteur.agir(e, n, a).ok;
  const valeur = (f) => F[f].etoiles / F[f].efforts;
  let pas = 0;
  while (!e.fini && pas++ < 400) {
    const tickets = () => Object.values(e.tickets);
    if (e.temps === "brief") {
      while (e.fileFeedback.length && e.heures.chef > 1 && agir("trier"));
      for (const id of e.aDecider.slice()) agir("decider", { carte: id, choix: "panier" });
      if (e.cycle >= 4) for (const f of Object.keys(e.fonct)) if (e.fonct[f].zone === "live" && (e.fonct[f].live.mineur || e.fonct[f].live.pasfun) && r() < 0.5) agir("reparer", { f });
      const idees = e.idees.slice().sort((a, b) => (R.musts.includes(b) - R.musts.includes(a)) || valeur(b) - valeur(a));
      for (const f of idees) if (e.backlog.length < Math.min(o.backlog, R.backlogPlaces)) agir("versBacklog", { f });
    } else if (e.temps === "planning") {
      let pix = Moteur.pixCharge(e);
      const cap = e.cycle >= 3 ? 6 : R.pixCapacite;
      const heures = { designer: e.heures.designer - (o.verif ? 1 : 0), programmeur: e.heures.programmeur - (o.verif ? 1 : 0) };
      let ficheFaite = false;
      for (const id of e.backlog.slice().sort((a, b) => e.tickets[b].total - e.tickets[a].total)) {
        const t = e.tickets[id], resp = F[t.f] ? F[t.f].resp : "programmeur", reste = t.total;
        const versPix = !t.correctif && pix + reste <= cap && e.tokens - reste >= 3 && r() < o.ia;
        if (!versPix && (o.mainTrop || heures[resp] >= 2 * reste)) { agir("assigner", { ticket: id, par: "resp" }); heures[resp] -= 2 * reste; }
        else if (!t.correctif && pix + reste <= cap + (o.surcharge || 0) && e.tokens - reste >= 3) {
          agir("assigner", { ticket: id, par: "pix" }); pix += reste;
        } else if (heures[resp] >= 2) { agir("assigner", { ticket: id, par: "resp" }); heures[resp] -= 2 * reste; }
      }
      // Les prompts, dans l'ordre de la file de PIX : la fiche si elle existe, sinon un prompt simple.
      for (const id of e.filePix.slice()) {
        const t = e.tickets[id];
        if (t.prompt || r() < o.oubli) continue;
        // Qui écrit : Nora d'abord, puis le responsable s'il le peut (étude v51), puis Sam.
        const resp = t.visuel ? "designer" : F[t.f].resp;
        const role = e.heures.chef >= 1 ? "chef" : !Moteur.raison(e, "prompt", { ticket: id, niveau: "simple", role: resp }) ? resp : "designer";
        if (o.fiche && !ficheFaite && Moteur.aFiche(e, t)) {
          const n = S.fiches[t.visuel || t.f].specs.length, floues = [];
          for (let i = 0; i < n; i++) if (r() < o.floue) floues.push(i);
          if (agir("prompt", { ticket: id, niveau: "fiche", role, floues })) { ficheFaite = true; continue; }
        }
        // o.detaille (étude v50) : des specs détaillées pour une grosse fonctionnalité, si Nora ou Sam a 2 heures.
        // « sansFiche » : seulement sur une fonctionnalité qui n'a pas de fiche (la règle d'avant la 1.6).
        if (o.detaille && t.total >= R.specsDetailleesDes && !(o.detaille === "sansFiche" && Moteur.aFiche(e, t)) && (agir("prompt", { ticket: id, niveau: "detaille", role: "chef" }) || agir("prompt", { ticket: id, niveau: "detaille", role: "designer" }))) continue;
        agir("prompt", { ticket: id, niveau: "simple", role }) || agir("prompt", { ticket: id, niveau: "simple", role: "designer" }) || agir("prompt", { ticket: id, niveau: "simple", role: resp });
      }
    } else if (e.temps === "build") {
      for (const t of tickets()) while (t.par === "resp" && agir("coder", { ticket: t.id }));
    } else if (e.temps === "test") {
      if (o.verif) {
        for (const t of tickets()) t.efforts.forEach((x, i) => agir("scanner", { ticket: t.id, effort: i }) || agir("codeReview", { ticket: t.id, effort: i }));
        agir("testVersion");
        if (o.corrige) for (const t of tickets()) while (agir("corriger", { ticket: t.id, par: "pix" }) || agir("corriger", { ticket: t.id }));
      }
    } else if (e.temps === "release") {
      const prets = tickets().filter((t) => t.station === "test" && Moteur.fini(t)
        && (o.publieTout || !Moteur.problemesConnus(t).some((p) => p.type === "bloquant")));
      const c = e.cycle;
      if (!agir("publier", { tickets: prets.map((t) => t.id) })) agir("publier", { tickets: [] });
      releves.push(Moteur.point(e, c));
      continue;
    }
    if (!agir("passer")) {
      // Le jeu refuse d'avancer (une étape sans action) : on laisse sonner le chrono.
      if (!agir("sonnerie")) break;
    }
  }
  return e;
}

const PROFILS = {
  "experte (IA, fiche, vérifie)": { ia: 0.7, fiche: true, floue: 0.15, oubli: 0, verif: true, corrige: true, backlog: 9 },
  "IA à fond, fiches floues":     { ia: 1, fiche: true, floue: 0.5, oubli: 0, verif: true, corrige: true, backlog: 9 },
  "pressée (IA, ne vérifie pas)": { ia: 1, fiche: false, floue: 0, oubli: 0, verif: false, corrige: false, backlog: 9, publieTout: true },
  "oublie des prompts":           { ia: 1, fiche: true, floue: 0.3, oubli: 0.35, verif: true, corrige: true, backlog: 9 },
  "garde le code pour elle":      { ia: 0.3, fiche: true, floue: 0.2, oubli: 0, verif: true, corrige: true, backlog: 9, mainTrop: true },
  "trop ambitieuse":              { ia: 0.8, fiche: true, floue: 0.3, oubli: 0.1, verif: true, corrige: true, backlog: 9, surcharge: 3 }
};

let releves = [];
module.exports = { equipe, PROFILS, generateur, vider: () => (releves = []) };
if (require.main === module) principal();
function principal() {
const pc = (n, d) => (d ? Math.round((100 * n) / d) + " %" : "-");
const total = { avant: 0, code: 0, apres: 0, rien: 0, n: 0 };
const parCycle = {};
const moyennes = {};
for (const [nom, o] of Object.entries(PROFILS)) {
  const compte = {}, somme = {};
  let cycles = 0;
  for (let g = 0; g < N; g++) {
    releves = [];
    const e = Moteur.nouvellePartie(S, { graine: 40000 + g });
    equipe(e, o, generateur(g * 7 + 1));
    releves.forEach((x, i) => {
      const c = i + 1, { case_ } = tension(x);
      compte[c] = compte[c] || { avant: 0, code: 0, apres: 0, rien: 0, n: 0 };
      compte[c][case_]++; compte[c].n++;
      parCycle[c] = parCycle[c] || { avant: 0, code: 0, apres: 0, rien: 0, n: 0 };
      parCycle[c][case_]++; parCycle[c].n++;
      total[case_]++; total.n++;
      cycles++;
      for (const k in x) if (typeof x[k] === "number" && k !== "c") somme[k] = (somme[k] || 0) + x[k];
    });
  }
  console.log(`\n${nom} (${N} parties)`);
  console.log("  cycle   avant   code    après   rien");
  for (const c of Object.keys(compte)) {
    const k = compte[c];
    console.log(`  ${c}       ${pc(k.avant, k.n).padEnd(8)}${pc(k.code, k.n).padEnd(8)}${pc(k.apres, k.n).padEnd(8)}${pc(k.rien, k.n)}`);
  }
  moyennes[nom] = Object.fromEntries(Object.entries(somme).map(([k, v]) => [k, (v / cycles).toFixed(2)]));
  console.log("  moyennes par cycle : " + JSON.stringify(moyennes[nom]));
}
console.log("\nTous profils, par cycle");
for (const c of Object.keys(parCycle)) {
  const k = parCycle[c];
  console.log(`  ${c}       ${pc(k.avant, k.n).padEnd(8)}${pc(k.code, k.n).padEnd(8)}${pc(k.apres, k.n).padEnd(8)}${pc(k.rien, k.n)}`);
}
console.log(`  total   ${pc(total.avant, total.n).padEnd(8)}${pc(total.code, total.n).padEnd(8)}${pc(total.apres, total.n).padEnd(8)}${pc(total.rien, total.n)}`);
}
