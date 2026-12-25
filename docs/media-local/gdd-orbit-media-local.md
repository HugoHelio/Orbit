# GDD : Helioso Orbit, version « Média local »

*Le document de référence du deuxième scénario d'Orbit. Il ne décrit que **ce qui change** par rapport à « Orbit : Studio ». Toutes les règles restent celles de [`docs/jeu/gdd-orbit-studio.md`](../jeu/gdd-orbit-studio.md).*

| | |
|---|---|
| **Version** | 0.9, 24 décembre 2026 : les 5 cycles, le mini-jeu et la Nuit des Entrepreneurs, à valider en jouant |
| **Jouable** | Les 5 cycles, la soirée et le débrief (`game/media-local/jeu.html`) ; raccourcis par cycle dans `game/media-local/essais.html` |
| **Maquette** | Le site et ses 5 versions (`game/media-local/index.html`) |
| **La suite** | [`plan.md`](plan.md) |

## 1. Le jeu en trois phrases

La mairie d'Orbelle, une petite ville inventée, commande **Orbelle Live**, l'agenda en ligne des sorties.
Elle le construit avec les mêmes agents IA que dans Studio, en 5 cycles, jusqu'à la Nuit des Entrepreneurs.
À chaque version, elle **aide les habitants avec son propre site** : trouvent-ils leur sortie, au bon jour et au bon endroit ?

> **La leçon propre à ce scénario :** un vaisseau raté fait sourire, **une fausse information envoie des gens au mauvais endroit**. L'IA remplit un site en quelques minutes ; la confiance, elle, se vérifie.

**Publics :** BUT GEA, TC, MMI et Info-Com. Personne n'a besoin d'aimer les jeux vidéo.

## 2. Ce qui change, ce qui ne change pas

| Dans Studio | Dans Média local |
|---|---|
| Star Squadron, un jeu spatial | **Orbelle Live**, un agenda de sorties |
| Orbital Studio | **Orbital Média** |
| Vera, de l'éditeur Nebulous | **Vera**, **maire d'Orbelle** : c'est elle qui commande le site |
| Les gamers | **Les visiteurs** |
| « C'est fun ? » Fun ou Pas fun | **« C'est clair ? » Clair ou Pas clair** (carte Clarté) |
| Les investisseurs, au cycle 4 | **Le conseil municipal** |
| Le Nebulous Festival | **La Nuit des Entrepreneurs** |
| Scarlett, streameuse | **Scarlett**, en direct sur la carte d'Orbelle, avec le site pour seul guide |
| On joue à sa version | **On joue avec son site** : un mini-jeu sur la carte de la ville |
| ARTY dessine les vaisseaux et les aliens | **ARTY dessine le logo, les couleurs et les affiches** |

**Ne change pas :** le plateau, les 6 temps, Nora, Sam et Max, PIX et SCAN, les heures, les tokens, les paquets de cartes, la note et le score. Chaque fonctionnalité garde le numéro, les efforts et le responsable de sa jumelle de Studio : **l'équilibrage déjà simulé reste valable**, et `game/media-local/tests/test-media.js` le vérifie.

## 3. L'histoire, cycle par cycle

| Cycle | Ce qui se passe | Ce que l'équipe apprend |
|---|---|---|
| **1. Le premier site** | La mairie veut un agenda en ligne. L'accueil, la liste, la fiche, le lien, les mentions légales. | Choisir l'indispensable. La page que personne ne demande est obligatoire. |
| **2. Premiers visiteurs** | Les habitants écrivent : « Et ce week-end ? », « La fiche ne dit pas le prix ! » | Écouter, trier, réparer. |
| **3. PIX accélère** | Un robot remplit l'agenda, l'IA répond et vérifie. | Plus de sources, plus de doublons, donc plus de choses à vérifier. |
| **4. La démo au conseil municipal** | Il faut 11 fonctionnalités, sans panne. | Une fausse information coûte plus cher qu'une page en moins. |
| **5. La Nuit des Entrepreneurs** | Toute la ville ouvre le site. On regarde Scarlett s'en servir en direct. | Finir, soigner, ne rien publier sans regarder. |

## 4. Le mini-jeu : aider les habitants

