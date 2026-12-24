# Plan de sprints, décembre 2026 – juin 2027

*Document vivant : mis à jour à chaque fin de sprint. Version 16, 20 décembre 2026. Scénarios du jeu : voir `docs/offre/scenarios-business-game.md`. Design du jeu : `docs/jeu/gdd-orbit-studio.md`. Étape en cours : `docs/jeu/spec-jeu-n1.md` (le jeu numérique). Démo animée : `docs/jeu/spec-prototype-plateau.md`. Builds de SpacePlan : `docs/jeu/builds-spaceplan.md`.*

## Où on en est (pour reprendre une session, y compris avec Claude Code)

- **Fait :** GDD jusqu'à la 0.71, cartes, règles sur une page, simulateur (étude v27) ; **la démo animée** (`game/plateau/index.html`, 69 moments) et **la démo courte** (`index.html?demo=courte`, environ 3 min) ; **le moteur de règles** et ses tests (19 097 vérifications) ; **le jeu, cycles 1 à 5** (`game/plateau/jeu.html`), avec une licence simulée à la fin du cycle 2 ; **la build jouable** de Star Squadron, qui suit les choix de l'équipe à chaque version (19 fonctionnalités sur 20).
- **En cours : la revue complète des cycles 1 à 5 par l'utilisateur.** Les retours sont numérotés dans `docs/jeu/spec-jeu-n1.md` (section 5).
- **Fait le 14 déc. :** la soirée du Nebulous Festival, la fin de la partie (GDD 0.77), avec un diplôme par joueur et l'affiche du jeu ; à valider en jouant.
- **Fait aussi le 14 déc. :** le débrief en trois écrans (GDD 0.78) et la fiche de l'animateur ; à valider en jouant.
- **Fait le 19 déc. :** une partie test avec deux personnes, l'analyse complète du jeu et sa priorité 1 (GDD 0.98). **Fait le 20 déc. :** les fiches de specs des cycles 1 à 5, ARTY compris (GDD 1.0 à 1.4). **Prochaine étape : les retours de l'utilisateur, après une partie complète.**
- **Fait le 22 déc. : la bêta publique est en ligne** (GDD 1.19), en avance sur S3 : **https://orbit.helioso.com** (aussi helioso-orbit.web.app) ; tout le jeu gratuit, un bouton d'avis vers contact@helioso.com ; bouton « Jouer » sur helioso.com ; hlc.helioso.com redirige vers helioso.com/learning-center. Étapes et suite : section « La bêta en ligne » du backlog. Publier une correction : `node hebergement/preparer.js`, puis `firebase deploy --only hosting:orbit` (`hebergement/README.md`).
- **Ensuite :** d'autres parties test (étape 4), le vrai code de licence (étape 5, à la fin de la bêta).
- **En parallèle :** montrer la démo à 3 ou 4 personnes.
- **En avance sur le plan :** les cycles 3 à 5, prévus en S2, sont codés ; la build Alpha, prévue en S2, n'est plus nécessaire (la build commune joue déjà ses fonctionnalités).
- **À surveiller :** les idées s'épuisent dès le cycle 4 ; la note touche souvent 5 sur 5 en fin de partie.

## Cadre

- **Capacité :** 10 heures par semaine à partir de janvier 2027, à augmenter si les signaux sont bons. **Décembre :** beaucoup de temps début décembre, peu pendant les fêtes.
- **Rythme :** des sprints de 2 semaines, soit **20 heures par sprint**.
- **Répartition type d'un sprint :** environ 12 h de production (jeu, kit), 6 h de prospection, 2 h de pilotage (revue de sprint, mise à jour de ce plan).
- **Rituel :** à la fin de chaque sprint, une revue de 30 minutes avec Claude : ce qui est fait, ce qui bloque, ce qu'on ajuste.
- **Rituel de cadrage :** chaque session de travail commence par **un objectif et sa définition du « terminé »** (les étapes de la spécification servent à ça), et finit par la mise à jour des documents.
- **Rituel de sauvegarde :** à la fin de chaque session de travail, mise à jour des documents, export du whiteboard, puis commit et push sur GitHub.
- **Lien entre les outils :** Claude Code ne voit pas les discussions avec Claude (chat). **Tout ce qui est décidé en discussion est écrit dans les documents du dépôt** (ce plan, le GDD, les spécifications), qui sont la mémoire commune.

