// Le faux média local : la ville, les événements, les commerces et les missions des visiteurs. Tout est inventé.
// src : la source lue par le robot de collecte (F12) ; doublons : le même concert, vu par trois sources.
// Jour 0 = « aujourd'hui », le jeudi 3 juin. jour : l'écart en jours (négatif : déjà passé).
// base : saisi à la main dès le MVP ; les autres arrivent avec la mise à jour automatique (F12).
window.VILLE = { fr: {
  jours: ["jeudi", "vendredi", "samedi", "dimanche", "lundi", "mardi", "mercredi"],
  lieux: {
    quai: { nom: "Quai des Mariniers", x: 268, y: 196 }, halle: { nom: "La Halle", x: 170, y: 118 }, place: { nom: "Place du Marché", x: 208, y: 84 },
    parc: { nom: "Parc des Saules", x: 420, y: 92 }, tanneurs: { nom: "Salle des Tanneurs", x: 92, y: 186 }, stade: { nom: "Stade du Pré-Long", x: 486, y: 226 },
    mediatheque: { nom: "Médiathèque", x: 128, y: 62 }, musee: { nom: "Musée de la Batellerie", x: 340, y: 236 }, pont: { nom: "Pont Vieux", x: 306, y: 146 }
  },
  categories: {
    musique: { nom: "Musique", icone: "♪" }, famille: { nom: "Famille", icone: "☺" }, marche: { nom: "Marchés", icone: "✿" },
    sport: { nom: "Sport", icone: "➤" }, culture: { nom: "Culture", icone: "✦" }
  },
  // Ce que comprend la recherche intelligente (F14) : des envies, et la catégorie qui va avec.
  envies: { "danser musique chanter soir": "musique", "enfant petits neveux famille": "famille", "manger brocante acheter producteur": "marche", "courir bouger sport transpirer": "sport", "calme lire musee pluie peur": "culture" },
  troisLangues: ["Concerts", "Musique vivante", "Arts sonores", "Jeune public", "Tout public", "Parentalité", "Terroir", "Brocantes", "Déballages", "Sport loisir", "Sport santé", "Patrimoine", "Arts visuels", "Divers"],
  evenements: [
    { id: "vide", titre: "Vide-grenier du faubourg", cat: "marche", jour: -4, heure: "8h00", lieu: "place", prix: 0, org: "le comité du faubourg", base: 1, texte: "Une centaine de stands, et des trésors." },
    { id: "chorale", titre: "Chorale des Deux-Rives", cat: "musique", jour: -3, heure: "18h30", lieu: "tanneurs", prix: 5, org: "la chorale", base: 1, texte: "Trente voix et un accordéon." },
    { id: "yoga", titre: "Yoga au parc", cat: "sport", jour: -1, heure: "9h00", lieu: "parc", prix: 0, org: "le club Équilibre", base: 1, texte: "Apportez votre tapis." },
    { id: "lecture", titre: "Lecture à voix haute", cat: "culture", jour: 0, heure: "18h00", lieu: "mediatheque", prix: 0, org: "la médiathèque", base: 1, texte: "Des nouvelles policières, dans le noir." },
    { id: "marche", titre: "Marché des producteurs", cat: "marche", jour: 1, heure: "8h00", lieu: "place", prix: 0, org: "la mairie", base: 1, texte: "Fromages, fraises, miel et pain au levain." },
    { id: "concert", titre: "Concert des Mariniers", cat: "musique", jour: 2, heure: "20h00", lieu: "quai", prix: 0, org: "l'école de musique", base: 1, texte: "Fanfare et chansons, les pieds dans l'eau." },
    { id: "course", titre: "Course des Trois Ponts", cat: "sport", jour: 2, heure: "10h00", lieu: "pont", prix: 6, org: "l'athlétic club", base: 1, texte: "5 ou 10 km, au choix." },
    { id: "marionnettes", titre: "Marionnettes du dimanche", cat: "famille", jour: 3, heure: "15h00", lieu: "tanneurs", prix: 8, org: "la compagnie Ficelle", base: 1, famille: 1, texte: "Un loup, trois cochons et un architecte." },
    { id: "contes", titre: "Contes au bord de l'eau", cat: "famille", jour: 3, heure: "15h30", lieu: "parc", prix: 0, org: "la médiathèque", base: 1, famille: 1, texte: "Sous le grand saule, dès 4 ans." },
    { id: "expo", titre: "Expo : cent ans de péniches", cat: "culture", jour: 6, heure: "10h00", lieu: "musee", prix: 4, org: "le musée", base: 1, texte: "Maquettes, photos et vraies casquettes." },

    { id: "electro", src: "page de l'association", titre: "Nuit électro", cat: "musique", jour: 2, heure: "21h00", lieu: "halle", prix: 12, org: "l'association Watt", annule: 1, texte: "Trois DJ sous la verrière." },
    { id: "atelier", src: "API de la mairie", titre: "Atelier cerf-volant", cat: "famille", jour: 2, heure: "14h00", lieu: "parc", prix: 3, org: "la maison des jeunes", famille: 1, texte: "On fabrique, puis on fait voler." },
    { id: "jazz", src: "page de l'école", titre: "Jazz à la Halle", cat: "musique", jour: 8, heure: "20h30", lieu: "halle", prix: 10, org: "l'école de musique", texte: "Un quartet et des chaises longues." },
    { id: "foot", src: "résumé par l'IA", titre: "Finale du tournoi", cat: "sport", jour: 3, heure: "16h00", lieu: "stade", prix: 0, org: "l'US Orbelle", texte: "Orbelle contre Pont-Saint-Luc." },
    { id: "brocante", src: "API de la mairie", titre: "Brocante des quais", cat: "marche", jour: 9, heure: "7h00", lieu: "quai", prix: 0, org: "le comité des fêtes", texte: "Deux cents mètres de bonnes affaires." },
    { id: "visite", src: "API de l'office", titre: "Visite du Pont Vieux", cat: "culture", jour: 10, heure: "11h00", lieu: "pont", prix: 2, org: "l'office de tourisme", texte: "Avec la clé de la tour." },
    { id: "canoe", src: "résumé par l'IA", titre: "Initiation au canoë", cat: "sport", jour: 9, heure: "14h00", lieu: "quai", prix: 5, org: "le club nautique", famille: 1, texte: "Savoir nager, et accepter d'être mouillé." },
    { id: "cine", src: "API de la mairie", titre: "Cinéma en plein air", cat: "culture", jour: 15, heure: "22h00", lieu: "parc", prix: 0, org: "la mairie", famille: 1, texte: "Apportez un plaid." }
  ],
  copro: { id: "copro", titre: "Réunion de copropriété, bâtiment C", cat: "culture", jour: 1, heure: "18h30", lieu: "tanneurs", prix: 0, org: "le syndic", texte: "Ordre du jour : la chaudière." },
  doublons: [
    { id: "concert", titre: "CONCERT MARINIERS", cat: "musique", jour: 2, heure: "20h00", lieu: "quai", prix: 0, org: "l'école de musique", src: "API de la mairie" },
    { id: "concert", titre: "Fanfare sur le quai (Orbelle)", cat: "musique", jour: 2, heure: "20h", lieu: "quai", prix: 0, org: "l'école de musique", src: "résumé par l'IA" },
    { id: "marche", titre: "Marché de producteurs locaux", cat: "marche", jour: 1, heure: "8h", lieu: "place", prix: 0, org: "la mairie", src: "résumé par l'IA" }
  ],
  commerces: [
    ["Boulangerie Le Bon Levain", "4, place du Marché", "Mardi à dimanche, 7h à 19h30", "Le pain qui a du temps."],
    ["Librairie La Page Cornée", "11, rue des Tanneurs", "Mardi à samedi, 10h à 19h", "Lire, c'est voyager."],
    ["Café du Pont", "2, quai des Mariniers", "Tous les jours, 8h à 23h", "La terrasse au fil de l'eau."],
    ["Fromagerie Chez Alma", "La Halle, stand 6", "Mardi à dimanche, 8h à 13h", "Affinée avec passion."],
    ["Cycles Orbelle", "27, avenue du Pré-Long", "Lundi à samedi, 9h à 18h", "On roule pour vous."],
    ["Fleurs du Saule", "3, allée du Parc", "Mercredi à dimanche, 9h à 19h", "Dites-le autrement."]
  ],
// Le programme de la Nuit : jour, heure, titre, lieu affiché, lieu sur le plan.
  fete: [["Samedi", "19h", "Ateliers ouverts : on visite, on essaie", "Place du Marché", "place"], ["Samedi", "20h30", "Le défi des jeunes entrepreneurs", "La Halle", "halle"], ["Samedi", "22h", "Concert et marché de nuit", "Quai des Mariniers", "quai"], ["Samedi", "minuit", "Les prix de la Nuit, puis feu d'artifice", "Pont Vieux", "pont"]],

  // Les habitants : leurs couleurs sur la carte.
  gens: {
    "Madeleine": { cheveux: "#d5d9dc", haut: "#7a4fa3", bas: "#54415f", peau: "#f2c9a0" },
    "Lucie": { cheveux: "#c23b6a", haut: "#23c2aa", bas: "#24313d", peau: "#d99f6c" },
    "Karim": { cheveux: "#1d1d24", haut: "#e39a32", bas: "#3a3f55", peau: "#b97a4b" },
    "Noé": { cheveux: "#c98a3d", haut: "#e0432f", bas: "#e0432f", peau: "#f2c9a0", chapeau: "#ffffff" },
    "Inès": { cheveux: "#3b2a20", haut: "#4d77b8", bas: "#ffffff", peau: "#d99f6c", chapeau: "#24313d" },
    "Basile": { cheveux: "#5e3a26", haut: "#24313d", bas: "#54687a", peau: "#8d5a3a" },
    "Zoé": { cheveux: "#e39a32", haut: "#c94f7c", bas: "#5c9a78", peau: "#f2c9a0" },
    "Achille": { cheveux: "#ffffff", haut: "#2c7a45", bas: "#7b5230", peau: "#f2c9a0", chapeau: "#7b5230" }
  },
  // Leurs demandes. cible : l'événement à trouver. si : seulement quand cette fonctionnalité est en ligne.
  // Une demande réussie ne revient jamais dans la même partie (site.js) : 2 au cycle 1, puis 3 par cycle.
  missions: [
    { id: "fraises", qui: "Madeleine", age: "74 ans", veut: "« Des fraises et du bon fromage, vendredi matin. »", cible: "marche", ok: "Madeleine a ses fraises. Elle vous en offre une.", rate: "Ce n'était pas le marché. Madeleine rentre avec son cabas vide." },
    { id: "quai", qui: "Lucie", age: "étudiante", veut: "« Un concert samedi soir, au bord de l'eau. »", cible: "concert", ok: "Lucie danse sur le quai !", rate: "Pas de fanfare ici. Lucie rentre chez elle.", rates: { electro: "Concert annulé ! Porte close. Le site ne le disait pas." } },
    { id: "gouter", qui: "Karim", age: "deux enfants", veut: "« Dimanche après-midi, avec les petits, et gratuit ! »", cible: "contes", ok: "Les enfants de Karim en redemandent.", rate: "Ce n'était pas pour eux. Karim improvise un goûter.", rates: { marionnettes: "8 € par personne ! Karim n'avait pas prévu ça." } },
    { id: "dossard", qui: "Noé", age: "dossard 42", veut: "« Je veux courir samedi matin. Ça part d'où ? »", cible: "course", ok: "Noé est au départ, et déjà essoufflé.", rate: "Personne en short ici. Noé court tout seul." },
    { id: "peniches", qui: "Inès", age: "fan de bateaux", veut: "« Il y a une expo sur les péniches, non ? »", cible: "expo", ok: "Inès essaie une vraie casquette de marinier.", rate: "Pas une péniche à l'horizon." },
    { id: "frisson", qui: "Basile", age: "écrivain", veut: "« Ce soir, une histoire qui fait peur. »", cible: "lecture", ok: "Basile sursaute à la première page. Ravi.", rate: "Basile n'a même pas peur." },
    { id: "neveux", qui: "Zoé", age: "tante de l'année", veut: "« Mes neveux adorent les loups et les cochons. »", cible: "marionnettes", ok: "Zoé rit plus fort que ses neveux.", rate: "Ni loup, ni cochon. Les neveux boudent." },
    { id: "bravo", qui: "Achille", age: "81 ans", veut: "« Je veux encourager des coureurs ! »", cible: "course", ok: "Achille crie si fort que tout le monde accélère.", rate: "Achille encourage un pigeon." },
    { id: "miel", qui: "Basile", age: "écrivain", veut: "« Du miel, vendredi matin. J'écris mieux avec du miel. »", cible: "marche", ok: "Basile finit le pot avant le chapitre.", rate: "Pas de miel. La page reste blanche." },
    { id: "fanfare", qui: "Noé", age: "jambes lourdes", veut: "« J'ai mal aux jambes. Une fanfare, vite ! »", cible: "concert", ok: "Noé danse encore avec son dossard.", rate: "Pas de fanfare. Noé a toujours mal aux jambes." },
    { id: "frere", qui: "Lucie", age: "grande sœur", veut: "« Mon petit frère a 5 ans. Des contes, dehors ? »", cible: "contes", ok: "Le petit frère de Lucie veut habiter dans le saule.", rate: "Pas de conte ici. Le petit frère raconte le sien, et c'est long." },
    { id: "ficelle", qui: "Madeleine", age: "mamie", veut: "« Des marionnettes, avec ma petite-fille. »", cible: "marionnettes", ok: "Madeleine a eu plus peur du loup que sa petite-fille.", rate: "Pas de marionnettes. Madeleine agite ses gants." },
    { id: "maquettes", qui: "Karim", age: "père de Lina", veut: "« Ma fille veut voir des maquettes de bateaux. »", cible: "expo", ok: "Lina veut une péniche pour son anniversaire.", rate: "Pas de maquette. Lina plie un bateau en papier." },
    { id: "coupable", qui: "Inès", age: "fan de polars", veut: "« Une enquête policière, lue dans le noir. »", cible: "lecture", ok: "Inès a trouvé le coupable. Elle n'a rien dit.", rate: "Pas d'enquête ici. Inès soupçonne le site." },
    { id: "jazz", qui: "Zoé", age: "genou fragile", veut: "« Du jazz, assise, avec quelque chose à boire. »", cible: "jazz", si: "F12", ok: "Zoé a trouvé la meilleure chaise longue.", rate: "Pas de jazz, pas de chaise longue." },
    { id: "etoiles", qui: "Achille", age: "81 ans", veut: "« Un film dehors, sous les étoiles. »", cible: "cine", si: "F12", ok: "Achille a apporté deux plaids. Quel seigneur.", rate: "Achille regarde un mur. Ce n'est pas un film." },
    { id: "cerfvolant", qui: "Karim", age: "deux enfants", veut: "« Fabriquer un cerf-volant avec mes enfants. »", cible: "atelier", si: "F12", ok: "Le cerf-volant vole. Karim aussi, un peu.", rate: "Pas de cerf-volant. Karim lance un sac en papier." },
    { id: "finale", qui: "Noé", age: "supporter", veut: "« La finale du tournoi ! Orbelle joue où ? »", cible: "foot", si: "F12", ok: "Orbelle marque. Noé n'a plus de voix.", rate: "Pas de ballon ici. Noé chante quand même." },
    { id: "tasses", qui: "Madeleine", age: "74 ans", veut: "« Une brocante au bord de l'eau, pour des tasses. »", cible: "brocante", si: "F12", ok: "Madeleine a six tasses. Elle en cherchait une.", rate: "Pas une seule tasse. Madeleine est très déçue." },
    { id: "tour", qui: "Basile", age: "écrivain", veut: "« Visiter la tour du pont, pour mon roman. »", cible: "visite", si: "F12", ok: "Basile a trouvé où cacher son fantôme.", rate: "Pas de tour ici. Le roman attendra." },
    { id: "rame", qui: "Inès", age: "fan de bateaux", veut: "« Cette fois, je veux ramer moi-même ! »", cible: "canoe", si: "F12", ok: "Inès est trempée, et très fière.", rate: "Pas de canoë. Inès rame dans le vide." }
  ],
  // Les secrets de la ville (carte-jeu.js), dans l'ordre du carnet : clé, texte, premier cycle, puis 1 s'il faut la belle carte (F10).
  secrets: {
    liste: [["pain", "Nourrir une oie, jusqu'à ce qu'elle se présente"], ["peche", "Pêcher autre chose qu'une botte"], ["papillon", "Attraper le papillon"],
      ["fromage", "Aider Gontran à voler un fromage", 2], ["ballon", "Interrompre un match, avec Gontran", 2], ["gouter", "Priver un habitant de son goûter", 2],
      ["chat", "Trouver le chat (sa queue rousse dépasse)", 3, 1], ["voisins", "Réveiller trois voisins, la nuit", 3, 1], ["taupe", "Saluer trois fois la taupe", 4], ["etoile", "Attraper une étoile filante, la nuit (patience !)", 5]],
    gontran: "KRONK ! Appelez-moi Gontran.", plan: "KRONK… (Il a un plan.)", bientot: "KRONK. (Il réfléchit à un mauvais coup.)", hamecon: "Cliquez pour pêcher !", taupe: ["Bonjour, madame.", "Encore vous ?", "Bon. On se tutoie ?"], etoile: "Un vœu : zéro bug.", vol: { fromage: "Hé ! Mon fromage !", ballon: "Arbitre ! L'oie !", gouter: "Mon goûter !" },
    peche: ["Une botte.", "L'autre botte. La paire !", "Un poisson ! Il s'appelle Bernard.", "Un téléphone. Il sonne.", "Une bouteille : « Au secours, je suis stagiaire. »", "Rien. Comme un lundi.", "Encore Bernard."],
    arbres: ["Une pomme !", "Une feuille. Merci.", "Un cerf-volant de 1998.", "L'arbre proteste.", "Trois noisettes et un écureuil vexé."], chat: "Miaou ? (Il dormait.)",
    voisins: ["C'est ouvert ! Ah non.", "Je n'ai rien commandé.", "Chut, le bébé !", "Vous venez pour la fuite ?", "Encore cette oie ?", "J'arrive ! Dans une heure."], papillon: "Attrapé ! Allez, file.",
    lieux: { quai: "La fanfare répète. Elle en a besoin.", halle: "Ça sent le fromage et la bonne affaire.", place: "Trois courgettes pour le prix de quatre.", parc: "Le saule pleure. On lui a dit que ça irait.", tanneurs: "Le rideau est tombé. On le recoud.", stade: "Zéro à zéro. Personne ne joue.", mediatheque: "Chut !", musee: "Une péniche. Une autre péniche. Oh, une péniche.", pont: "Il est vieux, mais il porte bien son nom." }
  },
  scarlett: { cheveux: "#c23b6a", haut: "#24313d", bas: "#e0432f", peau: "#f2c9a0", chapeau: "#c23b6a" },
  // L'XP gagnée à chaque version s'ajoute, d'un cycle à l'autre.
  niveaux: [[0, "Nouveau venu"], [150, "Voisin curieux"], [400, "Habitué des quais"], [800, "Guide de la ville"], [1300, "Ambassadeur"], [1900, "Légende d'Orbelle"]],

  t: {
    accroche: "Que faire à Orbelle ?", aujourdhui: "Aujourd'hui, jeudi 3 juin",
    accrocheFloue: "Portail territorial innovant", sousFloue: "Une expérience digitale au service de l'écosystème local.",
    agenda: "Agenda", commerces: "Commerçants", fete: "Nuit des Entrepreneurs", proposer: "Proposer un événement", apropos: "Qui sommes-nous ?", mentions: "Mentions légales", contact: "Contact", favoris: "Mes favoris",
    toutes: "Toutes", weekend: "Ce week-end", toutesDates: "Toutes les dates", chercher: "Chercher un événement", gratuit: "Gratuit", famille: "En famille", autour: "Autour de moi", vous: "Vous êtes ici", proches: "Du plus proche au plus loin", liste: "Les prochains événements", rien: "Aucun événement trouvé. Essayez un autre mot, ou enlevez un filtre.",
    retour: "← Retour à l'agenda", quand: "Quand", ou: "Où", prix: "Prix", verifie: "Vérifié le 2 juin auprès de l'organisateur", partager: "Partager", itineraire: "Itinéraire", ajouter: "Ajouter à mon agenda",
    manque: "Ce n'est pas encore sur le site", recharger: "Recharger la page", plante: "Le site ne répond plus",
demandeDe: "Scarlett cherche pour {x}", habitantN: "habitant {n} sur {total}",
    butTitre: "Votre but : aider les habitants d'Orbelle", butTexte: "{n} habitants, un par un, avec votre site.", commencer: "C'est parti →",
    etape1: "Ouvrez son événement dans la liste", etape2: "Cliquez son lieu sur la carte",
    cliquezLieu: "C'est le bon ? Emmenez {x} : cliquez ce lieu sur la carte →", versCarte: "Voir la carte →", planMuet: "Ce plan ne montre pas les événements. Choisissez d'abord dans la liste.", planBulle: "Je vais où ?", planNote: "Plan provisoire (Max)", rienLieu: "Rien de prévu ici.", touteListe: "Toute la liste", cetteVersion: "Dans cette version",
    rienIci: "{ou} : ce n'est pas là. Relisez la fiche.", rienFlou: "Personne ici… La fiche dit seulement « Centre-ville » !", encore: "Essayez un autre événement.",
    abandon: "Introuvable sur le site", elleYEst: "Si, il est bien sur le site. Cherchez encore !", pasTrouve: "{qui} rentre à la maison.", absente: "Cet événement n'est pas sur le site. {qui} rentre à la maison.",
    trouve: "Trouvé !", rate: "Raté", fauteSite: "La faute du site !", fauxJour: "Porte close : la fiche annonçait le mauvais jour.", fauxHeure: "La fiche disait {faux}, c'était à {vrai}. Tout est fini.", annuleAussi: "C'est annulé, et le site ne le disait pas.",
    verifieAvant: "La fiche était fausse, mais vous aviez vérifié chez l'organisateur.",
    suivant: "Habitant suivant →", versBilan: "Voir le bilan →", versNuit: "La Nuit commence →", refaire: "Rejouer",
    bilan: "{n} habitants sur {total} ont trouvé leur événement", bilanUn: "{n} habitant sur {total} a trouvé son événement", bilanSite: "Déçus par une erreur du site :", causeJour: "mauvais jour", causeHeure: "mauvaise heure", causeAnnule: "événement annulé", causeAbsente: "événement absent du site", bilanBien: "Votre site a aidé tout le monde.", bilanMoyen: "Le site disait vrai : à vous de mieux chercher.",
    xp: "{n} XP", niveau: "Niveau {n}", kronk: "KRONK !", faim: "J'ai faim !", secretsBouton: "Secrets : {n} sur {total}", secretsTitre: "Les secrets d'Orbelle", lanuit: "☾ Voir la nuit", lejour: "☀ Voir le jour", secretsPied: "Rien d'obligatoire. Mais bon.", secretsCarte: "Avec la Carte des événements", secretsSuite: "D'autres arrivent au prochain cycle.", rester: "Rester sur la carte", secretTrouve: "Secret trouvé ! +10 XP", secretsTous: "Tous les secrets ! Orbelle vous adore. +50 XP", explorer: "Se promener en ville", libre: "Ville en liberté : cliquez partout !", planVille: "La carte d'Orbelle : cliquez un lieu",
    nuitTitre: "La Nuit des Entrepreneurs", nuitBut: "Ouvrez la Nuit : allumez ses 4 lieux, dans l'ordre du programme.", nuitEtape1: "Lisez le programme sur le site", nuitEtape2: "Cliquez les lieux dans l'ordre : {n} sur {total}",
    nuitAide: "Le programme est sur le site, page « Nuit des Entrepreneurs ».", nuitPasEncore: "Pas encore ! Relisez les heures du programme.", nuitFini: "Les 4 lieux brillent : la Nuit peut commencer !", nuitDeja: "Celui-là brille déjà.", gontran: "KRONK ! Gontran, l'oie géante, ouvre la Nuit.",
    partage: "Lien copié !", surPlace: "C'est ici, sur le Pont Vieux !", aPied: "{n} min à pied depuis le Pont Vieux.", ajoute: "Ajouté : {quand}.", ouvert: "Ouvert aujourd'hui", ouvertLundi: "Ouvert le lundi", champs: ["Nom de l'événement", "Date", "Lieu", "Votre e-mail"],
    vagueQuand: "Bientôt, en soirée", vagueOu: "Centre-ville", source: "source : {x}", iaBavarde: "« Quelle merveilleuse question ! La notion d'événement traverse l'histoire de l'humanité. Dans cette réponse, nous verrons d'abord… »",
    nouveau: "Nouveau ce cycle", dejaEnLigne: "Déjà en ligne", bloquant: "Bug bloquant", mineur: "Bug mineur", pasclair: "Pas clair", mvp: "Le MVP : les 5 indispensables",
    lettreTitre: "La lettre du jeudi", lettreTexte: "Le programme du week-end, chaque jeudi, par e-mail.", inscrire: "Je m'inscris", lettreOui: "J'accepte de recevoir la lettre. Je peux me désinscrire à tout moment.", lettreCase: "Cochez d'abord la case.", lettreMerci: "C'est noté ! Première lettre jeudi prochain.", lettreMineur: "« Bonjour {prénom}, voici votre week-end ! »",
    envoyer: "Envoyer", propMerci: "Merci ! Nora vérifie, puis publie. Réponse sous deux jours.", propPasse: "Merci ! « Loto du club », le 12 mars dernier, sera bientôt en ligne.",
    legal: "Éditeur : mairie d'Orbelle, 1 place du Marché. Directrice de la publication : Vera, maire d'Orbelle. Hébergeur : Nuage d'ici, 1 rue des Serveurs, Orbelle.", legalContact: "Nous écrire : bonjour@live.orbelle", legalFaute: "Nous écrire : bonjour@live.orbele",
    qui: "Orbelle Live est fait par Nora, Sam et Max, trois amis qui habitent Orbelle, pour la mairie. Nos informations viennent des organisateurs. Une erreur ? Écrivez-nous.",
    quiFlou: "Depuis toujours, l'humain est au cœur de notre vision. Dans un monde en mutation, nous croyons à la force du lien, à l'audace des territoires et à l'intelligence collective, au service d'un avenir désirable.",
    orgaAccueil: "Vous êtes chez {org}. Votre événement est par ici :", orgaVoir: "Voir la page →", orgaBienvenue: "Bienvenue !", orgaOfficiel: "Date officielle", orgaAnnule: "ANNULÉ", orgaActu: "En ce moment :", orga404: "Cette page n'existe pas.", orgaRetour: "← Revenir sur Orbelle Live", orgaFermer: "Fermer l'onglet ×",
    position: "Orbelle Live veut votre position, pour trier les événements du plus proche au plus loin.", positionFloue: "Orbelle Live veut connaître votre position.", accepter: "Accepter", refuser: "Refuser", fauxLorem: "Lorem ipsum dolor sit amet, consectetur."
  }
},
// La version anglaise du site (F23) : les pages du site, pas le mini-jeu. Les noms des lieux ne se traduisent pas.
en: {
  jours: ["Thursday", "Friday", "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"],
  categories: { musique: "Music", famille: "Family", marche: "Markets", sport: "Sport", culture: "Culture" },
  accrocheMineur: "What to make at Orbelle?", voirSite: "Visit the organiser's website",
  evenements: {
    vide: ["Neighbourhood flea market", "A hundred stalls, and a few treasures."], chorale: ["Deux-Rives choir", "Thirty voices and one accordion."], yoga: ["Yoga in the park", "Bring your own mat."],
    lecture: ["Stories read aloud", "New crime stories, in the dark."], marche: ["Farmers' market", "Cheese, strawberries, honey and sourdough bread."], concert: ["Mariniers concert", "Brass band and songs, with your feet in the water."],
    course: ["Three Bridges race", "5 or 10 km, your choice."], marionnettes: ["Sunday puppet show", "A wolf, three pigs and an architect."], contes: ["Riverside storytime", "Under the big willow, ages 4 and up."],
    expo: ["Exhibition: 100 years of barges", "Models, photos and real bargemen's caps."], electro: ["Electro night", "Three DJs under the glass roof."], atelier: ["Kite workshop", "Make it, then fly it."],
    jazz: ["Jazz at La Halle", "A quartet and some deckchairs."], foot: ["Tournament final", "Orbelle against Pont-Saint-Luc."], brocante: ["Riverside antiques fair", "Two hundred metres of bargains."],
    visite: ["Pont Vieux tour", "With the key to the tower."], canoe: ["Canoeing for beginners", "You must be able to swim, and happy to get wet."], cine: ["Open-air cinema", "Bring a blanket."], copro: ["Building C co-owners' meeting", "On the agenda: the boiler."]
  },
  commerces: ["Tuesday to Sunday, 7am to 7:30pm", "Tuesday to Saturday, 10am to 7pm", "Every day, 8am to 11pm", "Tuesday to Sunday, 8am to 1pm", "Monday to Saturday, 9am to 6pm", "Wednesday to Sunday, 9am to 7pm"],
  fete: [["Saturday", "7pm", "Open workshops: look around, have a go", "Place du Marché"], ["Saturday", "8:30pm", "The young entrepreneurs' challenge", "La Halle"], ["Saturday", "10pm", "Concert and night market", "Quai des Mariniers"], ["Saturday", "midnight", "Awards, then fireworks", "Pont Vieux"]],
  t: {
    accroche: "What's on in Orbelle?", aujourdhui: "Today, Thursday 3 June", agenda: "What's on", commerces: "Shops", fete: "Entrepreneurs' Night", proposer: "Submit an event", apropos: "About us", mentions: "Legal notice", contact: "Contact", favoris: "My favourites",
    toutes: "All", weekend: "This weekend", toutesDates: "All dates", chercher: "Search for an event", gratuit: "Free", famille: "Family friendly", autour: "Near me", vous: "You are here", proches: "Nearest first", liste: "Upcoming events", rien: "No events found. Try another word, or remove a filter.", touteListe: "Full list", rienLieu: "Nothing planned here.",
    retour: "← Back to all events", quand: "When", ou: "Where", prix: "Price", verifie: "Checked on 2 June with the organiser", partager: "Share", itineraire: "Directions", ajouter: "Add to my calendar", source: "source: {x}",
    partage: "Link copied!", surPlace: "It's right here, on the Pont Vieux!", aPied: "{n} min walk from the Pont Vieux.", ajoute: "Added: {quand}.", ouvert: "Open today", ouvertLundi: "Open on Mondays", champs: ["Event name", "Date", "Place", "Your email"], envoyer: "Send", propMerci: "Thank you! Nora will check it, then publish it. You'll hear from us within two days.",
    lettreTitre: "The Thursday newsletter", lettreTexte: "The weekend programme, every Thursday, by email.", inscrire: "Sign me up", lettreOui: "I agree to receive the newsletter. I can unsubscribe at any time.", lettreCase: "Please tick the box first.", lettreMerci: "Done! Your first newsletter arrives next Thursday.",
    legal: "Publisher: Orbelle town hall, 1 place du Marché. Publication director: Vera, mayor of Orbelle. Host: Nuage d'ici, 1 rue des Serveurs, Orbelle.", legalContact: "Write to us: bonjour@live.orbelle",
    qui: "Orbelle Live is made by Nora, Sam and Max, three friends who live in Orbelle, for the town hall. Our information comes from the organisers. Spotted a mistake? Write to us.",
    position: "Orbelle Live wants your location, to sort events from nearest to farthest.", positionFloue: "Orbelle Live wants to know your location.", accepter: "Allow", refuser: "Refuse"
  }
} };
