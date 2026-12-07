# Spécification — le jeu numérique, première version (N1)

*Version 1, 6 décembre 2026. La démo animée a montré le flux ; ici, l'équipe joue vraiment, avec les règles du GDD (section 0, version 0.37). Ce document dit quoi construire, dans quel ordre, et comment savoir que c'est terminé.*

## 1. Les choix de départ (6 déc. 2026, choix de l'utilisateur)

| Question | Choix |
|---|---|
| Périmètre | **Les cycles 1 et 2 d'abord** (le chapitre gratuit), testés avec 2 ou 3 proches, puis les cycles 3 à 5 |
| Écrans | **Un écran par équipe** : les 3 joueurs discutent et cliquent pour l'équipe. Sans serveur, hors ligne (niveau N1 du GDD, section 12) |
| Rythme | **L'équipe fait passer les temps du cycle** (« Temps suivant »), avec le **chrono** : 25 min au cycle 1, puis 20 min. À la sonnerie, Release avec ce qui est prêt |
| K6 | **Tuteur au cycle 1** (il explique chaque geste la première fois, comme dans la démo), **discret ensuite** (un message par temps, et quand une règle nouvelle arrive) |
| Réparer un défaut vu par les gamers | **Un bug bloquant publié renvoie un ticket correctif automatique ; un bug mineur ou un Pas fun attend une carte Feedback, dont 3 cartes Surprise** (GDD 0.37, qui remplace la 0.36) |

## 2. L'architecture : trois couches

1. **Le moteur de règles** (`game/plateau/js/moteur.js`). Il ne dessine rien. Il tient l'**état de la partie** (un objet simple, qu'on peut sauvegarder) et applique les **actions** de l'équipe. Pour chaque action, il dit si elle est possible et, sinon, **pourquoi** (une clé de texte), ce qui permet de griser un bouton avec sa raison. Il renvoie la liste de ce qui s'est passé (un jeton vole, un effort se remplit, une carte se retourne…), pour que l'écran l'anime. Les tirages utilisent une **graine** : une partie se rejoue à l'identique. Chaque décision est écrite dans le **journal de partie** (pour le débrief et les indicateurs de flux).
2. **Les règles chiffrées** sont dans le fichier du scénario (`game/plateau/js/scenario-studio.js`, bloc `regles`) : heures, tokens, capacités, note, paliers, événements, chrono. Pas un chiffre dans le moteur.
3. **L'écran du jeu** (`game/plateau/jeu.html`) réutilise le plateau, les animations, les pioches et les panneaux de la démo. À chaque temps, un **panneau d'actions** propose les choix possibles, grise les autres avec leur raison, et K6 guide.