À chaque Release, l'équipe joue avec **sa vraie version, bugs compris**. **La page entière est le site de l'équipe**, à l'adresse `live.orbelle` : l'en-tête avec le niveau (la place du futur profil), la ligne de recherche et de filtres quand l'équipe les publie, la liste à gauche, **une seule carte** à droite. Le mini-jeu se joue sur cette carte ; seule la demande de l'habitant est en dessous.

**Le but, affiché au départ :** aider les habitants à trouver leur événement. Un seul habitant à la fois, une phrase, et toujours les deux mêmes étapes, dans un bandeau **sous le site** :

1. **Ouvrir son événement dans la liste.** L'ouvrir, c'est le choisir.
2. **Cliquer son lieu sur la carte.** L'habitant y va tout seul, par le pont s'il change de rive, et le résultat s'affiche aussitôt.

| Ce qui arrive | Ce que voit l'équipe |
|---|---|
| Tout est juste | « Trouvé ! », jusqu'à 50 XP |
| **L'équipe se trompe** (mauvais événement, mauvais lieu) | On lui dit pourquoi, et elle recommence. Elle gagne un peu moins d'XP. |
| **Le site se trompe** (mauvais jour, mauvaise heure, événement annulé ou absent) | « La faute du site ! » L'habitant est déçu, et le bilan le rappelle. |
| L'équipe avait vérifié chez l'organisateur | L'erreur est évitée : 30 XP de plus |

| Élément | Comment ça marche |
|---|---|
| **Les habitants** | 2 demandes au cycle 1, puis 3 nouvelles par cycle, 14 en tout |
| **Les sites des organisateurs** | 16 faux sites, un par organisateur, derrière le lien de chaque fiche. **Leur date est toujours la bonne** : c'est là qu'on repère une erreur de l'agenda. |
| **Les fonctionnalités** | **La Carte (F10) se voit** : avant, un plan provisoire griffonné par Max, qui ne montre aucun événement ; après, la belle carte illustrée, le nombre d'événements de chaque lieu et une épingle. Un clic sur un lieu ne garde que ses événements dans la liste, et les filtres agissent aussi sur la carte. « Autour de moi » (F05) donne la distance. |
| **Les oies** | Un clic, un morceau de pain, « KRONK ! ». Au cinquième, l'oie devient Gontran, et se met à voler le fromage, le ballon et le goûter des habitants. |
| **Les 10 secrets** | Des surprises à trouver dans la ville, **de nouvelles à chaque cycle**. Cycle 1 : nourrir une oie, pêcher, attraper le papillon. Cycle 2 : aider Gontran à voler le fromage, le ballon, le goûter. Cycle 3, avec la belle carte (F10) : l'arbre du chat, les voisins. Cycle 4 : la taupe. Cycle 5, la nuit : l'étoile filante. 10 XP chacun, 50 de plus pour les 10. **Jamais obligatoires.** Le carnet se garde d'une version à l'autre. |
| **La pêche** | Au-dessus de la rivière, la main devient une canne à pêche ; un poisson saute de temps en temps. |
| **La promenade** | Après chaque habitant (« Rester sur la carte ») et après le bilan, on peut se promener librement : chaque lieu a son mot. |
| **L'XP et les niveaux** | L'XP se garde d'une version à l'autre |
| **La finale** | Avec la page « Nuit des Entrepreneurs » : la nuit tombe, et l'équipe allume les 4 lieux dans l'ordre du programme. Puis feu d'artifice, et Gontran, l'oie géante, traverse la ville. |

**L'XP ne change pas le score** : c'est un miroir du travail livré, pas une note de plus.

**À la soirée finale**, Scarlett joue toute seule avec le site de l'équipe, en direct, et tombe sur ses vrais défauts. C'est l'équivalent du direct de la streameuse dans Studio.

## 5. Les 23 fonctionnalités et leurs défauts

« Pas clair » remplace « Pas fun » : la page marche, mais on ne la comprend pas. Chaque défaut se voit sur le site.

### Les 5 indispensables (MVP)

