// Orbit : Média local — tout le contenu du scénario : fonctionnalités, défauts, cartes Feedback, fiches de specs, récit.
// Lu par le plateau (js/scenario-media.js) et par le site que l'équipe construit (site/).
// Règle d'or : mêmes numéros, mêmes efforts, mêmes responsables que « Orbit : Studio » (F01 à F24, FB01 à FB43).
// L'équilibrage déjà simulé reste donc valable ; seuls les mots et le produit changent.
// Le GDD : docs/media-local/gdd-orbit-media-local.md.

window.MEDIA = { fr: {
  ville: "Orbelle",
  site: "Orbelle Live",
  studio: "Orbital Média",

  // --- Les fonctionnalités : nom, puis ce qu'on lit sur leurs cartes -----------------------------------
  // b : bug bloquant ; m : bug mineur ; c : « Pas clair » (le Pas fun de Studio).
  fonctionnalites: {
    F02: { nom: "Page d'accueil", b: "La page d'accueil reste blanche.", m: "Le nom de la ville est mal écrit : « Orbele ».", c: "« Portail territorial innovant » : on ne comprend pas à quoi sert le site." },
    F09: { nom: "Liste des événements", b: "La liste est vide : aucun événement ne s'affiche.", m: "Un événement apparaît deux fois dans la liste.", c: "Les événements sont dans le désordre : il faut tout lire." },
    F07: { nom: "Fiche d'un événement", b: "Fausse information : la fiche annonce le mauvais jour.", m: "L'heure s'affiche mal : « 20h0 ».", c: "La date est écrite tout en bas, en tout petit." },
    F06: { nom: "Lien vers l'organisateur", b: "Le lien mène à une page qui n'existe pas.", m: "Le lien s'ouvre deux fois.", c: "« Cliquez ici » : on ne sait pas où mène le lien." },
    F13: { nom: "Mentions légales et contact", b: "La page des mentions légales est vide : le site n'est pas en règle.", m: "L'adresse de contact a une faute : le message revient.", c: "Le contact est écrit gris sur gris : on ne le trouve pas." },

    F01: { nom: "Filtre par catégorie", b: "Choisir « Musique » fait planter la page.", m: "Un vide-grenier est rangé dans « Musique ».", c: "Quatorze catégories : on ne sait pas laquelle choisir." },
    F03: { nom: "Filtre « Ce week-end »", b: "Choisir « Ce week-end » fait planter la page.", m: "« Ce week-end » oublie le dimanche.", c: "Il faut taper la date à la main, au format AAAA-MM-JJ." },
    F04: { nom: "Pages des commerçants", b: "La page des commerçants ne s'ouvre pas.", m: "La boulangerie est affichée ouverte un jour de fermeture.", c: "Ni adresse ni horaires : juste un slogan par commerce." },
    F05: { nom: "Autour de moi", b: "Le site se fige quand on accepte d'être localisé.", m: "Une distance sur deux est en miles.", c: "Le site demande votre position dès l'arrivée, sans dire pourquoi." },
    F10: { nom: "Carte des événements", b: "La carte reste grise : aucun point ne s'affiche.", m: "Un événement est tombé dans la rivière.", c: "Tous les points sont empilés sur la même place." },
    F19: { nom: "Page « Qui sommes-nous ? »", b: "La page « Qui sommes-nous ? » ne s'ouvre pas.", m: "Un faux texte est resté : « Lorem ipsum ».", c: "Un long discours, et pas un nom : on ne sait pas qui fait le site." },

    F08: { nom: "Badge « Vérifié le… »", b: "Toutes les fiches disent « Vérifié », même celle d'un concert annulé.", m: "Une fiche est vérifiée… le 31 juin.", c: "Un petit ✓ gris, sans un mot : personne ne sait ce qu'il veut dire." },
    F12: { nom: "Mise à jour automatique de l'agenda", b: "La collecte a vidé l'agenda : plus aucun événement.", m: "Un concert annulé est toujours affiché.", c: "Une réunion de copropriété s'affiche entre deux concerts." },
    F14: { nom: "Recherche", b: "Chercher un mot fait planter le site.", m: "« marche » ne trouve pas « marché ».", c: "Rien trouvé ? La page reste vide, sans un mot." },
    F15: { nom: "Couleurs et icônes par catégorie", b: "Avec les icônes, la liste ne s'affiche plus.", m: "Le marché porte l'icône d'un concert.", c: "Cinq nuances du même vert : on ne distingue rien." },
    F16: { nom: "Formulaire « Proposer un événement »", b: "Le bouton « Envoyer » efface tout ce qu'on a écrit.", m: "Le formulaire accepte une date déjà passée.", c: "Vingt-deux champs obligatoires pour annoncer un loto." },
    F17: { nom: "Lettre du jeudi", b: "L'inscription à la lettre fait planter le site.", m: "La lettre commence par « Bonjour {prénom} ».", c: "La case est déjà cochée : on s'inscrit sans le savoir." },
    F18: { nom: "Photos des événements", b: "Les photos n'en finissent pas de charger : la liste ne vient jamais.", m: "Une photo est toute étirée.", c: "La même photo de la mairie partout." },
    F20: { nom: "Page spéciale Fête du Fleuve", b: "Ouvrir le programme de la fête fait planter le site.", m: "Le compte à rebours annonce « J − (−1) ».", c: "Le programme est une image minuscule, illisible sur un téléphone." },
    F21: { nom: "Étiquettes « Gratuit » et « En famille »", b: "Cocher « Gratuit » fait planter la page.", m: "Un spectacle à 8 € est marqué « Gratuit ».", c: "« G », « F » : personne ne comprend les étiquettes." },

    F22: { nom: "Bouton « Ajouter à mon agenda »", b: "Ajouter à l'agenda fait planter le site.", m: "L'événement s'ajoute une heure trop tard.", c: "Le bouton ne dit rien : on clique cinq fois." },
    F23: { nom: "Version anglaise", b: "Passer en anglais vide toute la page.", m: "« Que faire à Orbelle ? » devient « What to make at Orbelle? ».", c: "Seul le menu est traduit." },
    F24: { nom: "Mes favoris", b: "Mettre un favori fait planter le site.", m: "Le favori disparaît quand on ferme la fiche.", c: "Le cœur se remplit, mais rien ne montre ses favoris." }
  },

  // --- Les cartes Feedback : la voix des visiteurs ------------------------------------------------------
  feedback: {
    FB01: "Le lien m'envoie sur la page d'accueil de l'organisateur. À moi de chercher !",
    FB02: "Je clique sur le lien, et je perds votre site.",
    FB03: "La fiche ne dit pas le prix ! Je suis arrivée sans monnaie : c'était 8 €.",
    FB04: "Toujours la même liste que la semaine dernière. Rien de neuf à Orbelle ?",
    FB05: "Les événements déjà passés sont en haut de la liste. Et ce soir, alors ?",
    FB06: "Je voudrais garder mes sorties préférées dans un coin.",
    FB07: "Pas de recherche ? J'ai dû tout lire pour trouver une brocante.",
    FB08: "Je choisis « Musique », et j'ai des concerts pour tout le mois. Et ce week-end ?",
    FB09: "Tout marche, même sur mon vieux téléphone. Bravo.",
    FB10: "Qui me dit que ces horaires sont encore bons ?",
    FB11: "J'organise le loto du club. Je l'annonce où ?",
    FB12: "Concert, marché, vide-grenier : tout se ressemble dans la liste.",
    FB13: "On pourrait l'ajouter à mon agenda en un clic ?",
    FB14: "Pour filtrer, j'ai dû taper « 2027-06-05 ». Sérieusement ?",
    FB16: "C'est joli, et on s'y retrouve. Continuez !",
    FB17: "Avec trois enfants, je cherche surtout du gratuit.",
    FB18: "J'oublie toujours de revenir voir. Vous pourriez m'écrire, le jeudi ?",
    FB19: "Que du texte… On ne voit pas à quoi ressemblent les sorties.",
    FB20: "Mes beaux-parents anglais arrivent en juin. Une version en anglais ?",
    FB21: "J'ai découvert une libraire à deux rues de chez moi. Merci !",
    FB22: "Depuis que l'agenda se remplit tout seul, il y a de tout. Qui vérifie ?",
    FB23: "Ouvrez les commentaires sous chaque événement, on va s'amuser !",
    FB24: "Et la Fête du Fleuve ? Il lui faudrait une page rien que pour elle !",
    FB25: "Depuis la dernière mise à jour, il y a un truc qui cloche…",
    FB26: "J'ai trouvé un problème dans la nouvelle version. Vous l'aviez vu ?",
    FB27: "C'était mieux avant, non ? Quelque chose ne va pas dans cette version.",
    FB28: "« Portail territorial innovant »… J'ai mis 2 minutes à comprendre que c'était un agenda.",
    FB29: "La date est tout en bas, en minuscule. Je l'ai cherchée 3 fois.",
    FB30: "10 événements dans le désordre : j'ai tout lu 2 fois.",
    FB31: "5 minutes pour trouver comment vous écrire. C'est gris sur gris !",
    FB32: "Je veux juste savoir quoi faire ce week-end !",
    FB33: "C'est où, la salle des Tanneurs ? Une carte, ce serait bien.",
    FB34: "Elle est belle, cette carte. Mais moi, je suis où ?",
    FB35: "Et les boutiques ? Je cherche qui est ouvert près du marché.",
    FB36: "Le sport ne m'intéresse pas. Je peux l'enlever ?",
    FB37: "C'est qui, derrière ce site ? La mairie ?",
    FB38: "Un bouton « ce week-end », et je reviens tous les vendredis.",
    FB39: "J'aimerais voir ce qui se passe dans mon quartier.",
    FB40: "Je suis au pont, à pied. Il y a quoi, tout près ?",
    FB41: "Après le concert, on mange où ?",
    FB42: "Moi, je ne cherche que des concerts.",
    FB43: "Dites-nous qui vous êtes, ça donnerait confiance."
  },

  // --- Les fiches de specs du cycle 1 (GDD de Studio, 1.0) ------------------------------------------------
  // lignes : [question, version claire, version floue, ce que PIX demande si on choisit la floue].
  // scenes : une petite image par ligne floue, puis l'image de fin (js/adaptation.js).
  fiches: {
    F13: {
      titre: "Mentions légales et contact",
      contexte: "PIX, il manque la page que personne ne lit, et que la loi demande.",
      intention: "On doit savoir qui publie le site, et pouvoir nous écrire.",
      lignes: [
        ["Que doit-on lire dans les mentions légales ?", "Qui publie le site, qui en est responsable et qui l'héberge.", "Un texte juridique comme sur les autres sites.", "« J'ai copié celui d'un marchand de chaussures. On garde ? »"],
        ["Où trouve-t-on la page ?", "Un lien en bas de toutes les pages.", "Quelque part sur le site.", "« Je l'ai mise dans un sous-menu du sous-menu. Quelqu'un la trouvera ? »"],
        ["Comment nous écrire ?", "Une adresse de l'association, lue chaque jour.", "L'adresse personnelle de Max, c'est plus rapide.", "« Tout Orbelle va écrire à Max, jour et nuit. C'est voulu ? »"]
      ],
      scenes: ["copie", "cachee", "perso"], fin: "legalBonne"
    },
    F06: {
      titre: "Lien vers l'organisateur",
      contexte: "PIX, sur chaque fiche, il faut un lien vers celui qui organise.",
      intention: "Un visiteur doit pouvoir vérifier, réserver, et revenir chez nous.",
      lignes: [
        ["Vers quelle page va le lien ?", "La page de l'événement, chez l'organisateur.", "Le site de l'organisateur.", "« J'arrive sur l'accueil de la mairie. Le concert est… quelque part ? »"],
        ["Que lit-on sur le bouton ?", "« Voir sur le site de la mairie ».", "« Cliquez ici ».", "« Cliquer ici pour aller où ? Les gens hésitent. »"],
        ["Comment s'ouvre la page ?", "Dans un nouvel onglet : notre site reste ouvert.", "À la place de notre site.", "« Le visiteur est parti, et il ne revient pas. C'est voulu ? »"]
      ],
      scenes: ["accueilMairie", "cliquezIci", "perdu"], fin: "lienBon"
    },
    F09: {
      titre: "Liste des événements",
      contexte: "PIX, il nous faut la liste de ce qui se passe à Orbelle.",
      intention: "En dix secondes, on doit trouver une sortie.",
      lignes: [
        ["Dans quel ordre ?", "Par date : le plus proche en premier.", "Dans l'ordre où on les ajoute.", "« Le concert de ce soir est en 9e position. On le voit quand ? »"],
        ["Que lit-on sur chaque ligne ?", "Le nom, le jour, l'heure et le lieu.", "Toute la description, pour être complet.", "« Trois événements remplissent l'écran. Et les autres ? »"],
        ["D'où viennent les informations ?", "Du site de chaque organisateur, relu par Nora.", "PIX complète ce qui manque.", "« Il manquait l'heure du marché : j'ai mis 14 h, ça sonnait bien. On garde ? »"]
      ],
      scenes: ["desordre", "pave", "invente"], fin: "listeBonne"
    }
  },

  // --- Le récit ---------------------------------------------------------------------------------------
  vera: {
    V1: "À Orbelle, il se passe mille choses, et personne n'est au courant ! Nous voulons un agenda en ligne des sorties de la ville. Montrez-le-nous à la Fête du Fleuve (★).",
    V2: "Les premiers visiteurs donnent leur avis. Écoutez-les, mais avec des pincettes : tous les retours ne se valent pas.",
    V3: "PIX a été mis à jour. Plus vite, ce n'est pas forcément mieux.",
    V4: "Je présente le site à la mairie : elle veut voir un vrai média, bien rempli. Un détail, ça passe ; une fausse information, non !",
    V5: "C'est la Fête du Fleuve ! Toute la ville va chercher le programme chez vous."
  },
  evenements: {
    E1: ["Les groupes de quartier s'animent !", "Si votre site a des visiteurs, piochez 2 cartes Feedback de plus ce cycle."],
    E2: ["Mise à jour du modèle IA de PIX. Plus rapide, toujours aussi sûr de lui.", "Désormais, PIX peut produire 6 efforts par cycle au lieu de 5."],
    E3: ["Vera présente le site à la mairie.", "À la Release : 11 fonctionnalités en ligne, sans bug bloquant. Sans bug : +0,5 de note. Un bug mineur : +0,25. Raté : −0,5. Sans mise à jour automatique : −0,25."],
    E4: ["Scarlett, journaliste au Courrier d'Orbelle, teste le site en direct.", "Ce cycle, un bug publié coûte double. Elle visite tout le site : chaque défaut en ligne fait baisser la note, un agenda jamais mis à jour aussi."],
    E5: ["SCAN est en maintenance.", "Ce cycle, SCAN ne peut faire aucun test."],
    E6: ["Les tokens IA augmentent.", "Ce cycle, chaque action d'un agent coûte 2 tokens."]
  },
  cycles: ["Le premier site", "Premiers visiteurs et première mise à jour", "PIX accélère", "La démo, devant la mairie", "La Fête du Fleuve"]
} };