## Décisions du 26 novembre 2026 : le numérique d'abord, le plateau avant les builds

La force du jeu est dans l'**interactivité** : le plateau qui s'anime, qui montre à qui c'est le tour et ce qui se passe ensuite, les efforts qui se cumulent, les agents qui codent, la gamification. Le papier ne fait pas ressentir ça. Donc :

- **Le plateau passe en premier**, avant les builds SpacePlan : c'est le plus gros risque (l'expérience), alors que les builds sont un risque connu (elles existent dans SpacePlan).
- **D'abord une démo animée et scriptée, sans règles** (1 ou 2 boucles) : voit-on où regarder, comprend-on le flux, est-ce attirant et gratifiant ? Le moteur de règles ne se construit que si la démo convainc, et il réutilise ses animations.
- *(29 nov. 2026 : le kit papier et le mini-test papier sont abandonnés ; Orbit est une expérience numérique. Le point suivant est conservé pour l'historique.)* **Le papier devient une vérification légère** : relire les règles, une partie courte (cycles 1 et 2) avec 1 ou 2 personnes. Question posée : « les règles se comprennent-elles ? ». Le kit papier reste le **repli hors ligne** obligatoire.
- **Le vrai test, c'est le prototype numérique.** Les critères de réussite du GDD (envie de rejouer, leçons formulées par les joueurs, durée du cycle) s'appliquent à la partie numérique.
- **Parades contre le risque de coder des règles bancales :** toutes les règles et tous les chiffres dans le **fichier de scénario** (pas dans le code) ; les mêmes règles que le simulateur ; un test avec des proches dès que les cycles 0 et 1 sont jouables.
- **L'avance sert aussi la prospection :** le plateau animé (et plus tard les builds) servent de démo dès les premiers rendez-vous.

## Ce que change le passage à 10 heures

Sur janvier – juin, on dispose d'environ **260 heures** au lieu de 500. On garde l'essentiel, c'est-à-dire **un jeu qui marche et des écoles qui disent oui**, et on décale le reste :

- **Gardé :** les règles du jeu, le prototype sur le scénario « Studio de jeu », la prospection dès janvier, **un** pilote au printemps, un kit D réduit (3 activités).
- **Décalé à l'été 2027 :** le scénario 2 « Média local », le guide d'animation complet, la marque définitive.
- **Décalé à 2028 :** la brique C, les business schools et le scénario 3 « Industrie ».

## Sprint 0 : l'outillage (novembre 2026)

| Tâche | Statut |
|---|---|
| Dossier local `VS-Projects/Orbit` avec la structure du projet | Fait (26 nov.) |
| Documents du projet copiés dans le dossier ; whiteboard exporté en JSON | Fait (26 nov.) |
| `README.md`, `CLAUDE.md` et `.gitignore` | Fait (26 nov.) |
| Nom du jeu choisi : **Helioso Orbit** | Fait (26 nov.) |
| Licence Helioso rédigée et complétée (`LICENSE.md`) | Fait (26 nov.) ; relecture par un juriste à faire avant la première vente |
| Dossier renommé `Orbit` (avant le premier commit) | Fait (26 nov.) |
| Vérifier la disponibilité du nom (web, marques) | Fait (26 nov.) : aucun « Helioso Orbit » en ligne ; la marque Helioso a déjà été vérifiée |
| Adresse du jeu : **orbit.helioso.com** (sous-domaine de helioso.com, déjà détenu) | Décidé (26 nov.) ; à configurer au moment de la mise en ligne |
| Dépôt Git initialisé et premier commit (VS Code) | Fait (26 nov.) |
| Dépôt publié sur GitHub, **public** : https://github.com/HugoHelio/Orbit | Fait (26 nov.) |
| Ouvrir le dossier dans VS Code avec Claude Code et vérifier qu'il lit `CLAUDE.md` | Fait (26 nov.) |

**Sprint 0 terminé le 26 novembre 2026.** Reste hors sprint : la relecture juridique de la licence.

## Décembre 2026 : sprint d'avance

**Début décembre (temps disponible) : la démo animée du plateau** (`docs/jeu/spec-prototype-plateau.md`), puis le début du moteur de règles

| Tâche | Définition du « terminé » |
|---|---|
| Démo, étapes 1 à 4 : plateau joli, briques animées, script des 2 boucles, gamification | **Fait** : démo complète et démo courte (environ 3 min) |
| Démo, étape 5 : la montrer à 3 ou 4 personnes sans rien expliquer, puis retoucher | 3 personnes sur 4 racontent le flux sans aide et notent l'envie de jouer à 4 sur 5 ou plus. *Retouches faites ; le test reste à faire* |
| Jeu N1, étapes 1 et 2 : moteur de règles, écran du jeu au cycle 1 | **Fait** (6 au 8 déc.) |
| Jeu N1, étape 3 : le cycle 2 et la fin du chapitre gratuit | Une partie des cycles 1 et 2 se joue sans calcul à la main. *Codé (11 et 12 déc.), à valider en jouant* |
| Jeu N1, étape 5 (en avance) : les cycles 3 et 4 | Une partie se joue du cycle 1 à la fin du cycle 4. *Codé (12 et 13 déc.), à valider en jouant* |
| Revue complète des cycles 1 à 4 par l'utilisateur | Tous les retours sont traités ou placés dans le backlog. *En cours (13 déc.)* |
| Relecture des règles + ~~mini-test papier~~ *(abandonné le 29 nov.)* | Liste des points incompris, corrections dans le GDD |

**Fin décembre (fêtes, peu de temps), des tâches courtes, qu'on peut sauter :**
- Cartographie du réseau (avancée de S1) : qui enseigne, qui connaît qui.
- Jouer seul au plateau et noter les idées de gamification.

## Les sprints

| Sprint | Dates | Objectif | Production (≈ 12 h) | Prospection (≈ 6 h) |
|---|---|---|---|---|
| **S1** | 4 – 17 janv. | Chapitre gratuit testé | *(le moteur de règles et les cycles 1 à 4 sont codés en décembre)* **Première partie test** (cycles 1 et 2) avec 2 ou 3 proches, puis les retouches (étape 4 de la spécification du jeu) | Premier message à l'ancienne école et à l'IUT proche |
| **S2** | 18 – 31 janv. | Jeu complet | *(les cycles 3 à 5 et la build jouable sont codés en décembre)* *(le débrief est codé en décembre)* Le cadenas (vrai code de licence, étape 5) | Guide d'entretien ; 2 messages vers le réseau indirect |
| **S3** | 1er – 14 févr. | En ligne | Partie test complète (cycles 1 à 5) ; **mise en ligne** sur orbit.helioso.com et page de présentation (étape 6) ; feuille de score gamifiée | 2 ou 3 rendez-vous découverte, démo en main |
| **S4** | 15 – 28 févr. | Montrer | Corrections ; plusieurs équipes et leaderboard (N1) ; vidéo de démo de 2 min | 2 ou 3 rendez-vous de plus |
| **S5** | 1er – 14 mars | Porte d'entrée | Kit D v0 : 3 activités pour les profs | 2 rendez-vous de plus ; repérer l'école la plus chaude |
| **S6** | 15 – 28 mars | Préparer le pilote | Déroulé de la séance pilote ; supports ; **choix du scénario du pilote** (« Média local » à avancer si le pilote est en GEA, TC ou MMI) | Caler la date du pilote (gratuit ou petit prix) |
| **S7** | 29 mars – 11 avr. | **Pilote** | Séance pilote (jeu B ou formation D) | Recueillir les retours ; demander une recommandation |
| **S8** | 12 – 25 avr. | Apprendre | Prototype v1 à partir des retours du pilote | Relancer les autres établissements avec le retour du pilote |
| **S9** | 26 avr. – 9 mai | Construire l'offre | Offre écrite : contenu, formats, prix | Proposition chiffrée à 2 ou 3 établissements |
| **S10** | 10 – 23 mai | Être visible | Page de présentation simple + vidéo ; pistes de nom de marque | Premiers contenus LinkedIn ; relances |
| **S11** | 24 mai – 6 juin | Signer | Ajustements selon les demandes | Obtenir des engagements pour la rentrée |
| **S12** | 7 – 20 juin | **Bilan go / no-go** | Bilan des 6 mois ; plan de l'été | Point avec chaque établissement en discussion |

*Les vacances scolaires et de fin d'année peuvent décaler un sprint. On ajuste lors des revues.*

## Backlog (à placer dans les sprints)

| Élément | Quand | Statut |
|---|---|---|
| Kit papier v1 (plateau, cartes, fiches de rôle, livret), généré depuis les documents | En avance | Fait (26 nov.) ; sert au mini-test et au repli hors ligne |
| Règles sur une page (`docs/jeu/regles-une-page.md`) et simulateur d'équilibrage (`docs/jeu/simulation-equilibrage.md`) | En avance | Fait (26 nov.) : règles validées par 2 000 parties simulées par stratégie |
| Inventaire des builds par chapitre (`docs/jeu/builds-spaceplan.md`) | En avance | Fait (26 nov.) : Proto, PoC, Alpha à interrupteurs ; Beta optionnelle |
| **Démo animée du plateau** (`docs/jeu/spec-prototype-plateau.md`), 5 étapes, sans règles | Début décembre | Faite (démo complète et démo courte) ; reste le test auprès de 3 ou 4 personnes |
| Corriger le script de la boucle 2 de la démo (il ne suit plus les règles 0.19 et 0.20) | Début de l'étape 3 | Fait (27 nov.) |
| Remettre les sections 5 à 11 du GDD au vocabulaire de la section 0 (PA, blocs, carte défaut, brief…) | Avant le moteur de règles | À faire |
| Moteur de règles numérique, qui pilote les animations de la démo | Décembre → S1, si la démo convainc | Fait (6 déc.) : `game/plateau/js/moteur.js`, 10 586 vérifications au 13 déc. |
| **Jeu N1** (`docs/jeu/spec-jeu-n1.md`) : écran du jeu, cycles 1 et 2, puis 3 à 5 | Décembre → S2 | Cycles 1 à 5 codés (13 déc.), en cours de revue ; débrief codé (14 déc.) ; reste le vrai code de licence |
| ~~Mini-test papier~~ | — | Abandonné (29 nov.) |
| Builds Mise à jour et MVP + README + page de lancement | S2 | Builds MVP et Mise à jour faites (5 déc.), jouables dans la démo et dans le jeu ; reste la page de lancement |
| ~~Build Alpha à interrupteurs~~ | — | Remplacée : la build commune (`star-squadron.js`) joue 19 fonctionnalités sur 20, avec un interrupteur On / Off pour chacune |
| ~~Build Beta à interrupteurs~~ | — | Remplacée de la même façon ; F20 codée aussi (21 déc., GDD 1.12) : les 20 fonctionnalités sont dans la build |
| ~~Bugs mineurs visibles dans la build~~ (jouer une fonctionnalité publiée avec son bug) | — | Codé (21 déc., GDD 1.16) : les 23 bugs, nommés seulement si l'équipe les connaissait ; vérifiés au robot (`tests/banc-mineurs.html`) ; à valider en jouant |
| ~~Trancher la fin de partie de Star Squadron~~ | — | Décidé et codé (13 déc., GDD 0.70) : vagues infinies, victoire d'étape à la 7e vague |
| ~~Coder le combat de boss contre SpaceTron~~ (F20) dans le moteur des builds | — | Codé (21 déc., GDD 1.12) : SpaceTron à la vague 7, 14, 21…, réglé au banc d'essai (`tests/banc-boss.html`) ; à valider en jouant |
| **Retouche des portraits en pixel art** (Vera, Max, Sam, Nora, et la réserve Bill) pour qu'ils soient uniques et issus de nos propres générations d'IA | Avant toute diffusion publique (S4, vidéo de démo) | À faire |
| Feuille de score gamifiée du jeu numérique : score global, XP, niveau du studio, badges | S3 | Idée notée dans le GDD ; premier compteur dans le plateau |
| ~~Impression finale du kit papier~~ | — | Abandonné (29 nov.) |
| **Vrais vaisseaux et vrais aliens** (GDD 0.72) : les dessins de SpacePlan dans la build, puis F21 et ARTY au cycle 5. L’image du MVP ne change pas | Avant toute diffusion publique | Visuels validés ; F21 et ARTY codés (GDD 0.73 et 0.75), à valider en jouant ; reste le débat sur l'art et l'IA au débrief |
| **Équilibrer la fin de partie** : les idées s'épuisent dès le cycle 4, la note touche souvent 5 sur 5 | Avec le cycle 5 | À surveiller |
| Relecture de la licence par un juriste | Avant la première vente | À faire |
| **Personnaliser l'équipe au départ (jeu, pas la démo)** : à l'inscription, l'équipe choisit **le nom de son studio** (à la place d'Orbital Studio) | Avec le moteur de règles ou N1 | Idée (30 nov.) |
| **Personnaliser le nom du jeu (jeu, pas la démo)** : l'équipe édite **le nom de son jeu** (à la place de Star Squadron). Le logo garde le même vaisseau pour tous ; seul le nom change, écrit en texte (pas en image). Le nom choisi s'affiche sur le plateau et **dans les builds SpacePlan** lancées pendant la partie (écran titre), à côté du vaisseau du logo | Avec les builds SpacePlan | Idée (30 nov.) |
| Voix de K6 en fichiers : Paul enregistré hors ligne avec l'effet « robot métallique » (essai n° 5 du 30 nov.), quand le récit sera stable ; vérifier la licence des voix Windows | Après la démo | Idée (30 nov.) |
| K6 en robot à visière : peaufiner l'image et revoir PIX et SCAN, qui étaient de la famille du K6 classique | Avant toute diffusion publique | À faire |

