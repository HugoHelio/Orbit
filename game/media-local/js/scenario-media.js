// Scénario « Orbit : Média local ». Il part du scénario Studio (chargé juste avant, jamais modifié) et change les mots,
// pas les règles : efforts, paquets de cartes, tokens, notes et conditions des cartes restent ceux de Studio.
// Trois couches, dans l'ordre :
//   1. LEXIQUE : les mots de Studio traduits dans tous les textes (gamers → visiteurs, jeu → site, fun → clair…) ;
//   2. TEXTES : les phrases réécrites à la main, quand le lexique ne suffit pas ;
//   3. cartes-media.js : les fonctionnalités, les défauts, les cartes Feedback, les fiches et le récit.
// L'anglais suit les mêmes couches : son lexique et ses phrases sont dans scenario-media-en.js, son contenu dans cartes-media-en.js.
(function () {
  const S = window.SCENARIO, M = window.MEDIA.fr, fr = S.textes.fr, EN = window.MEDIA.en, en = S.textes.en, origine = Object.assign({}, fr);
  S.id = "media";

  // --- 1. Le lexique : [ce qu'on cherche, ce qu'on écrit], appliqué dans l'ordre ---------------------------
  const LEXIQUE = [
    [/Star Squadron 2/g, "la version 2 du site"], [/Star Squadron/g, M.site], [/Orbital Studio/g, M.studio],
    [/au Nebulous Festival/g, "à la Nuit des Entrepreneurs"], [/du Nebulous Festival/g, "de la Nuit des Entrepreneurs"], [/le Nebulous Festival/g, "la Nuit des Entrepreneurs"], [/Nebulous Festival/g, "Nuit des Entrepreneurs"],
    [/Nebulous Publishing/g, "la mairie d'Orbelle"], [/\bau festival/g, "à la Nuit"], [/\bdu festival/g, "de la Nuit"], [/\ble festival/g, "la Nuit"], [/\bfestival\b/g, "Nuit"],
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
    [/Ses investisseurs sont conquis/g, "Le conseil municipal est conquis"], [/Ses investisseurs sont convaincus/g, "Le conseil municipal est convaincu"], [/Ses investisseurs sont déçus/g, "Le conseil municipal est déçu"], [/Investisseurs conquis/g, "Conseil municipal conquis"], [/Investisseurs convaincus/g, "Conseil municipal convaincu"], [/investisseurs conquis/g, "conseil municipal conquis"], [/investisseurs convaincus/g, "conseil municipal convaincu"], [/investisseurs déçus/g, "conseil municipal déçu"], [/Investisseurs déçus/g, "Conseil municipal déçu"], [/Les investisseurs de Vera attendent/g, "Le conseil municipal attend"],
    [/\b([Ee]lle) est clair\b/g, "$1 est claire"], [/Rejouer à (la|votre) version/g, "Revisiter $1 version"],
    [/Maître de site/g, "Maître de jeu"], [/maître de site/g, "maître de jeu"], [/maître du site/g, "maître de jeu"]
  ];
  // Ces textes parlent d'Orbit lui-même : on n'y touche pas.
  const ORBIT = /^(jeu\.intro\.(nom|presente|atout)|jeu\.epilogue|petit\.|credits\.|beta\.|bouton\.|anim\.|glo\.orbit|jeu\.titre)/;
  // Les trous des phrases ({gamers}, {jeu}…) sont des noms de valeurs, pas des mots : on les met de côté.
  function traduire(phrase, lexique) {
    const trous = [], texte = phrase.replace(/\{(?!jeu\})\w+\}/g, (x) => `{${trous.push(x) - 1}}`);
    return lexique.reduce((s, [de, vers]) => s.replace(de, vers), texte).replace(/\{(\d+)\}/g, (x, i) => trous[i]);
  }
  for (const k in fr) if (!ORBIT.test(k) && typeof fr[k] === "string") fr[k] = traduire(fr[k], LEXIQUE);

  // --- 2. Les phrases réécrites à la main --------------------------------------------------------------------
  Object.assign(fr, {
    "jeu.scenario": "Média local",
    "studio.nom": M.studio, "studio.projet": M.site, "jeu.video.ligne1": "ORBELLE", "jeu.video.ligne2": "LIVE",
    "tableau.titre": "Le média", "planete.nebulous": "Mairie d'Orbelle", "carte.ev.editeur": "Mairie",
    "jeu.fiche.attend": "« Voici mes {n} questions. Choisissez la réponse la plus précise : je prends tout au pied de la lettre ! »",
    "jeu.intro.accroche": "Lancez un média local et apprenez à piloter un projet.",
    "jeu.intro.vera.titre": "Bienvenue chez " + M.studio,
    "jeu.intro.vera.image": "Voilà à quoi votre site pourrait ressembler.",
    "jeu.intro.vera.texte.1": "À Orbelle, il se passe mille choses, et personne n'est au courant !",
    "jeu.intro.vera.texte.2": "Je cherche une équipe pour créer l'agenda en ligne de la ville. Rendez-vous à la Nuit des Entrepreneurs !",
    "jeu.intro.vera.qui": "Maire d'Orbelle, et votre cliente",
    "jeu.intro.equipe.designer": "Imagine le site et vérifie qu'on le comprend.",
    "jeu.intro.equipe.programmeur": "Code le site et vérifie qu'il marche.",
    "jeu.intro.mission.titre": "Tous les grands médias commencent petit",
    "jeu.intro.mission.texte": "Un tout premier site, très simple, mais où l'on trouve vraiment un événement.",
    "jeu.intro.proto.legende": "Le brouillon de {nom}",
    "jeu.intro.proto.texte": "Avec ce petit brouillon, Max a convaincu {nom} de vous choisir. Tout l'essentiel y est !",
    "media.brouillon.alt": "Un ordinateur portable. À l'écran, un site dessiné à la main : une page d'accueil, une liste d'événements, la fiche d'un concert, un lien vers l'organisateur et les mentions légales.",
    "media.brouillon.titre": "Que faire à Orbelle ?", "media.brouillon.liste.1": "ven.  Marché", "media.brouillon.liste.2": "sam.  Concert", "media.brouillon.liste.3": "dim.  Contes",
    "media.brouillon.fiche.titre": "Concert", "media.brouillon.fiche.quand": "samedi, 20 h", "media.brouillon.fiche.ou": "sur le quai", "media.brouillon.lien": "le site  ↗", "media.brouillon.pied": "mentions légales · contact",
    "media.mvpComplet": "✓ Votre MVP est complet !", "media.indispensable": "Indispensable au MVP", "jeu.note.backlog.mvp": "Les {n} idées qui brillent forment votre MVP.",
    "jeu.depart.mvp.alt": "Une image du MVP : l'accueil d'Orbelle Live et la liste des prochains événements.",
    "jeu.depart.vera.qui": "Vera · maire d'Orbelle, et votre cliente",
    "jeu.visite.plateau.1": "À gauche, les {n} idées de votre équipe pour le site.",
    "jeu.visite.barre.2": "Votre but : un site où l'on trouve un événement, et qui est en règle.",
    "jeu.visite.resultats.mvp": "Voici les visiteurs de votre site, et la note qu'ils lui donnent.",
    "jeu.attente.depart": "Lancez le chrono pour commencer.",
    "jeu.k6.c1.brief": "Étape 1 sur 6, le Brief : mettez au Backlog les 5 idées qui brillent. Sans elles, pas de site : c'est votre MVP.",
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
    "jeu.build.mvp.texte": "Aidez 2 habitants : trouvez leur événement sur votre site, puis cliquez son lieu sur la carte.",
    "jeu.build.version.texte": "Aidez les habitants : trouvez leur événement sur votre site, puis cliquez son lieu sur la carte.",
    "jeu.build.viser.texte": "Il vous manque des Must : les visiteurs ne trouvent pas encore leur événement.",
    "jeu.build.viser.encadre": "MVP = la version minimum du site, celle qu'on peut mettre en ligne : ses 5 Must.",
    "jeu.build.viser.encadre2": "Vous allez visiter le site que vous auriez dû construire. Ce n'est pas le vôtre.",
    "station.release.aide": "Le site est publié", "tableau.mvp.oui": "MVP publié : les visiteurs arrivent", "tableau.mvp.version": "{n}e version publiée : les visiteurs arrivent",
    "versions.jouer": "Visiter", "versions.jouer.aide": "Visiter : {x}",
    "ticket.finition.F07": "Fiche : bouton « Partager »", "jeu.finition.F07": "Un bouton pour partager l'événement avec ses amis.",
    "ticket.finition.F06": "Lien : l'itinéraire à pied", "jeu.finition.F06": "Le temps de marche jusqu'au lieu de l'événement.",
    "raison.peaufinerSansMvp": "D'abord le MVP : sans lui, personne ne vient.",
    "versions.nom.4": "Démo", "versions.nom.5": "Version de la Nuit",
    "jeu.ev.E3.courte": "Sans robot de collecte, l'agenda est déjà périmé : −{note} de note, ici et à la Nuit.",
    "jeu.ev.E4.courte": "Un agenda sans robot de collecte, c'est un défaut de plus (−{note} de note).",
    "jeu.ev.E4": "Scarlett : « Je sors avec votre site, et rien d'autre. En direct ! »",
    "jeu.ex.direct.ok.texte": "Elle a parcouru tout le site : aucun défaut en ligne.", "jeu.ex.direct.courte": "un agenda sans robot de collecte",
    "jeu.release.demo.courte": "Sans robot de collecte, l'agenda est périmé : −{note} de note.",
    "jeu.ex.demo.courte": "Un agenda déjà périmé : −{note} de note. Scarlett le verra aussi.",
    "jeu.ex.arty.texte": "Il dessine tout le site : le logo, les couleurs et les affiches.",
    "jeu.note.visuels": "ARTY dessine logo, couleurs et affiches dans un même style.",
    "pioche.fun": "Clarté", "carte.dos.fun": "Clair ?", "build.rejouer": "Recommencer",
    "planete.nebulous.aide": "Le client", "planete.communaute.aide": "Les visiteurs", "schema.brief": "Le client (la mairie) donne le cadre",
    "aig.detail.pasfun": "Pas clair : on ne comprend pas la page (moins de visiteurs)",
    "glossaire.sous": "Les mots du métier sont en anglais, exprès : ce sont ceux qu'on entend chaque jour dans une équipe tech.",
    "glossaire.groupe.jeu": "Le projet",
    "glo.studio.def": "Le jeune média local que dirige votre équipe.",
    "glo.starsquadron.def": "Le site que construit votre équipe : l'agenda des événements d'Orbelle.",
    "glo.gamer.def": "Un habitant qui cherche un événement. À ne pas confondre avec vous, les joueurs d'Helioso Orbit.",
    "glo.nebulous.def": "C'est votre client. Vera, la maire, commande le site et le paie.", "glo.nebulous.mot": "Mairie d'Orbelle",
    "glo.festival.def": "La grande soirée de la ville, au cycle 5 : ateliers ouverts, concert, prix. Ce soir-là, tout le monde ouvre votre site.",
    "glo.peaufiner.def": "Au cycle 5, une idée de l'équipe pour rendre le site plus agréable : 1 effort du responsable. Elle intéresse davantage les visiteurs.",
    "glo.mvp.def": "Minimum Viable Product : la plus petite version du site qui rend service. On ouvre la page, on trouve un événement, on sait où aller, et le site est en règle. Sans les 5 Must publiés : 0 visiteur.",
    "glo.cycle.def": "Un tour d'orbite, de 20 minutes environ. Une partie en compte 5, jusqu'à la Nuit des Entrepreneurs.",
    "glo.pasfun.def": "Ça marche, mais on ne comprend pas : la fonctionnalité intéresse moins les visiteurs. C'est la carte Clarté qui le dit.",
    "jeu.fin.titre": "Fin du premier chapitre", "jeu.fin.etiquette": "Cycles 1 et 2", "jeu.fin.suite": "Bêta ouverte : les trois cycles suivants vous sont offerts.", "jeu.fin.texte": "Score : {score}. Pendant la bêta, la suite vous est offerte.",
    "jeu.fin.beta": "Bêta · Continuer gratuitement", "jeu.fin.beta.note": "Pendant la bêta, tout le jeu est ouvert. Plus tard, la suite demandera une licence.",
    "beta.avis.etiquette": "Orbit Média local · Bêta",
    "jeu.fin.debloquer": "Bêta · Continuer au cycle {n}", "jeu.k6.fin": "Bravo à l'équipe ! C'est une version bêta : vous pouvez continuer gratuitement.",
    "jeu.fin.jouer": "Visiter votre version", "jeu.suivant.fin.test": "Place à la Nuit →", "panier.FB23": "Commentaires des visiteurs",

    // Le conseil municipal (cycle 4).
    "jeu.ex.demo.conquis.titre": "Le conseil municipal est conquis", "jeu.ex.demo.convaincus.titre": "Le conseil municipal est convaincu", "jeu.ex.demo.decus.titre": "Le conseil municipal est déçu",
    "tableau.demo.aide": "Le conseil municipal attend {vise} fonctionnalités en ligne, sans crash.",

    // ARTY (cycle 5).
    "jeu.ex.arty.texte": "Il dessine tout le site : le logo, l'affiche et les pages.", "jeu.note.visuels": "ARTY dessine le logo, l'affiche et les pages, dans un même style.",
    "jeu.arty.question": "{nom} choisit un style. Lisez bien chaque dessin : ARTY se trompe parfois.",

    // La Nuit des Entrepreneurs.
    "jeu.festival.scene.etiquette": "Nuit des Entrepreneurs · 21 h", "jeu.festival.scene.titre": "Scarlett sort à Orbelle, avec votre site",
    "jeu.festival.essai.titre": "Scarlett passe devant votre stand", "jeu.festival.essai.etiquette": "Nuit des Entrepreneurs · 21 h",
    "jeu.festival.streameuse": "Scarlett, en direct", "jeu.festival.compteur": "{n} visiteurs sur votre site",
    "jeu.festival.dit.bonsoir": "Bonsoir à tous ! Une ville inconnue, un seul guide : Orbelle Live. C'est parti !",
    "jeu.festival.dit.visuels": "Oh, ce logo, ces couleurs : quel style !",
    "jeu.festival.dit.finitions": "Un clic pour partager, un autre pour l'itinéraire : le rêve !",
    "jeu.festival.dit.finition.F07": "Je partage l'événement en un clic. Vous me rejoignez ?", "jeu.festival.dit.finition.F06": "L'itinéraire à pied ! Je ne peux plus me perdre.",
    "jeu.festival.dit.spacetron": "Je sais qui a fait ce site : ils ont mis leurs noms. J'aime !",
    "jeu.festival.dit.vagues": "Un robot met l'agenda à jour chaque nuit ? Malin.",
    "jeu.festival.dit.explosions": "Il y a une lettre le jeudi. Allez, je m'inscris !",
    "jeu.festival.dit.etoiles": "Avec les photos, on a déjà envie d'y être.",
    "jeu.festival.dit.simple": "C'est simple. Je trouve, je clique, j'y vais.",
    "jeu.festival.dit.crash": "Porte close ! Ou page cassée ? Le chat est mort de rire.",
    "jeu.festival.dit.mineur": "Tiens, une petite erreur. Heureusement, j'ai demandé mon chemin.",
    "jeu.festival.dit.pasfun": "Là, j'ai dû relire deux fois pour comprendre.",
    "jeu.festival.dit.zero": "Pas une seule erreur de toute la soirée. Chapeau !",
    "jeu.festival.dit.courte": "Dix événements, et c'est tout ? Personne ne met l'agenda à jour ?",
    "jeu.festival.dit.fin.haute": "Je déménage à Orbelle. Je suis sérieuse !", "jeu.festival.dit.fin.moyenne": "Une belle soirée. Un site à suivre !", "jeu.festival.dit.fin.basse": "Il y a de l'idée. Mais la prochaine fois, j'appelle avant d'y aller !",
    "jeu.festival.dit.essai": "Orbelle Live ? Je n'y trouve encore rien…", "jeu.festival.dit.essai.fin": "Dommage, l'idée me plaît. Prévenez-moi quand il sera prêt !",
    "jeu.festival.dit.rate.direction": "Euh… sur l'affiche, c'est écrit « ORBLELE » ?",
    "jeu.festival.lettre.etiquette": "La lettre de la maire", "jeu.festival.lettre.signature": "Vera, maire d'Orbelle",
    "jeu.festival.resultat.selection.titre": "Site officiel de la ville", "jeu.festival.resultat.selection.texte": "Bravo ! {jeu} devient le site officiel d'Orbelle. La mairie signe avec vous pour un an.",
    "jeu.festival.resultat.coeur.titre": "Coup de cœur des habitants", "jeu.festival.resultat.coeur.texte": "Les habitants adorent {jeu}. La mairie vous donne un local et une petite bourse pour continuer.",
    "jeu.festival.resultat.presente.titre": "Présenté à la Nuit", "jeu.festival.resultat.presente.texte": "{jeu} a guidé la ville toute la soirée. Le jury vous encourage à continuer.",
    "jeu.festival.resultat.essai.texte": "{jeu} n'était pas prêt ce soir, mais le jury aime l'idée. Il vous attend l'an prochain.",
    "jeu.festival.prix.art.texte": "Un logo, une affiche et des pages, dans un même style.", "jeu.festival.prix.zeroBug.texte": "Aucune erreur en ligne le soir de la Nuit.",
    "jeu.festival.prix.premier.titre": "Prix du premier arrivé", "jeu.festival.grandPrix": "Plusieurs équipes jouent ? L'animateur annoncera le Grand Prix de la Nuit.",
    "jeu.souvenirs.diplome.titre": "Diplôme de la Nuit des Entrepreneurs",
    "jeu.souvenirs.diplome.texte": "pour sa participation à Helioso Orbit, un jeu où une équipe pilote un projet avec des agents IA, et pour le média local {jeu}, présenté à la Nuit des Entrepreneurs.",
    "jeu.souvenirs.diplome.texte.essai": "pour sa participation à Helioso Orbit, un jeu où une équipe pilote un projet avec des agents IA, et pour le projet de média local {jeu}.",
    "jeu.souvenirs.affiche.haut": "NUIT DES ENTREPRENEURS D'ORBELLE", "jeu.souvenirs.affiche.accroche": "Ce soir, sortez.", "jeu.souvenirs.affiche.accroche.vagues": "Il se passe toujours quelque chose.", "jeu.souvenirs.affiche.accroche.spacetron": "Toute la ville, en un clic.",
    "jeu.debrief.fait.demo.conquis": "Démo de Vera, conseil municipal conquis", "jeu.debrief.fait.demo.convaincus": "Démo de Vera, conseil municipal convaincu", "jeu.debrief.fait.demo.decus": "Démo de Vera, conseil municipal déçu",
    "jeu.fiche.nom.regle": "Contenu", "vera.annonce.editeur": "Préparez-vous : au prochain cycle, la mairie aura une demande à vous faire."
  });

  // En anglais, le lexique ne touche que les phrases que le français a changées : « the whole game » y reste la partie d'Orbit.
  for (const k in fr) if (typeof en[k] === "string" && fr[k] !== origine[k]) en[k] = traduire(en[k], EN.lexique);
  Object.assign(en, EN.textes);

  // --- 3. Le contenu : fonctionnalités, cartes, récit, fiches -----------------------------------------------------
  for (const [C, tx] of [[M, fr], [EN, en]]) {
    for (const f in C.fonctionnalites) {
      const x = C.fonctionnalites[f];
      tx["f." + f] = x.nom;
      tx["carte.phrase.bloquant." + f] = x.b;
      tx["carte.phrase.mineur." + f] = x.m;
      tx["carte.phrase.pasfun." + f] = x.c;
    }
    for (const k in C.feedback) tx["carte." + k] = C.feedback[k];
    for (const k in C.vera) tx["vera." + k] = C.vera[k];
    for (const k in C.evenements) { tx[`carte.${k}.titre`] = C.evenements[k][0]; tx[`carte.${k}.effet`] = C.evenements[k][1]; }
    C.cycles.forEach((titre, i) => (tx[`cycle.${i + 1}.titre`] = titre));
    for (const f in C.fiches) {
      const x = C.fiches[f], cle = "jeu.fiche." + f + ".";
      ["titre", "contexte", "intention"].forEach((k) => (tx[cle + k] = x[k]));
      x.lignes.forEach(([q, claire, floue, question], i) => Object.assign(tx, { [`${cle}${i}.q`]: q, [`${cle}${i}.claire`]: claire, [`${cle}${i}.floue`]: floue, [`${cle}${i}.question`]: question }));
    }
  }
  // Les dessins d'ARTY : ceux de images/arty/ (outils/arty.js), trois styles, le troisième est raté.
  // Ils portent du texte (« Samedi 26 juin ») : un dossier par langue, choisi au moment de les montrer.
  Object.defineProperty(S.visuels, "dossier", { get: () => (typeof document !== "undefined" && document.documentElement && document.documentElement.lang === "en" ? "images/en/" : "images/") });
  Object.assign(S.visuels, { decor: "arty/{etape}/decor-{p}.svg", direction: ["logo", "affiche", "page"].map((x) => `arty/{etape}/${x}-{p}.svg`) });

  // Toutes les fiches de Studio existent ici, avec la même structure (quelle version est montrée en premier, et quand).
  const structure = S.fiches;
  S.fiches = {};
  for (const f in M.fiches) {
    const x = M.fiches[f];
    S.fiches[f] = {
      fin: "media-" + x.fin,
      specs: x.lignes.map((l, i) => ({ nom: structure[f].specs[i].nom, premiere: structure[f].specs[i].premiere, scene: "media-" + x.scenes[i] }))
    };
    ["agent", "si"].forEach((k) => { if (structure[f][k]) S.fiches[f][k] = structure[f][k]; });
    if (structure[f].regle) S.fiches[f].regle = structure[f].regle;      // F06 : la fiche règle d'avance FB01 et FB02
  }
})();