| N° | Fonctionnalité | Dans Studio | Efforts | Responsable | Bug bloquant | Bug mineur | Pas clair |
|---|---|---|---|---|---|---|---|
| F02 | **Page d'accueil** | Affichage du vaisseau | 1 | Programmeur | La page d'accueil reste blanche. | Le nom de la ville est mal écrit : « Orbele ». | « Portail territorial innovant » : on ne comprend pas à quoi sert le site. |
| F09 | **Liste des événements** | Grille d'aliens | 2 | Programmeur | La liste est vide : aucun événement ne s'affiche. | Doublon : le même événement apparaît deux fois. | Les événements sont dans le désordre : il faut tout lire. |
| F07 | **Fiche d'un événement** | Contrôles du vaisseau | 1 | Programmeur | Mauvaise date : la fiche annonce le mauvais jour. | Mauvais horaire : 8 h du matin devient 20 h. | « Bientôt, en soirée, centre-ville » : ni jour, ni heure, ni adresse. |
| F06 | **Lien vers l'organisateur** | Collision missile / alien ou vaisseau | 1 | Designer | Le lien mène à une page qui n'existe pas. | Le lien s'ouvre deux fois. | « Cliquez ici » : on ne sait pas où mène le lien. |
| F13 | **Mentions légales et contact** | Game over : on peut perdre, on peut gagner | 1 | Designer | La page des mentions légales est vide : le site n'est pas en règle. | L'adresse de contact a une faute : le message revient. | Le contact est écrit gris sur gris : on ne le trouve pas. |

### Les autres idées de l'équipe

| N° | Fonctionnalité | Dans Studio | Efforts | Responsable | Bug bloquant | Bug mineur | Pas clair |
|---|---|---|---|---|---|---|---|
| F01 | **Filtre par catégorie** | 3 types de vaisseaux | 1 | Designer | Choisir « Musique » fait planter la page. | Un vide-grenier est rangé dans « Musique ». | Quatorze catégories : on ne sait pas laquelle choisir. |
| F03 | **Filtre « Ce week-end »** | Boucliers (vies) | 2 | Programmeur | Choisir « Ce week-end » fait planter la page. | « Ce week-end » oublie le dimanche. | Il faut taper la date à la main, au format AAAA-MM-JJ. |
| F04 | **Pages des commerçants** | Alien bonus : puissance de feu | 2 | Designer | La page des commerçants ne s'ouvre pas. | La boulangerie est affichée ouverte un jour de fermeture. | Ni adresse ni horaires : juste un slogan par commerce. |
| F05 | **Autour de moi** | Collision alien / vaisseau | 3 | Programmeur | Le site se fige quand on accepte d'être localisé. | Une distance sur deux est en miles. | Le site demande votre position dès l'arrivée, sans dire pourquoi. |
| F10 | **Carte des événements** | Grille qui descend | 2 | Programmeur | La vraie carte ne s'affiche pas : il ne reste que le plan provisoire. | Un événement est tombé dans la rivière. | Tous les points sont empilés sur la même place. |
| F19 | **Page « Qui sommes-nous ? »** | Intro : SpaceTron, le boss alien | 1 | Designer | La page « Qui sommes-nous ? » ne s'ouvre pas. | Un faux texte est resté : « Lorem ipsum ». | Un long discours, et pas un nom : on ne sait pas qui fait le site. |

### Les idées des visiteurs

| N° | Fonctionnalité | Dans Studio | Efforts | Responsable | Bug bloquant | Bug mineur | Pas clair |
|---|---|---|---|---|---|---|---|
| F08 | **Vérification par l'IA** | Réglage de la difficulté | 2 | Designer | L'IA écrit « Vérifié » partout, même sur un concert annulé. | Une fiche est vérifiée… le 31 juin. | Un petit ✓ gris, sans un mot : personne ne sait ce qu'il veut dire. |
| F12 | **Robot de collecte** | Nouvelles vagues | 2 | Programmeur | Le robot a vidé l'agenda : plus aucun événement. | Trois sources, trois doublons : le même concert, sous trois titres. | Le robot prend tout : une réunion de copropriété s'affiche entre deux concerts. |
| F14 | **Recherche intelligente** | Système de score | 2 | Programmeur | Chercher un mot fait planter le site. | « marche » ne trouve pas « marché ». | L'IA répond par un long discours, sans une seule sortie. |
| F15 | **Couleurs et icônes par catégorie** | Types de missiles | 1 | Designer | Avec les icônes, la liste ne s'affiche plus. | Le marché porte l'icône d'un concert. | Cinq nuances du même vert : on ne distingue rien. |
| F16 | **Formulaire « Proposer un événement »** | Victoire et récompense | 2 | Designer | Le bouton « Envoyer » efface tout ce qu'on a écrit. | Le formulaire accepte une date déjà passée. | Vingt-deux champs obligatoires pour annoncer un loto. |
| F17 | **Lettre du jeudi** | Explosions | 3 | Designer | L'inscription à la lettre fait planter le site. | La lettre commence par « Bonjour {prénom} ». | La case est déjà cochée : on s'inscrit sans le savoir. |
| F18 | **Photos des événements** | Fond étoilé défilant | 1 | Programmeur | Les photos n'en finissent pas de charger : la liste ne vient jamais. | Une photo est toute étirée. | La même photo de la mairie partout. |
| F20 | **Page « Nuit des Entrepreneurs »** | Combat de boss contre SpaceTron | 3 | Programmeur | Ouvrir le programme de la Nuit fait planter le site. | Le compte à rebours annonce « J − (−1) ». | Le programme est une image minuscule, illisible sur un téléphone. |
| F21 | **Étiquettes « Gratuit » et « En famille »** | Plusieurs types d'aliens | 1 | Designer | Cocher « Gratuit » fait planter la page. | Un spectacle à 8 € est marqué « Gratuit ». | « G », « F » : personne ne comprend les étiquettes. |

