// Orbit : Média local — tout le contenu du scénario : fonctionnalités, défauts, cartes Feedback, fiches de specs, récit.
// Lu par le plateau (js/scenario-media.js) et par le site que l'équipe construit (site/).
// Règle d'or : mêmes numéros, mêmes efforts, mêmes responsables que « Orbit : Studio » (F01 à F24, FB01 à FB43).
// L'équilibrage déjà simulé reste donc valable ; seuls les mots et le produit changent.
// Le GDD : docs/media-local/gdd-orbit-media-local.md.

window.MEDIA = { fr: {
  ville: "Orbelle",
  site: "Orbelle Live",
  lancerDirect: "▶ Lancer le direct",
  studio: "Orbital Média",

  // --- Les fonctionnalités : nom, puis ce qu'on lit sur leurs cartes -----------------------------------
  // b : bug bloquant ; m : bug mineur ; c : « Pas clair » (le Pas fun de Studio).
  fonctionnalites: {
    F02: { nom: "Page d'accueil", b: "La page d'accueil reste blanche.", m: "Le nom de la ville est mal écrit : « Orbele ».", c: "« Portail territorial innovant » : on ne comprend pas à quoi sert le site." },
    F09: { nom: "Liste des événements", b: "La liste est vide : aucun événement ne s'affiche.", m: "Doublon : le même événement apparaît deux fois.", c: "Les événements sont dans le désordre : il faut tout lire." },
    F07: { nom: "Fiche d'un événement", b: "Mauvaise date : la fiche annonce le mauvais jour.", m: "Mauvais horaire : 8 h du matin devient 20 h.", c: "« Bientôt, en soirée, centre-ville » : ni jour, ni heure, ni adresse." },
    F06: { nom: "Lien vers l'organisateur", b: "Le lien mène à une page qui n'existe pas.", m: "Le lien s'ouvre deux fois.", c: "« Cliquez ici » : on ne sait pas où mène le lien." },
    F13: { nom: "Mentions légales et contact", b: "La page des mentions légales est vide : le site n'est pas en règle.", m: "L'adresse de contact a une faute : le message revient.", c: "Le contact est écrit gris sur gris : on ne le trouve pas." },

    F01: { nom: "Filtre par catégorie", b: "Choisir « Musique » fait planter la page.", m: "Un vide-grenier est rangé dans « Musique ».", c: "Quatorze catégories : on ne sait pas laquelle choisir." },
    F03: { nom: "Filtre « Ce week-end »", b: "Choisir « Ce week-end » fait planter la page.", m: "« Ce week-end » oublie le dimanche.", c: "Il faut taper la date à la main, au format AAAA-MM-JJ." },
    F04: { nom: "Pages des commerçants", b: "La page des commerçants ne s'ouvre pas.", m: "La boulangerie est affichée ouverte un jour de fermeture.", c: "Ni adresse ni horaires : juste un slogan par commerce." },
    F05: { nom: "Autour de moi", b: "Le site se fige quand on accepte d'être localisé.", m: "Une distance sur deux est en miles.", c: "Le site demande votre position dès l'arrivée, sans dire pourquoi." },
    F10: { nom: "Carte des événements", b: "La vraie carte ne s'affiche pas : il ne reste que le plan provisoire.", m: "Un événement est tombé dans la rivière.", c: "Tous les points sont empilés sur la même place." },
    F19: { nom: "Page « Qui sommes-nous ? »", b: "La page « Qui sommes-nous ? » ne s'ouvre pas.", m: "Un faux texte est resté : « Lorem ipsum ».", c: "Un long discours, et pas un nom : on ne sait pas qui fait le site." },

    F08: { nom: "Vérification par l'IA", b: "L'IA écrit « Vérifié » partout, même sur un concert annulé.", m: "Une fiche est vérifiée… le 31 juin.", c: "Un petit ✓ gris, sans un mot : personne ne sait ce qu'il veut dire." },
    F12: { nom: "Robot de collecte", b: "Le robot a vidé l'agenda : plus aucun événement.", m: "Trois sources, trois doublons : le même concert, sous trois titres.", c: "Le robot prend tout : une réunion de copropriété s'affiche entre deux concerts." },
    F14: { nom: "Recherche intelligente", b: "Chercher un mot fait planter le site.", m: "« marche » ne trouve pas « marché ».", c: "L'IA répond par un long discours, sans un seul événement." },
    F15: { nom: "Couleurs et icônes par catégorie", b: "Avec les icônes, la liste ne s'affiche plus.", m: "Le marché porte l'icône d'un concert.", c: "Cinq nuances du même vert : on ne distingue rien." },
    F16: { nom: "Formulaire « Proposer un événement »", b: "Le bouton « Envoyer » efface tout ce qu'on a écrit.", m: "Le formulaire accepte une date déjà passée.", c: "Vingt-deux champs obligatoires pour annoncer un loto." },
    F17: { nom: "Lettre du jeudi", b: "L'inscription à la lettre fait planter le site.", m: "La lettre commence par « Bonjour {prénom} ».", c: "La case est déjà cochée : on s'inscrit sans le savoir." },
    F18: { nom: "Photos des événements", b: "Les photos n'en finissent pas de charger : la liste ne vient jamais.", m: "Une photo est toute étirée.", c: "La même photo de la mairie partout." },
    F20: { nom: "Page « Nuit des Entrepreneurs »", b: "Ouvrir le programme de la Nuit fait planter le site.", m: "Le compte à rebours annonce « J − (−1) ».", c: "Le programme est une image minuscule, illisible sur un téléphone." },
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
    FB04: "Toujours la même liste que la semaine dernière. Personne ne met le site à jour ?",
    FB05: "Les événements déjà passés sont en haut de la liste. Et ce soir, alors ?",
    FB06: "Je voudrais garder mes événements préférés dans un coin.",
    FB07: "Pas de recherche ? J'ai juste envie de danser samedi, moi.",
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
    FB19: "Que du texte… On ne voit pas à quoi ressemblent les événements.",
    FB20: "Mes beaux-parents anglais arrivent en juin. Une version en anglais ?",
    FB21: "J'ai découvert une libraire à deux rues de chez moi. Merci !",
    FB22: "Depuis que le robot remplit l'agenda, il y a de tout. Qui vérifie ?",
    FB23: "Ouvrez les commentaires sous chaque événement, on va s'amuser !",
    FB24: "Et la Nuit des Entrepreneurs ? Il lui faudrait une page rien que pour elle !",
    FB25: "Depuis la dernière mise à jour, il y a un truc qui cloche…",
    FB26: "J'ai trouvé un problème dans la nouvelle version. Vous l'aviez vu ?",
    FB27: "C'était mieux avant, non ? Quelque chose ne va pas dans cette version.",
    FB28: "« Portail territorial innovant »… J'ai mis 2 minutes à comprendre que c'était un agenda.",
    FB29: "« Bientôt, en soirée »… C'est quel jour ? À quelle heure ?",
    FB30: "10 événements dans le désordre : j'ai tout lu 2 fois.",
    FB31: "5 minutes pour trouver comment vous écrire. C'est gris sur gris !",
    FB32: "Je veux juste savoir quoi faire ce week-end !",
    FB33: "Ce plan griffonné, c'est provisoire ? Il me faut une vraie carte, avec les événements dessus.",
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

  // --- Les fiches de specs (GDD de Studio, 1.0 à 1.4) : une par cycle, au choix de l'équipe -----------------------
  // lignes : [question, version claire, version floue, ce que PIX demande si on choisit la floue].
  // scenes : une petite image par ligne floue, puis l'image de fin (js/adaptation.js).
  fiches: {
    F13: {
      titre: "Mentions légales et contact",
      contexte: "PIX, il manque la page que personne ne lit, et que la loi demande.",
      intention: "On doit savoir qui publie le site, et pouvoir nous écrire.",
      lignes: [
        ["Que doit-on lire dans les mentions légales ?", "Qui publie le site, qui en est responsable et qui l'héberge.", "N'importe quel texte juridique, copié ailleurs.", "« J'ai copié celui d'un marchand de chaussures. On garde ? »"],
        ["Où trouve-t-on la page ?", "Un lien en bas de toutes les pages.", "Bien rangée, tout au fond d'un sous-menu.", "« Je l'ai mise dans un sous-menu du sous-menu. Quelqu'un la trouvera ? »"],
        ["Comment nous écrire ?", "Une adresse de la mairie, lue chaque jour.", "L'adresse personnelle de Max, c'est plus rapide.", "« Tout Orbelle va écrire à Max, jour et nuit. C'est voulu ? »"]
      ],
      scenes: ["copie", "cachee", "perso"], fin: "legalBonne"
    },
    F06: {
      titre: "Lien vers l'organisateur",
      contexte: "PIX, sur chaque fiche, il faut un lien vers celui qui organise.",
      intention: "Un visiteur doit pouvoir vérifier, réserver, et revenir chez nous.",
      lignes: [
        ["Vers quelle page va le lien ?", "Droit sur la page de cet événement.", "L'accueil de l'organisateur : au visiteur de chercher.", "« J'arrive sur l'accueil de la mairie. Le concert est… quelque part ? »"],
        ["Que lit-on sur le bouton ?", "« Voir le site officiel de l'événement ».", "« Cliquez ici ».", "« Cliquer ici pour aller où ? Les gens hésitent. »"],
        ["Comment s'ouvre la page ?", "Dans un nouvel onglet : notre site reste ouvert.", "À la place de notre site, qui se ferme.", "« Le visiteur est parti, et il ne revient pas. C'est voulu ? »"]
      ],
      scenes: ["accueilMairie", "cliquezIci", "perdu"], fin: "lienBon"
    },
    F09: {
      titre: "Liste des événements",
      contexte: "PIX, il nous faut la liste de ce qui se passe à Orbelle.",
      intention: "En dix secondes, on doit trouver un événement.",
      lignes: [
        ["Dans quel ordre ?", "Par date : le plus proche en premier.", "En vrac, comme on les ajoute.", "« Le concert de ce soir est en 9e position. On le voit quand ? »"],
        ["Que lit-on sur chaque ligne ?", "Le nom, le jour, l'heure et le lieu.", "Toute la description, même très longue.", "« Trois événements remplissent l'écran. Et les autres ? »"],
        ["D'où viennent les informations ?", "Du site de chaque organisateur, relues par Nora.", "PIX invente ce qui manque.", "« Il manquait l'heure du marché : j'ai mis 14 h, ça sonnait bien. On garde ? »"]
      ],
      scenes: ["desordre", "pave", "invente"], fin: "listeBonne"
    },
    F03: {
      titre: "Filtre « Ce week-end »",
      contexte: "PIX, le vendredi, tout le monde cherche la même chose : quoi faire ce week-end.",
      intention: "Un seul geste, et on a ses idées.",
      lignes: [
        ["Quels jours compte-t-on ?", "Du vendredi soir au dimanche soir.", "Les prochains jours, à peu près.", "« Les prochains jours, c'est 3 ou 10 ? J'ai mis 10. »"],
        ["Que fait le visiteur ?", "Il touche un bouton : « Ce week-end ».", "Il tape deux dates, dans l'ordre qu'il veut.", "« 05/06, c'est le 5 juin, ou le 6 mai ? »"],
        ["Et s'il n'y a rien ce week-end ?", "On montre le prochain événement, avec sa date.", "Rien : la page reste vide.", "« Pas un mot ? Le visiteur croira que le site est cassé. »"]
      ],
      scenes: ["dixJours", "deuxDates", "pageVide"], fin: "weekendBon"
    },
    F10: {
      titre: "Carte des événements",
      contexte: "PIX, notre plan est un brouillon. Il faut une vraie carte, avec les événements dessus.",
      intention: "On doit savoir en un coup d'œil si c'est près de chez soi.",
      lignes: [
        ["Comment place-t-on un événement ?", "Avec son adresse complète, transformée en point sur la carte.", "PIX devine avec le nom du lieu.", "« Il y a une place du Marché dans 900 villes. J'ai pris la première. »"],
        ["Que montre un point ?", "Au clic : le nom, le jour et l'heure.", "Juste un point, sans rien écrire.", "« Douze points rouges. Lequel est le concert ? »"],
        ["Et sur un téléphone ?", "La carte prend tout l'écran, on zoome à deux doigts.", "La même qu'à l'ordinateur, en tout petit.", "« Toute la ville sur un timbre-poste. On lit quoi ? »"]
      ],
      scenes: ["autreVille", "pointsMuets", "timbre"], fin: "carteBonne"
    },
    F05: {
      titre: "Autour de moi",
      contexte: "PIX, le visiteur a son téléphone en main. Montrons-lui ce qui est tout près.",
      intention: "Il doit savoir où aller, à pied, tout de suite.",
      lignes: [
        ["Jusqu'où cherche-t-on ?", "Quinze minutes à pied, pas plus.", "« Pas trop loin » : PIX verra bien.", "« Pas trop loin, c'est 500 mètres ou 50 kilomètres ? »"],
        ["Que voit le visiteur ?", "La distance, écrite sur chaque événement.", "La liste change d'ordre, sans explication.", "« La liste a bougé, et personne ne sait pourquoi. C'est grave ? »"],
        ["Que fait-on de sa position ?", "Elle reste dans son téléphone : on ne la garde pas.", "On la garde, sans le dire : ça peut servir.", "« Servir à quoi ? La loi demande une raison, et son accord. »"]
      ],
      scenes: ["tropLoin", "ordreBizarre", "suivi"], fin: "autourBon"
    },
    F04: {
      titre: "Pages des commerçants",
      contexte: "PIX, après le concert, on a faim. Les commerces d'Orbelle doivent être sur le site.",
      intention: "On sort, puis on trouve où aller à côté.",
      lignes: [
        ["Quels commerces ?", "Tous ceux de la ville, gratuitement.", "Seulement ceux que Max connaît.", "« Max ne mange que des pizzas. J'ai cinq pizzerias. C'est tout ? »"],
        ["Comment les trouve-t-on ?", "Depuis chaque événement : « Tout près ».", "Par un menu « Partenaires ».", "« « Partenaires » ? On dirait de la publicité. Personne ne clique. »"],
        ["Qui met la page à jour ?", "Le commerçant, avec un lien envoyé par la mairie.", "Personne : ça ne change jamais.", "« La crêperie a fermé en mars. On y envoie encore des gens ? »"]
      ],
      scenes: ["cinqPizzas", "partenaires", "ferme"], fin: "commerceBon"
    },
    F12: {
      titre: "Robot de collecte",
      contexte: "PIX, on ne peut pas tout recopier à la main. Un robot ira chercher les événements chaque nuit.",
      intention: "L'agenda doit rester à jour, sans raconter n'importe quoi.",
      lignes: [
        ["Où cherche le robot ?", "Les données de la mairie (son API) et les sites qui sont d'accord.", "N'importe où sur Internet.", "« J'ai trouvé un concert à Orbelle, au Canada. Je l'ajoute ? »"],
        ["Trois sources annoncent le même concert ?", "Même jour, même lieu : une seule fiche.", "On affiche les trois.", "« Le même concert, 3 fois, sous 3 titres. On garde les 3 ? »"],
        ["Et si une information manque ?", "Pas de date, d'heure ou de lieu : pas de publication.", "L'IA l'invente, pour gagner du temps.", "« Le site disait « en soirée ». J'ai écrit 20 h. On publie ? »"]
      ],
      scenes: ["canada", "triplet", "enSoiree"], fin: "robotBon"
    },
    F14: {
      titre: "Recherche intelligente",
      contexte: "PIX, les gens ne cherchent pas un titre. Ils ont une envie.",
      intention: "On écrit son envie, on trouve un vrai événement.",
      lignes: [
        ["Où cherche-t-elle ?", "Seulement dans notre agenda.", "Dans tout ce que l'IA sait, même vieux, même ailleurs.", "« Je propose un concert à Paris, en 2019. On garde ? »"],
        ["Que comprend-elle ?", "Une envie, avec ses mots : « danser samedi ».", "Seulement le nom exact de l'événement.", "« Il faut déjà connaître le nom ? Alors, pourquoi chercher ? »"],
        ["Et si rien ne correspond ?", "On le dit, et on montre le prochain événement.", "L'IA invente un événement qui plairait.", "« Un bal de licornes, samedi à 21 h. Ça lui plairait, non ? »"]
      ],
      scenes: ["paris2019", "nomExact", "licornes"], fin: "rechercheBonne"
    },
    F17: {
      titre: "Lettre du jeudi",
      contexte: "PIX, les gens oublient de revenir sur le site. On va leur écrire.",
      intention: "Une lettre courte, qu'on est content de recevoir.",
      lignes: [
        ["Quand part-elle ?", "Le jeudi à 18 h, toute seule.", "À chaque nouveauté, même plusieurs fois par jour.", "« Il trouve du nouveau 14 fois par jour. J'envoie 14 lettres ? »"],
        ["Que contient-elle ?", "Cinq événements du week-end, pas plus.", "Tout l'agenda, sur des pages et des pages.", "« 62 événements : la lettre fait 9 pages. Qui la lit ? »"],
        ["Comment se désinscrit-on ?", "Un lien, en bas de chaque lettre.", "En nous écrivant, avec une bonne raison.", "« Partir doit être aussi simple qu'entrer. C'est la loi. »"]
      ],
      scenes: ["quatorze", "neufPages", "raison"], fin: "lettreBonne"
    },
    F16: {
      titre: "Formulaire « Proposer un événement »",
      contexte: "PIX, le robot ne voit pas tout. Le loto du club n'a même pas de site.",
      intention: "Un organisateur annonce son événement en deux minutes.",
      si: "F12",
      lignes: [
        ["Que devient sa proposition ?", "Nora la relit, puis elle est publiée.", "En ligne tout de suite, sans relecture.", "« « Vends canapé, bon état », samedi à 20 h. C'est en ligne ! »"],
        ["Et si le robot l'a déjà trouvée ?", "On complète la fiche qui existe.", "On crée une deuxième fiche, en double.", "« Deux lotos, deux horaires. Les gens croient lequel ? »"],
        ["Que reçoit l'organisateur ?", "Un message : « Bien reçu, en ligne demain ».", "Rien : à lui de deviner.", "« Il a cliqué 6 fois, pour être sûr. J'ai 6 lotos. »"]
      ],
      scenes: ["canape", "deuxLotos", "sixClics"], fin: "formulaireBon"
    },
    direction: {
      titre: "Direction artistique",
      contexte: "ARTY, tu dessines la version finale d'Orbelle Live : le logo, l'affiche et les pages. On la montre à la Nuit des Entrepreneurs.",
      intention: "Le site doit être beau, lisible, et ne ressembler à aucun autre.",
      agent: "arty",
      lignes: [
        ["Quel style ?", "Un dessin simple, trois couleurs, comme une affiche de fête.", "« Moderne » : à toi de deviner.", "« Moderne comment ? Là, chaque dessin a son style. »"],
        ["Où met-on les images ?", "En haut de la page : les dates restent bien lisibles.", "Partout, même derrière les textes.", "« On ne lit plus les horaires. J'enlève l'image du fond ? »"],
        ["D'où vient le style ?", "Des dessins originaux, créés pour Orbelle.", "Une copie de notre magazine préféré.", "« Je refuse. Le droit d'auteur interdit de copier un dessin existant. »"]
      ],
      scenes: ["melange", "illisible", "copieArty"], fin: "artyBon"
    }
  },

  // --- Le récit ---------------------------------------------------------------------------------------
  vera: {
    V1: "À Orbelle, il se passe mille choses, et personne n'est au courant ! La mairie vous commande un agenda en ligne des événements. Rendez-vous à la Nuit des Entrepreneurs (★).",
    V2: "Les premiers habitants donnent leur avis. Écoutez-les, mais avec des pincettes : tous les retours ne se valent pas.",
    V3: "PIX a été mis à jour. Plus vite, ce n'est pas forcément mieux.",
    V4: "Je présente le site au conseil municipal : il veut voir un vrai média, bien rempli. Un détail, ça passe ; une fausse information, non !",
    V5: "C'est la Nuit des Entrepreneurs ! Toute la ville va chercher le programme chez vous."
  },
  evenements: {
    E1: ["Les groupes de quartier s'animent !", "Si votre site a des visiteurs, piochez 2 cartes Feedback de plus ce cycle."],
    E2: ["Mise à jour du modèle IA de PIX. Plus rapide, toujours aussi sûr de lui.", "Désormais, PIX peut produire 6 efforts par cycle au lieu de 5."],
    E3: ["Vera présente le site au conseil municipal.", "À la Release : 11 fonctionnalités en ligne, sans bug bloquant. Sans bug : +0,5 de note. Un bug mineur : +0,25. Raté : −0,5. Sans robot de collecte : −0,25."],
    E4: ["Scarlett prépare son grand direct : une soirée à Orbelle, avec votre site pour seul guide.", "Ce cycle, un bug publié coûte double. Elle essaie tout : chaque défaut en ligne fait baisser la note, un agenda sans robot de collecte aussi."],
    E5: ["SCAN est en maintenance.", "Ce cycle, SCAN ne peut faire aucun test."],
    E6: ["Les tokens IA augmentent.", "Ce cycle, chaque action d'un agent coûte 2 tokens."]
  },
  cycles: ["Le premier site", "Premiers visiteurs et première mise à jour", "PIX accélère", "La démo, devant le conseil municipal", "La Nuit des Entrepreneurs"]
} };
