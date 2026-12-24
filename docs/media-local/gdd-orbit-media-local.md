# GDD : Helioso Orbit, version « Média local »

*Le document de référence du deuxième scénario d'Orbit. Il ne décrit que **ce qui change** par rapport à « Orbit : Studio ». Toutes les règles restent celles de [`docs/jeu/gdd-orbit-studio.md`](../jeu/gdd-orbit-studio.md).*

| | |
|---|---|
| **Version** | 0.1, 24 décembre 2026 : première proposition, à valider |
| **Jouable** | Les cycles 1 et 2 (`game/media-local/jeu.html`) |
| **Maquette** | Le site et ses 5 versions (`game/media-local/index.html`) |
| **La suite** | [`plan.md`](plan.md) |

## 1. Le jeu en trois phrases

L'équipe lance **Orbelle Live**, l'agenda en ligne des sorties d'une petite ville inventée.
Elle le construit avec les mêmes agents IA que dans Studio, en 5 cycles, jusqu'à la grande fête de la ville.
À chaque version, elle **se met à la place des visiteurs** : trouvent-ils leur sortie, au bon jour et au bon endroit ?

> **La leçon propre à ce scénario :** un vaisseau raté fait sourire, **une fausse information envoie des gens au mauvais endroit**. L'IA remplit un site en quelques minutes ; la confiance, elle, se vérifie.

**Publics :** BUT GEA, TC, MMI et Info-Com. Personne n'a besoin d'aimer les jeux vidéo.

## 2. Ce qui change, ce qui ne change pas

| Dans Studio | Dans Média local |
|---|---|
| Star Squadron, un jeu spatial | **Orbelle Live**, un agenda de sorties |
| Orbital Studio | **Orbital Média** |
| Vera, de l'éditeur Nebulous | **Vera**, présidente des **Vitrines d'Orbelle**, l'association des commerçants |
| Les gamers | **Les visiteurs** |
| « C'est fun ? » Fun ou Pas fun | **« C'est clair ? » Clair ou Pas clair** (carte Clarté) |
| Les investisseurs, au cycle 4 | **La mairie** |
| Le Nebulous Festival | **La Fête du Fleuve** |
| Scarlett, streameuse | **Scarlett, journaliste** au Courrier d'Orbelle |
| On joue à sa version | **On visite son site**, dans la peau de trois habitants |
| ARTY dessine les vaisseaux et les aliens | **ARTY dessine le logo, les couleurs et les affiches** |

**Ne change pas :** le plateau, les 6 temps, Nora, Sam et Max, PIX et SCAN, les heures, les tokens, les paquets de cartes, la note et le score. Chaque fonctionnalité garde le numéro, les efforts et le responsable de sa jumelle de Studio : **l'équilibrage déjà simulé reste valable**, et `game/media-local/tests/test-media.js` le vérifie.

## 3. L'histoire, cycle par cycle

| Cycle | Ce qui se passe | Ce que l'équipe apprend |
|---|---|---|
| **1. Le premier site** | Vera veut un agenda en ligne. L'accueil, la liste, la fiche, le lien, les mentions légales. | Choisir l'indispensable. La page que personne ne demande est obligatoire. |
| **2. Premiers visiteurs** | Les habitants écrivent : « Et ce week-end ? », « La fiche ne dit pas le prix ! » | Écouter, trier, réparer. |
| **3. PIX accélère** | Le site commence à se remplir tout seul. | Plus de contenu, donc plus de choses à vérifier. |
| **4. La démo à la mairie** | Il faut 11 fonctionnalités, sans panne. | Une fausse information coûte plus cher qu'une page en moins. |
| **5. La Fête du Fleuve** | Toute la ville ouvre le site. Scarlett l'essaie en direct. | Finir, soigner, ne rien publier sans regarder. |

## 4. Le site et ses trois visiteurs

À chaque Release, l'équipe visite son site **avec ses vrais bugs**. Trois habitants cherchent une sortie :

| Visiteur | Il cherche | Ce qui peut le tromper |
|---|---|---|
| **Madeleine**, 74 ans | Le marché des producteurs | Un mauvais jour sur la fiche |
| **Lucie**, étudiante | Un concert samedi soir | Une liste en désordre, un filtre qui oublie un jour |
| **Karim**, deux enfants | Une sortie gratuite | Le prix, que le premier site n'affiche pas |

Le bilan dit combien ont trouvé leur sortie, et en combien de temps. **Il ne change pas le score** : c'est un miroir, pas une note de plus.

## 5. Les 23 fonctionnalités et leurs défauts

« Pas clair » remplace « Pas fun » : la page marche, mais on ne la comprend pas. Chaque défaut se voit sur le site.

### Les 5 indispensables (MVP)

