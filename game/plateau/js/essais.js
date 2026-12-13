// essais.js — les raccourcis de la page essais.html : commencer une partie d'essai au début d'un cycle.
// Une équipe automatique joue les cycles d'avant avec le moteur de règles (la même idée que l'« équipe raisonnable »
// de tests/test-moteur.js), puis la partie s'ouvre dans le jeu. Elle est sauvegardée à part (jeu.html?essai=1) :
// la vraie partie de l'équipe n'est jamais effacée. Page de travail : ses textes ne sont pas dans le scénario.

(function () {
  const S = window.SCENARIO, R = S.regles, F = S.fonctionnalites;
  Moteur.charger(S);

  // L'équipe joue jusqu'au début du cycle demandé.
  function jouerJusquau(cycle, graine) {
    const e = Moteur.nouvellePartie(S, { graine, dernierCycle: R.chapitreGratuit });
    const agir = (n, a) => Moteur.agir(e, n, a).ok;
    const tickets = () => Object.values(e.tickets);
    const valeur = (f) => F[f].etoiles / F[f].efforts;
    for (let pas = 0; pas < 200 && e.cycle < cycle; pas++) {
      if (e.fini) { if (!agir("debloquer", { par: "ecole" })) break; continue; }
      if (e.temps === "brief") {
        while (e.fileFeedback.length && e.heures.chef > 1 && agir("trier"));
        e.idees.slice().sort((a, b) => (R.musts.includes(b) - R.musts.includes(a)) || valeur(b) - valeur(a))
          .forEach((f) => { if (e.backlog.length < R.backlogPlaces) agir("versBacklog", { f }); });
      } else if (e.temps === "planning") {
        let pix = tickets().filter((t) => t.par === "pix").reduce((n, t) => n + t.total - t.efforts.length, 0);
        const heures = { designer: e.heures.designer, programmeur: e.heures.programmeur - 1 };
        e.backlog.slice().sort((a, b) => e.tickets[b].total - e.tickets[a].total).forEach((id) => {
          const t = e.tickets[id], resp = F[t.f].resp, n = t.total;
          if (heures[resp] >= 2 * n) { if (agir("assigner", { ticket: id, par: "resp" })) heures[resp] -= 2 * n; }
          else if (!t.correctif && pix + n <= R.pixCapacite && e.tokens - n >= 4 && e.heures.chef >= 1) {
            agir("assigner", { ticket: id, par: "pix" });
            agir("prompt", { ticket: id, niveau: "simple", role: "chef" });
            pix += n;
          }
        });
      } else if (e.temps === "build") {
        tickets().forEach((t) => {
          const garde = F[t.f].resp === "programmeur" ? 3 : 2;
          while (t.par === "resp" && e.heures[F[t.f].resp] >= garde && agir("coder", { ticket: t.id }));
        });
      } else if (e.temps === "test") {
        tickets().forEach((t) => t.efforts.forEach((_, i) => agir("scanner", { ticket: t.id, effort: i }) || agir("codeReview", { ticket: t.id, effort: i })));
        agir("testVersion");
        tickets().forEach((t) => { while (agir("corriger", { ticket: t.id, par: "pix" }) || agir("corriger", { ticket: t.id })); });
      } else if (e.temps === "release") {
        const prets = tickets().filter((t) => t.station === "test" && !Moteur.problemesConnus(t).some((p) => p.type === "bloquant"));
        agir("publier", { tickets: prets.map((t) => t.id) });
        continue;
      }
      agir("passer");
    }
    return e;
  }

  function ouvrir(cycle) {
    // Une partie où le MVP est sorti, tirée au hasard : deux essais ne se ressemblent pas.
    let e = null;
    for (let i = 0; i < 60; i++) {
      e = jouerJusquau(cycle, Math.floor(Math.random() * 1e9));
      if (e.cycle === cycle && Moteur.mvp(e)) break;
    }
    // Ce que l'écran garde avec la partie (jeu.js) : les explications des cycles d'avant sont déjà vues.
    e.ecran = {
      chrono: 60 * (R.chrono[cycle] || R.chrono.autres), chronoEnPause: true, lance: cycle - 1, dits: [], desactivees: [],
      pixPleinDit: true, filesVues: ["specs", "verif"],
      vus: ["qualite.test", "fun", "test", "mvp", "feedback.lu"]
        .concat(cycle > 2 ? ["qualite.humain", "tri.regle", "evenement.regle"] : [])
    };
    localStorage.setItem("helioso-orbit-essai", JSON.stringify(e));
    location.href = "jeu.html?essai=1";
  }

  document.querySelectorAll("[data-cycle]").forEach((b) => b.addEventListener("click", () => ouvrir(+b.dataset.cycle)));
  // Pour les essais automatiques.
  window.Essais = { jouerJusquau };
})();
