# CLAUDE.md — contexte du projet Helioso Orbit

## Le projet

**Helioso Orbit** est un **business game** de 3 heures, joué en salle par des équipes de 3 étudiants, qui apprend à piloter un projet avec des **agents IA**. Grande leçon : avec l'IA, le goulot d'étranglement passe de la production à la **décision et à la vérification**.

Le jeu se décline en scénarios : **Orbit : Studio** (le premier, en développement : les joueurs dirigent le studio fictif *Orbital Studio*), **Orbit : Média local**, **Orbit : Industrie**.

Il fait partie de l'activité **Helioso** en préparation (lancement mi/fin 2027), qui vend aux écoles :
- un kit et une formation « Enseigner avec l'IA » (brique D) ;
- ce business game, en licence avec séminaires animés (brique B) ;
- plus tard, un atelier licencié à des animateurs certifiés (brique C).

## Où on en est et prochaine étape

*À lire en premier à chaque session. Mis à jour à chaque décision (dernière mise à jour : 5 décembre 2026).*

- L'utilisateur prépare le projet aussi en discussion avec Claude (chat), que Claude Code ne voit pas : **les décisions sont toujours reportées dans les documents du dépôt**. Si une demande contredit un document, le signaler et demander laquelle des deux fait foi.
- **Fait :** GDD 0.35 (deux questions, deux sortes de cartes : la carte Qualité sous chaque effort dit « ça marche ? » ; une carte Fun sous chaque fonctionnalité finie dit « c'est fun ? », testée par le designer ou, sinon, par les gamers à la Release ; paquet PIX 15 OK, 2 bloquants, 3 mineurs ; paquet Fun 16 Fun, 4 Pas fun ; validé au simulateur, étude v8), GDD 0.34 (les humains aussi font des bugs : un paquet Contrôle Qualité développeurs de 20 cartes, 18 OK, 1 bug bloquant, 1 bug mineur, contre 8 problèmes sur 20 pour PIX ; validé au simulateur, étude v7), GDD 0.33 (la grande leçon vue sur le flux : le goulot passe du code aux specs en amont et à la review en aval ; 3 leçons annoncées dans la démo seulement), GDD 0.31 (le Test pose deux questions : bugs par SCAN ou code review, fun par le test de la version du designer ; cartes Test → cartes Qualité), GDD 0.30 (un temps du cycle = une station), GDD 0.29 (indicateurs de flux au débrief), GDD 0.28 (tokens IA dès le cycle 1, 23 pour la partie), cycle 2 renommé « Premiers retours et première mise à jour », builds SpacePlan renommées MVP, Mise à jour, Alpha, Beta, GDD 0.27 (station « Planning et prompt » : specs et prompts pendant le Planning ; l'aiguillage de sortie du Backlog est l'assignation des tâches), GDD 0.26 (l'heure de prompt sert d'abord à clarifier et lister les specs, qui servent aussi au plan de test), GDD 0.25 (le Nebulous Festival, organisé par l'éditeur, où l'on livre la Beta au cycle 5 ; logo d'Helioso Orbit et carte de présentation de la démo), GDD 0.24 (les cycles se comptent de 1 à 5), GDD 0.23 (4 heures égales par joueur et par cycle, coder un effort = 2 heures ; deux aiguillages, ticket correctif, bugs bloquants et mineurs, code review par le programmeur), étape 1 de la démo du plateau (`game/plateau/index.html`, plateau statique dans les deux thèmes), cartes, règles sur une page, simulateur, kit papier v1 (**abandonné le 29 nov. : Orbit est une expérience numérique, le papier n'est plus maintenu** ; le simulateur reste), inventaire des builds SpacePlan.
- **Prochaine étape : la démo animée du plateau** (`docs/jeu/spec-prototype-plateau.md`) : un scénario scripté de 2 boucles, **sans règles derrière**, pour voir si le flux se comprend et si la gamification est engageante. Elle passe **avant les règles numériques et les builds SpacePlan**. **Étapes 1 et 2 faites. Étape en cours : l'étape 3, le script v2 (règles 0.23) codé, à valider par l'utilisateur** (`game/plateau/js/script-demo.js`, `js/lecteur.js`, `js/aiguillage.js`) : aiguillages, heures égales (un effort humain = 2 heures), badges d'attente, trois vérifications du Test, petite boucle (retour au Build) et grande boucle (ticket correctif). Ensuite, l'étape 4 : la gamification (compteurs qui défilent, étoiles qui volent, célébration du MVP, sons). **Le design n'est pas gelé** : on continue d'itérer sur les retours de l'utilisateur ; chaque changement est noté dans la spécification (section 6) et dans le GDD. **Étape 5 commencée le 28 nov. (retouches après avoir joué la démo)** : accueil épuré où K6 se présente, puis les cycles, les six temps, l'équipe et l'orbite ; les parties du plateau apparaissent quand elles entrent en jeu ; rythme ralenti (environ 7 min à ×1). **Prochain travail : reprendre le récit, les phrases et les pop-up, étape par étape, en suivant les retours de l'utilisateur.** **30 nov. : essai du son** (`js/audio.js` : signaux sonores synthétisés, voix « robot » de K6 par la synthèse vocale du navigateur, activés par défaut), validé (voix de Paul grave pour l'instant ; « robot métallique » préféré pour plus tard) ; **K6 devient un robot à visière** (`assets/personnages/k6-visiere-tete.png`, à peaufiner plus tard). *Le 2 déc., la démo est revue jusqu'au moment 48 sur 56 (GDD 0.31 : le Test en deux questions, cartes Qualité, test de la version ; moments 46 à 53 réécrits) : reprendre à la code review.* *Le 3 déc., les 3 leçons de la démo (specs, code, review) sont codées (`js/lecons.js`) : à l'accueil, dans un schéma du goulot dans la barre du bas, au moment où chacune se joue (moments 25, 29, 57) et sur la carte de fin ; la démo compte 60 moments, la code review est au moment 52.* *Les 4 et 5 déc., relecture depuis l'accueil (bonjour de K6, schéma du goulot, nouveau portrait de Sam, cartes Feedback du cycle 2 expliquées).* *Le 5 déc., les builds jouables dans la démo : à la fin du cycle 1, une pop-up propose de jouer au MVP de Star Squadron (`js/build-jouable.js`, `game/spaceplan-builds/1-mvp/`, fait, moment 35) ; à la fin du cycle 2, la build Mise à jour (fait, moment 63 : explosions trop discrètes, fond étoilé ; moteur commun `game/spaceplan-builds/star-squadron.js` avec un interrupteur par fonctionnalité). Le même jour, GDD 0.34 dans la démo (carte Humain sous F18 et F10, SCAN vérifie F18). Le même jour, GDD 0.35 dans la démo (cartes Fun violettes, 5e pioche ; les gamers testent le fun de F18 à la Release). La démo compte 68 moments : la build MVP au moment 35, la carte Contrôle Qualité développeurs au 52, les cartes Fun au 53, la code review au 58, les leçons aux moments 25, 29 et 63, les gamers testent F18 au 65, la build Mise à jour au 67.* *Le même jour, retouches : pioches renommées **Contrôle Qualité PIX** (rouge) et **Contrôle Qualité développeurs** (ambre) ; cartes Feedback en cyan (`--feedback`) ; la face d'une carte Qualité ou Fun montre son ticket (F17), jamais l'id interne (T16, H19, FN17) ; aucune proportion de paquet dans les textes des joueurs.* Pour tester un passage : le curseur de la barre de lecture, ou `game/plateau/index.html?moment=40`.
- **Ensuite, si la démo convainc :** le moteur de règles (mêmes calculs que le simulateur), qui pilote les mêmes animations que la démo.
- **Ensuite :** les builds SpacePlan (Mise à jour d'abord), voir `docs/jeu/builds-spaceplan.md` et le plan de sprints.

## Les documents de référence

- `docs/jeu/gdd-orbit-studio.md` : **le GDD, qui fait foi pour tout le design du jeu.** Lis-le avant de coder une règle.
- `docs/offre/scenarios-business-game.md` : les trois scénarios.
- `docs/offre/proposition-offre-ecoles-ia.md` : l'offre commerciale.
- `docs/pilotage/plan-sprints-2027.md` : le calendrier et les sprints.
- `docs/whiteboard/plateau-orbite.json` : la sauvegarde du whiteboard du plateau.
- `LICENSE.md` : la licence Helioso (code visible, usage sous licence).
- `docs/jeu/direction-artistique.md` : la palette, les deux thèmes et la typographie.
- `docs/jeu/spec-prototype-plateau.md` : **la spécification de la prochaine étape**, la démo animée du plateau, en 5 étapes.
- `docs/jeu/builds-spaceplan.md` : les builds jouables de SpacePlan et la règle « cartes publiées → build » (après le plateau).
- `docs/jeu/regles-une-page.md`, `docs/jeu/cartes-orbit-studio.md`, `prototype-papier/outil/simuler.py` : les règles, les cartes et le simulateur (référence pour le calcul du score).

## Conventions

- **Langue :** tout en français (documents, textes du jeu, commentaires du code, messages de commit). Les noms de variables et de fichiers de code restent en anglais.
- **Textes du jeu traduisibles :** aucun texte affiché n'est écrit en dur dans le code. Chaque texte a une clé et une version par langue (`fr` d'abord, `en` ensuite) dans le fichier du scénario.
- **Une décision de design = une mise à jour du GDD** : modifier la section concernée, ajouter une ligne au journal des décisions et, si besoin, monter la version.
- **Le dépôt est public** : ne jamais committer de secret (clés d'API, fichiers `.env`, configuration Firebase privée), ni de données personnelles (contacts, prospection), ni de chiffres internes (scénarios de revenus). Ces informations sont dans Google Drive.
- **Messages de commit** courts et clairs, en français, par exemple : `GDD 0.5 : barème du leaderboard`.

## Le code du jeu (dossier `game/`)

L'utilisateur n'est pas développeur : il pilote, Claude Code écrit le code. Donc :
- **Rester simple** : application web en HTML, CSS et JavaScript, sans framework lourd au départ.
- Le jeu est une **machine à états** (les phases d'un cycle), pilotée par une seule source.
- Le scénario est dans un **fichier de configuration séparé** (fonctionnalités, agents, défauts, feedback, événements, barème, textes du récit), pour brancher d'autres scénarios sans toucher au code.
- Chaque décision de jeu est écrite dans un **journal de partie** (pour le débrief).
- Le jeu doit **fonctionner hors ligne** (application web installable, état gardé en local).
- **Chapitre gratuit et cadenas :** le cycle 1 et le cycle 2 sont jouables sans code ; la suite se débloque avec un code de licence. Un système simple au début (N1). À partir du multijoueur (N2), les contenus payants ne sont plus dans le dépôt public : ils sont servis par Firebase aux licences valides.
- **Deux thèmes, clair (par défaut) et sombre « Tech »** : toutes les couleurs passent par des variables CSS (`--bg`, `--surface`, `--text`, `--accent`…) définies dans `docs/jeu/direction-artistique.md`, avec un bouton pour basculer de l'un à l'autre. Jamais de couleur en dur dans les composants.
- Expliquer chaque étape en termes simples et proposer de tester dans le navigateur après chaque changement.
