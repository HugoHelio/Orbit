// Le script de la démo animée (v2, règles du GDD 0.23) : 2 boucles (cycle 1, puis cycle 2), sans règles derrière.
// C'est un fichier de données : on peut changer l'ordre, les durées, les chiffres et les cartes
// sans toucher au code. Les textes affichés sont des clés du fichier du scénario (fr et en).
// Le récit complet, avec les chiffres justifiés par les règles : docs/jeu/spec-prototype-plateau.md, section 4.
//
// Les étapes (champ « faire ») :
//   temps      : change le temps du cycle (et le cycle : les jetons changent), allume une station, change le message de K6
//   guide      : K6 explique un geste (texte : la clé ; ms : le temps de lire, à la vitesse ×1 ;
//                sansAttendre : true, l'étape suivante commence aussitôt ;
//                memeMoment : true, le message fait partie du moment suivant, sans en ouvrir un)
//   vera       : la bulle de Vera (texte: null pour la fermer)
//   attendre   : une pause, en millisecondes (à la vitesse ×1)
//   auBacklog  : des idées passent dans le Backlog
//   fiche      : la fiche « Lire un ticket » (f : la fonctionnalité, lire : le temps d'ouverture en ms)
//   aiguiller  : le panneau de décision. sortie "backlog" : choix "pix" (arrêt au Prompt) ou "resp" (droit au Build),
//                sans choix le ticket attend au Backlog ; sortie "test" : choix "corriger" ou "publier".
//                grises : les choix impossibles, avec la clé de leur raison ; detail : une ligne sous le ticket
//   station    : allume une station (id: null les éteint toutes)
//   heure      : un jeton Heure vole du pilotage vers une station
//   avancer    : des tickets passent à la station suivante (ensemble)
//   cartesTest : les cartes Qualité volent une à une sous les efforts déjà faits (f, cartes : leurs id ;
//                « T.. » du paquet PIX sous les efforts de PIX, « H.. » du paquet Humain sous les efforts humains, GDD 0.34)
//   carteFun   : la carte Fun d'une fonctionnalité finie vole sous son ticket (f, carte : « FN.. », GDD 0.35)
//   funParLesGamers : à la Release, la carte Fun que personne n'a testée se retourne devant les gamers (f)
//   effort     : un effort se remplit (qui: "humain" = 2 heures du responsable, "pix" = 1 token et une carte Qualité ;
//                sansCarte: true au cycle 1) ; carte : la carte Qualité tirée (pour que la démo soit toujours la même)
//   evenement, feedback : une carte sort de sa pioche ; trier : le chef de projet trie la plus ancienne carte Feedback
//   verifs     : le panneau des vérifications du Test (actif: false pour le cacher)
//   scanner, codeReview : la carte Qualité d'un effort (carte) ; testVersion : les cartes Fun de la version (f : un ticket ou une liste) ; corriger : la petite boucle (retour au Build), par le responsable ou par PIX (par: "pix")
//   file       : remplit une file d'attente ; publier : des tickets partent vers la communauté
//   montrer    : fait apparaître des parties cachées au départ (parties : voir depart.cache)
//   cacher     : fait disparaître des parties (par exemple "accueil", la carte de présentation du jeu)
//   projecteur : attire le regard sur une chose (cible : "k6", "role:chef", "temps:brief", "partie:cycles" ; null l'éteint)
//   zoom       : ouvre (backlog: true) ou ferme le zoom sur les Idées et le Backlog ; backlog: "seul" ouvre le Backlog sans les Idées
//   lecon      : une des 3 leçons de la démo (n : 1 specs, 2 code, 3 review ; lire : le temps d'ouverture en ms) :
//                sa carte s'ouvre, puis s'envole vers sa case du schéma du goulot, qui s'allume (GDD 0.33, js/lecons.js)
//   tableau    : gamers, note, score, MVP ; boucle : les anneaux des cycles terminés ; rappel : les jetons reviennent
//   teaser     : la démo courte annonce une leçon qu'on verra plus tard (n) : sa case du goulot clignote
//   annonce    : la carte d'un nouveau cycle (cycle) ou de fin (fin: true) ; appel : l'adresse du bouton « Jouer à Orbit »,
//                qui remplace le bilan des leçons (la démo courte)
//   build      : la pop-up d'une build jouable de Star Squadron (build : "mvp" ou "update" ; lire : le temps d'ouverture en ms),
//                avec « Jouer » (le jeu s'ouvre par-dessus le plateau, la démo se met en pause) et « Continuer » (js/build-jouable.js)