### Améliorations issues de l'analyse du 19 décembre 2026 (GDD 0.98)

Détail des propositions : `docs/jeu/spec-jeu-n1.md`, section 6.

| Priorité | Élément | Statut |
|---|---|---|
| **P1** | Faire tester les cycles 1 et 2 sans aide, puis demander « Qu'avez-vous appris ? » | Fait avec 2 personnes : elles découvrent le développement et les choix ; la leçon reste à faire sortir par l'animateur. À refaire avec le nouveau réglage de PIX |
| **P1** | La phrase du débrief suit les heures réelles | Fait (GDD 0.98) |
| **P1** | PIX code davantage : 5 efforts puis 6, 42 tokens | Fait (GDD 0.98, étude v42), à valider en jouant |
| **P1** | Rééquilibrer : la vérification pèse davantage, le tri du feedback un peu moins | À faire après les choix de jugement, qui renforcent déjà la vérification |
| **P2** | Choisir la spec, au Planning : un choix par cycle | À relire dans `game/plateau/outils/cartes-choix.html` ; commencer par le cycle 1 |
| **P2** | Choisir la bonne maquette de PIX, au Planning, avant qu'il ne code : un choix par cycle | À relire dans la même page ; commencer par le cycle 1 |
| **P2** | Publier sans vérifier, possible aux cycles 3, 4 et 5, avec un avertissement | Codé (24 déc., GDD 1.21), à valider en jouant |
| **P1** | Un mini débrief par cycle, une minute au plus | Fait (GDD 0.99) ; refait au GDD 1.5 (où ça a coincé, d'après les faits), à valider en jouant |
| **P1** | Les fiches de specs, au Planning (cycles 1 à 5 : douze fiches, ARTY compris) | Fait (GDD 1.0 à 1.4), à valider en jouant |
| **P1** | Retirer des heures à Max et Sam au cycle 1 ? | Non : cela réduit surtout la vérification (GDD 0.99). À revoir après la prochaine partie test |
| **P3** | Les files d'attente plus visibles quand elles débordent, les textes du plateau plus lisibles, **sans rien ajouter** : le plateau est déjà chargé | Décidé, à dessiner |
| **P3** | Un moment pour chaque rôle, grâce aux choix de jugement | Avec les deux lignes P2 |
| **P3** | Le débrief en 20 minutes au plus (15 aujourd'hui), avec une comparaison des équipes | Décidé, à concevoir |
| **P3** | Aider l'animateur à faire sortir la leçon : enrichir sa fiche | La fiche est une page du jeu (`game/plateau/animateur.html`, 21 déc.) |
| **P2** | En fin de partie, beaucoup de fonctionnalités demandent Sam (le designer), et Max (le programmeur) sert moins : Sam manque d'heures pour coder et corriger | Noté par l'utilisateur (21 déc., retour 131). **Fait (GDD 1.11, étude v51)** : F14 et F18 à Max, Max écrit les prompts de ses fonctionnalités ; à valider en jouant |
| **P3** | La fiche de l'animateur : ajouter le lien du site de référence, et la mettre aussi sur le site, dans Helioso HLC Orbit | Demandé par l'utilisateur (21 déc.), avec la mise en ligne |

### La bêta en ligne (22 décembre 2026, GDD 1.19)

| Priorité | Élément | Statut |
|---|---|---|
| **B1** | Un site Firebase pour le jeu, `helioso-orbit`, dans le projet `helioso-virtual-center` (celui du Helioso Learning Center : comptes, base de données, fonctions pour les licences et le multijoueur) ; `firebase.json` et `.firebaserc` à la racine, cible `orbit` | Fait (22 déc.) : https://helioso-orbit.web.app |
| **B2** | Le dossier mis en ligne : `hebergement/preparer.js` copie `game/plateau`, `game/spaceplan-builds` et `assets` (même arborescence, sans les tests, les outils ni `essais.html`) dans `hebergement/en-ligne/` ; `/` mène au jeu, `/play` en anglais | Fait (22 déc.) |
| **B3** | Le domaine **orbit.helioso.com** : domaine personnalisé du site `helioso-orbit` dans Firebase, puis l'enregistrement DNS chez GoDaddy | ✅ Fait le 22 déc. : CNAME `orbit` → `helioso-orbit.web.app` chez GoDaddy, https actif |
| **B4** | La fin du chapitre gratuit : un seul bouton « Bêta · Continuer gratuitement » | Fait (GDD 1.19) |
| **B5** | Le bouton « Donner mon avis sur la bêta » et son formulaire (Formspree → contact@helioso.com) | Fait (GDD 1.19) ; à vérifier : un premier avis reçu |
| **B6** | hlc.helioso.com : la racine redirige vers helioso.com/learning-center ; **SpacePlan reste en archive jouable et gratuite sur hlc.helioso.com/spaceplan** (décision de l'utilisateur, 22 déc. : son premier jeu, 25 à 30 h en solo ; crédits gagnés en jouant, un code par chapitre si besoin, achats cosmétiques possibles, à retirer pour les universités), tel qu'en ligne le 16 févr. 2026 (`hebergement/preparer-hlc.js`, cible `hlc`). Le projet, sa base de données et ses comptes sont gardés. **Ne plus déployer l'hébergement depuis les dépôts HLC et HLCv2.0** | Racine redirigée le 22 déc. ; archive prête, à mettre en ligne avec l'accord de l'utilisateur |
| **B12** | Préparer l'avenir des données : une politique de confidentialité pour les jeux du HLC (comptes, progression, scores ; SpacePlan aujourd'hui, Orbit demain), et le nettoyage des anciennes pages de SpacePlan (tarifs, Singapour, adresse gmail : toujours valables pour l'instant) | À faire avec le site (L4-2) |
| **B7** | Le bouton « Jouer à Orbit gratuitement » sur helioso.com (page Nos jeux et accueil, FR et EN) | ✅ En ligne le 22 déc. (accueil et Nos jeux, FR et EN) |
| **B8** | Lire les avis de la bêta et les compter dans la revue (GoatCounter du site : clics « orbit-jouer ») | À chaque revue |
| **B9** | Sur téléphone : le jeu est fait pour un ordinateur ; un message clair sur petit écran | Codé (24 déc., GDD 1.21), à valider puis à mettre en ligne |
| **B10** | Fin de la bêta : le vrai code de licence (étape 5) et le retour du cadenas après le cycle 2 | Plus tard, avant les premières ventes |
| **B11** | La fiche de l'animateur sur le site (P3 ci-dessus) | Avec la page Nos jeux |

## Critères de décision, fin juin 2027

| Signal | Décision |
|---|---|
| **2 établissements ou plus engagés** pour la rentrée | Passer à 20 h par semaine, préparer la rentrée pendant l'été |
| **1 établissement engagé** ou plusieurs intéressés sans engagement | Rester à 10 h, viser une rentrée décalée (janvier 2028) |
| **Aucun intérêt concret** malgré 10 rendez-vous | Revoir l'offre ou la cible avant d'investir plus |

## Été 2027 (si go)

- Le scénario 2 « Média local » (inspiré de Fontainebleau Live), s'il n'a pas été avancé pour le pilote
- Le guide d'animation
- Le nom de marque définitif et le site
- La préparation des séances de rentrée

## Indicateurs à suivre à chaque revue

- Nombre de contacts écrits, de rendez-vous obtenus et de pilotes ou d'engagements
- Nombre de parties test jouées et score moyen « je recommanderais »
- Heures réellement passées comparées aux 20 h prévues