Le moteur est vérifié par des tests (`game/plateau/tests/test-moteur.js`, lancés avec Node) : en rejouant les choix de la démo, il retrouve ses scores (500 au cycle 1, 1 125 au cycle 2) ; des milliers de parties jouées au hasard ne cassent aucune règle (jamais d'heure ni de token négatifs, note entre 1 et 5).

## 3. Les actions, temps par temps

| Temps | Actions de l'équipe | Ce que fait le jeu tout seul |
|---|---|---|
| **Brief** | Trier le feedback (chef de projet, 1 heure pour 2 cartes) ; passer des idées au Backlog (5 places) ou les rendre aux Idées ; ordonner le Backlog | Message de Vera ; K6 retourne la carte Événement (dès le cycle 2) ; E1 : 2 cartes Feedback de plus si le jeu a des gamers |
| **Planning** | Assigner chaque ticket du Backlog : PIX (arrêt à Planning et prompt) ou son responsable (droit au Build) ; écrire les specs et le prompt de chaque ticket de PIX (simple 1 heure, détaillé 2 heures ; chef de projet ou designer) | — |
| **Build** | Coder un effort (le responsable, 2 heures) | PIX fait ses efforts (3 par cycle, 1 token chacun) dans l'ordre des prompts ; cartes Qualité sous chaque effort et carte Fun sous chaque fonctionnalité finie (dès le cycle 2) |
| **Test** | SCAN (1 token, 4 par cycle) ou code review (programmeur, 1 heure) sur un effort ; test de la version (designer, 1 heure) sur une fonctionnalité finie ; corriger un problème trouvé (le responsable, 1 heure) | — |
| **Release** | Choisir les fonctionnalités finies à publier (avec ou sans défaut connu) | Les cartes encore cachées se retournent devant les gamers ; ticket correctif pour un bug bloquant publié |
| **Review** | — | Gamers, note, score ; cartes Feedback des nouveaux paliers de 100 gamers ; « communauté ignorée » au-delà de 4 cartes non triées |

## 4. Les étapes de construction

| # | Étape | Terminé quand… | Fait |
|---|---|---|---|
| 1 | **Le moteur de règles** et ses tests | Les tests passent : la démo rejouée donne 500 puis 1 125 ; 2 000 parties au hasard sans erreur | ☑ 6 déc. 2026 *(`js/moteur.js`, `tests/test-moteur.js` : 6 042 vérifications. Une équipe de test « raisonnable » (les Must d'abord, SCAN, feedback trié, bugs corrigés) fait 2 365 points en moyenne sur 5 cycles, contre 3 073 pour l'équipe experte du simulateur : même ordre de grandeur ; l'écart vient de la stratégie, plus simple, de l'équipe de test et de la règle 0.37 (un défaut publié se répare par un ticket correctif, et non plus pour 1 heure). Le simulateur, mis à la 0.37, donne 2 941 à l'équipe experte)* |
| 2 | **L'écran du jeu, cycle 1** : les panneaux d'actions, « Temps suivant », le chrono, K6 tuteur, la sauvegarde locale | Une équipe joue le cycle 1 de bout en bout sans aide et atteint (ou rate) le MVP | Codé le 6 déc. 2026, **à valider en jouant** *(`jeu.html`, `jeu.css`, `js/jeu.js`, `js/panneau-jeu.js`. Le plateau à gauche, le panneau d'actions à droite (réductible) ; un bouton impossible est grisé avec sa raison ; « Temps suivant », chrono (pause, sonnerie), K6 tuteur au cycle 1 puis discret, partie gardée en local, « Nouvelle partie ». Essayé dans Chrome : les cycles 1 et 2 se jouent jusqu'à la fin du chapitre gratuit, sans erreur, dans les deux thèmes. Pour les essais : `jeu.html?nouvelle=1&graine=7`. Pas encore de pop-up de carte : le tri du feedback et les vérifications s'annoncent par un message court, c'est l'étape 3. **7 déc., premiers retours de l'utilisateur :** une **carte de départ** à chaque cycle (au cycle 1, elle présente l'écran en 4 zones numérotées : plateau, zone d'action, dashboard, barre du bas ; ensuite, la durée du cycle), avec le bouton « Lancer le chrono » ; **on ne joue pas tant que le chrono n'est pas lancé, ni pendant une pause** (voile sur la zone d'action, plateau et « Temps suivant » bloqués). Les zones portent une étiquette, « Zone d'action » et « Dashboard » ; la zone d'action ne répète plus les heures, les tokens, les gamers, la note ni le score du dashboard ; plus d'icône d'aiguillage dans son en-tête ; sa flèche est horizontale (elle se replie vers la droite) ; le bouton « Ouvrir le panneau » de la barre du bas disparaît. **Deuxième série :** la carte de départ du cycle 1 a 3 pages (l'écran ; le message de Vera, en grand ; « Par quoi commencer ? » : les 12 idées retenues par l'équipe après une séance d'idéation, ce qu'est une fonctionnalité, un ticket, le Backlog, et le premier choix à faire) ; aux cycles suivants, la carte montre le message de Vera en grand. La bulle de Vera quitte le plateau du jeu (illisible). Au Brief, les idées et le Backlog tiennent sur une ligne chacun dans la zone d'action (un clic sur la ligne l'envoie au Backlog ; pastilles « + Backlog », « ↑ », « Retirer ») : on voit les 12 idées d'un coup. **Troisième retour :** le bouton du temps suivant passe **en bas de la zone d'action**, toujours visible (« Passer au Planning → », « Publier (n) → »…, avec une phrase qui dit quand passer : « Le Backlog est prêt ? Pas besoin qu'il soit plein. ») ; il quitte la barre du bas ; zone d'action réduite, il reste en flèche ronde. **Quatrième retour :** au cycle 1, K6 **présente chaque étape et son objectif** avant d'expliquer quoi faire (« Étape 2 sur 6 : le Planning. Objectif : décider qui fait quoi. »…), de la Review aussi, MVP atteint ou non ; dans l'écran du jeu, « les humains » devient « les développeurs », comme dans la démo (6 déc.), et aussi dans les leçons de la démo)* |
| 3 | **Le cycle 2** : feedback, cartes Qualité et Fun, vérifications, correctifs, la build jouable à chaque Release, fin du chapitre gratuit | Une partie des cycles 1 et 2 se joue sans calcul à la main | ☐ |
| 4 | **La partie test** avec 2 ou 3 proches, puis les retouches | Les critères de réussite du GDD (section 13) | ☐ |
| 5 | **Les cycles 3 à 5**, le débrief (score, indicateurs de flux), le cadenas (code de licence) | Une partie complète tient dans la session de 3 h | ☐ |
| 6 | **La mise en ligne** (orbit.helioso.com, application installable hors ligne) et **la page de présentation** sur le site | On joue depuis un navigateur, sans rien installer | ☐ |