| N° | Fonctionnalité | Dans Studio | Efforts | Responsable | Bug bloquant | Bug mineur | Pas clair |
|---|---|---|---|---|---|---|---|
| F02 | **Page d'accueil** | Affichage du vaisseau | 1 | Programmeur | La page d'accueil reste blanche. | Le nom de la ville est mal écrit : « Orbele ». | « Portail territorial innovant » : on ne comprend pas à quoi sert le site. |
| F09 | **Liste des événements** | Grille d'aliens | 2 | Programmeur | La liste est vide : aucun événement ne s'affiche. | Un événement apparaît deux fois dans la liste. | Les événements sont dans le désordre : il faut tout lire. |
| F07 | **Fiche d'un événement** | Contrôles du vaisseau | 1 | Programmeur | Fausse information : la fiche annonce le mauvais jour. | L'heure s'affiche mal : « 20h0 ». | La date est écrite tout en bas, en tout petit. |
| F06 | **Lien vers l'organisateur** | Collision missile / alien ou vaisseau | 1 | Designer | Le lien mène à une page qui n'existe pas. | Le lien s'ouvre deux fois. | « Cliquez ici » : on ne sait pas où mène le lien. |
| F13 | **Mentions légales et contact** | Game over : on peut perdre, on peut gagner | 1 | Designer | La page des mentions légales est vide : le site n'est pas en règle. | L'adresse de contact a une faute : le message revient. | Le contact est écrit gris sur gris : on ne le trouve pas. |

### Les autres idées de l'équipe

| N° | Fonctionnalité | Dans Studio | Efforts | Responsable | Bug bloquant | Bug mineur | Pas clair |
|---|---|---|---|---|---|---|---|
| F01 | **Filtre par catégorie** | 3 types de vaisseaux | 1 | Designer | Choisir « Musique » fait planter la page. | Un vide-grenier est rangé dans « Musique ». | Quatorze catégories : on ne sait pas laquelle choisir. |
| F03 | **Filtre « Ce week-end »** | Boucliers (vies) | 2 | Programmeur | Choisir « Ce week-end » fait planter la page. | « Ce week-end » oublie le dimanche. | Il faut taper la date à la main, au format AAAA-MM-JJ. |
| F04 | **Pages des commerçants** | Alien bonus : puissance de feu | 2 | Designer | La page des commerçants ne s'ouvre pas. | La boulangerie est affichée ouverte un jour de fermeture. | Ni adresse ni horaires : juste un slogan par commerce. |
| F05 | **Autour de moi** | Collision alien / vaisseau | 3 | Programmeur | Le site se fige quand on accepte d'être localisé. | Une distance sur deux est en miles. | Le site demande votre position dès l'arrivée, sans dire pourquoi. |
| F10 | **Carte des événements** | Grille qui descend | 2 | Programmeur | La carte reste grise : aucun point ne s'affiche. | Un événement est tombé dans la rivière. | Tous les points sont empilés sur la même place. |
| F19 | **Page « Qui sommes-nous ? »** | Intro : SpaceTron, le boss alien | 1 | Designer | La page « Qui sommes-nous ? » ne s'ouvre pas. | Un faux texte est resté : « Lorem ipsum ». | Un long discours, et pas un nom : on ne sait pas qui fait le site. |

### Les idées des visiteurs

| N° | Fonctionnalité | Dans Studio | Efforts | Responsable | Bug bloquant | Bug mineur | Pas clair |
|---|---|---|---|---|---|---|---|
| F08 | **Badge « Vérifié le… »** | Réglage de la difficulté | 2 | Designer | Toutes les fiches disent « Vérifié », même celle d'un concert annulé. | Une fiche est vérifiée… le 31 juin. | Un petit ✓ gris, sans un mot : personne ne sait ce qu'il veut dire. |
| F12 | **Mise à jour automatique de l'agenda** | Nouvelles vagues | 2 | Programmeur | La collecte a vidé l'agenda : plus aucun événement. | Un concert annulé est toujours affiché. | Une réunion de copropriété s'affiche entre deux concerts. |
| F14 | **Recherche** | Système de score | 2 | Programmeur | Chercher un mot fait planter le site. | « marche » ne trouve pas « marché ». | Rien trouvé ? La page reste vide, sans un mot. |
| F15 | **Couleurs et icônes par catégorie** | Types de missiles | 1 | Designer | Avec les icônes, la liste ne s'affiche plus. | Le marché porte l'icône d'un concert. | Cinq nuances du même vert : on ne distingue rien. |
| F16 | **Formulaire « Proposer un événement »** | Victoire et récompense | 2 | Designer | Le bouton « Envoyer » efface tout ce qu'on a écrit. | Le formulaire accepte une date déjà passée. | Vingt-deux champs obligatoires pour annoncer un loto. |
| F17 | **Lettre du jeudi** | Explosions | 3 | Designer | L'inscription à la lettre fait planter le site. | La lettre commence par « Bonjour {prénom} ». | La case est déjà cochée : on s'inscrit sans le savoir. |
| F18 | **Photos des événements** | Fond étoilé défilant | 1 | Programmeur | Les photos n'en finissent pas de charger : la liste ne vient jamais. | Une photo est toute étirée. | La même photo de la mairie partout. |
| F20 | **Page spéciale Fête du Fleuve** | Combat de boss contre SpaceTron | 3 | Programmeur | Ouvrir le programme de la fête fait planter le site. | Le compte à rebours annonce « J − (−1) ». | Le programme est une image minuscule, illisible sur un téléphone. |
| F21 | **Étiquettes « Gratuit » et « En famille »** | Plusieurs types d'aliens | 1 | Designer | Cocher « Gratuit » fait planter la page. | Un spectacle à 8 € est marqué « Gratuit ». | « G », « F » : personne ne comprend les étiquettes. |

