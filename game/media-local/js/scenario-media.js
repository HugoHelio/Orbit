// Scénario « Orbit : Média local ». Il part du scénario Studio (chargé juste avant, jamais modifié) et change les mots,
// pas les règles : efforts, paquets de cartes, tokens, notes et conditions des cartes restent ceux de Studio.
// Trois couches, dans l'ordre :
//   1. LEXIQUE : les mots de Studio traduits dans tous les textes (gamers → visiteurs, jeu → site, fun → clair…) ;
//   2. TEXTES : les phrases réécrites à la main, quand le lexique ne suffit pas ;
//   3. cartes-media.js : les fonctionnalités, les défauts, les cartes Feedback, les fiches et le récit.
(function () {
  const S = window.SCENARIO, M = window.MEDIA.fr, fr = S.textes.fr;
  S.id = "media";

  // --- 1. Le lexique : [ce qu'on cherche, ce qu'on écrit], appliqué dans l'ordre ---------------------------
  const LEXIQUE = [
    [/Star Squadron 2/g, "la version 2 du site"], [/Star Squadron/g, M.site], [/Orbital Studio/g, M.studio],
    [/au Nebulous Festival/g, "à la Fête du Fleuve"], [/du Nebulous Festival/g, "de la Fête du Fleuve"], [/le Nebulous Festival/g, "la Fête du Fleuve"], [/Nebulous Festival/g, "Fête du Fleuve"],
    [/Nebulous Publishing/g, "Les Vitrines d'Orbelle"], [/\bau festival/g, "à la fête"], [/\bdu festival/g, "de la fête"], [/\ble festival/g, "la fête"], [/\bfestival\b/g, "fête"],
    [/Cartes? Fun\b/g, (x) => (x[5] === "s" ? "Cartes Clarté" : "Carte Clarté")], [/cartes? Fun\b/g, (x) => (x[5] === "s" ? "cartes Clarté" : "carte Clarté")],
    [/\b(P|p)as fun/g, "$1as clair"], [/: Fun\b/g, ": Clair"], [/^Fun\b/g, "Clair"], [/\b[Ll]e fun\b/g, (x) => (x[0] === "L" ? "La clarté" : "la clarté")], [/\bdu fun\b/g, "de la clarté"], [/\bau fun\b/g, "à la clarté"], [/\bfun\b/g, "clair"], [/\bFun\b/g, "Clair"],
    [/\bGamers\b/g, "Visiteurs"], [/\bgamers\b/g, "visiteurs"], [/\bGamer\b/g, "Visiteur"], [/\bgamer\b/g, "visiteur"],
    [/\bjeux? vidéo\b/g, "média local"], [/zone de jeu/g, "zone du site"], [/Règle du jeu/g, "Contenu"],
    [/Jouer à (la|votre) version/g, "Visiter $1 version"], [/Jouer au MVP/g, "Visiter le MVP"], [/Rejouer au MVP/g, "Revisiter le MVP"], [/Jouez-y/g, "Visitez-le"],
    [/Le jeu a planté/g, "Le site a planté"], [/\b(L|l)e jeu en ligne/g, "$1e site en ligne"], [/\bjeu jouable\b/g, "site utilisable"], [/\bjouable\b/g, "utilisable"], [/\bun jeu\b/g, "un site"], [/\bUn jeu\b/g, "Un site"],
    [/\b(V|v)otre jeu\b/g, "$1otre site"], [/\b(L|l)e jeu\b/g, "$1e site"], [/\bdu jeu\b/g, "du site"], [/\bdans le jeu\b/g, "sur le site"], [/\btout le jeu\b/g, "tout le site"], [/\bde jeu\b/g, "de site"],
    [/visiteurs (y )?jouent à votre version/g, "visiteurs sur votre version"], [/visiteurs jouent à la nouvelle version/g, "visiteurs découvrent la nouvelle version"], [/visiteurs y jouent/g, "visiteurs y viennent"], [/visiteurs jouent/g, "visiteurs viennent"], [/visiteurs ont joué/g, "visiteurs sont venus"],
    [/(joue|a joué) toute la version/g, (x) => (x[0] === "j" ? "parcourt toute la version" : "a parcouru toute la version")], [/a joué (\{\d+\}) dans/g, "a essayé $1 dans"], [/tout jouer prend/g, "tout parcourir prend"],
    [/L'Alpha\b/g, "La démo"], [/La Beta\b/g, "La version finale"], [/la Beta\b/g, "la version finale"],
    [/\bde Orbelle Live/g, "d'Orbelle Live"], [/\bde \{jeu\}/g, "d'{jeu}"], [/le designer joue la version/g, "le designer parcourt la version"], [/^Joue toute/, "Parcourt toute"], [/joueurs d'Orbelle/g, "visiteurs d'Orbelle"], [/nouveaux joueurs/g, "nouveaux visiteurs"],
    [/Ses investisseurs sont conquis/g, "La mairie est conquise"], [/Ses investisseurs sont convaincus/g, "La mairie est convaincue"], [/Ses investisseurs sont déçus/g, "La mairie est déçue"], [/Investisseurs conquis/g, "Mairie conquise"], [/Investisseurs convaincus/g, "Mairie convaincue"], [/Investisseurs déçus/g, "Mairie déçue"], [/Les investisseurs de Vera attendent/g, "La mairie attend"],
    [/\b([Ee]lle) est clair\b/g, "$1 est claire"], [/Rejouer à (la|votre) version/g, "Revisiter $1 version"],
    [/Maître de site/g, "Maître de jeu"], [/maître de site/g, "maître de jeu"], [/maître du site/g, "maître de jeu"]
  ];
  // Ces textes parlent d'Orbit lui-même : on n'y touche pas.
  const ORBIT = /^(jeu\.intro\.(nom|presente|atout)|jeu\.epilogue|petit\.|credits\.|beta\.|bouton\.|anim\.|glo\.orbit|jeu\.titre)/;
  for (const k in fr) {
    if (ORBIT.test(k) || typeof fr[k] !== "string") continue;
    // Les trous des phrases ({gamers}, {jeu}…) sont des noms de valeurs, pas des mots : on les met de côté.
    const trous = [], texte = fr[k].replace(/\{(?!jeu\})\w+\}/g, (x) => `{${trous.push(x) - 1}}`);
    fr[k] = LEXIQUE.reduce((s, [de, vers]) => s.replace(de, vers), texte).replace(/\{(\d+)\}/g, (x, i) => trous[i]);
  }

  // --- 2. Les phrases réécrites à la main --------------------------------------------------------------------
  Object.assign(fr, {
    "jeu.scenario": "Média local",
    "studio.nom": M.studio, "studio.projet": M.site, "jeu.video.ligne1": "ORBELLE", "jeu.video.ligne2": "LIVE",
    "tableau.titre": "Le média", "planete.nebulous": "Les Vitrines d'Orbelle", "schema.brief": "Les commerçants (Les Vitrines d'Orbelle) donnent le cadre",
    "jeu.intro.accroche": "Lancez un média local et apprenez à piloter un projet.",
    "jeu.intro.vera.titre": "Bienvenue chez " + M.studio,
    "jeu.intro.vera.image": "Voilà à quoi votre site pourrait ressembler.",
    "jeu.intro.vera.texte.1": "À Orbelle, il se passe mille choses, et personne n'est au courant !",
    "jeu.intro.vera.texte.2": "Je cherche une équipe pour créer l'agenda en ligne de la ville. Rendez-vous à la Fête du Fleuve !",
    "jeu.intro.vera.qui": "Présidente des Vitrines d'Orbelle, l'association des commerçants",
    "jeu.intro.equipe.designer": "Imagine le site et vérifie qu'on le comprend.",
    "jeu.intro.equipe.programmeur": "Code le site et vérifie qu'il marche.",
    "jeu.intro.mission.titre": "Tous les grands médias commencent petit",
    "jeu.intro.mission.texte": "Un tout premier site, très simple, mais où l'on trouve vraiment une sortie.",
    "jeu.intro.proto.legende": "Le brouillon de {nom}",
    "jeu.intro.proto.texte": "Une page, un titre, trois lignes : c'est ce petit brouillon qui a convaincu {nom} de vous choisir.",
    "jeu.depart.mvp.alt": "Une image du MVP : l'accueil d'Orbelle Live et la liste des prochaines sorties.",
    "jeu.depart.vera.qui": "Vera · présidente des Vitrines d'Orbelle, l'association des commerçants",
    "jeu.visite.plateau.1": "À gauche, les {n} idées de votre équipe pour le site.",
    "jeu.visite.barre.2": "Votre but : un site où l'on trouve une sortie, et qui est en règle.",
    "jeu.visite.resultats.mvp": "Voici les visiteurs de votre site, et la note qu'ils lui donnent.",
    "jeu.attente.depart": "Lancez le chrono pour commencer.",
    "jeu.k6.c1.brief": "Étape 1 sur 6, le Brief : mettez au Backlog ce qui est indispensable à un agenda en ligne. Pensez aussi à la loi !",
    "jeu.ex.test.titre": "Le Test : ça marche ? C'est clair ?",
    "jeu.ex.fun.texte": "Est-ce que le visiteur comprend ? Clair ou Pas clair.",
    "jeu.ex.resultat.fun": "Clair : les visiteurs vont s'y retrouver.",
    "jeu.ex.resultat.bloquant": "Bug bloquant : cette fonctionnalité casse le site, ou publie une fausse information.",
    "jeu.ex.resultat.pasfun": "Pas clair : ça marche, mais on ne comprend pas.",
    "jeu.ex.version.bon": "Tout est clair !",
    "carte.phrase.ok.1": "Ça marche. Vraiment.", "carte.phrase.bloquant": "Cette fonctionnalité casse le site.", "carte.phrase.pasfun": "Ça marche, mais on ne comprend pas.",
    "carte.phrase.fun.1": "On comprend en un coup d'œil.", "carte.phrase.fun.2": "Même Madeleine, 74 ans, s'y retrouve.", "carte.phrase.fun.3": "Simple et évident.",
    "carte.fun.aide.fun": "Carte Clarté révélée : Clair, les visiteurs vont s'y retrouver.",
    "carte.test.effet.fun": "Les visiteurs vont s'y retrouver : rien à reprendre.",
    "carte.test.effet.bug": "Publiée ainsi : personne ne s'en sert, et −0,5 de note.",
    "carte.test.effet.bug.mineur": "On peut s'en servir. Publiée ainsi : elle garde ses visiteurs, mais −0,25 de note.",
    "jeu.tri.panier.titre": "Vera : ce sera pour plus tard",
    "jeu.build.mvp.titre": "Orbelle Live est en ligne !",
    "jeu.build.mvp.texte": "Votre premier site est en ligne. Trois visiteurs arrivent : mettez-vous à leur place.",
    "jeu.build.version.texte": "Trois visiteurs arrivent : mettez-vous à leur place.",
    "jeu.build.viser.texte": "Il vous manque des Must : les visiteurs ne trouvent pas encore leur sortie.",
    "jeu.build.viser.encadre": "MVP = la version minimum du site, celle qu'on peut mettre en ligne : ses 5 Must.",
    "jeu.build.viser.encadre2": "Vous allez visiter le site que vous auriez dû construire. Ce n'est pas le vôtre.",
    "station.release.aide": "Le site est publié", "tableau.mvp.oui": "MVP publié : les visiteurs arrivent", "tableau.mvp.version": "{n}e version publiée : les visiteurs arrivent",
    "versions.jouer": "Visiter", "versions.jouer.aide": "Visiter : {x}",
    "ticket.finition.F07": "Fiche : bouton « Partager »", "jeu.finition.F07": "Un bouton pour partager la sortie avec ses amis.",
    "ticket.finition.F06": "Lien : l'itinéraire à pied", "jeu.finition.F06": "Le temps de marche jusqu'au lieu de la sortie.",
    "raison.peaufinerSansMvp": "D'abord le MVP : sans lui, personne ne vient.",
    "versions.nom.4": "Démo", "versions.nom.5": "Version de la fête",
    "jeu.ev.E3.courte": "Sans mise à jour automatique, l'agenda est déjà périmé : −{note} de note, ici et à la fête.",
    "jeu.ev.E4.courte": "Un agenda jamais mis à jour, c'est un défaut de plus (−{note} de note).",
    "jeu.ev.E4": "Scarlett : « Je vérifie tout, deux fois. C'est mon métier. »",
    "jeu.ex.direct.ok.texte": "Elle a parcouru tout le site : aucun défaut en ligne.", "jeu.ex.direct.courte": "un agenda jamais mis à jour",
    "jeu.release.demo.courte": "Sans mise à jour automatique, l'agenda est périmé : −{note} de note.",
    "jeu.ex.demo.courte": "Un agenda déjà périmé : −{note} de note. Scarlett le verra aussi.",
    "jeu.ex.arty.texte": "Il dessine tout le site : le logo, les couleurs et les affiches.",
    "jeu.note.visuels": "ARTY dessine logo, couleurs et affiches dans un même style.",
    "pioche.fun": "Clarté", "carte.dos.fun": "Clair ?", "build.rejouer": "Recommencer",
    "planete.nebulous.aide": "Le client", "planete.communaute.aide": "Les visiteurs", "schema.brief": "Le client (les Vitrines) donne le cadre",
    "aig.detail.pasfun": "Pas clair : on ne comprend pas la page (moins de visiteurs)",
    "glossaire.sous": "Les mots du métier sont en anglais, exprès : ce sont ceux qu'on entend chaque jour dans une équipe tech.",
    "glossaire.groupe.jeu": "Le projet",
    "glo.studio.def": "Le jeune média local que dirige votre équipe.",
    "glo.starsquadron.def": "Le site que construit votre équipe : l'agenda des sorties d'Orbelle.",
    "glo.gamer.def": "Un habitant qui cherche une sortie. À ne pas confondre avec vous, les joueurs d'Helioso Orbit.",
    "glo.nebulous.def": "L'association des commerçants, présidée par Vera. C'est votre client : elle paie le site.",
    "glo.festival.def": "La fête de la ville, au cycle 5. Ce jour-là, tout le monde ouvre votre site.",
    "glo.peaufiner.def": "Au cycle 5, une idée de l'équipe pour rendre le site plus agréable : 1 effort du responsable. Elle intéresse davantage les visiteurs.",
    "glo.mvp.def": "Minimum Viable Product : la plus petite version du site qui rend service. On ouvre la page, on trouve une sortie, on sait où aller, et le site est en règle. Sans les 5 Must publiés : 0 visiteur.",
    "glo.cycle.def": "Un tour d'orbite, de 20 minutes environ. Une partie en compte 5, jusqu'à la Fête du Fleuve.",
    "glo.pasfun.def": "Ça marche, mais on ne comprend pas : la fonctionnalité intéresse moins les visiteurs. C'est la carte Clarté qui le dit.",
    "jeu.fin.titre": "Fin du prototype", "jeu.fin.etiquette": "Prototype · Cycles 1 et 2",
    "jeu.fin.suite": "Les cycles 3 à 5 sont décrits dans le GDD : ils viendront après vos retours.",
    "jeu.fin.texte": "Score : {score}. Le prototype s'arrête ici.", "jeu.fin.debloquer": "Voir le bilan", "jeu.fin.jouer": "Visiter votre version"
  });

  // --- 3. Le contenu : fonctionnalités, cartes, récit, fiches -----------------------------------------------------
  for (const f in M.fonctionnalites) {
    const x = M.fonctionnalites[f];
    fr["f." + f] = x.nom;
    fr["carte.phrase.bloquant." + f] = x.b;
    fr["carte.phrase.mineur." + f] = x.m;
    fr["carte.phrase.pasfun." + f] = x.c;
  }
  for (const k in M.feedback) fr["carte." + k] = M.feedback[k];
  for (const k in M.vera) fr["vera." + k] = M.vera[k];
  for (const k in M.evenements) { fr[`carte.${k}.titre`] = M.evenements[k][0]; fr[`carte.${k}.effet`] = M.evenements[k][1]; }
  M.cycles.forEach((titre, i) => (fr[`cycle.${i + 1}.titre`] = titre));

  // Seules les fiches réécrites existent ; les autres tickets se préparent sans fiche, comme le moteur le prévoit.
  const structure = S.fiches;
  S.fiches = {};
  for (const f in M.fiches) {
    const x = M.fiches[f], cle = "jeu.fiche." + f + ".";
    S.fiches[f] = {
      fin: "media-" + x.fin,
      specs: x.lignes.map((l, i) => ({ nom: structure[f].specs[i].nom, premiere: structure[f].specs[i].premiere, scene: "media-" + x.scenes[i] }))
    };
    if (structure[f].regle) S.fiches[f].regle = structure[f].regle;      // F06 : la fiche règle d'avance FB01 et FB02
    ["titre", "contexte", "intention"].forEach((k) => (fr[cle + k] = x[k]));
    x.lignes.forEach(([q, claire, floue, question], i) => {
      fr[`${cle}${i}.q`] = q; fr[`${cle}${i}.claire`] = claire; fr[`${cle}${i}.floue`] = floue; fr[`${cle}${i}.question`] = question;
    });
  }
})();
