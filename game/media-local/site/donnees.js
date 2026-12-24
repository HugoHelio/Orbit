// Le faux média local : la ville, les événements, les commerces et les missions des visiteurs. Tout est inventé.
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

    { id: "electro", titre: "Nuit électro", cat: "musique", jour: 2, heure: "21h00", lieu: "halle", prix: 12, org: "l'association Watt", annule: 1, texte: "Trois DJ sous la verrière." },
    { id: "atelier", titre: "Atelier cerf-volant", cat: "famille", jour: 2, heure: "14h00", lieu: "parc", prix: 3, org: "la maison des jeunes", famille: 1, texte: "On fabrique, puis on fait voler." },
    { id: "jazz", titre: "Jazz à la Halle", cat: "musique", jour: 8, heure: "20h30", lieu: "halle", prix: 10, org: "l'école de musique", texte: "Un quartet et des chaises longues." },
    { id: "foot", titre: "Finale du tournoi", cat: "sport", jour: 3, heure: "16h00", lieu: "stade", prix: 0, org: "l'US Orbelle", texte: "Orbelle contre Pont-Saint-Luc." },
    { id: "brocante", titre: "Brocante des quais", cat: "marche", jour: 9, heure: "7h00", lieu: "quai", prix: 0, org: "le comité des fêtes", texte: "Deux cents mètres de bonnes affaires." },
    { id: "visite", titre: "Visite du Pont Vieux", cat: "culture", jour: 10, heure: "11h00", lieu: "pont", prix: 2, org: "l'office de tourisme", texte: "Avec la clé de la tour." },
    { id: "canoe", titre: "Initiation au canoë", cat: "sport", jour: 9, heure: "14h00", lieu: "quai", prix: 5, org: "le club nautique", famille: 1, texte: "Savoir nager, et accepter d'être mouillé." },
    { id: "cine", titre: "Cinéma en plein air", cat: "culture", jour: 15, heure: "22h00", lieu: "parc", prix: 0, org: "la mairie", famille: 1, texte: "Apportez un plaid." }
  ],
  copro: { id: "copro", titre: "Réunion de copropriété, bâtiment C", cat: "culture", jour: 1, heure: "18h30", lieu: "tanneurs", prix: 0, org: "le syndic", texte: "Ordre du jour : la chaudière." },
  commerces: [
    ["Boulangerie Le Bon Levain", "4, place du Marché", "Mardi à dimanche, 7h à 19h30", "Le pain qui a du temps."],
    ["Librairie La Page Cornée", "11, rue des Tanneurs", "Mardi à samedi, 10h à 19h", "Lire, c'est voyager."],
    ["Café du Pont", "2, quai des Mariniers", "Tous les jours, 8h à 23h", "La terrasse au fil de l'eau."],
    ["Fromagerie Chez Alma", "La Halle, stand 6", "Mardi à dimanche, 8h à 13h", "Affinée avec passion."],
    ["Cycles Orbelle", "27, avenue du Pré-Long", "Lundi à samedi, 9h à 18h", "On roule pour vous."],
    ["Fleurs du Saule", "3, allée du Parc", "Mercredi à dimanche, 9h à 19h", "Dites-le autrement."]
  ],
  fete: [["Vendredi", "19h", "Retraite aux flambeaux", "Pont Vieux"], ["Samedi", "14h", "Joutes sur l'eau", "Quai des Mariniers"], ["Samedi", "23h", "Feu d'artifice", "Pont Vieux"], ["Dimanche", "12h", "Banquet des Deux-Rives", "La Halle"]],

  // Les missions : l'équipe se met à la place d'un visiteur. cible : l'événement à trouver.
  missions: [
    { qui: "Madeleine, 74 ans", veut: "« Le marché des producteurs, c'est quel jour ? »", cible: "marche", ok: "Madeleine a ses fraises.", rate: "Ce n'était pas le marché : Madeleine rentre avec son cabas vide." },
    { qui: "Lucie, étudiante", veut: "« Un concert samedi soir, au bord de l'eau. »", cible: "concert", ok: "Lucie danse sur le quai.", rate: "Pas de fanfare ici : Lucie rentre chez elle.", rates: { electro: "Concert annulé ! Lucie trouve porte close. Le site ne le disait pas." } },
    { qui: "Karim, deux enfants", veut: "« Dimanche après-midi, avec les enfants, et gratuit ! »", cible: "contes", ok: "Les enfants de Karim en redemandent.", rate: "Ce n'était pas pour eux : Karim improvise un goûter.", rates: { marionnettes: "8 € par personne ! Karim n'avait pas prévu ça." } }
  ],

  t: {
    accroche: "Que faire à Orbelle ?", sous: "Les sorties de la ville, au même endroit.", aujourdhui: "Aujourd'hui, jeudi 3 juin",
    accrocheFloue: "Portail territorial innovant", sousFloue: "Une expérience digitale au service de l'écosystème local.",
    agenda: "Agenda", commerces: "Commerçants", fete: "Fête du Fleuve", proposer: "Proposer un événement", apropos: "Qui sommes-nous ?", mentions: "Mentions légales", contact: "Contact", favoris: "Mes favoris",
    toutes: "Toutes", weekend: "Ce week-end", toutesDates: "Toutes les dates", chercher: "Chercher une sortie", gratuit: "Gratuit", famille: "En famille", autour: "Autour de moi", liste: "Les prochaines sorties", rien: "Aucune sortie trouvée. Essayez un autre mot, ou enlevez un filtre.",
    jyvais: "J'y vais !", retour: "← Retour à l'agenda", quand: "Quand", ou: "Où", prix: "Prix", verifie: "Vérifié le 2 juin auprès de l'organisateur", partager: "Partager", itineraire: "Itinéraire", ajouter: "Ajouter à mon agenda",
    manque: "Ce n'est pas encore sur le site", recharger: "Recharger la page", plante: "Le site ne répond plus",
    missionN: "Visiteur {n} sur {total}", abandon: "Il ne trouve pas", suivant: "Visiteur suivant →", bilan: "{n} visiteur(s) sur {total} ont trouvé leur sortie", libre: "Visiter librement", refaire: "Recommencer", secondes: "{n} s", pasTrouve: "Pas trouvé : ce visiteur est parti chercher ailleurs.", fauxJour: "La fiche annonçait le mauvais jour : porte close !",
    nouveau: "Nouveau ce cycle", dejaEnLigne: "Déjà en ligne", bloquant: "Bug bloquant", mineur: "Bug mineur", pasclair: "Pas clair", mvp: "Le MVP : les 5 indispensables",
    lettreTitre: "La lettre du jeudi", lettreTexte: "Le programme du week-end, chaque jeudi, par e-mail.", inscrire: "Je m'inscris", lettreOui: "J'accepte de recevoir la lettre. Je peux me désinscrire à tout moment.", lettreMerci: "C'est noté ! Première lettre jeudi prochain.", lettreMineur: "« Bonjour {prénom}, voici votre week-end ! »",
    envoyer: "Envoyer", propMerci: "Merci ! Nora vérifie, puis publie. Réponse sous deux jours.", propPasse: "Merci ! « Loto du club », le 12 mars dernier, sera bientôt en ligne.",
    legal: "Éditeur : Les Vitrines d'Orbelle, association des commerçants. Directrice de la publication : Vera. Hébergeur : Nuage d'ici, 1 rue des Serveurs, Orbelle.", legalContact: "Nous écrire : bonjour@orbelle-live.example", legalFaute: "Nous écrire : bonjour@orbele-live.example",
    qui: "Orbelle Live est fait par Nora, Sam et Max, trois amis qui habitent Orbelle, pour l'association Les Vitrines d'Orbelle. Nos informations viennent des organisateurs. Une erreur ? Écrivez-nous.",
    quiFlou: "Depuis toujours, l'humain est au cœur de notre vision. Dans un monde en mutation, nous croyons à la force du lien, à l'audace des territoires et à l'intelligence collective, au service d'un avenir désirable.",
    orgaAccueil: "Vous êtes sur le site de {org}. Cherchez votre événement dans nos rubriques.", orgaDirect: "La page de « {titre} », chez {org} : tout est là.", orga404: "Erreur 404. Cette page n'existe pas.", orgaRetour: "← Revenir sur Orbelle Live", orgaFermer: "Fermer l'onglet ×",
    position: "Orbelle Live veut connaître votre position.", accepter: "Accepter", refuser: "Refuser", fauxLorem: "Lorem ipsum dolor sit amet, consectetur."
  }
} };
