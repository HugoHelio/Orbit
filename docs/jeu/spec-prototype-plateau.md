# Spécification — la démo animée du plateau (« proto plateau »)

*Version 2, 26 novembre 2026. C'est la **prochaine étape du projet**. Ce document suffit pour démarrer avec Claude Code : il dit quoi construire, dans quel ordre, et comment savoir que c'est terminé.*

*Version 1 → 2 : ce n'est plus un jeu avec ses règles, c'est une **démo animée et scriptée**. Le moteur de règles viendra après, si la démo convainc.*

## 1. Pourquoi cette démo, et pourquoi d'abord

La recette du jeu, c'est **l'interactivité et la gamification** : le plateau qui s'illumine, les efforts qui se remplissent, les agents qui travaillent, les fonctionnalités qui apparaissent, le score et les gamers qui montent. Le papier ne fait pas ressentir ça.

Avant de coder les règles, on veut savoir si **l'expérience** marche. La démo n'a donc **pas besoin de vraies règles** : elle joue un **scénario écrit à l'avance**, 1 ou 2 boucles d'itération, comme un petit film qu'on peut arrêter et rejouer.

**Les questions auxquelles elle répond :**
1. **Comprend-on où regarder** et ce qui se passe, sans explication ?
2. **Voit-on le flux** : le travail qui tourne sur l'orbite, les files qui se remplissent, le goulot ?
3. **Est-ce attirant** (*appealing*) : a-t-on envie de jouer en voyant l'écran ?
4. **Est-ce gratifiant** (*rewarding*) : les étoiles, les gamers, la note et le score qui montent donnent-ils envie de faire une boucle de plus ?

## 2. Le périmètre

| Dans la démo | Pas dans la démo |
|---|---|
| Le plateau complet et joli, dans les deux thèmes | Les règles, les calculs réels, les choix des joueurs |
| **Un scénario scripté de 2 cycles** (cycle 1, puis cycle 2), avec des données inventées mais crédibles | Le hasard (les cartes Test révélées sont écrites dans le script) |
| Les animations : stations qui s'illuminent, tickets (les fonctionnalités) qui avancent, efforts qui se remplissent, agents qui travaillent, files qui grossissent, cartes qui se retournent | Plusieurs équipes, leaderboard, sauvegarde, journal |
| **La couche de gamification** : score qui s'incrémente, gamers qui augmentent, étoiles qui volent vers les fonctionnalités, note du jeu, célébration du MVP, anneau de boucle qui s'allume | XP, badges, feuille de score complète |
| Une barre de lecture : lecture, pause, pas à pas, vitesse (×1, ×2), recommencer | Le chrono de 20 minutes |

## 3. Ce qu'on voit à l'écran

Le plateau reprend le Whiteboard (`docs/whiteboard/plateau-orbite.json`) et la direction artistique (`docs/jeu/direction-artistique.md`).