### Pas prévues : à mettre au panier, ou non

| N° | Fonctionnalité | Dans Studio | Efforts | Responsable | Bug bloquant | Bug mineur | Pas clair |
|---|---|---|---|---|---|---|---|
| F22 | **Bouton « Ajouter à mon agenda »** | Bouton pause | 3 | Programmeur | Ajouter à l'agenda fait planter le site. | L'événement s'ajoute une heure trop tard. | Le bouton ne dit rien : on clique cinq fois. |
| F23 | **Version anglaise** | Effets sonores | 4 | Designer | Passer en anglais vide toute la page. | « Que faire à Orbelle ? » devient « What to make at Orbelle? ». | Seul le menu est traduit. |
| F24 | **Mes favoris** | Missiles contre missiles | 3 | Programmeur | Mettre un favori fait planter le site. | Le favori disparaît quand on ferme la fiche. | Le cœur se remplit, mais rien ne montre ses favoris. |

**Quatre fonctionnalités portent la leçon du scénario :**
- **F13, mentions légales et contact.** Aucun visiteur ne la réclame, mais elle est obligatoire (section 9). Sans elle, pas de MVP.
- **F12, robot de collecte.** Il lit l'API de la mairie, des sites et les réponses d'une IA. Sans lui, l'agenda est périmé ; avec lui, **les doublons arrivent**. Il tient la place des vagues d'aliens.
- **F14, recherche intelligente.** On écrit « danser samedi », une IA répond. À condition qu'elle ne montre que de vraies sorties.
- **F08, vérification par l'IA.** La confiance devient visible, à condition que quelqu'un vérifie vraiment.

**Dans le jeu, ces techniques sont simulées** : aucun robot ni aucune IA ne tourne, et le jeu marche hors ligne.

## 6. Les cartes Feedback

42 cartes, aux mêmes conditions que dans Studio. Exemples :

| Carte | Ce que dit le visiteur | Ce qu'elle demande |
|---|---|---|
| FB03 | « La fiche ne dit pas le prix ! Je suis arrivée sans monnaie : c'était 8 €. » | Un correctif de la fiche |
| FB04 | « Toujours la même liste que la semaine dernière. Personne ne met le site à jour ? » | Le robot de collecte |
| FB11 | « J'organise le loto du club. Je l'annonce où ? » | Le formulaire |
| FB10 | « Qui me dit que ces horaires sont encore bons ? » | La vérification par l'IA |
| FB23 | « Ouvrez les commentaires sous chaque événement, on va s'amuser ! » | Rien : Vera refuse. Savoir dire non compte aussi. |

Toutes les phrases sont dans `game/media-local/js/cartes-media.js` ; l'anglais est dans `cartes-media-en.js`, à modifier en même temps.

## 7. Les fiches de specs

La discussion avec PIX ne change pas : une réponse claire, ou une réponse floue que PIX prend au pied de la lettre.