// Deux montages du même script (js/lecteur.js, fonction monter) :
//   - la démo complète (index.html), didactique, pour un maître de jeu ou un professeur ;
//   - la démo courte (index.html?demo=courte), le cycle 1 en 2-3 minutes, pour donner envie aux joueurs et aux écoles.
//   courte: false (étape sautée), courte: { ... } (champs remplacés), courte: "fin" (la démo courte s'arrête là),
//   seulement: "courte" (étape de la démo courte seulement). Ses phrases : la clé suivie de « .courte » dans le scénario.

window.DEMO_SCRIPT = {
  // L'état du plateau au début de la démo : cycle 1, rien n'est encore fait.
  depart: {
    cycle: 1,
    temps: null,
    guide: "guide.intro.depart",
    projecteur: "k6",
    // Au départ, l'écran est presque vide : chaque partie apparaît quand on en parle.
    cache: ["phases", "schema-cycle", "cycles", "pilotage", "orbite", "vera", "communaute", "tableau", "pix", "scan", "arty", "lecons",
            "pioche-evenement", "pioche-feedback", "pioche-test", "pioche-humain", "pioche-fun"],
    stationActive: null,
    heuresPosees: {},
    tickets: [],
    publiees: [],
    signalees: {},
    backlog: [],
    idees: ["F01", "F02", "F03", "F04", "F05", "F06", "F07", "F09", "F10", "F13"],
    ideesCachees: ["F08", "F12", "F14", "F15", "F16", "F17", "F18", "F20", "F21"],
    fileFeedback: [],
    files: { "prompt-build": 0, "build-test": 0 },
    agents: { pix: { actif: false, bulle: false }, scan: { actif: false, bulle: false } },
    gamers: 0,
    note: 1.5,
    score: 0,
    tokensRestants: 42,
    mvp: false,
    bouclesFaites: 0
  },

  etapes: [
    // --- L'accueil : la carte du jeu s'efface, puis K6, les cycles, les six temps, l'équipe -----
    // K6 dit bonjour pendant que la carte d'accueil est encore là (même moment que sa présentation).
    { faire: "guide", texte: "guide.intro.bonjour", memeMoment: true },
    { faire: "cacher", parties: ["accueil"] },
    { faire: "projecteur", cible: "k6", courte: false },
    { faire: "guide", texte: "guide.intro.k6", courte: false },
    { faire: "projecteur", cible: null, courte: false },
    // Le but du jeu, avant la leçon de l'IA : livrer un logiciel en équipe, en itérant, à temps, en qualité et dans le budget.
    { faire: "guide", texte: "guide.intro.but" },
    // Les 3 leçons de la démo (GDD 0.33) : le schéma du goulot apparaît, ses trois cases éteintes ;
    // chacune s'allumera quand sa leçon se jouera.
    { faire: "montrer", parties: ["lecons"] },
    { faire: "projecteur", cible: "partie:lecons" },
    { faire: "guide", texte: "guide.intro.lecons" },
    { faire: "projecteur", cible: null },
    { faire: "montrer", parties: ["cycles"] },
    { faire: "projecteur", cible: "partie:cycles" },
    { faire: "guide", texte: "guide.intro.cycles" },
    { faire: "projecteur", cible: null },
    { faire: "montrer", parties: ["phases", "schema-cycle"] },
    // La démo courte montre le cycle entier d'un coup, sans présenter chaque temps.
    { faire: "projecteur", cible: "temps:tout", seulement: "courte" },
    { faire: "guide", texte: "guide.intro.temps" },
    { faire: "projecteur", cible: "temps:brief", courte: false },
    { faire: "guide", texte: "guide.intro.temps.brief", courte: false },
    { faire: "projecteur", cible: "temps:planning", courte: false },
    { faire: "guide", texte: "guide.intro.temps.planning", courte: false },
    { faire: "projecteur", cible: "temps:build", courte: false },
    { faire: "guide", texte: "guide.intro.temps.build", courte: false },
    { faire: "projecteur", cible: "temps:test", courte: false },
    { faire: "guide", texte: "guide.intro.temps.test", courte: false },
    { faire: "projecteur", cible: "temps:release", courte: false },
    { faire: "guide", texte: "guide.intro.temps.release", courte: false },
    { faire: "projecteur", cible: "temps:review", courte: false },
    { faire: "guide", texte: "guide.intro.temps.review", courte: false },
    { faire: "projecteur", cible: null },
    { faire: "cacher", parties: ["schema-cycle"] },
    { faire: "montrer", parties: ["pilotage"] },
    { faire: "guide", texte: "guide.intro.equipe" },
    { faire: "projecteur", cible: "role:chef", courte: false },
    { faire: "guide", texte: "guide.intro.chef", courte: false },
    { faire: "projecteur", cible: "role:designer", courte: false },
    { faire: "guide", texte: "guide.intro.designer", courte: false },
    { faire: "projecteur", cible: "role:programmeur", courte: false },
    { faire: "guide", texte: "guide.intro.programmeur", courte: false },
    { faire: "projecteur", cible: null },
    { faire: "guide", texte: "guide.c1.jetons", courte: false },
    { faire: "montrer", parties: ["orbite"] },
    { faire: "guide", texte: "guide.intro.orbite", courte: false },

    // --- Cycle 1, « le pitch » (4 heures chacun) ---------------------------------
    // Le Brief se joue à la station Brief et Backlog (GDD 0.30) : Vera, puis le choix des Must.
    { faire: "temps", cycle: 1, temps: "brief", station: "backlog", guide: "guide.c1.brief" },
    { faire: "montrer", parties: ["vera"] },
    { faire: "vera", texte: "vera.V1" },
    { faire: "attendre", ms: 6500, courte: { ms: 4500 } },
    { faire: "vera", texte: null },

    { faire: "zoom", backlog: true },
    { faire: "guide", texte: "guide.c1.musts" },
    { faire: "auBacklog", f: ["F02", "F07", "F09", "F06", "F13"] },
    // Lire un ticket : qui en est responsable (P ou D), ce qu'il rapporte (les étoiles), le travail qu'il demande (les efforts).
    { faire: "guide", texte: "guide.c1.ticket", sansAttendre: true, courte: false },
    { faire: "fiche", f: "F13", lire: 24000, courte: false },
    // Le Planning commence : qui fait quoi ? PIX se présente d'abord ; le Backlog se ferme et sa station
    // s'éteint, pour que le regard aille vers PIX.
    { faire: "zoom", backlog: false },
    { faire: "temps", temps: "planning", station: null, guide: "guide.c1.planning", courte: { guide: null } },
    { faire: "montrer", parties: ["pix"] },
    { faire: "projecteur", cible: "partie:pix" },
    { faire: "guide", texte: "guide.intro.pix" },
    { faire: "projecteur", cible: null },
    // Puis le Backlog se rouvre pour l'aiguillage, seul (sans les Idées) : les tickets en partent.
    // Sa station reste éteinte : c'est l'aiguillage (le Y) qui s'allume. Le panneau s'ouvre avec le message de K6.
    { faire: "zoom", backlog: "seul" },
    { faire: "guide", texte: "guide.c1.aiguillage", sansAttendre: true },
    // lire : le panneau reste ouvert longtemps, le temps de lire le message de K6 et le panneau.
    { faire: "aiguiller", sortie: "backlog", lire: 15000, courte: { lire: 10000 }, lignes: [
      { f: "F02", choix: "resp" },
      { f: "F07", choix: "resp" },
      { f: "F09", choix: "pix" },
      { f: "F06", choix: "resp" },
      { f: "F13", choix: "pix" }
    ] },
    // Dès l'assignation faite, la station Planning et prompt s'allume et les heures du chef de projet y volent,
    // pendant que K6 explique les deux voies.
    { faire: "zoom", backlog: false },
    { faire: "station", id: "prompt" },
    { faire: "guide", texte: "guide.c1.voies", sansAttendre: true, courte: false },
    { faire: "heure", role: "chef", station: "prompt" },
    { faire: "heure", role: "chef", station: "prompt" },
    // Le temps de finir de lire le message des deux voies (les heures volent pendant qu'on lit).
    { faire: "attendre", ms: 9000, courte: { ms: 1500 } },
    // Toujours au Planning : le chef de projet écrit les specs et les prompts.
    { faire: "guide", texte: "guide.c1.prompt", courte: false },
    // Leçon 1 : en amont, les specs (le temps du chef de projet, avant que PIX code).
    { faire: "guide", texte: "guide.lecon.1", sansAttendre: true },
    { faire: "lecon", n: 1, lire: 13000, courte: { lire: 9000 } },

    // Le Build est un moment important : la comète file vers le Build pendant que K6 parle ; on laisse le temps de lire.
    { faire: "temps", temps: "build", station: "build", guide: "guide.c1.build", ms: 8500, courte: { ms: 2500 } },
    { faire: "avancer", f: ["F09", "F13"] },
    { faire: "guide", texte: "guide.c1.pix", ms: 6500, courte: { ms: 2000 } },
    // GDD 0.93 : la grille d'aliens (F09) fait 2 efforts ; PIX la code avec F13 (3 efforts).
    { faire: "effort", f: "F09", qui: "pix", sansCarte: true },
    { faire: "effort", f: "F09", qui: "pix", sansCarte: true },
    { faire: "effort", f: "F13", qui: "pix", sansCarte: true },
    // Max code F02 et F07 (le prototype de Max : 1 effort chacun), Sam code F06 et garde 3 heures pour le Test.
    { faire: "guide", texte: "guide.c1.prod", ms: 1500 },
    { faire: "effort", f: "F02", qui: "humain" },
    { faire: "effort", f: "F07", qui: "humain" },
    { faire: "effort", f: "F06", qui: "humain" },
    // Leçon 2 : au milieu, le code va vite (PIX en un clin d'œil, les humains en 2 heures par effort).
    { faire: "guide", texte: "guide.lecon.2", sansAttendre: true },
    { faire: "lecon", n: 2, lire: 12000, courte: { lire: 8000 } },

    { faire: "temps", temps: "test", station: "test", guide: "guide.c1.test", courte: { guide: null } },
    { faire: "avancer", f: ["F02", "F07", "F06", "F09", "F13"] },
    { faire: "attendre", ms: 800 },

    { faire: "temps", temps: "release", station: "release", guide: "guide.c1.release" },
    { faire: "avancer", f: ["F02", "F07", "F06", "F09", "F13"] },
    { faire: "montrer", parties: ["communaute"] },
    { faire: "publier", f: ["F02", "F07", "F06", "F09", "F13"] },
    { faire: "montrer", parties: ["tableau"] },
    { faire: "projecteur", cible: "partie:tableau", courte: false },
    { faire: "guide", texte: "guide.intro.tableau", courte: false },
    // Les tokens dépensés par PIX au cycle 1 : 3 cases vides qui clignotent, il en reste 39.
    { faire: "projecteur", cible: "partie:tokens", courte: false },
    { faire: "guide", texte: "guide.c1.tokens", courte: false },
    { faire: "projecteur", cible: null, courte: false },
    { faire: "tableau", mvp: true },

    // K6 explique d'où viennent les gamers et le score pendant que les compteurs défilent.
    { faire: "temps", temps: "review", station: "feedback", guide: "guide.c1.review", sansAttendre: true },
    { faire: "tableau", gamers: 250, note: 1.5, score: 375 },
    { faire: "boucle", faites: 1 },
    { faire: "attendre", ms: 2500 },
    { faire: "rappel" },
    // La build MVP de Star Squadron : une pop-up propose d'y jouer (« Jouer » met la démo en pause).
    // Ses défauts sont ceux que les gamers signalent au Brief du cycle 2 (FB02, FB18, FB19).
    { faire: "guide", texte: "guide.c1.jouer", sansAttendre: true },
    { faire: "build", build: "mvp", lire: 14000 },

    // --- La fin de la démo courte : le bug du MVP, la leçon 3 en suspense, la carte de fin ----------
    // Le MVP a un bug (l'alien touché ne disparaît pas, la carte FB02 du cycle 2) : la case Review du goulot clignote.
    { faire: "guide", texte: "guide.courte.bug", seulement: "courte" },
    { faire: "teaser", n: 3, seulement: "courte" },
    { faire: "guide", texte: "guide.courte.lecon3", seulement: "courte" },
    // La carte de fin reste ouverte (pas de lecture automatique) : son bouton mène à Orbit sur Helioso Learning Center.
    { faire: "annonce", cycle: 1, fin: true, appel: "https://www.helioso.com/pages/HLCpage", lire: 3600000, seulement: "courte" },

    // --- Cycle 2, « premiers retours et première mise à jour » (4 heures chacun) ------------------------
    // Le cycle 2 démarre : on le dit clairement, le compteur des cycles sous le projecteur.
    // La démo courte s'arrête ici : le cycle 2 n'est que dans la démo complète.
    { faire: "projecteur", cible: "partie:cycles", courte: "fin" },
    { faire: "temps", cycle: 2, temps: "brief", station: null, guide: "guide.c2.debut", sansAttendre: true },
    // La grande annonce « Cycle 2 », reliée par un trait au deuxième rond des cycles (Continuer pour passer).
    { faire: "annonce", cycle: 2, lire: 14000 },
    { faire: "projecteur", cible: null },
    { faire: "station", id: "backlog" },
    { faire: "guide", texte: "guide.c2.brief" },
    // SCAN rejoint l'équipe : il se présente avant qu'on parle de lui (il grossit sous le projecteur, comme PIX).
    { faire: "montrer", parties: ["scan"] },
    { faire: "projecteur", cible: "partie:scan" },
    { faire: "guide", texte: "guide.intro.scan", ms: 11000 },
    { faire: "projecteur", cible: null },
    { faire: "guide", texte: "guide.c2.vera", sansAttendre: true },
    { faire: "vera", texte: "vera.V2" },
    { faire: "attendre", ms: 4500 },
    // Les cartes Événement, un nouvel élément du plateau : le paquet apparaît en grand, brille et s'ouvre
    // en éventail (comme PIX et SCAN qui grossissent quand ils se présentent), puis reprend sa place.
    { faire: "projecteur", cible: "partie:pioche-evenement", ms: 100 },
    { faire: "montrer", parties: ["pioche-evenement"], ms: 1200 },
    { faire: "guide", texte: "guide.intro.evenements", ms: 13000 },
    { faire: "projecteur", cible: null, ms: 800 },
    { faire: "guide", texte: "guide.c2.evenement", sansAttendre: true },
    { faire: "evenement", id: "E1" },
    // K6 lit la règle de l'événement : un événement change une règle, le temps d'un cycle.
    { faire: "projecteur", cible: "partie:evenement" },
    { faire: "guide", texte: "guide.c2.evenement.regle" },
    { faire: "projecteur", cible: null },
    { faire: "vera", texte: null },

    // Toujours au Brief : le tri des feedbacks (les heures du chef de projet volent vers Brief et Backlog).
    // Les cartes arrivent en deux temps, chacun avec sa raison : 1 carte par tranche de 100 gamers
    // (250 gamers : 2 cartes), puis les 2 cartes de l'événement E1.
    { faire: "zoom", backlog: true },
    { faire: "montrer", parties: ["pioche-feedback"] },
    { faire: "guide", texte: "guide.c2.feedback.gamers", sansAttendre: true },
    { faire: "feedback", id: ["FB18", "FB19"] },
    { faire: "projecteur", cible: "partie:evenement" },
    { faire: "guide", texte: "guide.c2.tri", sansAttendre: true },
    { faire: "feedback", id: ["FB02", "FB09"] },
    { faire: "projecteur", cible: null },
    // L'événement a joué son rôle : sa carte reste près de Vera, sans son texte.
    { faire: "evenementReduit" },
    { faire: "heure", role: "chef", station: "backlog" },
    { faire: "trier" },
    { faire: "trier" },
    { faire: "heure", role: "chef", station: "backlog" },
    { faire: "trier" },
    { faire: "guide", texte: "guide.c2.correctif", ms: 6000 },
    { faire: "trier" },
    // Le choix de l'équipe : quelles idées entrent au Backlog pour ce cycle ? Un panneau, comme l'assignation.
    { faire: "guide", texte: "guide.c2.choix", sansAttendre: true },
    { faire: "aiguiller", sortie: "idees", lire: 14000, lignes: [
      { f: "F17", choix: "backlog", detail: "aig.detail.gamers" },
      { f: "F18", choix: "backlog", detail: "aig.detail.gamers" },
      { f: "F10", choix: "backlog", detail: "aig.detail.equipe" },
      { f: "F06-c", choix: "backlog", detail: "aig.detail.correctif" },
      { f: "F05", choix: "backlog", detail: "aig.detail.equipe" },
      { f: "F01", choix: "idees", detail: "aig.detail.plustard" },
      { f: "F03", choix: "idees", detail: "aig.detail.plustard" },
      { f: "F04", choix: "idees", detail: "aig.detail.plustard" }
    ] },
    { faire: "auBacklog", f: ["F17", "F18", "F10", "F05"] },
    // Le Planning commence par l'assignation des tâches : c'est l'aiguillage (le Y) qui s'allume.
    { faire: "zoom", backlog: "seul" },
    { faire: "temps", temps: "planning", station: null, guide: "guide.c2.aiguillage", sansAttendre: true },
    { faire: "aiguiller", sortie: "backlog", lire: 11000, lignes: [
      { f: "F17", choix: "pix" },
      { f: "F18", choix: "resp" },
      { f: "F10", choix: "resp" },
      { f: "F06-c", choix: null, detail: "aig.detail.garde", grises: { pix: "aig.raison.specsNora" } },
      // Le Backlog est plein, mais l'équipe ne peut pas tout faire : F05 attend aussi.
      { f: "F05", choix: null, detail: "aig.detail.garde.max", grises: { pix: "aig.raison.pixplein" } }
    ] },
    { faire: "guide", texte: "guide.c2.attente", ms: 4500 },

    { faire: "zoom", backlog: false },
    { faire: "station", id: "prompt" },
    { faire: "guide", texte: "guide.c2.prompt", sansAttendre: true },
    { faire: "heure", role: "chef", station: "prompt" },
    { faire: "attendre", ms: 4000 },

    // D'abord PIX code : les 3 cases d'effort de F17 se remplissent (1 token chacune).
    { faire: "temps", temps: "build", station: "build", guide: "guide.c2.build", sansAttendre: true },
    { faire: "avancer", f: ["F17"] },
    { faire: "effort", f: "F17", qui: "pix", sansCarte: true },
    { faire: "effort", f: "F17", qui: "pix", sansCarte: true },
    { faire: "effort", f: "F17", qui: "pix", sansCarte: true },
    // Puis, nouveauté du cycle 2 : une carte Qualité vole sous chaque effort de PIX, face cachée, et clignote.
    { faire: "montrer", parties: ["pioche-test"] },
    { faire: "guide", texte: "guide.c2.cartestest", sansAttendre: true },
    { faire: "cartesTest", f: "F17", cartes: ["T03", "T02", "T04"] },
    { faire: "effort", f: "F18", qui: "humain" },
    { faire: "effort", f: "F10", qui: "humain" },
    // GDD 0.34 : les humains aussi font des bugs. Une carte du paquet Humain (ambre) se glisse sous chaque effort codé à la main.
    { faire: "montrer", parties: ["pioche-humain"] },
    { faire: "guide", texte: "guide.c2.cartehumain", sansAttendre: true },
    { faire: "cartesTest", f: "F18", cartes: ["H19"] },
    { faire: "cartesTest", f: "F10", cartes: ["H02"] },
    // L'autre question du Test, c'est fun ? (GDD 0.35) : une carte Fun sous chaque fonctionnalité finie,
    // faite par PIX ou par l'équipe. F10 n'est pas finie : pas encore de carte Fun.
    { faire: "montrer", parties: ["pioche-fun"] },
    { faire: "guide", texte: "guide.c2.cartesfun", sansAttendre: true },
    { faire: "carteFun", f: "F17", carte: "FN17" },
    { faire: "carteFun", f: "F18", carte: "FN01" },
    { faire: "guide", texte: "guide.c2.lent", ms: 4500 },

    { faire: "temps", temps: "test", station: "test", guide: "guide.c2.test" },
    { faire: "avancer", f: ["F17", "F18"] },
    { faire: "verifs", ms: 3500 },
    { faire: "montrer", parties: ["scan"] },
    // Est-ce que ça marche ? SCAN teste 2 efforts, le programmeur relit le 3e (une seule vérification par effort).
    { faire: "guide", texte: "guide.c2.scan", sansAttendre: true },
    { faire: "scanner", f: "F17", carte: "T03" },
    { faire: "scanner", f: "F17", carte: "T02" },
    { faire: "guide", texte: "guide.c2.codereview", sansAttendre: true },
    { faire: "codeReview", f: "F17", carte: "T04" },
    // Le code fait à la main se teste aussi (GDD 0.34) : SCAN vérifie l'effort de F18, et trouve un plantage.
    { faire: "guide", texte: "guide.c2.scanhumain", sansAttendre: true },
    { faire: "scanner", f: "F18", carte: "H19" },
    { faire: "verifs", actif: null },
    // GDD 0.59 : un seul problème par fonctionnalité aux cycles 1 et 2. GDD 0.76 : PIX ne corrige que son propre code.
    { faire: "guide", texte: "guide.c2.sortie", ms: 2500 },
    { faire: "aiguiller", sortie: "test", lignes: [
      { f: "F18", detail: "aig.detail.bloquant", choix: "corriger", grises: { corrigerpix: "aig.raison.pixsoncode" } }
    ] },
    { faire: "guide", texte: "guide.c2.corriger", sansAttendre: true },
    { faire: "corriger", f: "F18", carte: "H19" },
    // Est-ce que c'est fun ? Le designer joue toute la version (GDD 0.60) : sa dernière heure y passe.
    { faire: "guide", texte: "guide.c2.version", sansAttendre: true },
    { faire: "testVersion", f: ["F18", "F17"] },
    { faire: "verifs", actif: null },
    // PIX ne corrige pas un Pas fun, et le designer n'a plus d'heure.
    { faire: "guide", texte: "guide.c2.publier", ms: 2500 },
    { faire: "aiguiller", sortie: "test", lignes: [
      { f: "F17", detail: "aig.detail.pasfun", choix: "publier", grises: { corrigerpix: "aig.raison.pixfun", corriger: "aig.raison.heure" } }
    ] },
    // Leçon 3 : en aval, la review (le designer n'a plus d'heure pour corriger).
    { faire: "guide", texte: "guide.lecon.3", sansAttendre: true },
    { faire: "lecon", n: 3, lire: 13000 },
    { faire: "verifs", actif: false },

    { faire: "temps", temps: "release", station: "release", guide: "guide.c2.release" },
    { faire: "avancer", f: ["F17", "F18"] },
    { faire: "publier", f: ["F17", "F18"] },
    // GDD 0.37 et 0.51 : un crash revient tout seul ; le Pas fun de F17 ne se voit que dans les chiffres, une carte Feedback dira pourquoi.
    { faire: "guide", texte: "guide.c2.dette" },

    { faire: "temps", temps: "review", station: "feedback", guide: "guide.c2.review" },
    { faire: "tableau", gamers: 375, note: 2.5, score: 938 },
    { faire: "boucle", faites: 2 },
    { faire: "attendre", ms: 3000 },
    // La build Mise à jour de Star Squadron : le MVP + F17 (des éclats qu'on prend pour des tirs, le Pas fun FN17) + F18 (fond étoilé).
    // Le bug de F06 est toujours là ; les missiles des deux camps ont la même couleur (la carte FB12, juste après).
    { faire: "guide", texte: "guide.c2.jouer", sansAttendre: true },
    { faire: "build", build: "update", lire: 14000 },
    { faire: "feedback", id: ["FB12"] },
    { faire: "temps", guide: "guide.fin" },
    // La carte de fin, comme l'annonce d'un cycle : « Cycle 2 terminé », merci d'avoir suivi la démo.
    // Elle rappelle les 3 leçons, chacune avec ce qu'on a vu : on lui laisse plus de temps.
    { faire: "annonce", cycle: 2, fin: true, lire: 32000 }
  ]
};

// GDD 1.11 : dans le jeu, le fond étoilé (F18) est au programmeur. La démo animée garde son récit, où le designer
// le code au cycle 2 (le programmeur n'a plus d'heure pour lui) : ce fichier n'est chargé que par la démo (index.html).
window.SCENARIO.fonctionnalites.F18 = Object.assign({}, window.SCENARIO.fonctionnalites.F18, { resp: "designer" });