- **Au centre, le soleil ambre** (le pilotage) : les 3 rôles avec leurs 3 jetons Heure. Un jeton utilisé s'envole vers la station où l'on agit.
- **L'orbite et ses 6 stations-planètes :** Backlog → Planning et prompt → Build → Test → Release → Feedback. **La station active s'illumine.** Le nom du temps en cours (Brief, Planning, Build, Test, Release, Review) s'affiche en grand.
- **Les cartes Fonctionnalité sont des tickets** qui avancent de station en station dans le couloir du cycle, avec leur nom, leurs étoiles et leurs cases d'effort qui se remplissent.
- **Les satellites :** PIX sur Build, SCAN sur Test (portraits dans `assets/personnages/`). Ils s'animent quand ils travaillent, avec une bulle de personnalité (PIX : « Terminé ! Tout fonctionne parfaitement. » ; SCAN : « Aucun défaut détecté. »).
- **Les cartes Test cachées** sous les efforts de PIX, qui se retournent (OK en vert, Bug en rouge).
- **Les 3 files d'attente orange**, qui grossissent quand le travail s'entasse (surtout Feedback → Backlog).
- **Les planètes extérieures :** Nebulous Publishing (Vera), qui donne à l'équipe la mission, le brief et le cadre, et la communauté, d'où partent les cartes Feedback (anonymes).
- **Le tableau de bord du studio :** gamers (compteur qui défile), note en étoiles, **score**, tokens IA, indicateur **MVP**, et le **compteur des cycles** (un anneau s'allume à chaque cycle terminé).

## 4. Le scénario de la démo (le script)

Durée visée : **2 à 3 minutes en vitesse ×1**. Les chiffres suivent l'esprit des règles (1 étoile = 25 gamers, score = gamers × note), sans calcul réel.

*Script v2 (validé le 27 nov. 2026, mis aux règles du GDD 0.23 le même jour : 4 heures égales par joueur, coder un effort = 2 heures) : il montre une fois chaque geste des nouvelles règles : les deux aiguillages, le coût de 2 heures d'un effort humain, le goulot de PIX, les trois vérifications (SCAN, code review, playtest), « Corriger » (le ticket recule au Build), « Publier quand même » et le ticket correctif d'une fonctionnalité live. K6 explique chaque geste la première fois qu'il arrive.*

**L'accueil** *(ajouté le 28 nov. 2026)* : *(29 nov.)* une **carte de présentation**, avec le logo d'Helioso Orbit (soleil, orbite en ellipse inclinée au trait fin, 6 planètes), occupe d'abord le centre du plateau vide : l'étiquette « Démo », le titre « Helioso présente : Orbit », une accroche (« Le business game où l'on pilote le développement d'un jeu vidéo avec des agents IA »), quatre chiffres (3 h par partie, 3 joueurs par équipe, 5 cycles jusqu'à la Beta, 2 agents IA), l'histoire en trois phrases, le but, ce qu'on apprend, et la durée de la démo. Elle s'efface quand on appuie sur ▶. Ensuite, l'écran est presque vide (ni Backlog, ni orbite, ni agents, ni pioches). K6, en bas à gauche, est sous un **projecteur** (il grandit et brille) et se présente comme le maître du jeu. Puis, une chose à la fois : les **cycles** (en haut à droite, 5 jusqu'au Nebulous Festival, où l'on livre la Beta), les **six temps** (le bandeau apparaît, K6 éclaire chaque temps et dit ce qu'on y fait ; *(29 nov.)* en même temps, au centre du plateau vide, un **schéma du cycle** : une grande ellipse, celle de l'orbite, où les temps se posent un à un, numérotés de 1 à 6, **chacun à la place de sa station** (Brief au Backlog, en haut à gauche près de Vera ; Planning au Prompt, en haut ; Build au Build ; Test au Test ; Release en bas ; Review au Feedback, à gauche), pour que le joueur retrouve ensuite le même cycle aux mêmes endroits, chacun relié au suivant par une flèche, le temps dont parle K6 allumé ; au centre « Un cycle, 20 minutes environ » ; le schéma s'efface avant l'équipe, `js/schema-cycle.js`) ; *(29 nov.)* à l'apparition de l'orbite, la file d'attente de gauche ne montre que son titre (le concept des files sera expliqué plus tard) et ne réagit ni au survol ni au clic (le tri d'un clic reste réservé au banc d'essai), l'**équipe** au pilotage (Nora, Sam, Max, chacun sous le projecteur avec son rôle), les 4 heures de chacun, enfin l'**orbite**. Le reste apparaît quand il entre en jeu : Vera au Brief, PIX à l'aiguillage, la communauté et le tableau de bord à la première Release, les pioches Événement, Feedback et Test au cycle 2, SCAN au premier test. Le Backlog (zoom sur les Idées) ne s'ouvre qu'au Planning. *(29 nov.)* Quand PIX se présente (au Planning du cycle 1), le Backlog se ferme et sa station s'éteint, pour que le regard aille vers PIX ; PIX grossit un moment sous le projecteur ; ils se rouvrent juste après, pour l'aiguillage. *(29 nov.)* **Aux aiguillages de sortie du Backlog**, le Backlog s'ouvre seul (les Idées de l'équipe sont cachées) ; le panneau s'ouvre en même temps que le message de K6 et reste ouvert assez longtemps pour lire les deux (environ 22 s à ×1 au cycle 1, 17 s au cycle 2 ; « Continuer › » pour passer), en bas du plateau, sur un fond plus léger, pour qu'on voie encore l'aiguillage et le Backlog derrière. **Les pop-up** (cartes piochées, panneaux) ont un bouton « Continuer › » au lieu de la phrase « La démo continue… (cliquer pour aller plus vite) » ; seul ce bouton les ferme plus tôt (un clic ailleurs ne fait plus rien : un clic par mégarde fermait le panneau d'aiguillage). Le Y de l'aiguillage reste allumé après la fermeture du panneau, jusqu'à ce que la station suivante s'allume. **Les tokens et les cartes Test sont expliqués quand ils apparaissent** : au Build du cycle 1, K6 ne parle que de la capacité de PIX (3 efforts par cycle) ; les tokens sont présentés avec le tableau de bord, à la Release du cycle 1 (« au cycle 1, PIX a travaillé gratuitement : c'est le cadeau de lancement ») ; les cartes Test, au Build du cycle 2, quand leur pioche apparaît et que PIX en tire. **Le glossaire** : un bouton « Glossaire » dans l'en-tête ouvre une page avec tout le vocabulaire du jeu (`js/glossaire.js`, termes et définitions dans le fichier du scénario) ; il met la démo en pause et la relance en se fermant.

**Cycle 1, « le pitch »** *(pas de carte Test, pas de token, pas d'événement ni de feedback ; 4 heures chacun)*
1. *Brief* : Vera (message V1) : un jeu en pixel art dans l'esprit de Space Invaders, pour son catalogue ; elle retiendra l'équipe qui livrera la meilleure démo jouable au Nebulous Festival. (Depuis le 28 nov., K6 présente les jetons dans l'accueil.) K6 présente les jetons : « 4 heures chacun, tous les jetons sont égaux. Coder un effort soi-même prend 2 heures ; tout le reste prend 1 heure. »
2. *Planning* : la station Backlog s'allume. Les 5 *Must* passent des Idées au Backlog (F02, F07, F09, F06, F13). **Premier aiguillage** (K6 : « Qui le fait ? PIX, vite mais avec un risque, ou le responsable, lent mais sûr. ») : F09 et F13 → **PIX** (voie du haut, vers la station Planning et prompt) ; F02 et F07 → **P** ; F06 → **D** (voie du bas, directement au Build). Chaque ticket porte ce qu'il attend : l'icône PIX (`</>`) ou la lettre de son responsable.
   *(29 nov.)* Avant l'aiguillage, la fiche **« Lire un ticket »** (`js/fiche-ticket.js`) montre F13 agrandi, avec quatre repères : le numéro et le nom ; la lettre du responsable (P programmeur, D designer : il la code ou la confie à PIX) ; les étoiles (ce qu'elle apporte aux gamers, 1 étoile = 25 gamers) ; les cases d'effort en pointillés (le travail qu'elle demande, de 1 à 3 ; ambre si un humain la fait, cyan si c'est PIX).
   *(29 nov., GDD 0.27)* Pendant l'aiguillage, c'est le Y (« Assignation ») qui s'allume, pas la station du Backlog. Dès l'assignation faite, la station **Planning et prompt** s'allume et les heures du chef de projet y volent, pendant que K6 explique les deux voies ; le chef de projet clarifie les specs (qui serviront aussi au plan de test) et écrit les prompts de F09 et F13 (1 heure chacun ; badge PIX).
3. *Build* : la station Build s'allume ; PIX fait les 3 efforts de F09 et F13 (sans carte Test ni token au cycle 1) ; le programmeur code F02 et F07 (2 × 2 heures : ses 4 heures), le designer code F06 (2 heures). Les 5 *Must* sont prêts.
4. *Test* : rien à tester au cycle 1 ; les tickets passent la station Test.
5. *Release* : les 5 tickets partent vers la communauté et rejoignent les « Fonctionnalités live » ; le MVP est publié.
6. *Review* : 10 étoiles, soit **250 gamers** ; note 3 ; **score 750** ; le premier anneau s'allume ; les jetons reviennent au pilotage.

**Cycle 2, « l'accès anticipé »**
1. *Brief* : Vera (message V2) : « Les premiers gamers commencent à jouer. Observez et écoutez-les… mais pas tous ! » L'animateur retourne l'événement **E1** (2 cartes Feedback de plus, car le jeu a des gamers).
2. *Planning* : **4 cartes Feedback** arrivent (2 pour les paliers de 100 et 200 gamers, 2 pour E1) : FB18 (des explosions !), FB19 (l'espace est statique), **FB02 (« J'ai touché l'alien et il n'a pas disparu. Sa boîte de collision est trop petite », un bug sur F06, qui est live)** et FB16 (un compliment). Le chef de projet les trie (2 heures) : F17 Explosions et F18 Fond étoilé défilant **apparaissent** ; le compliment s'écarte ; **FB02 crée un ticket correctif** « F06 · correctif », qui part de la Communauté vers le Backlog, et F06 est marquée « bug signalé » dans les Fonctionnalités live (K6 explique la grande boucle). Au Backlog : F17, F18, F06 correctif, et F10 (Grille qui descend), choisie dans les idées.
   **Aiguillage** : F17 → **PIX** ; F18 → **D** ; F10 → **P** ; F06 correctif : le bouton PIX est grisé (PIX est plein : ses 3 efforts du cycle vont à F17), et le designer garde ses 2 dernières heures pour vérifier F17 : **le correctif reste au Backlog**, F06 garde sa marque. On voit le prix du succès.
3. *Build* : prompt de F17 (le chef de projet, sa 3e heure). PIX fait les **3 efforts de F17** (3 tokens, 3 cartes Test cachées : T03, T13, T18). Le designer code F18 (2 heures) ; le programmeur code **1 des 2 efforts de F10** (2 heures), qui reste au Build : il garde du temps pour la code review (K6 : « Coder à la main, c'est 2 heures par effort. »).
4. *Test* : F17 et F18 passent au Test. La station Test montre ses trois vérifications. SCAN teste 1 effort de F17 (1 token) : T03 OK. Le programmeur fait la **code review** d'un autre effort (1 heure, une loupe sur le ticket) : **T13 Bug bloquant** (K6 : « La code review trouve tout, mais elle coûte une heure du programmeur. »). Le designer fait un **playtest** de F17 (1 heure, une manette sur le ticket) : **T18 Pas fun** se révèle (K6 : « SCAN ne sait pas si c'est fun. Pour ça, il faut un humain qui joue. »).
   **Aiguillage de sortie** : F17 a un bug bloquant → **« Corriger »** : le jeton du designer vole, F17 **recule au Build** (flèche rouge), l'effort fautif se vide et se remplit en ambre, F17 revient au Test. Il reste le Pas fun, et le designer n'a plus d'heure → **« Publier quand même »** : F17 part vers la Release avec son Pas fun.
5. *Release* : F17 (avec son Pas fun) et F18 sont publiées.
6. *Review* : F17 rapporte 2 étoiles au lieu de 3 (Pas fun), F18 3 étoiles : 15 étoiles, soit **375 gamers** ; FB18 et FB19 sont livrées : la note monte de 3 à **4** ; **score 1 500** ; le deuxième anneau s'allume. Une nouvelle carte Feedback arrive (palier de 300 gamers, FB12) : **le succès crée sa propre charge**, et le correctif de F06 attend toujours.

*Bilan des heures au cycle 2 (4 chacun) : chef de projet 3 (tri 2, prompt 1), 1 libre ; designer 4 (F18 2, playtest 1, correction 1) ; programmeur 3 (F10 2, code review 1), 1 libre. Tokens : 20 → 16.*

*Ce que le script v2 ne montre plus :* la carte Test cachée qui se retourne à la Release devant les gamers (toutes les cartes de F17 sont vérifiées avant).

*Décision (27 nov. 2026, GDD 0.22) :* la code review revient au **programmeur, garant du code**, comme le playtest revient au designer, garant du fun. Simulation neutre (0 à +1,5 %).

*Correspondance entre les temps du cycle et les stations (décidée le 27 nov. 2026) :* Brief → aucune station (Vera parle) ; Planning → Backlog, puis Planning et prompt (specs et prompts, *depuis le 29 nov., GDD 0.27*) ; Build → Build ; Test → Test ; Release → Release ; Review → Feedback.

*Le script est un fichier de données (`game/plateau/js/script-demo.js`), facile à modifier (ordre, textes, durées, chiffres) sans toucher au code.*

## 5. Les règles techniques (en plus de `CLAUDE.md`)

- **Dossier :** `game/plateau/` (`index.html`, `style.css`, `js/`).
- **La démo s'ouvre en double-cliquant sur `index.html`**, sans serveur ni Internet. Le script et les textes sont des fichiers JavaScript chargés par une balise `<script>` (par exemple `game/plateau/js/script-demo.js`, qui définit `window.DEMO_SCRIPT`), pas des JSON chargés par `fetch`.
- **Le script est une liste d'étapes** (par exemple `{ temps: "build", action: "effort", fonctionnalite: "F17", par: "PIX", duree: 800 }`). Un petit lecteur les joue l'une après l'autre.
- **Séparer le dessin du script :** les fonctions d'affichage (« illuminer une station », « remplir un effort », « faire voler des étoiles », « faire monter le compteur ») ne savent pas d'où viennent les ordres. Plus tard, le vrai moteur de règles appellera **les mêmes fonctions** à la place du script : rien n'est jeté.
- **Les textes affichés** ont une clé et une version `fr`, comme le demande `CLAUDE.md`. Les noms des fonctionnalités viennent de `docs/jeu/cartes-orbit-studio.md`.
- **Dessin :** plateau en SVG, animations en CSS et un peu de JavaScript, sans bibliothèque lourde. Toutes les couleurs par les variables CSS de la direction artistique ; bouton de thème clair / sombre.
- **Sons :** légers et coupés par défaut, un bouton pour les activer (célébration du MVP, étoiles, compteur).

## 6. Les étapes de construction (une étape = une session de travail)

Chaque étape se termine par un test dans le navigateur, une mise à jour de ce document (cocher l'étape) et un commit.

**Le design reste ouvert (27 nov. 2026).** Le gel décidé le même jour est levé : on continue d'itérer sur le plateau à chaque retour de l'utilisateur. Chaque changement de design est noté ici et dans le GDD (section et journal des décisions). Les briques animées et le script s'adaptent au design, pas l'inverse.

*Corrections de compréhension (27 nov., retours sur l'étape 2) :* « ticket » au lieu de « vaisseau » ; légende et infobulles des cartes Test ; avis quand PIX tire une carte Test ; dans le banc d'essai, **on clique sur un ticket pour choisir la fonctionnalité**, puis les boutons (avancer, effort, PIX, SCAN) agissent sur elle et un avis dit pourquoi une action n'est pas possible.

*Itération du 28 nov. 2026 (étape 5 commencée, retours de l'utilisateur après avoir joué la démo) :* la démo peut durer plus de 5 minutes si chaque message est bien expliqué. *(29 nov.)* L'utilisateur a réécrit les textes français de la démo (K6, Vera, cartes) ; traduction anglaise alignée, textes reportés dans les cartes et le GDD. Quatre points tranchés en faveur des règles : les tokens IA ne se rechargent pas d'un cycle à l'autre ; la code review trouve les problèmes mais ne les corrige pas (corriger coûte 1 heure de plus) ; Vera annonce toujours le prochain événement ; « gamers » pour ceux qui jouent à Star Squadron, « joueurs » pour les étudiants. Puis : les textes varient « gamers » avec « les joueurs de Star Squadron » ; le Brief du cycle 2 explique que PIX et SCAN retrouvent leur capacité à chaque cycle (mais pas les tokens) ; dans la démo, Vera n'annonce pas le prochain événement (la démo s'arrête au cycle 2) ; le Pas fun de F17 est présenté comme « le retour du playtest ». (1) **Accueil** : écran de départ épuré, K6 présenté en premier (voir section 4). (2) **Les six temps ont la même largeur** sur le bandeau du haut : ce sont des étapes de durée à peu près égale. (3) **Un seul mot, « cycle »** : le compteur du haut s'appelle « Cycles » (et non plus « Boucles ») ; **les cycles se comptent de 1 à 5** (GDD 0.24). (4) **Rythme** : chaque message de K6 reste affiché le temps de le lire (environ 22 caractères par seconde, plus une seconde ; *29 nov.* : 20 caractères par seconde, plus 1,5 seconde, et plus longtemps au Build du cycle 1, où il y a aussi l'animation de PIX à regarder) ; les panneaux d'aiguillage restent 4,5 s et les cartes piochées 3,5 s. La démo dure environ 7 minutes à ×1. Pour les essais : `index.html?lire=1` lance la démo dès l'ouverture. (5) **Barre de lecture pour prendre des notes** : la démo est découpée en **moments** (un moment = un message de K6) ; un compteur « Moment 12 / 44 » permet de citer un passage ; « Moment suivant » (flèche droite) joue un moment puis s'arrête ; « Moment précédent » (flèche gauche) revient en arrière (la démo se rejoue en silence jusque-là). (6) **Le rôle s'appelle « Chef de projet » (CP), en anglais « Project Manager » (PM)**, partout (plus de « cheffe »). À suivre : reprendre le récit, les phrases et les pop-up, étape par étape.

*Idées notées (à traiter à l'étape 5 ou au moteur de règles) :*
- **Revoir le script de la démo plus tard** (27 nov., demande de l'utilisateur) : le script v2 est validé pour avancer, mais il faudra le reprendre après les premiers regards (rythme, ce qu'on montre, ce qu'on enlève ; par exemple, la carte cachée qui se retourne à la Release devant les gamers n'y est plus). **La v2 dure environ 4 minutes à ×1 (2 minutes à ×2)**, au-dessus des 2 à 3 minutes visées : à raccourcir à ce moment-là.
- **Les deux boucles de retour** (27 nov., accord de l'utilisateur, codées dans le script v2) : un problème trouvé au Test fait **reculer le ticket au Build** (la case fautive se vide, le responsable la refait en 1 heure, puis le ticket revient au Test) ; une carte Feedback sur une fonctionnalité **live** crée un **ticket correctif** qui part de la Communauté vers le Backlog et refait tout le chemin, pendant que la fonctionnalité reste live, marquée « bug signalé » ou « amélioration demandée » dans le tableau de bord.
- **L'aiguillage à la sortie du Backlog** (27 nov., accord de l'utilisateur, codé dans le script v2) : en envoyant un ticket dans le cycle, on choisit qui le produit. « PIX » : voie du haut, arrêt à la station Prompt, une heure de prompt, badge PIX. « D » ou « P » (le responsable) : voie du bas, on saute le Prompt, pastille du responsable. Chaque bouton dit ce que coûte le choix ; il est grisé si le responsable a déjà fait son effort du cycle.
- **Décisions sur la correction** (27 nov.) : seul un humain corrige (le responsable, 1 heure), pas PIX pour l'instant ; la correction ne compte pas dans la limite d'un effort par cycle.
- **La pioche Événements n'est pas pour les joueurs** (27 nov.) : c'est l'animateur qui retourne la carte Événement au début du Brief (dans le numérique : automatiquement quand il fait passer tout le monde au cycle suivant, la même carte pour toutes les équipes). Dans la démo, le clic sur la pioche reste ouvert pour le banc d'essai ; avec le moteur de règles, il sera réservé à l'animateur.

| # | Étape | Terminé quand… | Fait |
|---|---|---|---|
| 1 | **Le plateau statique, joli** : soleil, 6 stations, files, satellites, planètes extérieures, tableau de bord, deux thèmes | On l'ouvre en double-cliquant et on a envie de jouer dessus | ☑ 26 nov. 2026 |
| 2 | **Les briques animées** : *(fait le 27 nov. : les pioches virtuelles Événement, Feedback et Test, la carte qui vole, se retourne et part à sa place, la carte Test cachée sous un ticket qu'on retourne d'un clic ; pioches en colonne à droite ; un schéma par carte Feedback ; les trois zones des fonctionnalités, Idées → Backlog → couloir du cycle, avec les clics « choisir », « lancer » et « trier un feedback », qui fait apparaître les idées de gamers ; tickets compacts avec une loupe au survol)* ; faire voler une pastille Heure (CP, D, P) du pilotage jusqu'à la station où l'on agit, en laissant sa place vide au pilotage ; illuminer une station, faire avancer un ticket, remplir un effort, animer PIX et SCAN, retourner une carte Test, faire grossir une file. *(Fait le 27 nov. : `js/animations.js` (les 6 briques : jeton Heure qui vole et revient, comète sur l'orbite et station qui s'allume, ticket qui glisse dans le couloir, effort qui se remplit, PIX qui envoie des `</>` et SCAN qui balaie le ticket, file qui grossit, sature et déborde) ; `js/banc.js` (le banc d'essai, un bouton par animation, et les actions qu'appellera le script : une heure puis un effort, SCAN qui teste sans voir les Pas fun…))* | Chaque animation se déclenche par un bouton de test et elle est belle | ☑ 27 nov. 2026 |
| 3 | **Le lecteur et le script** des 2 cycles, avec la barre de lecture | La démo se joue de bout en bout en 2 à 3 minutes, et on peut la mettre en pause, avancer pas à pas, recommencer | ☐ *(fait le 27 nov., à valider : `js/script-demo.js` (l'état de départ et les 75 étapes des 2 boucles), `js/lecteur.js` (le lecteur et la barre de lecture : lecture/pause, aussi à la barre d'espace, pas à pas, ×1 ou ×2, recommencer, barre d'avancement) ; environ 2 minutes à ×1. La démo s'ouvre au début du cycle 0 ; le banc d'essai reste disponible avec `index.html?etat=vitrine` ou `?banc=1`. **Script v2 codé le 27 nov.** (règles 0.22) : `js/aiguillage.js` (le panneau de décision des deux aiguillages, une ligne par ticket, les choix impossibles grisés avec leur raison) et leurs repères sur l'orbite ; les 4 jetons Heure égaux (2 jetons volent pour un effort humain) ; le badge de ce qu'attend un ticket (`</>` PIX, la lettre du responsable, loupe = vérification) ; le panneau des trois vérifications près du Test, la loupe de la code review et la manette du playtest ; la petite boucle (flèche rouge, l'effort fautif se vide et se refait en ambre) ; le ticket correctif à talon rouge et la marque « bug signalé » dans les fonctionnalités live ; K6 explique chaque geste la première fois. Environ 4 min à ×1.)* |
| 4 | **La couche de gamification** : compteur de gamers, étoiles qui volent, note, score, célébration du MVP, anneaux de boucle, sons | En la regardant, on a envie de voir la boucle suivante | ☐ |
| 5 | **Les retouches après les premiers regards** | Les points relevés au test (section 7) sont corrigés | ☐ |

**Estimation :** 4 à 5 sessions de 2 à 3 heures, soit 10 à 15 heures : la période libre de début décembre.

## 7. Comment on saura que ça marche (le test)

Montrer la démo à 3 ou 4 personnes (proches, puis un enseignant si possible), **sans rien expliquer avant**. Après une première lecture, leur demander :
1. « Qu'est-ce qui s'est passé ? » Est-ce qu'ils racontent le cycle, les agents, les tests, les gamers ?
2. « Où regardiez-vous ? » Est-ce qu'il y avait trop de choses à la fois ?
3. « Quel moment vous a plu le plus ? » (MVP, révélation de la carte Test, gamers qui montent…)
4. « Vous auriez envie de jouer ? » Sur une échelle de 1 à 5.

**C'est réussi si** au moins 3 personnes sur 4 racontent le flux sans aide et notent l'envie de jouer à 4 ou plus. Sinon, on corrige la démo avant d'écrire une seule règle.

**Après la démo :** si elle convainc, on construit le moteur de règles (GDD section 0, mêmes calculs que `prototype-papier/outil/simuler.py`) qui pilotera les mêmes animations, puis on y branche les builds SpacePlan.

## 8. Le prompt de départ pour Claude Code

> Lis `CLAUDE.md`, puis `docs/jeu/spec-prototype-plateau.md`, `docs/jeu/direction-artistique.md` et le Whiteboard `docs/whiteboard/plateau-orbite.json`. Nous faisons l'étape 1 de la spécification : le plateau statique et joli, sans règles. Explique-moi ton plan en quelques lignes avant de coder, puis propose-moi de tester dans le navigateur.