### Pas prévues : à mettre au panier, ou non

| N° | Fonctionnalité | Dans Studio | Efforts | Responsable | Bug bloquant | Bug mineur | Pas clair |
|---|---|---|---|---|---|---|---|
| F22 | **Bouton « Ajouter à mon agenda »** | Bouton pause | 3 | Programmeur | Ajouter à l'agenda fait planter le site. | L'événement s'ajoute une heure trop tard. | Le bouton ne dit rien : on clique cinq fois. |
| F23 | **Version anglaise** | Effets sonores | 4 | Designer | Passer en anglais vide toute la page. | « Que faire à Orbelle ? » devient « What to make at Orbelle? ». | Seul le menu est traduit. |
| F24 | **Mes favoris** | Missiles contre missiles | 3 | Programmeur | Mettre un favori fait planter le site. | Le favori disparaît quand on ferme la fiche. | Le cœur se remplit, mais rien ne montre ses favoris. |

**Trois fonctionnalités portent la leçon du scénario :**
- **F13, mentions légales et contact.** Aucun visiteur ne la réclame, mais elle est obligatoire (section 9). Sans elle, pas de MVP.
- **F12, mise à jour automatique.** Elle tient la place des vagues d'aliens : sans elle, l'agenda est périmé à la démo et à la fête.
- **F08, badge « Vérifié le… ».** La confiance devient visible, à condition que quelqu'un vérifie vraiment.

## 6. Les cartes Feedback

42 cartes, aux mêmes conditions que dans Studio. Exemples :

| Carte | Ce que dit le visiteur | Ce qu'elle demande |
|---|---|---|
| FB03 | « La fiche ne dit pas le prix ! Je suis arrivée sans monnaie : c'était 8 €. » | Un correctif de la fiche |
| FB04 | « Toujours la même liste que la semaine dernière. Rien de neuf à Orbelle ? » | La mise à jour automatique |
| FB11 | « J'organise le loto du club. Je l'annonce où ? » | Le formulaire |
| FB10 | « Qui me dit que ces horaires sont encore bons ? » | Le badge « Vérifié » |
| FB23 | « Ouvrez les commentaires sous chaque événement, on va s'amuser ! » | Rien : Vera refuse. Savoir dire non compte aussi. |

Toutes les phrases sont dans `game/media-local/js/cartes-media.js`.

## 7. Les fiches de specs

La discussion avec PIX ne change pas : une réponse claire, ou une réponse floue que PIX prend au pied de la lettre.

| Fiche | La question qui fait réfléchir | Ce que fait PIX si c'est flou |
|---|---|---|
| **F09, la liste** (écrite) | D'où viennent les informations ? | « Il manquait l'heure du marché : j'ai mis 14 h, ça sonnait bien. On garde ? » |
| **F13, mentions légales** (écrite) | Que doit-on y lire ? | « J'ai copié celui d'un marchand de chaussures. On garde ? » |
| **F06, le lien** (écrite) | Vers quelle page va-t-il ? | « J'arrive sur l'accueil de la mairie. Le concert est… quelque part ? » |
| F03, F04, F05, F10 (cycle 2) | À écrire | |
| F12, F14 (cycle 3) ; F16, F17 (cycle 4) | À écrire | |
| La fiche d'ARTY (cycle 5) | À écrire : style, lisibilité, droits des images | |

## 8. ARTY et le style du site

Une seule commande, au cycle 5, comme dans Studio : logo, couleurs et affiches dans un même style.
Trois styles : **Sobre**, **Affiche** et **Kermesse** (le premier jet raté : criard et illisible).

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
| Partenaires | Dans l'histoire (Vera, la mairie), sans compteur |

## 12. Questions ouvertes

1. « Clair / Pas clair » remplace-t-il bien « Fun / Pas fun » ?
2. Une fausse information doit-elle coûter plus cher qu'un autre bug bloquant ? *Proposition : non, on garde les règles de Studio, et le site montre la différence.*
3. Les noms : Orbelle, Orbelle Live, Orbital Média, les Vitrines d'Orbelle.

## 13. Journal des décisions

| Date | Décision |
|---|---|
| 24 déc. 2026 | L'utilisateur demande la version « Média local » : un faux site remplace Star Squadron. |
| 24 déc. 2026 | *Proposé :* mêmes règles et mêmes numéros que Studio, seul le contenu change. |
| 24 déc. 2026 | *Proposé :* « Clair / Pas clair », trois visiteurs à chaque version, la ville inventée d'Orbelle. |