| Fiche | La question qui fait réfléchir | Ce que fait PIX si c'est flou |
|---|---|---|
| **F09, la liste** | D'où viennent les informations ? | « Il manquait l'heure du marché : j'ai mis 14 h, ça sonnait bien. On garde ? » |
| **F13, mentions légales** | Que doit-on y lire ? | « J'ai copié celui d'un marchand de chaussures. On garde ? » |
| **F06, le lien** | Vers quelle page va-t-il ? | « J'arrive sur l'accueil de la mairie. Le concert est… quelque part ? » |
| Cycle 2 | F03, F10, F05, F04 | Écrites |
| Cycle 3 | F12 (d'où viennent les données, que faire des doublons), F14 (l'IA ne répond qu'avec de vraies sorties) | Écrites |
| Cycle 4 | F17, F16 | Écrites |
| Cycle 5 | La fiche d'ARTY : style, lisibilité, droits des images | Écrite |

## 8. ARTY et le style du site

Une seule commande, au cycle 5, comme dans Studio : logo, couleurs et affiches dans un même style.
Trois styles : **Sobre**, **Affiche** et **Kermesse** (le premier jet raté : criard et illisible).
Le deuxième choix est une autre idée dans le même style : le pont pour emblème, un grand soleil, une page en grille. La retouche de Sam ajoute les détails : lampions, feux d'artifice, fenêtres allumées, passants, icônes.

## 9. Les mentions légales : ce qui est vrai

Un site doit dire **qui le publie, qui en est responsable et qui l'héberge** (loi du 21 juin 2004, dite LCEN, article 1-1 depuis la loi du 21 mai 2024). Le jeu dit seulement « la loi le demande », sans montant ni menace.

*Source : [La grande bibliothèque du droit](https://www.lagbd.org/Sites_internet_l_absence_de_mentions_legales_est_un_delit_penal), un commentaire de juristes. À relire sur Légifrance avant de l'utiliser en classe.*

## 10. L'univers

- **Orbelle** est inventée : une petite ville au bord d'un fleuve. Lieux, commerces et événements sont fictifs. Une recherche rapide n'a trouvé aucune commune de ce nom.
- Aucun texte ni aucune image ne vient d'un vrai site.
- Les textes restent drôles **quand un personnage agit** ; les cartes Qualité restent neutres.

## 11. Ce que devient l'ancienne idée

La première piste (`docs/offre/scenarios-business-game.md`) prévoyait 8 tours, un agent par métier et quatre indicateurs : audience, fiabilité, coût, partenaires. **Cette version reprend le moteur de Studio.** On y gagne un jeu déjà équilibré, un seul code à entretenir, et une prise en main immédiate pour un animateur qui connaît Studio.

| Ancien indicateur | Où il est maintenant |
|---|---|
| Audience | Les visiteurs |
| Fiabilité | La note : une erreur publiée la fait baisser |
| Coût | Les heures et les tokens IA |
| Partenaires | Dans l'histoire (la mairie), sans compteur |

## 12. Questions ouvertes

1. « Clair / Pas clair » remplace-t-il bien « Fun / Pas fun » ?
2. Une fausse information doit-elle coûter plus cher qu'un autre bug bloquant ? *Proposition : non, on garde les règles de Studio, et le site montre la différence.*
3. Le temps passé dans le mini-jeu : faut-il une limite en classe, avec 3 demandes par cycle ?

## 13. Journal des décisions

| Date | Décision |
|---|---|
| 24 déc. 2026 | L'utilisateur demande la version « Média local » : un faux site remplace Star Squadron. |
| 24 déc. 2026 | *Proposé :* mêmes règles et mêmes numéros que Studio, seul le contenu change. |
| 24 déc. 2026 | *Proposé :* « Clair / Pas clair », trois visiteurs à chaque version, la ville inventée d'Orbelle. |
| 24 déc. 2026 | L'utilisateur valide Orbelle et l'idée générale, et demande les 5 cycles. |
| 24 déc. 2026 | **0.2**, *demandé :* le client est la mairie, avec Vera ; l'événement final devient la Nuit des Entrepreneurs ; le nombre d'habitants grandit ; la carte est une fonctionnalité. |
| 24 déc. 2026 | **0.2**, *demandé :* un mini-jeu pour découvrir la ville, avec quêtes et XP, et une soirée où l'on voit Scarlett se servir du site. |
| 24 déc. 2026 | **0.2**, *demandé :* infos vagues, mauvaises dates, mauvais horaires, doublons entre sources, et des fonctionnalités techniques (robot, API, IA). |
| 24 déc. 2026 | *Proposé :* les oies, le carnet de tampons, Gontran et les 5 lampions ; l'XP reste hors du score. |
| 24 déc. 2026 | **0.3**, *premiers retours en jouant :* écran « Tous les grands médias commencent petit » rééquilibré ; le brouillon de Max est une page dessinée à la main sur un laptop, avec les 5 parties du MVP. |
| 24 déc. 2026 | **0.3**, *demandé :* au Brief, les 5 idées indispensables brillent tant qu'elles ne sont pas au Backlog, puis « Votre MVP est complet ! ». |
| 24 déc. 2026 | L'utilisateur confirme le nom Orbelle. |
| 24 déc. 2026 | *Demandé :* le jeu doit se jouer sans trop se tromper. Dans les 12 fiches de specs, la mauvaise réponse montre désormais son défaut, et PIX demande « la réponse la plus précise ». Lien vers l'organisateur : « Voir le site officiel de l'événement ». |
| 24 déc. 2026 | **0.4**, *demandé :* le but du mini-jeu ne se comprenait pas. Une vraie carte de la ville, un habitant à la fois, deux étapes toujours affichées. Plus de marche au clavier, d'oies à fuir, de pain ni de carnet. |
| 24 déc. 2026 | **0.4**, *demandé :* bouton Agenda plus gros, « Retour à l'agenda » sur chaque page, et un faux site par organisateur (16). |
| 24 déc. 2026 | **0.4**, *proposé :* une erreur de l'équipe se rejoue, une erreur du site non ; vérifier chez l'organisateur évite l'erreur et rapporte 30 XP. |
| 24 déc. 2026 | **0.5**, *demandé :* « événement » remplace « sortie », qui faisait penser à une issue ; le site à gauche ; on choisit l'événement, puis le plan s'ouvre ; l'habitant passe par le pont ; on garde le KRONK et on nourrit de nouveau les oies. |
| 24 déc. 2026 | **0.5**, *demandé :* un plan rudimentaire au départ, pour que la fonctionnalité Carte (F10) apporte vraiment quelque chose : la belle carte. |
| 24 déc. 2026 | **0.6**, *demandé :* des choses amusantes à faire sur la carte, dans l'esprit des jeux de petites bêtises et de vie de village. *Proposé :* 8 secrets facultatifs et une promenade libre après le bilan. Rien n'est repris de ces jeux (ni noms, ni images, ni personnages). |
| 24 déc. 2026 | **0.7**, *demandé :* montrer qu'on peut pêcher, pouvoir rester sur la carte après chaque habitant, et garder des surprises pour chaque cycle : 10 secrets au lieu de 8 (3, 6, 8, 9, puis 10). |
| 24 déc. 2026 | **0.8**, *demandé :* le site d'abord. Orbelle Live et sa carte passent en premier ; la demande de l'habitant et les deux étapes sont en dessous, toujours visibles sans défiler ; en haut, un fin bandeau de profil (niveau, XP, habitants aidés). Les filtres gardent leur place, entre le bandeau bleu et les prochains événements. |
| 24 déc. 2026 | **0.9**, *demandé :* le site n'est plus dans une application. La page entière est Orbelle Live, avec une seule carte, où se joue le mini-jeu ; la quête reste en bas ; le niveau passe en haut à droite du site ; l'adresse devient `live.orbelle`. Le plan du MVP est un croquis provisoire, et la carte FB33 demande une vraie carte. « J'y vais » ne s'affiche que s'il y a un habitant à aider. *Proposé :* un clic sur un lieu de la vraie carte filtre la liste ; les interrupteurs de la version sont derrière un bouton « Dans cette version ». |
| 24 déc. 2026 | *Demandé*, après la 0.9 (page validée) : le courant de la rivière en vaguelettes dispersées, et des noms de lieux plus petits. |
| 25 déc. 2026 | *Demandé :* deux habitants au cycle 1 au lieu de trois (Madeleine et Lucie), le temps de comprendre le site. Karim arrive au cycle 2. Le nombre total d'habitants reste à décider. |
| 25 déc. 2026 | *Demandé :* deux clics au lieu de trois. Ouvrir un événement, c'est le choisir ; le clic suivant, sur la carte, y emmène l'habitant. « J'y vais » disparaît. Quand la liste est affichée, un clic sur la vraie carte filtre toujours par lieu. |
| 25 déc. 2026 | *Demandé :* une demande réussie ne revient plus jamais dans la partie. 21 demandes différentes (les 8 habitants reviennent avec d'autres envies), 7 d'entre elles avec la mise à jour automatique (F12). 2 au cycle 1, puis 3 nouvelles par cycle, au lieu de 3 à 8. Une demande ratée peut revenir, une seule par cycle. Le bouton « Rejouer » d'une version garde ses demandes. |
| 25 déc. 2026 | *Demandé :* une fois inscrit à la lettre du jeudi, le bloc jaune disparaît pour toute la partie. Sans la case cochée, le site dit de la cocher. |
| 25 déc. 2026 | *Demandé :* des secrets trouvables. La nuit n'arrivait qu'après le bilan du cycle 5 : un bouton « Voir la nuit » est sur la carte (cycle 3 avec la vraie carte, cycle 5 sinon). La nuit, les maisons font « z z » et les étoiles filantes sont plus lentes. La queue rousse du chat dépasse de son arbre. |
| 25 déc. 2026 | *Demandé :* ARTY : le deuxième choix et la retouche de Sam se distinguent du premier jet d'un coup d'œil. |
| 25 déc. 2026 | *Demandé :* la soirée de Scarlett. Un petit générique et une vraie foule ouvrent le direct, et chaque geste de Scarlett a son bruit. Son écran montre tout le site, en 900 × 560 réduit à la place disponible, sans barre de défilement. Si la page vient d'être rechargée, un bouton « Lancer le direct » autorise le son. |
| 25 déc. 2026 | *Demandé :* vérification complète du site (fiches, événements, 21 demandes, faux sites, chaque bug prévu). Corrigé : la version anglaise réussie traduit tout le site, et pas seulement le menu ; « Ajouter à mon agenda » garde les minutes ; l'itinéraire dépend du lieu ; tous les commerces ouverts le jeudi le disent ; les bugs prévus de F08 (sans robot) et de F01 (sans événements passés) se voient toujours ; les affiches d'ARTY datent la Nuit du samedi 26 juin, comme le site. |
| 25 déc. 2026 | *Demandé :* la carte réussie (F10) devient **une ville en relief**, moins enfantine, digne d'un site de mairie : neuf lieux dessinés en volume, un pictogramme bleu nuit par lieu avec le nombre d'événements en rouge, des péniches à plat sur l'eau, peu de maisons près des berges. L'habitant est une épingle avec son portrait et marche par les rues. La nuit, des fenêtres s'allument. Les dix secrets restent. Le croquis provisoire du MVP ne change pas. Le dessin est écrit par `outils/carte-relief.py` dans `site/ville-relief.js`. |
| 25 déc. 2026 | *Demandé :* la fin du cycle 2 suit Orbit : Studio : K6 dit que c'est une version bêta, le bouton devient « Bêta · Continuer gratuitement ». Plus tard, la suite demandera une licence. |
| 25 déc. 2026 | *Demandé :* **mise en ligne en bêta** sur orbit.helioso.com, à côté de Star Squadron : l'accueil laisse choisir son projet. Le bouton « Donner mon avis sur la bêta » est actif, et l'objet du message nomme le scénario. |
| 25 déc. 2026 | *Retour de jeu :* « Autour de moi » (F05) se comprend : un point bleu « Vous êtes ici » sur le Pont Vieux, la liste « Du plus proche au plus loin » avec la distance de chaque événement. L'accord de position n'est demandé qu'une fois par partie. **Un filtre porte toujours sur toute la ville** : il annule le lieu cliqué sur la carte (la liste restait coincée sur les événements de ce lieu). |
| 25 déc. 2026 | *Retours de jeu :* une étoile filante toutes les 15 à 20 secondes, jamais deux à la fois (le carnet demande de la patience) ; sur l'écran de Scarlett, plus jamais de demande de position. |
| 25 déc. 2026 | *Demandé :* **Orbelle Live en anglais**, comme Star Squadron : cartes, K6, fiches de specs, site, demandes des habitants, faux sites, secrets, dessins d'ARTY, soirée, débrief, diplôme et affiche. Le bouton de langue ne fait pas perdre la partie. Les noms des lieux et des habitants restent français. En anglais, F23 devient « French version ». L'accueil du site a son bouton de langue, qui vaut pour les deux jeux. |
