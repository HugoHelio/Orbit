// La maquette : une partie type, version par version, et de quoi essayer chaque défaut. Le site est dans site/.
(function () {
  const F = window.MEDIA.fr.fonctionnalites, MUSTS = ["F02", "F09", "F07", "F06", "F13"];
  // Une partie type (inventée) : ce que l'équipe publie à chaque cycle.
  const VERSIONS = [
    { nom: "MVP", neuf: [], texte: "Les 5 indispensables : l'accueil, la liste, la fiche, le lien et les mentions légales. Trois habitants l'essaient. Il manque le prix : Karim peut se tromper." },
    { nom: "Mise à jour", neuf: ["F01", "F03"], regle: "FB03", texte: "Deux filtres, et le prix sur la fiche : une visiteuse l'avait réclamé." },
    { nom: "PIX accélère", neuf: ["F10", "F12", "F14"], regle: "FB03,FB05", texte: "La vraie carte, la recherche par IA, et un robot qui remplit l'agenda depuis plusieurs sources. Essayez son bug mineur : bonjour les doublons !" },
    { nom: "Démo au conseil municipal", neuf: ["F08", "F15", "F18"], regle: "FB03,FB05", texte: "L'IA vérifie les fiches, avec les couleurs et les images : le site inspire confiance." },
    { nom: "Nuit des Entrepreneurs", neuf: ["F16", "F17", "F20"], regle: "FB01,FB02,FB03,FB05", fin: "F06,F07", art: "direction:b", texte: "Le programme de la Nuit, la lettre, le formulaire et le style d'ARTY. Après les habitants, la nuit tombe : on allume les 4 lieux du programme, dans l'ordre." }
  ];
  const TYPES = [["", "Tout va bien"], ["crash", "Bug bloquant"], ["mineur", "Bug mineur"], ["pasfun", "Pas clair"]], CARTE = { crash: "b", mineur: "m", pasfun: "c" };
  let v = 0, f = "F07", type = "";
  const $ = (id) => document.getElementById(id);
  const enLigne = () => VERSIONS.slice(0, v + 1).flatMap((x) => x.neuf);

  function charger() {
    const x = VERSIONS[v], q = new URLSearchParams({ f: enLigne().join(","), neuf: x.neuf.join(","), regle: x.regle || "", fin: x.fin || "", art: x.art || "", partie: "maquette", cycle: v + 1 });
    if (type) { q.set(type, f); if (type === "mineur") q.set("mineurConnu", f); }
    $("cadre").src = "site/index.html?" + q;
  }
  function dessiner() {
    $("versions").replaceChildren(...VERSIONS.map((x, i) => {
      const b = document.createElement("button"), n = document.createElement("small");
      n.textContent = "Cycle " + (i + 1); b.append(n, x.nom);
      b.setAttribute("aria-pressed", i === v);
      b.onclick = () => { v = i; type = ""; if (![...MUSTS, ...enLigne()].includes(f)) f = "F07"; dessiner(); charger(); };
      return b;
    }));
    $("v-titre").textContent = "Cycle " + (v + 1) + " : " + VERSIONS[v].nom;
    $("v-texte").textContent = VERSIONS[v].texte;
    $("fonction").replaceChildren(...[...enLigne().reverse(), ...MUSTS].map((k) => new Option(F[k].nom, k, false, k === f)));
    $("defauts").replaceChildren(...TYPES.map(([t, nom]) => {
      const b = document.createElement("button");
      b.textContent = nom; b.className = t || "ok"; b.setAttribute("aria-pressed", t === type);
      b.onclick = () => { type = t; dessiner(); charger(); };
      return b;
    }));
    $("phrase").textContent = type ? F[f][CARTE[type]].replace(/ ([!?:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0") : "Vérifiée avant la Release : rien à signaler.";
  }
  $("fonction").onchange = (e) => { f = e.target.value; dessiner(); if (type) charger(); };
  dessiner(); charger();
})();
