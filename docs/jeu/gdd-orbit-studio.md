# GDD — Helioso Orbit : Studio

*Game Design Document du scénario 1 **« Orbit : Studio »** (studio de jeu vidéo) du business game **Helioso Orbit**, « Piloter une équipe humains + agents IA ». C'est le document de référence du jeu : **il est mis à jour à chaque décision**, et c'est lui qui fait foi.*

| | |
|---|---|
| **Version** | 0.50 — 11 décembre 2026 |
| **Statut** | Règles validées par simulation ; démo animée du plateau en cours d'itération (`game/plateau/`) ; **le jeu numérique (N1) est commencé** (`docs/jeu/spec-jeu-n1.md`). Le kit papier est abandonné (29 nov. 2026) |
| **Plateau de travail** | Whiteboard « Helioso Orbit — plateau de l'orbite d'itération » : https://claude.ai/artifact/6uS1vcS3rbC3wgpG6S7YHn (sauvegarde : `docs/whiteboard/plateau-orbite.json`) |
| **Documents liés** | `docs/jeu/regles-une-page.md` (les règles pour les joueurs), `docs/jeu/simulation-equilibrage.md` (la simulation), `docs/jeu/cartes-orbit-studio.md` (toutes les cartes), `docs/jeu/direction-artistique.md` (palette, thèmes, typographie), `docs/jeu/reprise-spaceplan.md` (ce qu'on reprend de SpacePlan), `docs/jeu/builds-spaceplan.md` (les builds jouables de SpacePlan, fonctionnalité par fonctionnalité), `docs/offre/scenarios-business-game.md` (les autres scénarios), `docs/pilotage/plan-sprints-2027.md` (le calendrier) |

**Journal des versions**
- **0.50** — **La boucle de jeu, dite plus simplement.** « On joue, on peut perdre, on rejoue » devient **« on joue, et le jeu s'arrête quand on perd »** (retour de l'utilisateur en jouant, 11 déc.) : « on rejoue » n'apporte rien, et la phrase dit mieux pourquoi F13 « Game over : on peut perdre » est un Must. Les 5 Must ne changent pas. Même jour, à l'écran seulement (les règles ne changent pas) : le Planning se joue en deux étapes dans la zone d'action, « qui fait quoi ? » puis « specs et prompts » (voir `docs/jeu/spec-jeu-n1.md`, retour 26).
- **0.49** — **Pas de note avant le MVP ; PIX plein au cycle 1 ; une assignation s'annule.** (1) Au début de la partie, le dashboard montrait une note de 2 / 5 pour un jeu sans gamer ni fonctionnalité (retour de l'utilisateur en jouant, 10 déc.). Un jeu qui n'existe pas n'a pas de note : **elle apparaît avec le MVP**, à 2 (ou moins, si un bug a été publié avant). Le calcul ne change pas (sans gamer, le score vaut 0) ; seul l'affichage attend le MVP. (2) Au Planning du cycle 1, on pouvait confier à PIX un ticket qui n'entrait plus dans ses 3 efforts : il attendait le cycle suivant alors que les développeurs avaient des heures, et le MVP était raté sur un clic. Au cycle 1, ce n'est pas un choix, c'est un piège : **PIX n'accepte qu'un ticket qui entre en entier dans sa capacité** ; sinon le bouton se grise (« confiez ce ticket à un développeur ») et K6 le dit la première fois que PIX est plein. À partir du cycle 2, confier à PIX pour le cycle suivant reste un choix possible. (3) **Pendant le Planning, une assignation s'annule** (« ↩ Annuler ») tant que rien n'est fait (ni specs ni prompt, aucun effort codé) : le ticket revient en tête du Backlog. Équipe de test du moteur : scores et MVP au cycle 1 inchangés.
- **0.48** — **Un interrupteur On / Off, plus de « feature flag ».** À la Release, le bouton « Désactiver (feature flag) » était trop gros (une barre de défilement apparaissait) et le mot ne parle pas aux joueurs, ni même à beaucoup de développeurs (retour de l'utilisateur en jouant, 10 déc.). Chaque fonctionnalité finie a désormais un petit **interrupteur On / Off** dans sa ligne : On, elle part dans la version ; Off, elle attend la suivante. Le glossaire dit « Interrupteur On / Off » et cite « feature flag » comme le mot des développeurs. La règle ne change pas.
- **0.47** — **La valeur s'écrit en gamers, en clair.** Les joysticks de la 0.45 ne se comprenaient pas (« on ne sait pas ce que c'est », retour de l'utilisateur en jouant, 10 déc.). Une fonctionnalité affiche désormais **le nombre de gamers qu'elle attire**, écrit en chiffres à côté d'une silhouette de gamer : **« +50 »** pour un Must ou un Could, **« +75 »** pour un Should. Plus d'unité à apprendre. Un Pas fun publié : 25 gamers de moins. Choisi parmi trois propositions (le chiffre direct ; des cœurs, écartés parce qu'ils disent « vies » dans un jeu vidéo et que Star Squadron a des vies ; des silhouettes à compter). Les étoiles restent réservées à la note sur 5. Aucun chiffre ne change (le champ `etoiles` du scénario compte toujours des tranches de 25 gamers).
- **0.46** — **Pas de « c'était mieux avant » au MVP.** À la Review du cycle 1, la carte Surprise FB27 « C'était mieux avant, non ? » est sortie alors que le MVP était la toute première version (retour de l'utilisateur en jouant, 10 déc.). Comme la règle 0.42 : une carte Feedback dont la phrase parle d'une **version précédente** reste dans la pioche tant que l'équipe n'a pas publié **au moins 2 versions** (une version = une Release qui publie au moins une fonctionnalité). Cartes concernées : les 3 cartes Surprise, **FB25** (« Depuis la dernière mise à jour… »), **FB26** (« … dans la nouvelle version ») et **FB27**. Simulateur (600 parties par profil) : écarts de −4 % à +5 %, dans le bruit, classement inchangé.
- **0.45** — **Deux unités, deux dessins : les joysticks pour la valeur, les étoiles pour la note.** La valeur d'une fonctionnalité et la note des gamers s'appelaient toutes deux « étoiles » et se ressemblaient : « un Pas fun fait perdre une étoile » ne disait pas si c'était la fonctionnalité ou le jeu entier (retour de l'utilisateur, 10 déc.). La valeur se dit désormais **en gamers** et se dessine en **joysticks** (🕹, proposé par l'utilisateur) : 1 joystick = 25 gamers ; un Pas fun « attire 25 gamers de moins ». Les étoiles ne servent plus qu'à la **note sur 5**, comme sur un store. La petite carte Fun révélée porte un ♥ (et plus une étoile), et la station Review et Feedback une flèche qui revient (on regarde en arrière, les retours reviennent). Aucun chiffre ne change.
- **0.44** — **Un feature flag sur chaque fonctionnalité.** À la Release, l'équipe peut retenir **toute fonctionnalité finie** (et plus seulement celle qui a un problème connu) : elle reste au Test et repart dans la version suivante. Le dashboard montre en pointillés les fonctionnalités finies mais pas publiées (retour de l'utilisateur, 10 déc.).
- **0.43** — **Les files d'attente montrent ce qui attend une personne.** Dans le jeu, les deux petites files ne se comprenaient pas (on les croyait la réserve de PIX et celle de SCAN ; une file « pleine » clignotait sans rien bloquer ; retour de l'utilisateur, 9 déc.). Elles portent désormais un nom et comptent ce qui attend une personne : **« Attend ses specs »** (les tickets de PIX sans specs ni prompt) et **« Attend sa vérification »** (les cartes encore cachées sous le travail fini). Une file n'est jamais pleine : ce qui dépasse s'affiche en « +n », sans clignoter. **La réserve de PIX** (3 efforts par cycle) se voit à part, en cases sous son portrait, et le bouton PIX dit quand PIX est plein (le ticket attendra le cycle suivant). K6 présente chaque file en une phrase la première fois qu'elle se remplit (cycle 1). La démo garde ses files d'origine.
- **0.42** — **Une carte Feedback ne parle que de ce que les gamers ont joué.** Au MVP, la carte FB07 « Le meilleur score est plafonné » arrivait alors que le MVP n'a pas de score (retour de l'utilisateur en jouant, 8 déc.). Désormais, une carte Feedback dont la phrase suppose une fonctionnalité pas encore publiée **reste dans la pioche** : on tire la suivante, et elle pourra sortir plus tard. Cartes concernées : FB08 (suppose F03 et F04), FB14 (F03), FB22 (F01), FB23 (F14). **FB07 devient une demande** : « Pas de score ? Impossible de savoir qui de nous deux est le meilleur. » (elle fait toujours apparaître F14). Effet mesuré sur l'équipe de test du moteur : +3 % de score moyen (2 014 → 2 078).
- **0.41** — **Un problème parle de sa fonctionnalité, et F13 devient « Game over : on peut perdre ».** Les phrases des cartes Qualité et Fun étaient tirées au hasard : un bug « le score se fige » tombait sous les contrôles du vaisseau, alors que le score n'existe pas encore. Désormais, la carte dit seulement « bug bloquant », « bug mineur » ou « Pas fun », et sa phrase dépend de la fonctionnalité sous laquelle elle tombe : chaque fonctionnalité a ses trois phrases (`cartes-orbit-studio.md`). F13 « Défaite et redémarrage » devient **« Game over : on peut perdre »** : on rejoue en relançant le jeu, mais sans game over il n'y a aucun enjeu (les aliens tirent déjà dans le MVP). Le MVP garde **5 Must, les mêmes pour toutes les équipes** ; on aide les équipes par la **boucle de jeu** : « un jeu jouable, c'est une boucle de jeu complète : on joue, on peut perdre, on rejoue ». Aucune règle chiffrée ne change.
- **0.40** — **Un vrai Test dès le cycle 1, allégé, et une Release qui publie la version.** Le cycle 1 n'avait ni carte Qualité ni carte Fun : les joueurs apprenaient à publier sans vérifier, alors que vérifier est la moitié de la grande leçon. Désormais, **dès le cycle 1**, chaque effort de **PIX** cache une carte Qualité (SCAN ou code review) et chaque fonctionnalité finie une **carte Fun** (test de la version, sinon les gamers) : la même règle à tous les cycles, et une équipe qui s'arrête après le cycle 1 a déjà eu ses cartes Fun. Le Test du cycle 1 est **allégé** : le code des développeurs n'a pas encore de carte (le paquet **Contrôle Qualité développeurs arrive au cycle 2**, ce qui allège aussi les explications du cycle 2), et chaque joueur a **5 heures au cycle 1** au lieu de 4 (le cycle dure déjà 25 minutes au lieu de 20) : avec 4 heures, les 5 Must (6 efforts) laissaient un développeur sans heure pour corriger un bug trouvé. **La Release publie la version entière** : toutes les fonctionnalités finies partent ensemble, vérifiées ou non, avec un seul bouton « Publier la version ». Seule une fonctionnalité qui a un **problème connu** peut être **désactivée pour cette version** (un **feature flag**, mot ajouté au glossaire) : elle attend la suivante. La démo reste simplifiée (pas de carte au cycle 1). Simulation (étude v12) : scores de −6 à −11 %, classement inchangé, l'équipe experte a le MVP au cycle 1 dans 90 % des parties (100 % avant), la partie s'allonge d'environ 4 minutes.
- **0.39** — **Des fonctionnalités plus claires, et le boss devient une demande des gamers.** F04 devient « 3 puissances de feu » (1, 2 ou 3 canons, comme les vaisseaux de SpacePlan). F19 devient « Intro : SpaceTron, le boss alien » (une tâche artistique : SpaceTron est présenté quand le jeu se lance, comme dans SpacePlan). « Visuels, univers et ton » (l'ancienne F20) est **supprimée** : on ne savait pas ce qu'elle codait, et SpacePlan l'a abandonnée au Closing (« Context & tone in UI », annulée dans la build CL6). Le numéro F20 passe au **combat de boss contre SpaceTron**, une **idée de gamer** (3 efforts, 2 étoiles, programmeur) que fait apparaître la carte FB24 « Un combat de boss pour finir en beauté ? », jusque-là hors liste : comme dans SpacePlan, où les playtesteurs l'ont réclamé après l'Alpha. Elle coûte cher pour ce qu'elle rapporte : « prenez leur feedback avec des pincettes ». **11 idées au départ, 9 idées de gamers**, toujours 20 fonctionnalités (37 efforts, 50 étoiles au maximum). FB14 (l'icône du bouclier) vise F03 Boucliers. Simulation (étude v11) : scores de +1 à +5 %, classement inchangé.
- **0.38** — **Des specs détaillées, seulement pour les grosses fonctionnalités.** Le « prompt détaillé » devient les **specs détaillées** : ces 2 heures servent surtout à clarifier les specs, pas à taper un prompt. Elles ne sont possibles que pour une fonctionnalité de **2 efforts ou plus** (4 ou 6 heures de code pour un développeur) : pour une fonctionnalité de 2 heures de code, 2 heures de specs n'ont pas de sens. Sinon, specs et prompt : 1 heure. Simulation (étude v10) : de −1,5 % à +2 %, classement inchangé.
- **0.37** — **Le crash remonte tout seul ; le reste, par les cartes Feedback, dont 3 surprises.** La règle 0.36 rendait les cartes Feedback inutiles : si tout défaut publié remonte tout seul au Backlog, à quoi bon les tirer ? Désormais, seul un **bug bloquant publié** (le crash, que toute la communauté voit) renvoie aussitôt un ticket correctif. Un **bug mineur** ou un **Pas fun** publié reste tant qu'une **carte Feedback** ne le signale pas. On garde l'effet de surprise d'un jeu de plateau (je tire une carte, et il se passe quelque chose). Le paquet Feedback gagne **3 cartes Surprise** (FB25 à FB27, 27 cartes) : « un gamer a trouvé un problème dans la dernière version ». Au tri, elles visent un défaut publié pas encore signalé (le plus récemment publié d'abord) ; s'il n'y en a pas, elles comptent comme un compliment. **SCAN ne teste jamais une fonctionnalité déjà publiée** : il suit son plan de test sur le travail du cycle. Simulation (étude v9) : même classement, scores de −4 % à +6 %.
- **0.36** *(remplacée par la 0.37)* — **Tout problème vu par les gamers renvoie un ticket correctif.** Une fonctionnalité publiée avec un bug bloquant ou un Pas fun (révélé à la Release) fait partir aussitôt un **ticket correctif** (1 effort) de la Communauté vers le Backlog, comme une carte Feedback. Publié, il rend ses étoiles à la fonctionnalité (et le MVP, si c'était un Must) ; il ne fait pas monter la note (ce bonus reste pour les cartes Feedback livrées). Un bug mineur publié n'en crée pas : il a coûté sa demi-étoile de note, et un correctif ne rendrait rien. Les règles ne disaient pas comment réparer un défaut vu par les gamers sans carte Feedback ; le simulateur le réparait pour 1 heure, sans ticket. Une seule règle pour toutes les réparations : la grande boucle.
- **0.35** — **Deux questions, deux sortes de cartes.** *Est-ce que ça marche ?* : la **carte Qualité**, sous chaque effort (OK, bug bloquant ou bug mineur) ; le paquet PIX n'a plus de Pas fun (**15 OK, 2 bugs bloquants, 3 bugs mineurs**), le paquet Humain ne change pas (18 OK, 1 bloquant, 1 mineur). *Est-ce que c'est fun ?* : la **carte Fun**, une **sous chaque fonctionnalité** finie, dès le cycle 2, qu'elle soit faite par PIX ou par l'équipe : paquet Fun de 20 cartes, **16 Fun, 4 Pas fun**. Le designer la retourne par le **test de la version** (1 heure) ; sinon, **les gamers la testent** : elle se retourne à la Release. Le fun de toute fonctionnalité publiée est donc toujours testé, par le designer ou par les gamers. Raison (retour de l'utilisateur sur la démo) : avec une seule carte pour deux questions, F17 avait 3 cartes mais 4 vérifications, et la carte relue sans bug gardait son « ? » ; on ne comprenait pas. Simulation (étude v8) : le classement des stratégies ne change pas, les scores baissent de 2 à 5 %.
- **0.34** — **Les humains aussi font des bugs.** Tout effort cache une carte Qualité, dès le cycle 2 : ceux de PIX dans le paquet PIX (20 cartes : 12 OK, 2 bugs bloquants, 3 bugs mineurs, 3 Pas fun), ceux des humains dans le **paquet Humain** (20 cartes : **18 OK, 1 bug bloquant, 1 bug mineur**, pas de Pas fun : le responsable code ce qu'il a en tête). Un humain fait donc 4 fois moins de problèmes que PIX, mais son travail se teste aussi (SCAN ou code review). Le message : tout code se vérifie ; avec l'IA, il y en a beaucoup plus à vérifier. Simulation : l'ordre des stratégies ne change pas, les scores baissent de 0 à 15 % (`docs/jeu/simulation-equilibrage.md`, étude v7).
- **0.33** — **La grande leçon, vue sur le flux : specs, code, review.** La grande leçon reste « de la production à la décision et à la vérification ». On ajoute sa lecture concrète, en trois temps qui suivent le cycle : **en amont, définir les specs** (un goulot humain) ; **au milieu, le code va vite** (l'agent) ; **en aval, la review** (un goulot humain). Ce sont les 3 leçons annoncées dans la démo (accueil, au moment où chacune se joue, carte de fin). Dans le vrai jeu, elles ne sont pas annoncées : les joueurs les formulent au débrief. Aucune règle ne change.
- **0.32** — **La note des gamers commence à 2** (et non plus 3) : un premier jeu, avec très peu de fonctionnalités, ne mérite pas la moyenne ; la qualité se gagne en livrant les retours des gamers. Dans la démo : note 2 au cycle 1 (score 500), 3 au cycle 2 (score 1 125). Simulation : scores 11 à 29 % plus bas, même classement ; l'écart entre les équipes qui soignent la qualité et les autres se creuse (de 2,1 à 2,6 fois le score des fonceurs pour l'équipe experte).
- **0.31** — **Le Test pose deux questions, chacune à son métier.** *Est-ce que ça marche ?* : **SCAN**, l'agent testeur (1 token), ou la **code review** du programmeur, garant du code (1 heure), vérifient un effort de PIX et **ne trouvent que les bugs** (la code review ne trouve plus les Pas fun) ; on ne vérifie pas deux fois le même effort. *Est-ce que c'est fun ?* : le **test de la version** par le designer, garant du fun (1 heure) : il joue la fonctionnalité entière et trouve **tous ses Pas fun** d'un coup. Le mot « playtest » est réservé aux joueurs extérieurs (les playtests de SpacePlan, à l'origine des cartes Feedback). Les **cartes Test deviennent les cartes Qualité** (OK, Bug, Pas fun) : elles disent ce que PIX a vraiment produit. Simulation : scores 0 à −1 %, même classement.
- **0.1** — Premier plan : équipe, benchmarks, cycle, session de 3 h.
- **0.2** — Hasard + stratégie, compétition et leaderboard, plateau en orbite, architecture multijoueur.
- **0.3** — Passage au format GDD. Trois goulots sur le plateau, mécanique de tri du feedback, jeu hors ligne obligatoire, premier jet du narratif.
- **0.4** — Nom du jeu : Helioso Orbit ; scénario « Orbit : Studio » ; le studio fictif s'appelle Orbital Studio. Chapitre gratuit et cadenas par code de licence.
- **0.5** — Ton et personnages du narratif validés ; cartes en français, conçues pour être traduites en anglais.
- **0.6** — **Règles de base** simplifiées pour le premier prototype (section 0) ; les 20 fonctionnalités de SpacePlan ; un seul paquet de défauts ; premier jet complet des cartes.
- **0.7** — Direction artistique : palette HLC v2.0, deux thèmes (clair et sombre « Tech »), kit papier en style flat.
- **0.8** — Règle du **premier jouable** (0 joueur tant que les 5 Must ne sont pas livrés) ; priorités non imprimées sur les cartes ; cycle 0 libre et sans défaut ; **score = joueurs × note**.
- **0.9** — Portraits en pixel art pour Vera, Max, Sam, Nora, PIX et SCAN ; fiches de rôle A5 à la place des cartes personnage ; jetons simplifiés (9 PA, 15 blocs, 3 marqueurs) ; plateau réorganisé ; idée d'une feuille de score gamifiée pour le numérique.
- **0.10** — Huit précisions de règles et quatre réglages issus de la **simulation** (2 000 parties par stratégie) : un humain produit 1 bloc par cycle au maximum (2 au cycle 0), plus de bonus « release sans défaut », note entre 1 et 5. Règles sur une page.
- **0.11** — **Étude v2** (équipes réalistes, chance, temps) : règles simplifiées (le feedback livré fait monter la note ; un Pas fun coûte 1 étoile ; file d'attente sans suivi d'âge ; E1 seulement si le jeu a des joueurs) et cycles chronométrés (25 min, puis 20 min).
- **0.12** — 7e leçon : **la gestion des risques**. Le « risque du cycle » sur la feuille de score, une feuille de débrief sur les 4 réponses au risque.
- **0.13** — Règles plus lisibles : recto en images (le matériel en un coup d'œil, le cycle en schéma, comment lire une carte), verso pour le détail. Les crédits IA deviennent des **tokens IA**. Le cycle commence par « Écouter », et le risque du cycle se note pendant « Planifier ».
- **0.14** — **Passe sur le vocabulaire**, pour des mots compris dès la première lecture : bloc → **effort** ; point d'action → **heure** (jeton Heure) ; carte Défaut → **carte Test** (OK, Bug, Pas fun) ; brief à PIX → **prompt** ; premier jouable → **MVP** ; le cycle devient **Brief, Planning, Build, Test, Release, Review**. Les mots du métier restent en anglais, exprès, avec un glossaire dans les règles. Sur le plateau, la station « Brief » devient « Prompt » et « Production » devient « Build ». Les sections 5 à 11 gardent encore l'ancien vocabulaire : la section 0 prime. La streameuse Nova devient **Nora** (Nova ressemblait à un nom de planète). Inventaire des **builds jouables de SpacePlan** dans HLC (`docs/jeu/builds-spaceplan.md`) : les 20 fonctionnalités y apparaissent toutes, le prototype correspond au MVP.
- **0.15** — **Plateau aligné sur le nouveau vocabulaire** (section « Le plateau ») : stations Backlog → Prompt → Build → Test → Release → Feedback, jetons Heure, files Prompt → Build et Build → Test, ARTY verrouillé jusqu'au cycle 2. Étape 1 de la démo numérique faite : le plateau statique dans les deux thèmes (`game/plateau/`).
- **0.16** — Retours sur le plateau numérique : l'éditeur s'appelle **Nebulous Publishing** (le même nom en français et en anglais, et « Publishing » dit bien que c'est un éditeur, pas un studio). Il donne à l'équipe **la mission, le brief et le cadre** ; c'est **l'équipe qui écrit le Backlog** (flèche « Nos idées » du pilotage vers le Backlog). Les cartes Fonctionnalité deviennent des **tickets** (numéro, nom, étoiles, barre d'effort). Le tableau de bord montre la **banque d'heures** de l'équipe à côté des tokens IA.
- **0.17** — **Max, Sam et Nora sont les trois fondateurs d'Orbital Studio** (les visages de l'équipe : programmeur, designer, chef de projet). Les cartes Feedback deviennent **anonymes** : c'est la voix de la communauté. Le bonus « Nora » (+1 de note) disparaît : toute carte Feedback livrée vaut +0,5. Le festival accueille « une streameuse célèbre ». **Effort et heure :** 1 effort = 1 unité de travail, de taille fixe sur les tickets ; un humain la paie 1 heure, PIX 1 token.
- **0.18** — **Gamers** : les joueurs de Star Squadron s'appellent partout des gamers (règles, cartes, kit papier, simulateur, plateau numérique) ; les étudiants restent les joueurs d'Helioso Orbit. La catégorie de fonctionnalités « Joueur » devient « Vaisseau ». Simulation relancée sans le bonus Nora : scores 1 à 4 % plus bas, mêmes leçons.
- **0.19** — **12 fonctionnalités au départ, 8 idées de gamers.** Les 8 fonctionnalités que les feedbacks demandent (F08 Réglage de la difficulté, F11 Grille jusqu'aux bords, F12 Nouvelles vagues, F14 Système de score, F15 Types de missiles, F16 Victoire et récompense, F17 Explosions, F18 Fond spatial) sont cachées au départ ; une carte Feedback triée qui en cite une la fait apparaître. Sur le plateau, trois zones pour les fonctionnalités : **Idées** (pas encore choisies), **Backlog** (choisies, par priorité) et le **couloir du cycle** autour du soleil. Simulation : scores 10 à 15 % plus bas, même classement, et la leçon « trier le feedback » est plus nette.
- **0.20** — **Vera ne demande qu'un jeu en pixel art dans l'esprit de Space Invaders** (message V0 neutre). Le jeu et sa première liste de fonctionnalités viennent de l'équipe ; on donne cette liste (les 12 de départ) aux joueurs pour simplifier le cycle 0. Les 5 Must se déduisent du genre : qu'est-ce qui rend ce jeu jouable ?
- **0.21** — **Les boucles de retour et les décisions visibles.** Jeton **Prod** (1 des 3 jetons de chaque joueur, le seul qui produit un effort ; 2 au cycle 0, « l'élan du lancement », et au cycle 4, « le sprint final »). **Deux aiguillages** sur l'orbite : à la sortie du Backlog (qui produit : PIX ou le responsable) et à la sortie du Test (un problème trouvé : corriger, et le ticket recule au Build, ou publier quand même). **Ticket correctif** : une carte Feedback sur une fonctionnalité live renvoie un ticket de la Communauté au Backlog ; la fonctionnalité reste live en attendant. **Deux sortes de bugs** : bloquant (0 étoile, MVP cassé sur un Must) et mineur (la note baisse, les étoiles restent). « Relire » devient **code review**. Simulation : scores 3 à 8 % plus hauts, même classement.
- **0.22** — **La code review revient au programmeur, garant du code**, comme le playtest revient au designer, garant du fun. Les rôles sont plus nets : le chef de projet décide, le designer juge le fun, le programmeur vérifie le code. Simulation : scores à 0 à +1,5 %, classement inchangé.
- **0.23** — **Le jeton Prod disparaît : tous les jetons sont égaux.** Chaque joueur a **4 heures par cycle** (20 sur la partie) ; **coder un effort soi-même prend 2 heures**, toute autre action 1 heure. Plus d'exception au cycle 0 (« l'élan du lancement ») ni au cycle 4 (« le sprint final ») : 2 efforts par humain et 3 de PIX suffisent pour les 6 efforts des Must au cycle 0. Raison : le marteau et « une seule action de production » risquaient de ne pas être compris. Simulation (étude v4) : scores +1 à +16 %, même classement, PIX fait toujours la moitié des efforts ; une équipe sans IA perd 20 % face à l'équipe experte. 3 jetons égaux sans coût double avaient été écartés : les humains devenaient aussi rapides que PIX et la leçon disparaissait.
- **0.30** — **Un temps du cycle = une station.** La station Backlog devient **Brief et Backlog** et la station Feedback devient **Review et Feedback**. Le **Brief** est le temps du « quoi » : les nouvelles de Vera, la carte Événement, le tri des feedbacks (l'heure du chef de projet se dépense à Brief et Backlog), le choix des idées et leur ordre de priorité. Le **Planning** est le temps du « qui et comment » : l'assignation des tâches (l'aiguillage de sortie du Backlog), la répartition des heures, puis les specs et les prompts à la station Planning et prompt. Le mot « Planning » ne désigne plus qu'un seul temps, et le Brief, presque vide, prend une vraie place (les six temps ont à peu près la même durée). Pas de changement de coût.
- **0.29** — **Les indicateurs de flux au débrief.** Le journal de partie calcule quatre indicateurs (délai de l'idée à la publication, allers-retours, corrections après vérification, taille des releases) et les montre au débrief. Source : un livre blanc sur l'IA dans le développement logiciel, transmis par le réseau de l'utilisateur, qui confirme la grande leçon du jeu.
- **0.28** — **Les tokens IA se dépensent dès le cycle 1.** Plus de cycle gratuit pour l'IA : chaque effort de PIX coûte 1 token dès le cycle 1 (le cycle 1 reste sans carte Test). Le budget passe de 20 à **23 tokens** pour la partie : PIX dépense au plus 3 tokens au cycle 1, et il en reste au moins 20 pour les cycles 2 à 5, comme avant. Une exception en moins, et le joueur voit tout de suite que l'IA consomme son budget.
- **0.27** — **La station « Planning et prompt » et l'assignation des tâches.** La station Prompt devient **Planning et prompt** : les specs et les prompts de PIX se font **pendant le Planning** (et non plus au Build), juste après l'aiguillage de sortie du Backlog, qui s'appelle aussi **l'assignation des tâches** (on donne un responsable à chaque tâche : PIX ou un humain). Le Build commence quand on code. Les coûts ne changent pas.
- **0.26** — **Le prompt commence par les specs.** L'heure de prompt n'est pas seulement le temps d'écrire une consigne : on y clarifie et on y liste les **specs** de la fonctionnalité, qui servent aussi à établir le **plan de test**. « Specs » entre dans le vocabulaire. Les règles et les coûts ne changent pas.
- **0.25** — **Le Nebulous Festival et la Beta.** Le festival a un nom : le **Nebulous Festival**, organisé par l'éditeur Nebulous Publishing pour choisir les jeux de son catalogue (on comprend d'où il vient). Au cycle 5, c'est la **Beta** que chaque équipe y livre. Logo d'Helioso Orbit (soleil, orbite en ellipse inclinée au trait fin, 6 planètes) et carte de présentation au début de la démo. Les règles ne changent pas.
- **0.24** — **Les cycles se comptent de 1 à 5** (et non plus de 0 à 4) : le premier cycle, le pitch, est le cycle 1 ; le festival, le cycle 5. Les messages de Vera vont de V1 à V6 ; les événements E1 à E4 tombent aux cycles 2 à 5 ; ARTY se débloque au cycle 3 ; le chapitre gratuit couvre les cycles 1 et 2. Sur le plateau numérique, on ne parle plus de « boucles » mais de **cycles** (un seul mot). Les règles ne changent pas (simulateur : résultats identiques). Les entrées plus anciennes des journaux gardent l'ancienne numérotation.

*Tous les chiffres sont des valeurs de départ, à régler pendant les tests.*

---

## 0. Règles de base (version 1 du prototype) — elles priment sur le reste du document

Le jeu se construit comme un jeu de société : des **règles de base**, simples à expliquer et à équilibrer, puis des **modules** ajoutés un par un. Les sections 5 à 10 décrivent le jeu complet ; **pour les premiers tests, seules les règles ci-dessous s'appliquent.** Le détail de toutes les cartes est dans `docs/jeu/cartes-orbit-studio.md`.

| Élément | Règles de base | Modules pour plus tard |
|---|---|---|
| **Fonctionnalités** | Les **20 fonctionnalités de SpacePlan** (master feature list). **11 sont visibles au départ** (la première liste de l'équipe, donnée aux joueurs pour simplifier le cycle 1) ; **9 sont des idées de gamers**, cachées jusqu'à ce qu'une carte Feedback triée les cite, dont le combat de boss contre SpaceTron (GDD 0.39). Taille : *Low* = 1 effort, *Medium* = 2, *High* = 3. **La priorité n'est pas imprimée** : Vera ne demande qu'un jeu en pixel art dans l'esprit de Space Invaders ; les équipes retrouvent les 5 *Must* en se demandant ce qui rend ce jeu jouable | Dépendances entre fonctionnalités ; demandes de gamers (classement…) |
| **MVP** (premier jouable) | *Le MVP est la plus petite version **publiée** pour de vrais utilisateurs, afin d'apprendre de leurs retours ; une proof of concept est plus petite encore, mais reste un essai interne qu'on ne publie pas.* **Tant que les 5 *Must* ne sont pas tous livrés sans bug bloquant, le jeu a 0 gamer.** Les mêmes pour toutes les équipes : une **boucle de jeu complète** (on joue, et le jeu s'arrête quand on perd ; GDD 0.50), donc F13 « Game over : on peut perdre » en fait partie (GDD 0.41). Les étoiles des autres fonctionnalités livrées attendent et comptent dès que le MVP est atteint. Un bug bloquant révélé plus tard sur un *Must* recasse le jouable, jusqu'à la publication de son ticket correctif | — |
| **Valeur** | Ce qu'une fonctionnalité publiée **attire de gamers**, écrit en clair sur son ticket avec une silhouette de gamer (GDD 0.47 ; les étoiles sont réservées à la note) : *Must* = **+50 gamers**, *Should* = **+75**, *Could* = **+50**. Un Pas fun publié : 25 gamers de moins | Fun variable par carte |
| **Équipe** | Chef de projet, designer, programmeur : **4 jetons Heure chacun par cycle, 5 au cycle 1 (21 sur la partie)** (GDD 0.40), tous égaux, et une **fiche de rôle** A5 chacun. **Coder un effort soi-même prend 2 heures ; toute autre action prend 1 heure** (trier, specs et prompt, code review, test de la version, corriger ; des **specs détaillées**, 2 heures, pour une fonctionnalité de 2 efforts ou plus). **Le prompt commence par les specs** : l'heure de prompt sert d'abord à **clarifier et lister les specs** de la fonctionnalité (ce qu'elle doit faire), qui servent aussi à établir le **plan de test** ; puis à écrire le prompt. Un humain code donc au plus 2 efforts par cycle, et 1 s'il veut aussi vérifier. **23 tokens IA pour la partie**, dépensés dès le cycle 1 (1 token par effort de PIX ou test de SCAN), qui ne se rechargent pas | 4e rôle |
| **Matériel** | **12 jetons Heure** (4 par joueur, posés à chaque cycle sur la station où l'on agit), **15 pions Effort** (posés sur les cases grises des cartes Fonctionnalité), **3 marqueurs** (tokens, note, cycle) | — |
| **Agents** | **PIX** (jusqu'à 3 efforts par cycle ; un prompt couvre une fonctionnalité entière ; les efforts en trop attendent, sauf au cycle 1 : on ne confie à PIX qu'un ticket qui entre en entier, GDD 0.49) et **SCAN** (jusqu'à 4 tests par cycle), 1 token par action | ARTY |
| **Aiguillages** | Deux décisions de pilotage dessinées sur l'orbite. **À la sortie du Backlog : qui produit ?** C'est **l'assignation des tâches** : PIX (le ticket s'arrête à la station **Planning et prompt**, où l'on écrit ses specs et son prompt, pendant le Planning) ou le responsable (le ticket va droit au Build). **À la sortie du Test, un problème trouvé : corriger ou publier ?** Corriger : 1 heure du responsable, le ticket recule au Build, l'effort fautif est refait (sans heure libre, il attend le cycle suivant) ; publier quand même : l'effet s'applique à la Release | Renvoi à PIX pour corriger |
| **Cartes Qualité et cartes Fun** | **Le Test pose deux questions, chacune a sa carte** (GDD 0.35). *Est-ce que ça marche ?* : une **carte Qualité** cachée **sous chaque effort**, de PIX ou d'un humain, dit s'il a un bug (dès le cycle 1 pour PIX, à partir du cycle 2 pour les développeurs, GDD 0.40). Deux paquets de 20 cartes : **Contrôle Qualité PIX**, 15 OK, **2 Bug bloquants, 3 Bug mineurs** ; **Contrôle Qualité développeurs** (dos ambre), **18 OK, 1 Bug bloquant, 1 Bug mineur** (GDD 0.34 : les humains aussi font des bugs, 2 sur 20 au lieu de 5). Specs et prompt (1 heure) = 1 carte ; **specs détaillées** (2 heures, seulement pour une fonctionnalité de 2 efforts ou plus, GDD 0.38) = **2 cartes, on garde la meilleure**. **SCAN**, l'agent testeur (1 token), ou la **code review** du programmeur, garant du code (1 heure), vérifient **un effort** et retournent sa carte Qualité (une fois par effort : l'un ou l'autre). *Est-ce que c'est fun ?* : une **carte Fun** cachée **sous chaque fonctionnalité**, posée quand elle est finie (dès le cycle 1, GDD 0.40), qu'elle soit faite par PIX ou par l'équipe. Paquet Fun de 20 cartes (dos violet) : **16 Fun, 4 Pas fun**. Le **test de la version** par le designer, garant du fun (1 heure), qui joue **la fonctionnalité entière**, retourne sa carte Fun. **Une fonctionnalité publiée sans test de la version est testée par les gamers** : sa carte Fun se retourne à la Release. Le fun de toute fonctionnalité publiée est donc toujours testé, par le designer ou par les gamers. Bug bloquant publié : aucun gamer et −0,5 de note ; bug mineur publié : −0,5 de note ; Pas fun publié : 25 gamers de moins. **Corriger** (un bug ou un Pas fun) : 1 heure du responsable, jamais PIX ; le ticket recule au Build ; le problème est réglé, sa carte est retirée (défaussée). Un ticket correctif n'a pas de carte Fun : sa fonctionnalité a déjà la sienne. **Un bug bloquant publié renvoie aussitôt un ticket correctif** (GDD 0.37 : le crash, toute la communauté le voit) : il part de la Communauté vers le Backlog et, publié, rend ses gamers à la fonctionnalité. **Un bug mineur ou un Pas fun publié reste** tant qu'une carte Feedback ne le signale pas. SCAN ne teste jamais une fonctionnalité déjà publiée | Crash, dette technique, faille de sécurité ; renvoi à PIX |
| **Feedback** | 24 cartes tirées des **vrais playtests de SpacePlan**, anonymes (la voix de la communauté), **et 3 cartes Surprise** (GDD 0.37 : « un problème dans la dernière version » ; elles visent un défaut publié pas encore signalé, sinon elles comptent comme un compliment) ; 1 carte à chaque nouveau palier de 100 gamers ; à trier par le chef de projet. **Une seule règle** : la carte va sur la fonctionnalité citée ; si elle est déjà live, un **ticket correctif** (1 effort) part de la Communauté vers le Backlog et refait le chemin, la fonctionnalité restant live ; livrée, **la note monte de 0,5**. Une carte ne sort que si sa phrase parle de ce que les gamers ont joué (GDD 0.42), et pas de « version précédente » avant la 2e version publiée (GDD 0.46). Plus de 4 cartes non triées à la release : −0,5 | Agent de tri |
| **Événements** | Un par cycle, ordre fixe (E1 à E4), sans choix de résolution. E1 n'apporte du feedback que si le jeu a des gamers | Résolutions et bonus ; **se préparer à l'événement annoncé** (1 heure, annule son effet), à tester au simulateur |
| **Cycle 1** | Libre : les équipes choisissent quoi produire, sans événement ni feedback. **Un vrai Test, allégé** (GDD 0.40) : cartes Qualité sous les efforts de PIX, cartes Fun sous les fonctionnalités finies, mais pas encore de carte sous le code des développeurs ; **5 heures par joueur**. **Les efforts de PIX coûtent déjà 1 token** (au plus 3) | — |
| **Score** | **Gamers × note.** Gamers = somme des valeurs des fonctionnalités publiées, recalculée à chaque release. **Note sur 5 étoiles** (les seules étoiles du jeu), **départ à 2** (GDD 0.32), **affichée à partir du MVP** (GDD 0.49 : avant, pas de note), **entre 1 et 5** : −0,5 par bug publié et si le feedback s'accumule, +0,5 par carte Feedback livrée. 0 gamer = 0 point | Bonus d'étapes et d'événements, pénalités |
| **Temps** | Cycles chronométrés : **25 min au cycle 1** (on y apprend les règles en jouant), **puis 20 min**. À la sonnerie, release avec ce qui est prêt | — |
| **Vocabulaire** | Les mots du métier sont en anglais, exprès, et expliqués dans les règles : **Brief, Planning, Build, Test, Release, Review** (les 6 temps du cycle), **specs** (ce qu'une fonctionnalité doit faire, clarifié et listé avant le prompt ; elles servent aussi au plan de test), **prompt**, **bug** (bloquant ou mineur), **feedback**, **backlog**, **MVP**, **code review**, **test de la version** (le designer joue la fonctionnalité dans la nouvelle version ; « playtest » est réservé aux joueurs extérieurs), **ticket** (une fonctionnalité en route sur l'orbite), **ticket correctif**, **assignation des tâches** (l'aiguillage de sortie du Backlog : on donne un responsable à chaque tâche, PIX ou un humain), **Beta** (la version du jeu livrée au Nebulous Festival, au cycle 5). Les unités sont en français et concrètes : **effort** (le travail d'une fonctionnalité), **heure** (le temps d'un joueur), **token IA** (le budget des agents), **valeur** (les gamers qu'une fonctionnalité attire, écrits en clair : +50 ; les étoiles ne servent qu'à la note sur 5), **gamer** (un joueur du jeu vidéo Star Squadron ; les étudiants sont les joueurs d'Helioso Orbit) | Glossaire bilingue dans le jeu numérique : **fait dans la démo** (29 nov. 2026), un bouton « Glossaire » dans l'en-tête ouvre une page avec tout le vocabulaire, en six groupes (le jeu, le cycle, le plateau, le travail, les vérifications, les résultats), en français et en anglais ; à garder dans le jeu |
| **Release** | L'équipe joue vraiment à son jeu : la version de SpacePlan qui correspond à ce qu'elle a livré (voir section 12) | Activation fine fonctionnalité par fonctionnalité |

---

## 1. Vision

### Le pitch en une phrase

**Trois étudiants dirigent un petit studio de jeu vidéo qui travaille avec des agents IA, et doivent livrer la Beta de leur jeu au Nebulous Festival, mieux que les studios concurrents. Ils découvrent qu'avec l'IA, la vraie difficulté n'est plus de produire, mais de décider et de vérifier.**

### L'intention pédagogique

**La grande leçon :** avec des agents IA, le goulot d'étranglement passe de la **production** à la **décision et à la vérification**. Les agents produisent beaucoup et vite. L'équipe humaine devient la ressource rare : elle écrit les briefs, relit, juge si c'est fun, trie les retours, arbitre.

**La même leçon, vue sur le flux d'une fonctionnalité** *(GDD 0.33)* : **le goulot n'est plus le code. Il passe en amont, à la définition des specs, et en aval, à la review. Deux étapes humaines.** Trois temps, dans l'ordre du cycle :
1. **En amont : définir les specs.** L'agent ne fait jamais mieux que ses specs et son prompt. Clarifier ce qu'on veut prend du temps humain.
2. **Au milieu : le code va vite.** L'agent code en une fraction du temps humain. Ce n'est plus là que ça bloque.
3. **En aval : la review.** Tester, relire, juger si c'est fun : encore du temps humain. Ce qui n'est pas vérifié finit en dette.

Ce sont les **3 leçons annoncées dans la démo**, qui s'adresse d'abord aux enseignants : sur la carte d'accueil, au moment où chacune se joue, puis sur la carte de fin (voir `docs/jeu/spec-prototype-plateau.md`). **Dans le vrai jeu, on ne les annonce pas** : les joueurs les découvrent et les formulent eux-mêmes au débrief (critère de réussite, section 13).

**Les 7 leçons secondaires, à faire émerger au débrief :**
1. **La qualité du brief fait la qualité de l'agent.** Un brief bâclé coûte plus cher plus tard.
2. **Un agent testeur trouve les bugs, pas l'ennui.** Le jugement « est-ce que c'est fun ? » reste humain.
3. **Ajouter des agents n'accélère pas toujours.** Plus de production = plus de relecture = plus d'embouteillage (une loi de Brooks version IA).
4. **Livrer petit et souvent** bat livrer gros et tard. Mais plus le jeu a de gamers, plus il y a de feedback à trier : le succès crée sa propre charge.
5. **Ce qui n'est pas vérifié finit en dette** : bugs cachés, dette technique, failles de sécurité.
6. **Le nécessaire avant le séduisant.** Tant que le jeu n'est pas jouable, il n'a pas de gamers : les fonctionnalités qui rapportent le plus ne servent à rien sans les essentielles.
7. **Gérer un risque, c'est choisir sa réponse.** Face à un risque, on peut l'**éviter** (ne pas lancer une fonctionnalité risquée ce cycle-ci), le **réduire** (la faire produire par un humain, qui fait moins de bugs, ou écrire un brief détaillé), le **détecter** avant qu'il ne frappe (SCAN, code review, test de la version) ou l'**accepter** en connaissance de cause (publier sans vérifier, garder des tokens en réserve). La simulation le montre : la malchance coûte 37 % du score à une équipe qui ne vérifie rien, moins de 6 % à une équipe qui gère ses risques.

**Comment la gestion des risques est rendue visible :** à chaque cycle, l'équipe écrit sur sa feuille de score **son risque du cycle et sa parade** (30 secondes), puis note s'il est arrivé. Au débrief, elle classe ses propres décisions dans les 4 réponses au risque (feuille de débrief du livret).

### Les piliers de design

1. **Le goulot se voit.** Le plateau montre où le travail s'entasse, sans explication.
2. **Chaque hasard se maîtrise par une décision qui coûte.**
3. **La pression monte.** Les cycles raccourcissent, les événements se durcissent.
4. **Le débrief est le cœur de la session.** Tout le jeu sert à le préparer.
5. **Ça marche partout** : en salle, avec ou sans réseau, et même sur papier.

---

## 2. Public et contexte de jeu

- **Publics :** écoles d'ingénieurs, BUT Informatique et MMI (en priorité l'IUT de Sénart-Fontainebleau, site de Fontainebleau).
- **Format :** une session de 3 h en salle, animée.
- **Joueurs :** des équipes de 3 (ou 4) ; jusqu'à 10 équipes pour une promo de 30.
- **Animateur :** obligatoire. Il pilote le rythme et joue l'éditeur et la communauté.

---

## 3. Benchmarks

| Jeu de référence | Ce qu'il fait bien | Ce qu'on en reprend |
|---|---|---|
| **getKanban** (jeu de plateau Kanban) | Un tableau physique, des cartes de travail qui avancent de colonne en colonne, des cartes événements, des métriques de flux. Sessions de 3 à 4 h avec un débrief à la fin. | Le **flux visible** des tâches, les **cartes événements**, les **indicateurs** (délai, travail en cours) |
| **The Phoenix Project** (simulation DevOps de GamingWorks) | Chaque participant a un rôle précis ; quatre manches de complexité croissante ; des demandes imprévues du « business ». | Des **manches qui montent en tension**, des rôles avec de vraies responsabilités, un **commanditaire** joué par l'animateur |
| **Beer Game** (MIT, chaîne logistique) | Une **carte du flux** (commandes, production, livraisons) qui sert de plateau ; des règles simples, une forte charge émotionnelle, et un débrief qui montre que c'est le **système** qui crée les problèmes. | Le **plateau-carte du flux**, adapté au cycle d'itération ; un **débrief centré sur le système** |
| **Fresques** (Climat, Numérique, IA) | Des cartes, un atelier de 2 à 3 h en groupe, des animateurs formés qui démultiplient l'atelier. | Le **format de 3 h**, le matériel en cartes, l'objectif de **certifier des animateurs** plus tard (brique C) |
| **SpacePlan** (mon jeu) | Les phases d'un projet de jeu vidéo : conception, pré-production, production, finalisation. | Les phases deviennent les **actes du récit**, et la production devient une **boucle agile** |
| **Jeux de gestion de studio** (style « tycoon ») | Le plaisir de voir son studio grandir et son jeu gagner des gamers. | Le **score en gamers** et la fierté de « son » jeu |

**Jeux proches, à étudier (repérés le 26 nov. 2026) :**
- **Backstage Game** : un serious game pour apprendre la conduite de projet avec les codes du jeu vidéo. C'est le plus proche de notre univers.
- **Le Jeu de l'IA** (AI4Better) : un serious game sur les fondamentaux de l'IA, adopté par la RATP, avec une version numérique. **À suivre de près** pour y repérer des idées à reprendre (format, cartes, déploiement en entreprise).
- **Simultrain** : un simulateur de gestion de projet utilisé en formation professionnelle. Testé : ancien et peu convaincant, pas une référence.

**La différence avec tous ces jeux :** aucun ne met en scène la relation entre humains et agents IA.

**Piste :** je connais personnellement la personne qui anime le Beer Game. Lui faire tester le prototype papier et lui demander un avis sur le débrief.

---

## 4. Le narratif *(ton et personnages validés le 26 nov. 2026)*

### L'univers et le ton

- **Le cadre :** aujourd'hui, dans un petit studio indépendant. Le spatial est dans le jeu qu'on développe (« Star Squadron ») et dans le plateau (l'orbite), pas dans le monde réel des personnages.
- **Le ton :** léger et complice, avec de l'humour, sans tomber dans la caricature. Les agents IA sont brillants et un peu trop sûrs d'eux. L'éditeur est exigeant mais pas méchant. La communauté est enthousiaste et impitoyable.
- **Ce que le récit doit faire ressentir :** l'excitation de livrer, la panique de la release qui crashe, la fierté d'arriver au Nebulous Festival.

### Le pitch narratif

Trois amis, **Nora, Sam et Max**, viennent de fonder **Orbital Studio** dans un petit local. Leur projet : **« Star Squadron »**, un shoot'em up spatial rétro. Un éditeur, **Nebulous Publishing**, a accepté de leur verser une avance. Le studio est équipé de deux agents IA, mais avec un budget de tokens limité. Dans 8 semaines, Nebulous Publishing organise le **Nebulous Festival**, son festival du jeu indépendant, pour choisir les jeux de son catalogue. Chaque studio y présente la **Beta** de son jeu. Nebulous Publishing ne signera le contrat complet qu'avec **un seul studio** : celui qui fera la meilleure impression au Nebulous Festival. Les autres studios de la salle visent le même contrat.

### Les personnages non joueurs

**Chez l'éditeur**
- **Vera, productrice chez Nebulous Publishing.** Elle a parié sur les studios de la salle. Elle envoie les missions, change parfois d'avis, et rappelle les échéances. Elle s'exprime par des messages courts, lus par l'animateur au début de chaque cycle.

**Les agents IA (ils ont une personnalité)**
- **PIX, l'agent codeur.** Rapide, enthousiaste, toujours sûr d'avoir réussi (« Terminé ! Tout fonctionne parfaitement. »), même quand ce n'est pas vrai.
- **SCAN, l'agent testeur.** Méthodique et pointilleux. Il signale les bugs avec précision, mais il ne comprend pas ce qu'est le fun (« Aucun défaut détecté. Le gamer meurt en 4 secondes, conformément au code. »).
- **ARTY, l'agent artiste** (débloqué au cycle 3). Il produit des visuels superbes, mais pas toujours dans le même style.

**L'équipe du studio (les visages des rôles joués par les étudiants)**
- **Nora, le chef de projet** : elle tient le Backlog, clarifie les specs, écrit les prompts et trie le feedback.
- **Sam, le designer** : il veut que le jeu soit compris en 10 secondes et amusant tout de suite.
- **Max, le programmeur** : il veut que ça marche, et il repère chaque bug.

Les étudiants jouent ces rôles ; les visages rendent l'équipe vivante sur le plateau numérique. Le rôle compte plus que le personnage : chaque étudiant peut jouer n'importe quel rôle.

**La communauté** n'a pas de visage : ses cartes Feedback sont **anonymes**, comme les retours qu'un studio lit sur un forum ou une boutique en ligne.

### Les portraits *(décidé le 26 nov. 2026)*

Les personnages ont un portrait en pixel art (fichiers dans `assets/personnages/`) : Vera, les agents, et les trois fondateurs du studio, visages des rôles des joueurs.

| Personnage | Portrait | Origine |
|---|---|---|
| **Vera** | Kira | Portraits de HLC (SpacePlan), générés par IA |
| **Nora** (chef de projet) | Jessica | idem |
| **Sam** (designer) | Bill, en t-shirt (depuis le 5 déc. 2026) | idem, retouché |
| **Max** (programmeur) | Ben | idem |
| **PIX** | Robot K6, orange, avec des lunettes de geek et `</>` sur le ventre | Redessiné à partir de K6, créé par Hugo pour SpacePlan : droits acquis |
| **SCAN** | Robot K6, cyan, avec des lunettes de vision nocturne à trois lentilles et un code-barres | idem |
| *En réserve* | Luke (l'ancien Sam) | Pour un futur personnage (l'investisseur de l'événement E3 ?) |

**À faire avant la diffusion :** une passe de retouche sur les portraits humains (PIX et SCAN viennent de K6, qui nous appartient), pour qu'ils soient uniques et issus de nos propres générations (voir le backlog dans `docs/pilotage/plan-sprints-2027.md`).

### Les temps forts du récit, cycle par cycle

| Acte | Cycle | Message de Vera (début du cycle) | Ce qui se joue |
|---|---|---|---|
| **1. Le pitch** | 1 | « Pour notre catalogue, nous voulons un jeu en pixel art, dans l'esprit de Space Invaders. Nous sélectionnerons l'équipe qui livrera la meilleure démo jouable au Nebulous Festival, le festival que nous organisons. Avant tout, montrez-moi un premier jouable. » | Retrouver les 5 *Must* parmi les 12 idées de départ (ce qui rend ce jeu jouable) : sans eux, 0 gamer |
| **2. Premiers retours et première mise à jour** | 2 | « Les premiers gamers jouent et donnent leur avis. Écoutez-les, mais prenez leur feedback avec des pincettes : tous les retours ne se valent pas. » | Le premier feedback, la première release |
| | 3 | « Bonne nouvelle : vous pouvez recruter ARTY. À vous de voir. » | Faut-il un agent de plus ? |
| | 4 | « Changement de plan : je veux un mode 2 joueurs pour le Nebulous Festival. » (ou une crise technique) | La crise |
| **3. Le Nebulous Festival** | 5 | « Une streameuse célèbre va jouer à votre jeu en direct. Pas de crash. » | La dernière release, la Beta, sous pression |
| **4. Le post-mortem** | — | Vera annonce le studio retenu | Le débrief |

### Les fins possibles (lues par l'animateur)

- **Le contrat :** le studio en tête du leaderboard signe avec Nebulous Publishing.
- **Le sursis :** les studios qui atteignent l'objectif du Nebulous Festival (500 gamers et une note d'au moins 4) reçoivent une proposition de suivi.
- **La fermeture :** les autres repartent avec un post-mortem, et c'est très bien, car c'est le meilleur moment pour apprendre.

### La langue des textes

- **Pilote en français.** Tous les textes (cartes, messages de Vera, règles, guide d'animation) sont écrits d'abord en français.
- **Conçus pour l'anglais dès le départ :** phrases courtes, pas de jeux de mots intraduisibles dans les règles (l'humour reste dans les phrases d'ambiance, qu'on adaptera plutôt que traduire), noms de personnages identiques dans les deux langues.
- **Dans le jeu numérique :** chaque texte a une clé et une version par langue dans le fichier du scénario (par exemple `fr` et `en`), pour ajouter l'anglais sans toucher au code.

### Le texte d'ambiance des cartes

Chaque carte porte une phrase d'ambiance courte, qui fait sourire et rappelle la leçon.

**Qui parle (règle de l'humour, 27 nov. 2026) :** une phrase ne fait parler qu'un personnage qui est vraiment en train d'agir à ce moment-là. Sinon, l'humour embrouille. Les **cartes Qualité et les cartes Fun sont neutres** : elles peuvent être révélées par SCAN, par un humain ou par les gamers, donc aucun personnage n'y parle ; elles décrivent ce qu'on voit à l'écran. Les personnages parlent dans **leur bulle**, et seulement de leur propre travail (PIX qui proteste quand on révèle un bug dans son code, SCAN qui annonce le résultat de son test).

Exemples :
- *Carte Qualité « Bug » :* « Le vaisseau traverse les aliens. Comme un fantôme. »
- *Carte Fun « Pas fun » :* « Les explosions sont trop discrètes : on les voit à peine, aucun impact quand on touche un alien. » (un problème de gameplay concret, celui que le designer repère en jouant ; la réaction des gamers, elle, passe par les cartes Feedback)
- *Carte défaut « Faille de sécurité » :* « Une clé d'API traîne dans le code publié. Quelqu'un l'a déjà trouvée. »
- *Carte feedback :* « "Le boss est trop facile. Vous l'avez testé ?" »

---

## 5. L'équipe

### Les joueurs (3 étudiants par équipe)

| Rôle | Mission | Capacité par cycle |
|---|---|---|
| **Chef(fe) de projet** | Trie le feedback, choisit quoi faire dans le backlog, gère les tokens IA, décide de la release. | 3 points d'action (PA) |
| **Designer** | Écrit les briefs de design, juge le fun, décide des corrections de gameplay. | 3 PA |
| **Programmeur(se)** | Code les parties délicates, **relit le code des agents**, corrige les défauts. | 3 PA |

*Pour des équipes de 4 : un 4e rôle « Producteur(rice) qualité » qui fait les tests de la version et aide au tri du feedback.*

### Les agents IA (des cartes, pas des joueurs)

| Agent | Forces | Limites |
|---|---|---|
| **PIX, agent codeur** | Produit 3 blocs de code par cycle (un humain en produit 1). Coûte 1 token IA par bloc. | Chaque bloc cache une **carte défaut** tirée face cachée (un bloc humain aussi, mais dans le paquet Contrôle Qualité développeurs, moins de bugs : GDD 0.34 ; le fun a sa propre carte, sous la fonctionnalité : GDD 0.35). Plus le brief est mauvais, plus le risque est élevé. Au-delà de 3 blocs par cycle, les briefs **attendent**. |
| **SCAN, agent testeur** | Teste 4 blocs par cycle et révèle les défauts techniques (bug, crash). Coûte 1 token par test. | **Ne détecte jamais un défaut « pas fun »** ni la dette technique. Rate parfois une faille. |
| **ARTY, agent artiste** *(débloqué au cycle 3)* | Produit graphismes et sons (2 blocs par cycle). | Visuels génériques (défaut « style incohérent »), risque de droits sur les assets. |

**Principe clé :** les agents ne jouent pas seuls, ils **consomment de l'attention humaine** : un brief (1 ou 2 PA) avant, une relecture (1 PA par bloc) après.

---

## 6. Le plateau : l'orbite d'itération

*Voir le Whiteboard pour la version de travail.*

**L'idée :** comme la carte du Beer Game montre le flux des commandes, de la production et des livraisons, notre plateau montre **le cycle d'itération, les acteurs et les flux**. Mais le flux tourne **en boucle** : c'est une orbite. L'agilité devient visible.

### Les zones

1. **L'orbite d'itération.** Six stations en boucle : **Brief et Backlog → Planning et prompt → Build → Test → Release → Review et Feedback**, puis retour au Backlog (GDD 0.30 : une station par temps du cycle). Les cartes Fonctionnalité (des tickets) vivent dans **trois zones** : les **Idées** (à gauche, hors de l'orbite : pas encore choisies, en petites tuiles ; les idées de gamers y apparaissent, avec un **talon ambre**), le **Backlog** (une colonne à côté de la station Backlog : choisies, par ordre de priorité, **5 places au plus**, ce qui force l'équipe à prioriser ; c'est le **zoom de la planète Backlog** : même contour, et un cône qui s'ouvre de la planète vers la boîte ; **un clic sur la planète ouvre ou ferme** les Idées et le Backlog, pour alléger le plateau) et le **couloir du cycle** (un anneau entre l'orbite et le soleil, où les tickets compacts avancent de station en station). On passe d'une zone à l'autre par **glisser-déposer** : Idées ↔ Backlog dans les deux sens (on peut changer d'avis et réordonner le Backlog), puis Backlog → cycle, sans retour possible. Leur **barre d'effort** a une case de taille fixe par effort : 1 effort = 1 unité de travail, payée **1 heure** par un humain (case ambre) ou **1 token** par PIX (case cyan). Le talon du ticket porte la **lettre du responsable** (P pour Prog, D pour Design et Art) : c'est lui qui la produit, relit le travail de PIX et corrige. Les 6 **temps** du cycle (Brief, Planning, Build, Test, Release, Review) correspondent chacun à une station, dans le même ordre (GDD 0.30) : la station active s'illumine pendant son temps.
   **Deux aiguillages et deux boucles de retour** (GDD 0.21) : à la sortie du Backlog, le couloir se sépare en deux voies (par la station Planning et prompt pour PIX ; directement au Build pour le responsable). À la sortie du Test, un ticket avec un problème trouvé recule au Build par une flèche rouge, ou part à la Release « quand même ». Une carte Feedback sur une fonctionnalité live renvoie un **ticket correctif** de la Communauté vers le Backlog, et la fonctionnalité est marquée dans « Fonctionnalités live » (« bug signalé » ou « amélioration demandée »). Chaque ticket montre ce qu'il attend : la lettre de son responsable (un humain qui code, 2 heures par effort), PIX (`</>`), ou une loupe (une vérification).
2. **Le poste de pilotage (au centre).** Les 3 humains (chef de projet, designer, programmeur), chacun avec son visage et ses 4 jetons Heure, tous égaux. Un jeton utilisé se pose sur la station où l'on agit, **avec la lettre de son propriétaire** (**CP** chef de projet, **D** designer, **P** programmeur, comme dans SpacePlan) : on voit où chacun passe son temps, et qui sature. Les heures restent **personnelles** (pas de temps commun) et **de la même couleur pour tous** (ambre) : c'est la lettre qui dit à qui elles sont. Au pilotage et au tableau de bord, chaque visage porte sa lettre. **L'équipe nourrit le Backlog** : une flèche « Idées » part du pilotage vers le Backlog.
3. **Les satellites.** Les agents IA, posés sur la station où ils travaillent : PIX et ARTY sur Build (ARTY reste verrouillé jusqu'au cycle 3), SCAN sur Test.
4. **Les planètes extérieures.** **Nebulous Publishing**, l'éditeur (Vera), **commande un jeu pour le Nebulous Festival**, qu'il organise : il ne dit ni quel jeu faire, ni quelles fonctionnalités. **Le jeu et ses idées viennent de l'équipe** (pas de flèche de l'éditeur vers les Idées). Vera intervient par ses messages et les cartes Événement. **La communauté** reçoit les releases et renvoie le feedback.
5. **Les pistes autour du plateau.** Le temps (cycles 1 à 5, puis le Nebulous Festival), le carburant (tokens IA), le score et la note.

### Les trois goulots (les files d'attente orange)

Les petits blocs orange sont des **files d'attente**. Il y en a trois, de taille croissante :

| Où | Pourquoi ça bloque | Taille attendue |
|---|---|---|
| **Entre Planning et prompt, et Build : « Attend ses specs »** | PIX code vite, mais rien sans specs : les tickets qui lui sont confiés attendent qu'une personne écrive leurs specs et leur prompt (GDD 0.43). La limite de PIX, 3 efforts par cycle, se voit à part : sa réserve, sous son portrait. | Petite |
| **Entre Build et Test : « Attend sa vérification »** | Les agents produisent plus que les personnes ne peuvent vérifier : chaque carte encore cachée sous le travail fini attend SCAN, la code review ou le test de la version (GDD 0.43). | Moyenne |
| **Entre Feedback et Backlog** | Chaque release apporte des retours, de plus en plus nombreux à mesure que le jeu gagne des gamers. Il faut les lire, les trier et décider, et ça ne peut être fait que par des humains. | **La plus grande : le goulot principal** |

**Dans le jeu (GDD 0.43),** chaque file porte son nom et n'est jamais « pleine » : ce qui dépasse ses cases s'affiche en « +n », sans clignoter.

**Ce que le plateau doit faire voir d'un coup d'œil :** au fil de la partie, c'est la file **Feedback → Backlog** qui grossit le plus. Le goulot principal est la **décision**, pas la production.

**En version papier :** un plateau A2, des cartes, des figurines et des jetons. **En version numérique :** le même plan, animé (les tickets qui avancent, les files d'attente qui grossissent en orbite), avec un tableau de bord : le studio (Orbital Studio, en petit), puis **le jeu vidéo Star Squadron en grand, avec son logo et son MVP**, ses **gamers** et sa note, le score, les heures de l'équipe, les tokens IA et les anneaux de boucles. Sur le plateau numérique, les joueurs de Star Squadron s'appellent **gamers**, pour ne pas les confondre avec les étudiants qui jouent à Helioso Orbit. **Les pioches sont sur le plateau**, à droite entre ARTY et SCAN : trois paquets virtuels (Événements, Feedback, Test). **Chaque carte Feedback a un petit schéma** (un écran de jeu dans le style des prototypes de SpacePlan : vaisseau en triangle, aliens en cercles, tirs en points, boîte de collision en carré, souhait du gamer en pointillés cyan), parce qu'un schéma explique mieux qu'une phrase sur une petite carte. La carte piochée vole au centre, se retourne et part à sa place : une carte Feedback rejoint la file Feedback → Backlog, un événement se pose à côté de Vera, une carte Qualité **reste face cachée** sous l'effort que PIX vient de faire (1 token) ; un clic sur une carte Qualité cachée la retourne (OK, Bug, Pas fun). **À la fin et au début de chaque cycle, une carte d'annonce** s'ouvre au centre du plateau : « ✓ Cycle 1 terminé », puis « Cycle 2 » en grand avec son titre et une phrase, reliée par un trait en pointillé au rond du cycle dans le compteur des cycles (déjà dans la démo pour le cycle 2, `js/annonce-cycle.js`). **Un nouvel élément du plateau se présente en grand** : un agent ou une pioche grossit, brille, puis reprend sa place (une pioche s'ouvre un peu en éventail et affiche son nombre de cartes, pour qu'on voie que c'est un paquet). Prototype en cours : `game/plateau/` (voir `docs/jeu/spec-prototype-plateau.md`).

### Le style visuel

Détail complet dans `docs/jeu/direction-artistique.md`.
- **Palette HLC v2.0** : bleu nuit `#0D2329`, sarcelle `#23C2AA`, cyan `#0AE2EA`, ambre `#FBAB00`, gris sauge `#B9CAC9`, plus un rouge corail pour les défauts.
- **Deux thèmes numériques** : clair par défaut (salles éclairées, tablettes, cohérence avec le papier) et sombre « Tech » (écrans, préférence des étudiants), au choix à tout moment.
- **Kit papier** en style flat, sur le thème clair : aplats, contours épais bleu nuit.
- **Le pilotage est un soleil ambre** au centre, les six stations sont des planètes en orbite.

---

## 7. La boucle de jeu : un cycle (environ 20 à 30 minutes)

1. **Message de Vera et événement (3 min).** L'animateur lit le message de Vera (dans le jeu numérique et la démo, c'est **K6, le maître du jeu**, qui retourne la carte à l'écran), tire la carte événement (dont le type était annoncé) et annonce le type du prochain, par une phrase de Vera (« Préparez-vous : au prochain cycle, il y aura du changement côté technique. »). K6 explique : « Vera annonce le type du prochain événement, sans dire lequel : à vous d'anticiper le risque. »
2. **Arrivée et tri du feedback (4 min).** Des cartes feedback arrivent dans la file Feedback → Backlog : **1 carte pour 100 gamers**. Le chef de projet trie (1 PA pour 2 cartes) : chaque carte triée devient une tâche du Backlog ou est écartée. **Un feedback ignoré trop longtemps fait baisser la note** (« la communauté se sent ignorée »).
3. **Planification (4 min).** Le chef de projet choisit les tâches du cycle dans le Backlog. L'équipe décide qui fait quoi : humain ou agent.
4. **Briefs (4 min).** Pour chaque tâche donnée à un agent : un brief simple (1 PA) ou détaillé (2 PA). Les briefs au-delà de la capacité de PIX attendent dans la file Brief → Production.
5. **Production (4 min).** Les agents produisent : on pose une carte défaut face cachée sur chaque bloc. Les humains produisent moins, et leur travail cache aussi une carte, tirée dans le paquet Contrôle Qualité développeurs, moins risqué (GDD 0.34).
6. **Test et relecture (4 min).** SCAN retourne les défauts techniques qu'il trouve. Le programmeur peut relire (code review, 1 PA par bloc) pour trouver les bugs. Le designer peut faire le test de la version (1 PA par fonctionnalité) pour retourner sa carte Fun ; sinon, les gamers la retournent à la release (GDD 0.35). Ce qui n'est pas relu reste dans la file Production → Test.
7. **Release (3 min).** L'équipe **publie la version** : toutes les fonctionnalités finies partent ensemble (GDD 0.40). **Chaque fonctionnalité finie a un interrupteur On / Off** (GDD 0.44 et 0.48 ; les développeurs disent *feature flag*) : sur Off : pas vérifiée, problème connu, ou pas prête à montrer, elle attend la suivante. Les défauts encore cachés sont révélés **à ce moment-là, devant les gamers**. On calcule le score du cycle et l'animateur met à jour le **leaderboard**.
8. **Mini-rétro (2 min).** Une question : « Qu'est-ce qu'on change au prochain cycle ? »

**Piste pour plus tard :** un agent de tri du feedback, qui résume vite les retours mais rate les nuances (il range une remarque importante avec les autres).

---

## 8. Hasard et stratégie

**Règle de conception :** le hasard est toujours maîtrisable par une décision qui coûte quelque chose.

| Source de hasard | Comment la maîtriser (stratégie) | Ce que ça coûte |
|---|---|---|
| **Cartes défaut** sur les blocs produits (par les agents, et depuis la 0.34 par les humains, dans le paquet Contrôle Qualité développeurs) | Écrire un brief détaillé pour tirer dans le paquet à faible risque | 1 PA de plus |
| | Relire le code pour révéler les défauts avant la release | 1 PA par bloc |
| | Faire produire par un humain (paquet Contrôle Qualité développeurs : 2 bugs sur 20 au lieu de 5) | Production 3 fois plus lente |
| **Cartes événements** | Vera annonce **le type** d'événement du cycle suivant : on peut s'y préparer | Garder du temps ou des tokens en réserve |
| **Cartes feedback** | Trier tôt, pour ne pas laisser monter la frustration | Des PA du chef de projet |
| | Faire le test de la version avant la release pour retourner la carte Fun (sinon, les gamers la retournent) | 1 PA du designer |

**Les grandes décisions stratégiques de la partie :**
- Quelles fonctionnalités prendre, et dans quel ordre (Fun élevé mais grosses, ou petites et sûres) ?
- Qui fait quoi : humain ou agent ?
- Recruter ARTY au cycle 3, ou pas ?
- Quel feedback traiter, lequel écarter ?
- À chaque release, faut-il mettre sur Off une fonctionnalité pas vérifiée ou qui a un problème connu, ou la publier quand même ?
- Comment dépenser les tokens IA (23 pour la partie, au moins 20 après le cycle 1) ?

---

## 9. Compétition et leaderboard

Toutes les équipes jouent le même scénario en parallèle, **sans interaction directe entre les équipes dans la v0**. La compétition passe par le **leaderboard**, mis à jour après chaque release.

### Le score

*En règles de base (section 0) : **score = gamers × note**, et les gamers sont recalculés à chaque release (ils ne s'additionnent pas). Le barème complet ci-dessous (version 0.3) sera revu quand on ajoutera les modules.*

**Score = Gamers + (Note × 100) + Bonus d'étapes − Pénalités**

| Élément | Points |
|---|---|
| **Gamers** | Somme des valeurs Fun livrées × 25 à chaque release, cumulée sur la partie |
| **Note** (sur 5, départ à 2) | × 100 au score. +0,5 pour une release sans aucun défaut visible, −0,5 par crash visible, −0,5 si plus de 4 cartes feedback attendent depuis plus d'un cycle |
| **Bonus d'étape : premier jouable** | +50 si les 3 fonctionnalités du cycle 1 sont livrées sans crash |
| **Bonus d'étape : événement bien résolu** | +30 à +80 selon la carte événement (chaque carte indique sa meilleure résolution) |
| **Bonus d'étape : objectif du Nebulous Festival** | +200 si 500 gamers et une note d'au moins 4 sont atteints |
| **Bonus de gestion** | +5 par token IA restant à la fin |
| **Pénalité : faille de sécurité publiée** | −150 |
| **Pénalité : dette technique non traitée à la fin** | −20 par carte |

### La feuille de score du jeu numérique (idée, à concevoir au N1)

Sur papier, la feuille de score reste simple. **Dans le jeu numérique, elle doit devenir un vrai moment de jeu**, moderne et gamifié :
- un **score global** bien visible, avec son évolution cycle par cycle ;
- de l'**XP** gagnée par les bonnes pratiques (un brief détaillé, une relecture, un feedback trié, une release sans défaut), qui fait monter le **niveau du studio** ;
- des **badges** liés aux leçons du jeu (par exemple « Premier jouable au cycle 1 », « Zéro bug au Nebulous Festival », « Inbox zéro » pour le feedback), en lien avec les badges et l'arbre de compétences de SpacePlan ;
- au débrief, un récapitulatif par équipe qui sert de support à la discussion.

### Les indicateurs de flux du débrief *(GDD 0.29)*

Le score dit **combien** l'équipe a gagné ; les indicateurs de flux disent **comment le travail a circulé**. Ce sont les indicateurs qu'une entreprise suit pour savoir si l'IA l'aide vraiment à livrer (idée confirmée par un livre blanc sur l'IA dans le développement logiciel). Le jeu numérique les calcule à partir du **journal de partie**, sans rien demander aux joueurs, et les montre au débrief, cycle par cycle :

| Indicateur | Ce qu'on compte dans le jeu | Ce qu'il fait voir |
|---|---|---|
| **Délai de l'idée à la publication** | Le nombre de cycles entre l'entrée d'un ticket au Backlog et sa publication (moyenne par équipe) | Le travail qui attend : dans les files, au Backlog, au Test |
| **Allers-retours** | Les petites boucles (retour au Build) et les grandes boucles (tickets correctifs) | Le coût des specs floues et du travail non vérifié |
| **Corrections après vérification** | Les défauts trouvés par SCAN, la code review ou le test de la version, et ceux trouvés trop tard, par les gamers | Où la vérification a été faite, et où elle a manqué |
| **Taille des releases** | Le nombre de fonctionnalités publiées à chaque release | Livrer petit et souvent, ou gros et tard (leçon 4) |

À concevoir avec le moteur de règles (N1). Le simulateur pourra les calculer aussi, pour vérifier qu'ils séparent bien les stratégies.

**Point de vigilance (à surveiller pendant les tests) :** une équipe ne doit pas pouvoir gagner en déléguant tout aux agents sans rien relire, ni en ignorant le feedback. Le barème doit rendre ces stratégies perdantes. Le leaderboard reste à affiner après les premières parties.

---

## 10. Le matériel (prototype papier)

*(Abandonné le 29 nov. 2026 : Orbit est une expérience numérique ; le kit papier n'est plus maintenu.)*

- **Le plateau A2 de l'orbite d'itération**, un par équipe, avec les trois zones de files d'attente marquées.
- **12 cartes fonctionnalités**, chacune avec une valeur **Fun** (1 à 5) et une **taille** en blocs (1 à 4). Par exemple : vaisseau qui se déplace, tir, vague d'ennemis, collisions et score, écran titre, sons, bonus, boss, niveaux 2 et 3, classement en ligne, mode 2 joueurs, options d'accessibilité.
- **Des cartes défaut**, tirées face cachée pour chaque bloc produit par un agent (et, depuis la 0.34, pour chaque bloc humain, dans le paquet Contrôle Qualité développeurs, moins risqué) : *aucun défaut*, *bug mineur*, *crash*, *pas fun* (depuis la 0.35, le pas fun a sa propre carte, une par fonctionnalité), *dette technique* (le prochain bloc lié coûte +1), *faille de sécurité* (rare, catastrophique si elle part en release). Deux paquets : briefs simples (risque élevé) et briefs détaillés (risque faible).
- **Environ 30 cartes feedback** anonymes : idée de fonctionnalité, signalement de bug, plainte « pas fun », compliment.
- **8 cartes événements**, avec une tension qui monte, chacune avec sa meilleure résolution et son bonus.
- **Des figurines** pour les 3 humains et les 3 agents.
- **Des jetons** : points d'action et tokens IA.
- **Une feuille de score** par équipe et **un leaderboard** au tableau pour l'animateur.

---

## 11. La session de 3 heures

| Horaire | Séquence | Contenu |
|---|---|---|
| **0:00 – 0:15** | Accueil et récit | Message de Vera, objectif du Nebulous Festival, constitution des studios concurrents |
| **0:15 – 0:30** | Règles et matériel | Rôles, plateau de l'orbite, cartes, exemple d'un tour |
| **0:30 – 0:50** | **Acte 1 : cycle 1, le pitch** | Message de Vera ; les équipes retrouvent les 5 *Must* parmi les 11 cartes de départ, les produisent et font leur premier Test (allégé : cartes Qualité sous le code de PIX, cartes Fun). Sans événement ; PIX dépense déjà ses premiers tokens |
| **0:50 – 1:20** | **Cycle 2, premiers retours et première mise à jour** (30 min) | Premiers gamers, premier feedback. Premier leaderboard |
| **1:20 – 1:45** | **Cycle 3** (25 min) | ARTY peut être recruté. Événement : mise à jour du modèle de PIX (+1 bloc, mais ses défauts changent) |
| **1:45 – 1:55** | Pause | |
| **1:55 – 2:15** | **Cycle 4, la crise** (20 min) | Vera exige un mode 2 joueurs, ou une clé d'API se retrouve dans le code publié |
| **2:15 – 2:30** | **Acte 3 : cycle 5, le Nebulous Festival** (15 min) | La Beta est livrée. Une streameuse célèbre joue en direct : chaque crash compte double. Leaderboard final et annonce du studio retenu |
| **2:30 – 3:00** | **Acte 4 : post-mortem** (30 min) | Le débrief |

**Le rythme est voulu :** les cycles raccourcissent (30, 25, 20, puis 15 minutes) pendant que les événements se durcissent et que le feedback s'accumule.

### Le débrief en 4 temps (30 min)

1. **Ressenti (5 min) :** « En un mot, comment vous êtes-vous senti au cycle 4 ? »
2. **Ce qui s'est passé (10 min) :** on regarde les plateaux, le leaderboard et les **indicateurs de flux** (section 9). Quelle file d'attente a le plus grossi ? En principe, Feedback → Backlog, puis Build → Test.
3. **Les leçons (10 min) :** les équipes formulent les leçons à partir de leurs propres décisions, et classent leurs décisions dans les **4 réponses au risque** (éviter, réduire, détecter, accepter). On relit les « risques du cycle » : lesquels étaient vus venir ?
4. **Transfert au réel (5 min) :** « Dans votre prochain projet, quelle règle allez-vous appliquer ? »

---

## 12. Technique : multijoueur et hors ligne

### Les exigences

| Exigence | Conséquence sur le design |
|---|---|
| **Les équipes avancent au même rythme** | Tour par tour **piloté par l'animateur** : c'est lui qui fait passer tout le monde à la phase suivante. Pas d'action en temps réel. |
| **Le leaderboard doit être juste** | Les tirages et le calcul du score sont faits **à un seul endroit** (serveur ou écran de l'animateur). |
| **Le débrief a besoin de l'historique** | Chaque décision est enregistrée dans un **journal de partie**, qui sert aussi à calculer les **indicateurs de flux** (section 9) : entrée au Backlog et publication de chaque ticket, boucles, défauts trouvés et par qui. |
| **Jouable hors ligne (obligatoire)** | Voir ci-dessous. |
| **Pas de données personnelles** | Des noms de studios, pas de comptes étudiants. |
| **L'animateur voit tout** | Un écran animateur projeté : phase, chrono, événements, leaderboard, état de chaque équipe. |

### Le jeu hors ligne : trois niveaux de repli

Une session ne doit **jamais** s'arrêter à cause du réseau.
1. **En ligne (N2)** : tout est synchronisé.
2. **Réseau coupé** : chaque poste d'équipe continue seul (le jeu est chargé à l'avance et garde son état en local). L'animateur passe en saisie manuelle du leaderboard. La synchronisation reprend au retour du réseau.
3. **Plus de matériel** : on termine la partie sur le plateau papier. Le kit papier est **toujours** dans le sac de l'animateur. *(À revoir : le kit papier est abandonné le 29 nov. 2026 ; ce repli doit être repensé, voir les questions ouvertes.)*

### Les niveaux d'architecture

| Niveau | Comment ça marche | Serveur ? | Quand |
|---|---|---|---|
| **N0 : papier + leaderboard** | Les équipes jouent sur plateau papier. L'animateur saisit les scores dans une petite page web projetée (qui marche hors ligne). | Non | Tests de janvier (S2) |
| **N1 : un écran par équipe, sans synchronisation** | Chaque équipe a son plateau numérique animé, qui marche hors ligne. À la fin de chaque cycle, l'animateur saisit les scores. | Non | Prototype web v0 (S3) |
| **N2 : multijoueur synchronisé** | L'animateur crée une partie avec un code. Les équipes la rejoignent. Les phases, les tirages et les scores sont centralisés. Repli automatique en N1 si le réseau tombe. | Oui, léger (Firebase) | Après le pilote (été 2027) |

**Les règles techniques dès le N1 :**
- Le jeu est une **machine à états** (les phases du cycle), pilotée par une seule source.
- Le scénario est dans un **fichier de configuration** séparé (fonctionnalités, agents, défauts, feedback, événements, barème, textes du récit).
- Chaque décision est écrite dans le **journal de partie**.
- L'application est **installable et utilisable hors ligne** (une application web qui se charge une fois et fonctionne ensuite sans réseau).

### Le jeu SpacePlan joué à chaque release

Le code du mini-jeu SpacePlan (quatre bases : **MVP, Mise à jour, Alpha, Beta**) est repris dans `game/spaceplan-builds/`. À chaque release, l'animateur lance la version la plus proche de ce que l'équipe a livré : le MVP après le cycle 1, la Mise à jour après le cycle 2, puis des versions de plus en plus complètes. Le jeu numérique activera plus tard les fonctionnalités une par une, selon les cartes livrées (et montrera les défauts laissés passer).

*(5 déc. 2026)* **Dans la démo, on joue aux builds.** À la fin du cycle 1, une pop-up propose de jouer au MVP (`game/spaceplan-builds/1-mvp/`) ; à la fin du cycle 2, à la Mise à jour (`2-update/`). Chaque build contient exactement les fonctionnalités publiées dans la démo, et les défauts que les gamers signalent ensuite : le joueur sent le problème avant de lire la carte Feedback.

### Chapitre gratuit et licence

Le dépôt est public, mais l'usage du jeu est sous **licence Helioso** (voir `LICENSE.md`).
- **Chapitre gratuit :** le cycle 1 et le cycle 2, jouables seul, sans code. C'est aussi la démo de prospection.
- **Cadenas (dès le N1) :** la suite du jeu (cycles 3 à 5, événements, leaderboard, écran animateur) se débloque avec un **code de licence** délivré après paiement (facture et bon de commande pour les établissements, Stripe pour les indépendants). Un système simple, comme dans SpacePlan.
- **Open core (avec le N2) :** les contenus payants (scénarios complets, cartes, événements, écran animateur synchronisé) ne sont **pas dans le dépôt public** ; ils sont livrés depuis Firebase aux seules licences valides.

---

## 13. Le plan du prototype

*Aligné sur le plan de sprints (version 8) : **le numérique d'abord** (décision du 26 nov. 2026). Le papier devient une vérification légère des règles et le repli hors ligne.*

| Étape | Quand | Livrable | Ce qu'on vérifie |
|---|---|---|---|
| **1. Règles v0** | Fait (26 nov. 2026) | Ce GDD, la liste complète des cartes, les règles sur une page, le simulateur, le kit papier v1 | Les règles tiennent sur une page recto-verso et la simulation récompense la bonne stratégie |
| **2. Démo animée du plateau** | Début déc. 2026 (en cours) | Scénario scripté de 2 boucles, sans règles (`docs/jeu/spec-prototype-plateau.md`) | Comprend-on le flux sans explication ? A-t-on envie de jouer ? |
| **3. Mini-test papier** *(abandonné le 29 nov. 2026)* | — | Cycles 1 et 2 avec 1 ou 2 personnes | Les règles se comprennent-elles ? |
| **4. Moteur de règles (N1, une équipe)** | S1 (4 – 17 janv.) | Les règles de la section 0, mêmes calculs que le simulateur, branchées sur les animations de la démo. Première partie test (cycles 1 et 2) avec 2 ou 3 proches | Le jeu tourne sans calculs à la main |
| **5. Builds SpacePlan** | S2 (18 – 31 janv.) | Builds Mise à jour et MVP, page de lancement « Jouer à votre jeu » (`docs/jeu/builds-spaceplan.md`) | L'équipe joue vraiment au jeu qu'elle a livré |
| **6. Jeu complet** | S3 (1er – 14 févr.) | Cycles 1 à 5, build Alpha, feuille de score gamifiée | Une partie complète tient dans la session de 3 h |
| **7. Démo de prospection** | S4 (15 – 28 févr.) | Plusieurs équipes et leaderboard (N1), vidéo de 2 min | Un enseignant comprend l'intérêt en 2 minutes |
| **8. Multijoueur (N2)** | Été 2027 | Parties avec code, écran animateur synchronisé, repli hors ligne | Une classe de 30 joue sans incident, même avec une coupure réseau |

**Les critères de réussite des parties test** (sur le prototype numérique) :
- Au moins 2 joueurs sur 3 veulent rejouer.
- Au débrief, les joueurs formulent **eux-mêmes** au moins 3 des 7 leçons.
- Un cycle tient en moins de 30 minutes.
- L'équipe qui relit et trie le plus n'est pas pénalisée au leaderboard.

---

## 14. Journal des décisions

| Date | Décision |
|---|---|
| 26 nov. 2026 | Scénario « Studio de jeu » retenu pour le premier prototype |
| 26 nov. 2026 | Équipe : chef de projet, designer, programmeur + agent codeur et agent testeur ; agent artiste à débloquer au cycle 2 |
| 26 nov. 2026 | Les phases de SpacePlan deviennent les actes du récit ; la production tourne en boucle agile |
| 26 nov. 2026 | Hasard et stratégie mélangés : chaque hasard se maîtrise par une décision qui coûte |
| 26 nov. 2026 | Compétition entre équipes avec un leaderboard ; barème à affiner après les tests |
| 26 nov. 2026 | Tour par tour piloté par l'animateur |
| 26 nov. 2026 | Plateau en « orbite d'itération », inspiré de la carte du Beer Game |
| 26 nov. 2026 | Trois files d'attente sur le plateau ; le goulot principal est Feedback → Backlog |
| 26 nov. 2026 | Le jeu doit pouvoir se jouer hors ligne, avec repli sur papier |
| 26 nov. 2026 | Nom : **Helioso Orbit** (gamme de jeux) ; ce scénario s'appelle « Orbit : Studio » ; le studio fictif des joueurs s'appelle **Orbital Studio** |
| 26 nov. 2026 | Dépôt GitHub public sous licence Helioso ; chapitre 1 gratuit, la suite débloquée par un code de licence ; contenus premium hors du dépôt à partir du N2 |
| 26 nov. 2026 | Adresse du jeu en ligne : **orbit.helioso.com** |
| 26 nov. 2026 | Ton léger avec de l'humour ; personnages PIX, SCAN, ARTY, Vera, Max, Sam et Nora validés |
| 26 nov. 2026 | Textes en français pour le pilote, écrits pour être traduits en anglais ; une clé par texte et une version par langue dans le jeu numérique |
| 26 nov. 2026 | Règles de base simplifiées pour le premier prototype (section 0) ; modules ajoutés un par un ensuite |
| 26 nov. 2026 | Les 20 fonctionnalités de la master feature list de SpacePlan (les 2 « demandes de joueurs », classement et combat de boss, viendront plus tard) |
| 26 nov. 2026 | Les insights de playtest de SpacePlan deviennent les cartes Feedback |
| 26 nov. 2026 | Le code du mini-jeu SpacePlan est repris dans le dépôt public `Orbit`, sous licence Helioso |
| 26 nov. 2026 | Direction artistique : palette HLC v2.0 ; style flat pour le papier ; deux thèmes numériques, clair par défaut et sombre « Tech » ; le pilotage est un soleil, les stations des planètes |
| 26 nov. 2026 | **Premier jouable :** 0 joueur tant que les 5 *Must* ne sont pas livrés sans bug. La priorité n'est pas imprimée sur les cartes et les fonctionnalités sont renumérotées par catégorie : la priorisation devient le premier exercice du jeu |
| 26 nov. 2026 | Cycle 0 libre (et non plus guidé), sans carte Défaut ni coût en tokens |
| 26 nov. 2026 | **Score = joueurs × note** (note sur 5, départ à 3) : un jeu sans joueurs vaut 0 point, et la note pèse proportionnellement à l'audience |
| 26 nov. 2026 | Portraits en pixel art : Vera (Jessica), Max (Ben ; anciennement Lou, renommé pour fonctionner aussi en anglais), Sam (Luke), Nora (Kira) ; PIX et SCAN redessinés à partir du robot K6. Passe de retouche prévue avant diffusion |
| 26 nov. 2026 | Les cartes personnage disparaissent : chaque joueur reçoit une **fiche de rôle** A5 (mission, actions, rappels). Les règles des agents sont sur le plateau |
| 26 nov. 2026 | Jetons simplifiés : 9 PA, 15 blocs, 3 marqueurs (plus de jetons de crédit) |
| 26 nov. 2026 | Plateau : pilotage en simple disque ambre (sans rayons) ; carte Événement de Vera en haut à droite ; pioche Défauts en bas à droite, à côté de SCAN |
| 26 nov. 2026 | Version numérique : feuille de score gamifiée (score global, XP, niveau du studio, badges) |
| 26 nov. 2026 | Précisions de règles : un brief par fonctionnalité ; blocs de PIX en trop reportés ; joueurs recalculés à chaque release ; 1 carte Feedback par nouveau palier de 100 joueurs ; pas de bonus sans publication ; bloc d'amélioration pour une idée sur une fonctionnalité sortie ; pioche Défauts remélangée |
| 26 nov. 2026 | **Réglages issus de la simulation** (`docs/jeu/simulation-equilibrage.md`) : un humain produit 1 bloc par cycle au maximum (2 au cycle 0, où il n'y a rien à vérifier ni à trier ; d'abord testé avec PIX à 5 blocs au cycle 0, écarté car illogique, résultats identiques) ; plus de bonus « release sans défaut » ; la note reste entre 1 et 5. Classement obtenu : équilibré > prudent > sans vérifier mais à l'écoute > sans vérifier ni écouter > mauvaises priorités |
| 26 nov. 2026 | **Étude v2 du simulateur** (`docs/jeu/simulation-equilibrage.md`) : 6 profils d'équipes réalistes, chance, temps. Simplifications adoptées : le feedback livré fait monter la note (fin des étoiles bonus et des cas particuliers) ; un Pas fun publié coûte 1 étoile ; la pénalité de file se compte sans suivi d'âge ; E1 seulement si le jeu a des joueurs. Les cycles sont chronométrés (25 min, puis 20 min) car 5 cycles libres dépassent le temps disponible |
| 26 nov. 2026 | **7e leçon : la gestion des risques.** Aucune règle ajoutée : un « risque du cycle » sur la feuille de score et une feuille de débrief sur les 4 réponses au risque. Le module « se préparer à l'événement » attendra la partie test |
| 26 nov. 2026 | Lisibilité : les **crédits IA deviennent des tokens IA** (le vrai vocabulaire de l'IA) ; les jetons de blocs deviennent des **carrés bloc** ; règles en recto (images) et verso (détail) ; les 6 temps du cycle : Écouter, Planifier, Produire, Vérifier, Sortir, Compter ; légende du matériel sur le plateau |
| 26 nov. 2026 | Kit papier v1 généré automatiquement à partir de `docs/jeu/cartes-orbit-studio.md` (`prototype-papier/outil/generer_kit.py`) |
| 26 nov. 2026 | **Le numérique d'abord :** la force du jeu est l'interactivité (plateau qui s'anime, efforts qui se cumulent, agents qui codent, gamification), que le papier ne fait pas ressentir. Le papier devient une vérification légère des règles et le repli hors ligne ; le vrai test est le **prototype du plateau numérique** (`docs/jeu/spec-prototype-plateau.md`), qui passe **avant les builds SpacePlan**. Il commence par une **démo animée et scriptée, sans règles** (2 boucles), pour tester le flux et la gamification avant de coder les règles |
| 26 nov. 2026 | **Builds SpacePlan :** pas une seule build à 20 interrupteurs, mais **une base par chapitre** (Proto, PoC, Alpha, puis Beta) avec des interrupteurs pour les fonctionnalités du chapitre et des précédents. Seul cas sans build : MVP incomplet (`docs/jeu/builds-spaceplan.md`) |
| 26 nov. 2026 | **Plateau au nouveau vocabulaire** : stations Prompt et Build (au lieu de Brief et Production), files Prompt → Build et Build → Test, jetons Heure au pilotage. Premier plateau numérique statique, dans les deux thèmes (`game/plateau/`, étape 1 de la démo) |
| 27 nov. 2026 | **Retours sur le plateau numérique :** l'éditeur devient **Nebulous Publishing** ; il donne la mission, le brief et le cadre à l'équipe, qui écrit elle-même le Backlog ; les cartes Fonctionnalité deviennent des tickets avec une barre d'effort ; banque d'heures de l'équipe au tableau de bord. **Provisoire :** dans la démo, les visages de Nora, Sam et Max servent pour l'équipe (chef de projet, designer, programmeur), et la communauté n'a plus de visages. Les cartes Feedback restent signées Max, Sam et Nora : à trancher (nouveaux portraits pour l'équipe ou pour la communauté) |
| 27 nov. 2026 | **Max, Sam et Nora deviennent les fondateurs du studio** (visages de l'équipe) ; **feedback anonyme**, sans signature ; plus de bonus Nora (+0,5 pour toute carte Feedback livrée) ; « une streameuse célèbre » au festival. Tranche la question laissée ouverte le même jour. **1 effort = 1 unité de travail**, de taille fixe sur les tickets, payée 1 heure (humain) ou 1 token (PIX) |
| 27 nov. 2026 | **Heures personnelles, sans couleur par rôle.** On garde les tâches réservées par rôle (le goulot, c'est « la bonne personne n'a plus de temps » : le programmeur qui doit relire tout le code de PIX). Pour le rendre visible sans compliquer : la lettre du responsable sur chaque ticket (CP, D, P, comme dans SpacePlan), et la lettre du propriétaire sur chaque jeton Heure posé. Les petits visages étaient illisibles à cette taille ; les visages restent au pilotage et au tableau de bord, avec leur lettre. Aucune règle ne change |
| 27 nov. 2026 | **Portraits de Vera et Nora échangés** : Vera prend le visage plus mûr (Kira), Nora le visage plus jeune (Jessica), qui fait étudiante. Les fichiers `vera-portrait.png` et `nora-portrait.png` sont échangés. Sur le plateau, les prénoms s'affichent sous les rôles (Nora, Sam, Max) et sous l'éditeur (Vera) |
| 27 nov. 2026 | **Titres et flèches du plateau numérique :** « Helioso Orbit » seul en haut (c'est le nom du jeu de plateau) ; Orbital Studio en petit, **Star Squadron en grand avec un logo** (vaisseau en pixel art, dessin original) et son MVP juste dessous ; **« gamers »** pour les joueurs de Star Squadron (les étudiants sont les joueurs d'Helioso Orbit) ; la flèche de l'éditeur revient vers le **Backlog** (elle traversait tout le plateau) ; « Idées » au lieu de « Nos idées » |
| 27 nov. 2026 | **« Gamers » partout** pour les joueurs de Star Squadron (règles, glossaire, cartes, kit, simulateur, plateau) ; « joueurs » = les étudiants. Catégorie « Joueur » → « Vaisseau ». Les playtesteurs de SpacePlan sont appelés playtesteurs |
| 27 nov. 2026 | **Pioches virtuelles sur le plateau numérique** (Événements, Feedback, Test) : la carte vole, se retourne et part à sa place ; la carte Test reste cachée sous l'effort de PIX jusqu'à ce qu'on la retourne. Les cartes et leurs textes (fr et en) sont dans le fichier du scénario |
| 27 nov. 2026 | **Pioches à droite du plateau** (entre ARTY et SCAN), après essai de trois placements (à droite, à gauche, chacune près de sa source). **Un schéma par carte Feedback**, dans le style des prototypes de SpacePlan (diapositives « Playtest debrief » du PowerPoint de SpacePlan) |
| 27 nov. 2026 | **12 fonctionnalités au départ, 8 idées de gamers** révélées par le feedback trié (F08, F11, F12, F14, F15, F16, F17, F18 : celles que les feedbacks demandent). Le début est moins écrasant, la boucle agile devient visible (on livre, les gamers suggèrent, le backlog se nourrit). Plateau : zones Idées, Backlog et couloir du cycle. Pioches en colonne à droite |
| 27 nov. 2026 | **Le jeu vient de l'équipe** : Nebulous Publishing commande un jeu, sans dire lequel ni ses fonctionnalités (plus de flèche de Vera vers les Idées). **Glisser-déposer** entre Idées et Backlog (dans les deux sens) puis vers le cycle (sans retour). Talon ambre pour les idées de gamers (au lieu d'une bulle jaune peu claire). Tableau de bord : un bloc **Fonctionnalités live** sous Star Squadron ; les anneaux de boucles passent dans la barre du haut |
| 27 nov. 2026 | **Message V0 neutre** : Vera veut un jeu en pixel art dans l'esprit de Space Invaders, rien de plus. L'équipe assemble sa première liste de fonctionnalités (les 12 de départ, fournies pour simplifier le cycle 0) et en déduit les 5 Must. Sur le plateau, la zone s'appelle « Idées de l'équipe » |
| 27 nov. 2026 | **Backlog limité à 5 places** sur le plateau : l'équipe doit prioriser |
| 27 nov. 2026 | **Le Backlog est un zoom de la planète Backlog** (cône, même contour noir), qu'un clic ouvre ou ferme. **Qui parle au joueur :** les agents ne parlent que de leur propre travail (PIX et SCAN, dans une bulle au-dessus d'eux) ; les règles du plateau (« Backlog plein », « plus rien à coder ») passent par un **avis neutre**, sans personnage. Vera reste la voix de l'éditeur (brief, événements). Piste ouverte : un narrateur ou un tuteur pour guider la première partie |
| 27 nov. 2026 | **K6, maître de jeu** : le robot K6 (mascotte de SpacePlan, version « professeur ») guide les joueurs dans la barre du bas du plateau (sa tête avec le chapeau), en sous-titre : un message par temps du cycle (Brief, Planning, Build…), qui ne cache jamais le plateau. **Logo de Star Squadron** : la fusée du logo de référence à gauche (image découpée, `assets/logos/star-squadron-fusee.png`), titre en lettres pixel sur un bandeau bleu nuit à droite (STAR en blanc, SQUADRON en ambre), d'après le logo de référence `assets/logos/star-squadron-reference.png` |
| 27 nov. 2026 | **Plan du prototype (section 13) aligné sur le plan de sprints v8** : démo animée, puis mini-test papier, moteur de règles, builds SpacePlan, jeu complet, démo de prospection, multijoueur. Les critères de réussite s'appliquent aux parties test numériques. Aucune règle ne change |
| 27 nov. 2026 | **Jamais « vaisseau » pour une fonctionnalité.** Sur le plateau, une carte Fonctionnalité est un **ticket** (ou une fonctionnalité, une *feature*) qui **avance** de station en station ; le mot « vaisseau » est réservé au vaisseau de Star Squadron (catégorie « Vaisseau », F02). **Lisibilité des cartes Test** (retours sur l'étape 2 de la démo) : la légende du plateau explique les petites cartes sous les efforts de PIX (« ? » cachée, « ✓ » OK, « ! » Bug), chaque petite carte a une infobulle, et quand PIX fait un effort, un avis dit qu'une carte Test vient d'être tirée et glissée dessous. Aucune règle ne change |
| 27 nov. 2026 | **Qui parle dans l'humour** : un personnage ne parle que s'il agit à ce moment-là. Les cartes Test deviennent **neutres** (plus de phrase de PIX ou de SCAN sur une carte, puisqu'elle peut être révélée par SCAN, un humain ou les gamers) ; les personnages parlent dans leur bulle. Section 4 et phrases des cartes mises à jour |
| 27 nov. 2026 | **Les temps du cycle et les stations** : Brief → aucune station (Vera parle) ; Planning → Backlog ; Build → Prompt (les prompts), puis Build ; Test → Test ; Release → Release ; Review → Feedback. **Script de la démo corrigé** pour suivre les règles 0.19 et 0.20 (cycle 1 : 4 cartes Feedback avec E1, 3 idées de gamers révélées par le tri, F17 et F18 publiées, F14 attend dans la file Prompt → Build ; 400 gamers, note 4, score 1 600). La pioche Événements est réservée à l'animateur (ou au déroulé automatique) dans le vrai jeu |
| 27 nov. 2026 | **F18 s'appelle « Fond étoilé défilant »** (en anglais *Scrolling starfield*) au lieu de « Fond spatial », peu clair : le plan 2D d'étoiles qui défile derrière le vaisseau et les aliens. **Le design n'est pas gelé** : on continue d'itérer sur le plateau (le gel du matin est levé) |
| 27 nov. 2026 | **GDD 0.21 : boucles de retour et décisions visibles.** Jeton Prod (2 au cycle 0, « l'élan du lancement », et au cycle 4, « le sprint final ») ; aiguillage « qui produit » à la sortie du Backlog et « corriger ou publier quand même » à la sortie du Test ; seul un humain corrige (1 heure, hors jeton Prod) ; ticket correctif pour une fonctionnalité live, qui reste live ; Bug bloquant (2 cartes) et Bug mineur (3 cartes) ; « relire » devient « code review » (« Review » reste le 6e temps du cycle) ; playtest montré à la station Test. Simulation : scores 3 à 8 % plus hauts, même classement des profils |
| 27 nov. 2026 | **GDD 0.22 : la code review revient au programmeur** (garant du code), plus au responsable de la fonctionnalité. Rôles plus nets ; le programmeur a du travail même quand PIX produit. Simulation neutre (0 à +1,5 %). |
| 27 nov. 2026 | **Le plateau numérique montre les règles 0.22** (démo, script v2) : deux repères « Aiguillage » sur l'orbite (sortie du Backlog, sortie du Test) qui ouvrent un panneau de décision (une ligne par ticket, ce que coûte chaque choix, les choix impossibles grisés avec leur raison) ; jetons ⚒ Prod corail avec un petit marteau ; badge de ce qu'attend un ticket (`</>` PIX, ⚒ jeton Prod, loupe = vérification) ; panneau des trois vérifications près de la station Test ; flèche rouge de la petite boucle ; ticket correctif à talon rouge et marque « bug signalé » dans les fonctionnalités live. |
| 27 nov. 2026 | **GDD 0.23 : tous les jetons sont égaux.** 4 heures par joueur et par cycle ; coder un effort = 2 heures ; tout le reste = 1 heure. Le jeton Prod, l'élan du lancement et le sprint final disparaissent (étude v4 : 3 jetons égaux sans coût double cassaient la leçon ; 4 heures et un effort à 2 heures la gardent). |

| 28 nov. 2026 | **GDD 0.24 : les cycles se comptent de 1 à 5.** Commencer à 0 n'avait pas de sens pour les joueurs ; « boucle » et « cycle » désignaient la même chose. Un seul mot, **cycle**, numéroté de 1 (le pitch) à 5 (le festival). Tout est renuméroté : GDD, règles, cartes (V1 à V6, E1 à E4 aux cycles 2 à 5), simulateur (résultats identiques), kit papier, démo. Les entrées antérieures du journal gardent l'ancienne numérotation. |
| 28 nov. 2026 | **Accueil de la démo** : l'écran de départ est presque vide ; K6, le maître du jeu, se présente sous un projecteur, puis présente les cycles, les six temps (de largeur égale sur le bandeau, car de durée à peu près égale), l'équipe (Nora, Sam, Max) et l'orbite. Le reste du plateau (Vera, PIX, SCAN, pioches, communauté, tableau de bord) apparaît quand il entre en jeu. Le Backlog est fermé hors du Planning. |
| 29 nov. 2026 | **Le kit papier est abandonné** : Orbit est une expérience numérique, le papier n'a pas de sens pour elle. Il n'est plus maintenu (le mini-test papier est supprimé). Le simulateur reste : il lit les cartes de `docs/jeu/cartes-orbit-studio.md` grâce à `prototype-papier/outil/generer_kit.py`. Le repli hors ligne « sans matériel » (section 12) est à repenser. |
| 29 nov. 2026 | **Vera annonce le prochain événement par une phrase d'éditrice** (« Préparez-vous : au prochain cycle, il y aura du changement côté technique. »), et non plus par « Prochain événement : Technique », jugé obscur ; K6 explique qu'il faut anticiper ce risque. La démo, qui s'arrête au cycle 2, ne montre pas l'annonce. |
| 29 nov. 2026 | **Textes de la démo réécrits par l'utilisateur** : « gamers » reste le mot du jeu, mais les textes varient avec « les joueurs de Star Squadron » ou « les joueurs de la version », plus naturels ; les tokens IA ne se rechargent pas, mais PIX et SCAN retrouvent leur capacité à chaque cycle ; la code review trouve les problèmes sans les corriger. |
| 29 nov. 2026 | **GDD 0.25 : le Nebulous Festival et la Beta.** « Le festival » ne disait pas d'où il venait : il s'appelle désormais le **Nebulous Festival**, organisé par l'éditeur Nebulous Publishing pour choisir les jeux de son catalogue (partout : GDD, règles, cartes, démo). Au cycle 5, les équipes y livrent la **Beta** de leur jeu (ajoutée au vocabulaire). La démo s'ouvre sur une **carte de présentation** (titre « Helioso présente : Orbit », accroche, 3 h, 3 joueurs par équipe, 5 cycles jusqu'à la Beta, 2 agents IA, histoire, but, ce qu'on apprend) avec le **logo d'Helioso Orbit** : un soleil, une orbite au trait fin et 6 planètes (les 6 stations), qui remplace aussi le petit soleil de l'en-tête. Variante retenue : l'**orbite en ellipse inclinée** (20°, large et ouverte), en grand sur l'accueil et en petit dans l'en-tête ; le plateau reste à plat (voir `docs/jeu/direction-artistique.md`, section 9). |
| 29 nov. 2026 | **GDD 0.26 : le prompt commence par les specs.** Une heure pour écrire un prompt semblait beaucoup : cette heure sert d'abord à **clarifier et lister les specs** de la fonctionnalité, qui serviront aussi à établir le **plan de test**, puis à écrire le prompt. Reporté dans le vocabulaire, les règles, les cartes (actions, fiches de rôle) et les textes de la démo. Pas de changement de règle ni de coût. |
| 29 nov. 2026 | **GDD 0.27 : la station « Planning et prompt » et l'assignation des tâches.** Les tickets de PIX s'arrêtent à cette station, juste après l'aiguillage, pour leurs specs et leur prompt ; ceux des humains vont droit au Build. Le nom « Prompt » ne disait pas que c'est encore de la préparation. Les specs et les prompts se font donc **pendant le Planning** (choix de l'utilisateur) : la correspondance des temps et des stations devient Planning → Backlog, puis Planning et prompt ; Build → Build. L'aiguillage de sortie du Backlog s'appelle aussi **l'assignation des tâches**. Dans la démo, à ce moment, c'est l'aiguillage (le Y) qui s'allume, pas la station du Backlog. Pas de changement de coût. |
| 29 nov. 2026 | **GDD 0.28 : les tokens IA se dépensent dès le cycle 1** (proposition de l'utilisateur). Dans la démo, PIX « travaillait gratuitement » au cycle 1 (le cadeau de lancement) : on montre plutôt les tokens qu'il a consommés, pour apprendre la consommation de l'IA. Le budget passe de **20 à 23 tokens** : PIX en dépense 3 au cycle 1, il en reste 20 pour les cycles 2 à 5, comme avant (rien ne change dans l'équilibre ; le simulateur ne compte pas les tokens). Une exception en moins dans les règles. Reporté dans les règles, les cartes, le glossaire et la démo (« 20 / 23 » sur le tableau de bord, les 3 tokens dépensés clignotent quand K6 les présente). |
| 29 nov. 2026 | **GDD 0.29 : les indicateurs de flux au débrief** (choix de l'utilisateur, à partir d'un livre blanc sur l'IA dans le développement logiciel transmis par son réseau, qui confirme la grande leçon). Le journal de partie calcule quatre indicateurs : délai de l'idée à la publication, allers-retours (petites et grandes boucles), corrections après vérification, taille des releases. À concevoir avec le moteur de règles. Le message « les gains de l'IA pour chacun ne font pas des gains pour l'équipe » est **mis de côté** (question ouverte 7) : pas de nouvelle leçon pour le moment. |
| 29 nov. 2026 | **Dans le jeu numérique, c'est K6 qui retourne l'événement** (choix de l'utilisateur) : à l'écran, le maître du jeu retourne la carte Événement au début de chaque cycle ; dans la démo, on ne parle pas de l'animateur, que personne ne connaît encore. En salle, l'animateur garde son rôle (rythme, lecture des messages). |
| 29 nov. 2026 | **Le cycle 2 s'appelle « Premiers retours et première mise à jour »** (en anglais *First feedback and first update*), et non plus « L'accès anticipé » : les gamers jouent déjà depuis le MVP, publié à la fin du cycle 1. Le mot **MVP** reste le bon pour la fin du cycle 1 (la plus petite version publiée ; une proof of concept, plus petite, ne se publie pas). Le badge du tableau de bord devient « MVP publié : les gamers jouent ». **Les builds SpacePlan sont renommées** dans Orbit : **MVP** (ex-Proto), **Mise à jour** (ex-PoC), Alpha, Beta ; dossiers `game/spaceplan-builds/1-mvp/` et `2-update/` (choix de l'utilisateur). |
| 29 nov. 2026 | **Une carte d'annonce à chaque changement de cycle** (choix de l'utilisateur, après la démo) : dans le jeu, à la fin et au début de chaque cycle, une grande carte annonce le cycle suivant (« ✓ Cycle n terminé », « Cycle n+1 », son titre), reliée par un trait au rond du cycle en haut à droite. Les nouveaux éléments du plateau (agents, pioches) se présentent en grand avant de reprendre leur place. |
| 29 nov. 2026 | **Noms des Must précisés** (par l'utilisateur), pour qu'on comprenne tout de suite ce que fait la fonctionnalité : F02 « Apparition du vaisseau » devient **« Affichage du vaisseau »**, F06 « Collision missile » devient **« Collision missile / alien ou vaisseau »**, F07 « Contrôles » devient **« Contrôles du vaisseau »**. Reporté dans les cartes, les builds SpacePlan et la démo (fr et en). |
| 30 nov. 2026 | **Le son de la démo** (choix de l'utilisateur) : des signaux sonores courts, fabriqués par le navigateur (aucun fichier), quand un personnage ou un nouvel élément se présente, quand un cycle commence et quand on retourne une carte ; chaque personnage a sa signature. **K6 parle à voix haute**, avec une voix d'homme de synthèse, grave, assumée comme une voix de robot (la voix du navigateur, gratuite et hors ligne : Paul sous Windows), et jamais en même temps qu'un signal sonore (un petit silence entre les deux) ; les autres personnages gardent leur bulle. Dans la démo, sons et voix sont activés par défaut (un bouton les coupe) ; pour le jeu en salle, à décider. Plus tard, des fichiers audio générés une fois le récit stable. Voir `docs/jeu/spec-prototype-plateau.md`, section 5. |
| 30 nov. 2026 | **Piste explorée : un autre K6** (retour de l'utilisateur) : le chapeau de diplômé fait de K6 un étudiant, pas un maître de jeu, et ne va pas avec sa voix de robot. **K6 devient un robot à visière** (choix de l'utilisateur, image fournie par lui : un écran avec deux yeux souriants cyan, des oreilles, un réacteur bleu), un robot assumé ; la démo montre sa tête ; `index.html?k6=classique` (antenne, sans chapeau) et `?k6=prof` (l'ancien) permettent encore de comparer. À peaufiner plus tard ; PIX et SCAN, dérivés du K6 classique, ne sont plus de la même famille (à revoir). Voix préférée pour plus tard : Paul enregistré avec un effet « robot métallique » (essai n° 5) ; la démo garde pour l'instant la voix du navigateur (Paul grave). |
| 1er déc. 2026 | **GDD 0.30 : un temps du cycle = une station** (proposition de l'utilisateur, au moment 37 de la démo : K6 annonçait « Planning » alors que la station Backlog était allumée). Brief → **Brief et Backlog** (Vera, l'événement, le tri des feedbacks, le choix des idées, la priorité) ; Planning → l'aiguillage (assignation des tâches), puis **Planning et prompt** ; Build → Build ; Test → Test ; Release → Release ; Review → **Review et Feedback**. L'heure du tri des feedbacks vole vers Brief et Backlog. Dans la démo, K6 parle de lui à la première personne (« je retourne une carte Événement ») et, au moment 41, dit que laisser le correctif de F06 au Backlog est un choix conscient de l'équipe |
| 2 déc. 2026 | **GDD 0.31 : le Test pose deux questions, chacune à son métier** (retour de l'utilisateur au moment 46 de la démo : « on paie deux fois la même chose », « pourquoi le programmeur trouverait le Pas fun ? »). Bugs : SCAN (l'agent testeur, qui remplace un testeur) ou la code review du programmeur, une fois par effort. Fun : le **test de la version** par le designer, sur la fonctionnalité entière (« playtest » réservé aux joueurs extérieurs). Les cartes Test deviennent les **cartes Qualité**. Simulation sur 3 000 parties par profil : scores 0 à −1,1 %, même classement ; les code reviews diminuent de moitié (on ne relit plus un effort déjà testé par SCAN). |
| 2 déc. 2026 | **GDD 0.32 : la note des gamers commence à 2** (retour de l'utilisateur sur la démo : avec si peu de fonctionnalités et un Pas fun, une note de 3 puis 4 est trop généreuse). Les règles gardent leur mécanique (+0,5 par carte Feedback livrée, −0,5 par bug publié). Simulation sur 3 000 parties par profil : scores 11 à 29 % plus bas, même classement, aucune partie à 0. **Les cartes Pas fun décrivent un problème de gameplay concret** (« On tire sans arrêt en gardant la barre d'espace enfoncée… »), celui que le designer repère en jouant ; la réaction des gamers passe par les cartes Feedback. |
| 3 déc. 2026 | **GDD 0.33 : la grande leçon, vue sur le flux.** L'utilisateur trouve que regrouper les 7 leçons en 3 dilue le message. On garde la grande leçon (« de la production à la décision et à la vérification ») et on lui ajoute sa lecture concrète : le goulot passe du code aux **specs en amont** et à la **review en aval**. Trois leçons dans l'ordre du cycle (specs, code, review), annoncées dans la démo seulement ; dans le jeu, les joueurs les formulent au débrief. |
| 5 déc. 2026 | **Plus de diversité dans l'équipe :** Sam prend le portrait de Bill (un homme noir aux dreadlocks), retouché en t-shirt ; l'ancien portrait de Sam (Luke) passe en réserve. Dans la démo, quand K6 présente un rôle, son médaillon grossit et sort du disque du pilotage, pour qu'on voie le visage. |
| 5 déc. 2026 | **Jouer aux builds dans la démo** (demande de l'utilisateur) : à la fin du cycle 1, une pop-up propose de jouer au MVP de Star Squadron ; à la fin du cycle 2, à la Mise à jour (à venir). Chaque build est synchronisée avec la démo : ses fonctionnalités sont celles publiées, ses défauts sont ceux des cartes Feedback qui suivent (MVP : collision trop petite FB02, pas d'explosions FB18, espace statique FB19, tir continu en gardant Espace enfoncé, missiles de la même couleur FB12). La build MVP est faite (moment 35 de la démo). |
| 5 déc. 2026 | **Le Pas fun de F17 parle des explosions** (choix de l'utilisateur) : dans la démo, la carte T18 est révélée par le test de la version de F17 (Explosions), mais sa phrase parlait du tir continu, un défaut des contrôles présent depuis le MVP. Nouvelle phrase : « Les explosions sont trop discrètes : on les voit à peine, aucun impact quand on touche un alien. » La build de fin du cycle 2 montrera donc des explosions trop discrètes. Le tir continu reste dans les builds, sans carte : un défaut que personne n'a encore signalé. La build du cycle 2 **ne plante pas** au deuxième niveau : le bug bloquant T13 est corrigé avant la Release. |
| 5 déc. 2026 | **GDD 0.34 : les humains aussi font des bugs** (remarque de l'utilisateur : la démo enseignait que le code humain n'a jamais de bug, et laissait croire que seule l'IA en fait). Tout effort cache une carte Qualité dès le cycle 2 ; les efforts humains tirent dans un **paquet Humain** de 20 cartes (18 OK, 1 bug bloquant, 1 bug mineur, pas de Pas fun), contre 8 problèmes sur 20 pour PIX. Réglage choisi par l'utilisateur après simulation (1 bug sur 10, 2 sur 10, 2 sur 20 testés) : 2 sur 20 garde l'équilibrage et la comparaison est parlante (PIX 8 sur 20, humain 2 sur 20). Le message devient : tout code se teste ; avec l'IA, il y en a beaucoup plus à tester. |
| 5 déc. 2026 | **GDD 0.35 : deux questions, deux sortes de cartes** (retour de l'utilisateur sur les moments 58 et 59 de la démo : F17 a 3 efforts, donc 3 cartes « ? », mais 4 vérifications ; la carte relue sans bug gardait son « ? »). La carte Qualité ne répond plus qu'à « ça marche ? » (sous chaque effort) ; une **carte Fun** (sous chaque fonctionnalité finie, dès le cycle 2, quel que soit son auteur) répond à « c'est fun ? ». Testée par le designer (test de la version) ou, sinon, par les gamers à la Release. **Paquet dédié plutôt que cartes Feedback** (recommandation retenue) : les cartes Feedback sont la voix de la communauté, triées par le chef de projet ; la carte Fun est un verdict caché sur une fonctionnalité précise. Paquet Fun : 16 Fun, 4 Pas fun ; paquet PIX : 15 OK, 2 bloquants, 3 mineurs (ses bugs ne changent pas ; 8 bugs sur 20, testés, faisaient perdre 12 à 22 % des points). Les humains peuvent aussi faire une fonctionnalité pas fun. Étude v8 dans `docs/jeu/simulation-equilibrage.md` |
| 5 déc. 2026 | **Les joueurs ne connaissent pas la composition des paquets** (choix de l'utilisateur : « au Monopoly, je ne connais pas le pourcentage de cartes qui coûtent cher »). Les textes des joueurs (démo, règles sur une page) disent seulement « PIX fait plus de bugs », « les humains en font moins » ; jamais de proportion (« 2 sur 20 », « 4 fois moins »). Les chiffres restent dans le GDD, les cartes et la simulation, pour le design. |
| 5 déc. 2026 | **Noms et couleurs des pioches** (choix de l'utilisateur) : les deux paquets de cartes Qualité s'appellent **Contrôle Qualité PIX** (dos rouge) et **Contrôle Qualité développeurs** (dos ambre) ; les cartes **Feedback** passent de l'ambre au **cyan** de la palette, pour ne plus se confondre avec le Contrôle Qualité développeurs. Les cartes restent des « cartes Qualité » | Lisibilité du plateau : cinq pioches, cinq couleurs (Événement bleu nuit, Feedback cyan, Contrôle Qualité PIX rouge, Contrôle Qualité développeurs ambre, Fun violet) |
| 6 déc. 2026 | **On commence le jeu numérique** (choix de l'utilisateur), avant les tests de la démo auprès de 3 ou 4 personnes, qui pourront se faire en parallèle. Choix pour la première version (N1) : **les cycles 1 et 2 d'abord** (le chapitre gratuit), testés avec des proches avant les cycles 3 à 5 ; **un écran par équipe** (les 3 joueurs discutent et cliquent pour l'équipe, sans serveur, hors ligne) ; **l'équipe fait passer les temps du cycle**, avec le chrono (25 min, puis 20 min ; à la sonnerie, Release avec ce qui est prêt) ; **K6 tuteur au cycle 1** (il explique chaque geste la première fois), discret ensuite (un message par temps, et quand une règle nouvelle arrive). Ensuite : la mise en ligne sur orbit.helioso.com et une page de présentation sur le site. Spécification : `docs/jeu/spec-jeu-n1.md` |
| 6 déc. 2026 | **GDD 0.36 : tout problème vu par les gamers renvoie un ticket correctif** (choix de l'utilisateur, en codant le moteur de règles) : un bug bloquant ou un Pas fun publié crée aussitôt un ticket correctif (1 effort) qui rend ses étoiles à la fonctionnalité une fois publié, sans bonus de note. Le bug mineur publié n'en crée pas |
| 6 déc. 2026 | **GDD 0.37 : le crash remonte tout seul, le reste par les cartes Feedback** (retour de l'utilisateur sur la 0.36 : « on se demande à quoi servent les cartes Feedback » ; il faut garder l'effet Monopoly, « je tire une carte et il se passe quelque chose »). Seul un bug bloquant publié crée aussitôt un ticket correctif ; un bug mineur ou un Pas fun attend une carte Feedback. **3 cartes Surprise** (FB25 à FB27) visent un défaut publié pas encore signalé, sinon elles comptent comme un compliment : elles donnent aussi de la souplesse pour régler le jeu. SCAN ne teste jamais une fonctionnalité déjà publiée. Étude v9 du simulateur : 3 surprises retenues (classement inchangé). Dans la démo, K6 l'explique à la Release du cycle 2, quand F17 part avec son Pas fun |
| 7 déc. 2026 | **GDD 0.38 : des specs détaillées, seulement pour les grosses fonctionnalités** (retour de l'utilisateur en jouant le Planning : « 2 heures de prompt pour une fonctionnalité qui prend 2 heures à coder, ce n'est pas logique »). Le prompt détaillé est gardé, parce que c'est le seul endroit où l'équipe choisit d'investir dans les specs pour que l'agent fasse mieux (leçons 1 et 7, et la première des 3 leçons de la GDD 0.33) ; il devient les **specs détaillées**, proposées seulement pour une fonctionnalité de 2 efforts ou plus. Étude v10 : classement inchangé |
| 7 déc. 2026 | **GDD 0.39 : des fonctionnalités plus claires, le boss devient une demande des gamers** (retour de l'utilisateur en jouant le Brief : certaines fonctionnalités ne sont pas assez précises pour de nouveaux joueurs). Vérifié dans les sources de SpacePlan : « Context & tone in UI » a été annulée au Closing (build CL6) ; SpaceTron y est le chef des armées aliens, présenté en intro, et le combat de boss, réclamé par les playtesteurs après l'Alpha, avait été coupé. Décisions : F04 « 3 puissances de feu » ; F19 « Intro : SpaceTron, le boss alien » ; « Visuels, univers et ton » supprimée ; F20 devient « Combat de boss contre SpaceTron », idée de gamer révélée par FB24 (3 efforts, 2 étoiles). On garde 20 fonctionnalités : 11 au départ, 9 idées de gamers. Pas de règle spéciale pour que le boss arrive tard : FB24 est une carte parmi 27. Le combat sera codé plus tard dans le moteur des builds (priorité basse). Étude v11 : classement inchangé |

| 7 déc. 2026 | **GDD 0.40 : un vrai Test dès le cycle 1, et la Release publie la version** (retour de l'utilisateur en jouant le cycle 1 : un cycle 1 complet et réaliste, apprendre à tester est critique ; la démo reste simplifiée ; et à la Release, pourquoi un bouton Publier par fonctionnalité ?). Décisions : cartes Qualité (PIX) et cartes Fun dès le cycle 1 ; Test du cycle 1 « simple et un peu allégé » (choix de l'utilisateur) : le paquet Contrôle Qualité développeurs attend le cycle 2, et 5 heures par joueur au cycle 1, sinon le MVP au cycle 1 tombait à 44 % pour l'équipe experte (étude v12) ; à la Release, un seul bouton « Publier la version », et un feature flag seulement pour une fonctionnalité qui a un problème connu. K6 enseigne le Test dès le cycle 1 ; au cycle 2, il ne présente plus que le paquet des développeurs |
| 7 déc. 2026 | **GDD 0.41 : un problème parle de sa fonctionnalité, F13 devient « Game over : on peut perdre »** (retour de l'utilisateur en jouant : un bug « le score se fige » sous F07, les contrôles du vaisseau ; F13 est-elle vraiment indispensable ?). Chaque fonctionnalité a sa phrase de bug bloquant, de bug mineur et de Pas fun, jamais tirée au hasard. Le MVP garde 5 Must, les mêmes pour tous : sans game over, pas d'enjeu ; la boucle de jeu (jouer, perdre, rejouer) le fait comprendre |
| 9 déc. 2026 | **GDD 0.42 : une carte Feedback ne parle que de ce que les gamers ont joué** (retour de l'utilisateur en jouant : « Le meilleur score est plafonné » arrivait au MVP, qui n'a pas de score). Une carte dont la phrase suppose une fonctionnalité pas encore publiée reste dans la pioche (champ `requiert` du scénario : FB08, FB14, FB22, FB23) ; FB07 devient « Pas de score ? Impossible de savoir qui de nous deux est le meilleur. » |
| 9 déc. 2026 | **GDD 0.43 : les files d'attente montrent ce qui attend une personne** (retour de l'utilisateur en jouant : les deux petites files, prises pour les réserves de PIX et de SCAN, clignotaient « pleines » sans rien bloquer). « Attend ses specs » et « Attend sa vérification », jamais pleines (« +n ») ; la réserve de PIX en cases sous son portrait ; le bouton PIX dit quand PIX est plein ; K6 présente chaque file au cycle 1. Proposition A, choisie parmi trois (B : étiquettes seulement ; C : retirer les petites files) |
| 10 déc. 2026 | **Les heures réservées et la réserve de SCAN** (retours de l'utilisateur en jouant le cycle 1). À l'assignation d'un ticket à un développeur, ses heures (2 par effort) quittent le pilotage et se posent sous le ticket : on voit au Planning ce qui lui reste ; elles partent vers le Build quand il code. Une heure qui manque se voit (case vide). SCAN a ses 4 cases sous son portrait, comme PIX. Affichage seulement : les règles ne changent pas (pas de nouvelle version) |
| 10 déc. 2026 | **On ne passe pas au Test sans avoir codé** (retour de l'utilisateur en jouant) : au Build, « Passer au Test » reste grisé tant qu'aucun effort n'est codé alors qu'un développeur peut coder ; après un premier effort, l'équipe peut garder des heures pour le Test. Le bouton « Continuer » des pop-up passe en ambre (plus visible sur le plateau assombri). Au Build, chaque ticket dit qui le code |
| 10 déc. 2026 | **GDD 0.44 : un feature flag sur chaque fonctionnalité** (retour de l'utilisateur en jouant : à la Release, une fonctionnalité pas vérifiée partait sans que l'équipe puisse la retenir). Remplace la règle 0.40 (« feature flag seulement pour une fonctionnalité qui a un problème connu ») : à la Release, **toute fonctionnalité finie** peut être désactivée ; elle reste au Test et repart dans la version suivante. Le dashboard la montre en pointillés (« finie mais pas publiée »). Le moteur n'a pas changé (il publiait déjà la liste choisie) |
| 10 déc. 2026 | **GDD 0.45 : la valeur en gamers (joysticks), les étoiles pour la note** (retour de l'utilisateur en jouant : deux sortes d'étoiles, même nom, même dessin). Choisie parmi trois propositions (valeur en gamers ; valeur en gemmes ; note en cœurs) ; l'icône du joystick est une idée de l'utilisateur. Le moteur garde ses calculs (le champ `etoiles` du scénario compte désormais des joysticks). Reporté dans le jeu, la démo (textes de K6, du guide et du glossaire), les règles et les cartes |
| 10 déc. 2026 | **GDD 0.46 : pas de carte Surprise avant la 2e version** (retour de l'utilisateur en jouant : « C'était mieux avant » à la Review du MVP). Les 3 cartes Surprise parlent d'une version précédente : elles restent dans la pioche tant que moins de 2 versions sont publiées (champ `versionsMin`). Reporté dans le moteur, ses tests, le simulateur et les cartes |
| 10 déc. 2026 | **GDD 0.47 : la valeur en clair, « +50 gamers »** (retour de l'utilisateur : les joysticks ne se comprennent pas). Choisi par l'utilisateur parmi trois propositions (chiffre direct, cœurs, silhouettes). Reporté dans le jeu, la démo, le glossaire, les règles et les cartes |
| 10 déc. 2026 | **GDD 0.48 : un interrupteur On / Off à la Release** (retour de l'utilisateur en jouant : le bouton « Désactiver (feature flag) » prenait trop de place et le mot ne se comprend pas). Un petit interrupteur dans la ligne de chaque fonctionnalité ; « feature flag » ne reste qu'au glossaire, comme le mot des développeurs |
| 10 déc. 2026 | **GDD 0.49 : pas de note avant le MVP ; PIX plein au cycle 1 ; une assignation s'annule** (retours de l'utilisateur en jouant le cycle 1 : 2 / 5 affiché sans jeu ; un ticket parti chez PIX plein, sans retour possible). Proposé par Claude, validé par l'utilisateur |
| 11 déc. 2026 | **GDD 0.50 : la boucle de jeu, « on joue, et le jeu s'arrête quand on perd »** (retour de l'utilisateur en jouant : « on rejoue » est inutile). Carte de départ, glossaire, GDD et cartes alignés. Le Planning se joue en deux étapes à l'écran (« qui fait quoi ? », puis « specs et prompts »), sans changer les règles |
---

## 15. Questions ouvertes

1. ~~Le ton du narratif~~ **Décidé :** humour léger, personnages validés.
2. ~~La langue~~ **Décidé :** français pour le pilote, conçu pour l'anglais.
3. **L'évaluation :** les enseignants voudront-ils noter les étudiants à partir du jeu ? Si oui, il faudra une grille.
4. **Plus tard :** une interaction entre les équipes, par exemple une audience partagée au Nebulous Festival ?
5. **Plus tard :** un agent de tri du feedback ?
6. **Plus tard (29 nov. 2026) : les specs et le plan de test.** L'heure de prompt sert d'abord à clarifier et lister les specs, qui servent aussi au plan de test (GDD 0.26). On pourrait un jour en tirer une règle, par exemple qu'une fonctionnalité passée par le Prompt se vérifie plus facilement. Gardé tel quel pour le moment ; à tester au simulateur si on y revient.
7. **Idée mise de côté (29 nov. 2026) : produit ou livré ?** Un livre blanc sur l'IA dans le développement logiciel note que les gains de l'IA pour chacun ne deviennent pas toujours des gains pour l'équipe. On pourrait le montrer au débrief en mettant côte à côte les efforts produits par les agents et les fonctionnalités livrées sans défaut. **Pas de nouvelle leçon ni de nouvelle règle pour le moment** : l'utilisateur pense au contraire que l'IA va accélérer le développement, et que ce sont surtout les priorités qui changent et évoluent. La leçon 3 (« ajouter des agents n'accélère pas toujours », la loi de Brooks version IA) est donc elle aussi **à revoir** avant d'être enseignée.
