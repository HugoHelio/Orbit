# Les builds de SpacePlan, fonctionnalité par fonctionnalité

*Inventaire du 26 novembre 2026, fait dans le dossier HLC (`public/SpacePlan/` pour les pages, `public/js/SpacePlan/` pour le code JavaScript). HLCv2.0 a exactement la même arborescence. Les dossiers HLC sont en lecture seule : rien n'a été copié ni modifié. But : savoir quelle version jouable de SpacePlan montrer à chaque release d'Orbit : Studio (GDD, section 12).*

## Ce qu'on a trouvé

Dans SpacePlan, chaque mission « Code », « Dev » ou « Art » contient un **mini-jeu jouable** : le shoot'em up de l'équipe, au stade où il en est, avec la fonctionnalité que l'on vient d'ajouter. Le joueur la teste dans une boîte de réglage (*Tuning box*, *Test box* ou *Log box*), puis valide. Chaque build porte un numéro de version, de 0.11 à 0.4, et un kanban qui nomme les tâches terminées.

Il y a aussi **quatre démos complètes** : Proto, PoC (« FP »), Alpha et Beta.

**Les noms dans Orbit (29 nov. 2026) :** les quatre bases s'appellent **MVP, Mise à jour, Alpha et Beta**. Dans SpacePlan, le « Proto » est la plus petite version jouable et le « PoC » vient après : c'est l'inverse de l'usage (une *proof of concept* est plus petite qu'un MVP, et ne se publie pas). Orbit appelle donc **MVP** la base des 5 *Must*, publiée à la fin du cycle 1, et **Mise à jour** la base suivante (F11, F15, F17), comme la première mise à jour du cycle 2. Les noms des dossiers d'origine (`SP-C14-Proto-…`, `SP-PP25-PoC-…`) ne changent pas.

## Les builds, dans l'ordre

| Build (dossier) | Version | Ce qui est ajouté (tâches du kanban) | Fonctionnalités d'Orbit |
|---|---|---|---|
| **Conception** | | | |
| SP-C11-Proto-MakingArt1 | — | Premiers dessins du vaisseau et de l'alien | (F20) |
| SP-C12-CodingBugsGame | — | Apparition, contrôles du vaisseau, mouvement des aliens, collisions, début et fin de partie, missiles (mini-jeu de bugs, pas le jeu lui-même) | F02, F07, F09, F13 |
| SP-C13-Proto-MakingArt2 | — | Boîtes de collision, système de missiles. Pas le temps de faire les explosions | F06 |
| SP-C14-Proto-SpacePlan-Playtest | — | **Prototype** joué par les testeurs | F02, F06, F07, F09, F13 : **le MVP** |
| SP-4-ProtoDemo | — | Démo du prototype | MVP |
| **Pré-production (PoC, « FP »)** | | | |
| SP-PP21-CodingBugsGame | — | Grille jusqu'aux bords, cadence de tir, apparition, contrôles, grille qui tire, collision des missiles | F11 (+ MVP) |
| SP-PP22-PoC-MakingContent | — | Dessin du vaisseau et de l'alien | (F20) |
| SP-PP23-PoC-MakingContent2 | — | Boîte de collision plus petite pour le vaisseau, plus grande pour les aliens | F06 (réglage) |
| SP-PP24-PoC-MakingContent3-Explosions | — | **Types de missiles, explosions** (réglages : taille, particules, vitesse, fondu) | F15, F17 |
| SP-PP25-PoC-SpacePlan-Playtest | — | PoC joué par les testeurs | MVP + F11, F15, F17 |
| SP-6-PoCDemo | — | Démo du PoC | idem |
| **Production (Alpha)** | | | |
| SP-PR4-Code | 0.11 | 7. La grille descend ; 11. Collision alien / vaisseau | F10, F05 |
| SP-PR5-Code | 0.12 | 13. Score ; 5. Écran de défaite et redémarrage ; 6. Fond étoilé défilant (étoiles) | F14, F13, F18 |
| SP-PR6-Dev | 0.13 | 12. Nouvelles vagues d'aliens ; 14. Conditions et écran de victoire | F12, F16 |
| SP-PR7-Dev | 0.14 | 15. Trois types de vaisseaux ; 18. Puissance de feu | F01, F04 |
| SP-PR9-Dev | 0.15 | 17. Boucliers ; 19. Visuels des vaisseaux | F03, (F20) |
| SP-PR10-Dev | 0.16 | Données des joueurs (journal : vaisseau, boucliers, grilles détruites) | — (analytics) |
| SP-PR13-Alpha-Playtest | — | **Alpha** jouée par les 16 testeurs | toutes sauf F08, F19, F20 |
| SP-7-AlphaDemo | — | Démo de l'Alpha | idem |
| **Closing (Beta)** | | | |
| SP-CL3-Code | 0.30 | Vitesse et tirs des aliens qui augmentent après quelques vagues ; taille des grilles | F08 |
| SP-CL4-Code | 0.31 | Rythme entre deux vagues ; puissance de feu et boucliers par vaisseau | F08 |
| SP-CL5-Art | 0.32 | Étoiles plus rapides, finition des vaisseaux, icône du bouclier | (F18, F20) |
| SP-CL6-Art | 0.33 | 19. Visuels des aliens ; 20. SpaceTron ; 21. Contexte et ton dans l'interface | F19, F20 |
| SP-CL7-Tests | 0.35 | Plan de test | — |
| SP-CL9-Dev | 0.4 | Réglage final de la difficulté (11e vague, plus d'aliens pour les vaisseaux à 2 canons) | F08 |
| SP-3-BetaDemo | — | **Beta** complète | les 20 |

## Où chaque fonctionnalité d'Orbit apparaît

| Id | Fonctionnalité | Première build jouable |
|---|---|---|
| F01 | 3 types de vaisseaux | PR7 (0.14) |
| F02 | Affichage du vaisseau | Proto (C14) |
| F03 | Boucliers | PR9 (0.15) |
| F04 | Alien bonus : puissance de feu (« 3 puissances de feu » dans SpacePlan) | PR7 (0.14) |
| F05 | Collision alien / vaisseau | PR4 (0.11) |
| F06 | Collision missile / alien ou vaisseau | Proto (C13, C14) |
| F07 | Contrôles du vaisseau | Proto (C14) |
| F08 | Difficulté | CL3 à CL9 (0.30 à 0.4) |
| F09 | Grille d'aliens | Proto (C14) |
| F10 | Grille qui descend | PR4 (0.11) |
| F11 *(un correctif de F09 depuis la GDD 0.76)* | Grille jusqu'aux bords | PoC (PP21) |
| F12 | Nouvelles vagues | PR6 (0.13) |
| F13 | Game over : on peut perdre, on peut gagner (ex-« Défaite et redémarrage » ; GDD 0.84 : sans F12 ni F16, la grille vidée, c'est « Gagné ! Game over. ») | Proto (C14), écran complet en PR5 (0.12) |
| F14 | Score | PR5 (0.12) |
| F15 | Types de missiles | PoC (PP24) |
| F16 | Victoire et récompense | PR6 (0.13) |
| F17 | Explosions | PoC (PP24) |
| F18 | Fond étoilé défilant | PR5 (0.12) |
| F19 | Intro : SpaceTron, le boss alien | CL6 (0.33) |
| F20 | Combat de boss contre SpaceTron | **Aucune** dans SpacePlan : codée dans `star-squadron.js` (GDD 1.12) |
| F22 *(pas prévue, GDD 0.86)* | Bouton pause | **Aucune** dans SpacePlan : version simple codée dans `star-squadron.js` (P ; en Pas fun, l'image se fige sans un mot) |
| F23 *(pas prévue, GDD 0.86)* | Effets sonores | **Aucune** dans SpacePlan : sons synthétisés dans `star-squadron.js` (en Pas fun, le même bip strident pour tout ; muets si le son d'Orbit est coupé) |
| F24 *(pas prévue, GDD 0.86)* | Missiles contre missiles | **Aucune** dans SpacePlan : codée dans `star-squadron.js` (en Pas fun, il faut viser au pixel près) |

**19 des 20 fonctionnalités d'Orbit ont une build où elles apparaissent.** *Correction du 7 déc. 2026 (GDD 0.39), après vérification dans les sources de SpacePlan : l'ancienne F20 « Visuels, univers et ton » n'a **pas** été livrée en CL6. La tâche « 21. Context & tone in UI » y a été **annulée** (« We will not do more for 'Tone and Context' »). Elle est supprimée d'Orbit. Le numéro F20 passe au combat de boss contre SpaceTron, réclamé par les playtesteurs après l'Alpha mais coupé dans SpacePlan (« We already cut this feature ») : il n'existe dans aucune build. En attendant qu'on le code, une équipe qui le publie gagne ses étoiles sans le voir dans la build.*

## Inventaire des combinaisons par chapitre (26 nov. 2026, soir)

*Remplace l'idée d'une seule build Beta à 20 interrupteurs : les builds ne sont pas une seule base de code. Ce travail passe **après le prototype du plateau** (`docs/jeu/spec-prototype-plateau.md`), en S2 et S3.*

### Comment les builds sont vraiment construites (lecture du code de HLC)

- **Entre les chapitres, le code change vraiment.** MVP (38 Ko), Mise à jour (42 Ko) et Alpha (56 à 96 Ko) n'ont pas la même structure : la grille du MVP fait 3 ou 4 colonnes d'aliens de 92 px sur 1 rang, celle de l'Alpha 8 à 11 colonnes de 60 px sur 4 à 6 rangs. Entre PP25 et PR4, environ 2 500 lignes diffèrent. On ne peut donc pas tirer le MVP d'une build Alpha en coupant des interrupteurs : il faut **garder une base par chapitre**.
- **À l'intérieur de la Production, c'est l'inverse.** PR4 contient déjà le code des vaisseaux, des boucliers, des vagues et du score, mais **désactivé à la main** : blocs en commentaire (« adding stars as particles to the background - in prod », vagues multiples), valeurs neutres (`SHIELD = 0`, `selectedShipType = 0`, intervalle de vague à 8 000 000 pour qu'aucune nouvelle grille n'arrive), affichage du score masqué (`display: none`). Chaque fonctionnalité de ce chapitre est donc déjà un « interrupteur fait à la main ». Les transformer en vrais interrupteurs est simple.
- **Les boîtes de réglage existantes (ON/OFF, x1/x4) ne sont pas des interrupteurs de fonctionnalité** : ce sont les choix de l'exercice SpacePlan (trouver le bon réglage pour valider). On ne les réutilise pas telles quelles.
- **Les fonctionnalités de la Mise à jour sont faciles à isoler** dans PP25 et dans l'Alpha : F15 = la couleur des missiles (jaune pour le joueur, orange pour les aliens), F17 = les appels à `createParticles`, F11 = le recalcul de la largeur de la grille quand une colonne meurt.

### Les chapitres et leurs fonctionnalités

| Chapitre | Base de code (dans HLC) | Fonctionnalités du chapitre | Nombre |
|---|---|---|---|
| 1. Conception | MVP (`SP-C14` / `SP-4-ProtoDemo`) | F02, F06, F07, F09, F13 (les 5 *Must*, le MVP) | 5 |
| 2. Pré-production | Mise à jour (`SP-PP25` / `SP-6-PoCDemo`) | F11, F15, F17 | 3 |
| 3. Production | Alpha (`SP-PR13` / `SP-7-AlphaDemo`) | F10, F05, F14, F18, F12, F16, F01, F04, F03 (+ écran complet de F13) | 9 |
| 4. Closing | Beta (`SP-CL9` 0.4 / `SP-3-BetaDemo`) | F08, F19, F20 | 3 |

### Les dépendances logiques (gérées dans le code, pas dans les règles)

| Fonctionnalité | Dépend de | Pourquoi |
|---|---|---|
| F05 Collision alien / vaisseau | F10 Grille qui descend | Sans descente, les aliens ne touchent jamais le vaisseau |
| F04 (dans SpacePlan) | F01 3 types de vaisseaux | Dans le code de SpacePlan, le nombre de canons dépend du type de vaisseau ; plus dans Orbit (GDD 0.65) |
| F08 Difficulté | F12 Nouvelles vagues | La difficulté monte de vague en vague |
| Tout le reste | les 5 *Must* | Règle du MVP |

Une fonctionnalité publiée dont la dépendance manque **compte au score mais ne se voit pas** dans le jeu.

### Combien de combinaisons, et lesquelles existent déjà

| Base | Interrupteurs | Combinaisons possibles | Déjà couvertes par une build existante | Solution |
|---|---|---|---|---|
| **Aucune** | — | MVP incomplet | — | **Pas de build à montrer** : c'est la règle du jeu (0 gamer) |
| **MVP** | 0 | 1 (MVP seul) | 1 : C14 / ProtoDemo | Garder tel quel |
| **Mise à jour** | 3 (F11, F15, F17) | 7 | 2 : PP21 (F11) et PP25 (les 3) | 3 interrupteurs dans PP25 |
| **Alpha** | 9 du chapitre + 3 de la Mise à jour = 12 | environ 2 300 (après dépendances) | 6 : PR4, PR5, PR6, PR7, PR9, PR13 | 12 interrupteurs dans PR13 : impossible en builds séparées, naturel en interrupteurs |
| **Beta** | 3 de plus (F08, F19, F20) | 8 sur une Alpha complète | 5 : CL3, CL4, CL6, CL9, BetaDemo | Optionnel pour le pilote |

### Quelle base montrer à une release (la règle de la page de lancement)

1. Les 5 *Must* ne sont pas tous publiés sans bug → **pas de build** (« votre jeu n'est pas encore jouable »).
2. Seulement les 5 *Must* → **MVP**.
3. Au moins une fonctionnalité de la Mise à jour, aucune au-delà → **Mise à jour**, avec ses 3 interrupteurs.
4. Au moins une fonctionnalité de Production → **Alpha**, avec ses 12 interrupteurs (ceux de la Mise à jour compris : une équipe peut faire le score sans les explosions).
5. Au moins une fonctionnalité de Closing → **Beta** si sa base à interrupteurs existe ; sinon on reste sur l'Alpha, et F08, F19, F20 ne se voient pas encore.

**Aucune équipe n'est bloquée par l'ordre** : le seul cas sans build est le MVP incomplet. Les interrupteurs sont passés dans l'adresse de la build, par exemple `index.html?f=F15,F17`.

### Faisabilité et effort (à confirmer avec Claude Code)

| Travail | Effort estimé | Sprint |
|---|---|---|
| Mise à jour : copier PP25, 3 interrupteurs lus dans l'adresse | une demi-journée | S2 (à faire en premier : valide la méthode) |
| MVP : copier C14, retirer la boîte de réglage | 1 à 2 h | S2 |
| README de `game/spaceplan-builds/` : le tableau « cartes publiées → build » ci-dessus | 1 h | S2 |
| Page de lancement, branchée sur le bouton « Jouer à votre jeu » du plateau | une demi-journée | S2 |
| Alpha : partir de PR13, remplacer les blocs commentés et valeurs neutres par 12 interrupteurs, en s'aidant des différences PR4 → PR13 | 1 à 2 jours | S3 |
| Beta : partir de CL9 (0.4), 15 interrupteurs | 1 à 2 jours | Après le pilote |

**Bonus possible (plus tard) :** un interrupteur « bug » par fonctionnalité (les builds « CodingBugsGame » contiennent déjà des bugs volontaires, par exemple l'explosion désactivée « bug introduced intentionnaly » dans PR4), pour jouer une fonctionnalité publiée avec une carte Bug.

## Ce que ça change pour Orbit : Studio

1. **Le MVP existe déjà : c'est la base MVP (C14 / ProtoDemo).** À la première release qui atteint le MVP, l'équipe joue à la build MVP de SpacePlan. Très fort pédagogiquement : « voilà votre jeu ».
2. **Les builds sont linéaires, les équipes d'Orbit ne le sont pas.** D'où une base par chapitre avec des interrupteurs (ci-dessus).
3. **Pour le prototype papier**, pas besoin de code : l'animateur montre la démo la plus proche (MVP, Mise à jour, Alpha ou Beta) selon la règle « quelle base montrer ».

## La build du jeu, selon les choix de l'équipe (11 déc. 2026)

*Les tailles (12 déc. 2026, GDD 0.61), les mêmes dans toutes les builds : écran de 680 × 600, vaisseau 48 × 45, aliens de 54 de diamètre tous les 69 pixels, grille de 5 × 3 au départ. Avec F08 (GDD 0.68) : aliens de 46 tous les 59 pixels, grille de 5 × 4. La grille avance de 2,7 pixels par image (3 avant le 13 déc. 2026). Le prototype de SpacePlan avait un vaisseau de 64 × 60 et des aliens de 72 ; sa 2e build, des aliens de 40 en grille de 7 × 4, sur un écran de 882 × 600. Pendant le compte à rebours (3, 2, 1), on peut se déplacer, mais pas tirer.*

Dans le jeu (`game/plateau/jeu.html`), la build jouable n'est plus une build fixe : à chaque Review, elle contient **les fonctionnalités que l'équipe a publiées**, et chacune joue **son Pas fun** s'il est parti avec elle. Le moteur commun (`game/spaceplan-builds/star-squadron.js`) reçoit la liste dans l'adresse de la page du MVP : `1-mvp/index.html?f=F03,F12&pasfun=F12`.

Les fonctionnalités qu'une équipe peut publier au cycle 2, et ce qu'elles font dans la build :

| Id | Fonctionnalité | Fun | Pas fun (la phrase de sa carte) |
|---|---|---|---|
| F01 | 3 types de vaisseaux | Choix avant la partie. Plus un vaisseau est facile à toucher, plus il est solide : Éclaireur (petit, rapide, 1 bouclier), Chasseur (2 boucliers), Croiseur (gros, lent, 3 boucliers). Tous ont 1 canon (GDD 0.65). Sans F03, pas de boucliers : le Croiseur n'a aucun atout, et la carte FB08 les réclame | Les trois se pilotent exactement pareil |
| F03 | Boucliers (vies) | Des écus bleus, en haut à gauche (en Pas fun, marqués d'un S qu'on lit 5 : l'icône dont parle la carte FB14 ; corrigé, sans lettre) : 2, ou ceux du vaisseau choisi avec F01 (1, 2 ou 3). Chacun arrête un tir ; sans bouclier, le tir suivant est le dernier. Touché, le vaisseau clignote et l'écu perdu reste en filigrane | Le bon nombre, mais marqués d'un S qu'on lit 5 |
| F04 | Alien bonus : puissance de feu | Un alien doré au milieu de chaque grille ; touché, il donne 2 canons pendant 8 secondes à n'importe quel vaisseau, avec une jauge qui se vide. Retour 126 : deux petits canons en pixel art au bout des ailes (métal, bague dorée, bouche qui brille), qui sortent de la coque, crachent un éclair à chaque tir et clignotent quand le bonus finit ; le même dessin sur tous les vaisseaux (`canons.js`, essai : `essai-canons.html`) | L'alien doré est minuscule : on le rate presque à chaque fois |
| F05 | Collision alien / vaisseau | Un alien qui touche le vaisseau le détruit | Le choc envoie le vaisseau à l'autre bout de l'écran |
| F08 | Réglage de la difficulté | Dès la première grille, des aliens 15 % plus petits et un rang de plus (20 au lieu de 15, GDD 0.68) ; puis ils vont plus vite et tirent plus souvent, vague après vague et avec le temps ; sans la grille qui descend (F10 et F05), leurs tirs montent plus vite, et deux aliens tirent à la fois dès le niveau 3 (GDD 0.90) | La grille du MVP, ils tirent moins, et ça ne monte jamais |
| F10 | Grille qui descend | Un cran à chaque bord | La grille traverse l'écran trois fois plus lentement : elle ne descend presque jamais |
| FB05 | Le correctif de la grille (F09 ; l'ancienne F11, GDD 0.76), passé par `index.html?regle=FB05` | La grille va jusqu'aux bords quand un côté est vidé | — |
| F12 | Nouvelles vagues | Une grille vidée, et la vague suivante arrive, plus grande (jusqu'à la 5e), sans fin | Dix secondes de vide entre deux vagues |
| F14 | Système de score | Score en haut à droite ; les aliens du haut rapportent plus, « +30 » s'envole | Un score minuscule et gris, et les points ne s'envolent pas |
| F15 | Types de missiles | Les missiles des aliens deviennent un trait vert | Presque la même couleur que les nôtres |
| F16 | Victoire et récompense | Après la 7e vague : « Vous avez sauvé la Terre ! », la Terre en pixel art de SpacePlan (`PlanetSaved.png`), étoiles et confettis pendant 5 secondes, puis la partie continue. Quand on perd : le score (F14), la vague atteinte (F12) et le record à battre. Sans F12, la victoire dès la grille vidée, et la partie s'arrête | La même fête, toute grise |
| F17 | Explosions | 16 éclats qui jaillissent | 10 éclats tout pareils aux tirs des aliens, qui tombent comme eux (la démo) |
| F18 | Fond étoilé défilant | Étoiles qui descendent lentement | Elles filent et scintillent |
| F19 | Intro : SpaceTron | Le portrait fuchsia de SpaceTron (celui de SpacePlan) et une phrase, au début de chaque partie ; elle attend Espace ou un clic | Trois paragraphes, 20 s, impossible à passer |
| F20 | Combat de boss contre SpaceTron (GDD 1.12) | SpaceTron (le portrait de l'intro, 220 pixels de large) est la vague 7, 14, 21… avec F12 ; sans vagues, il vient quand la grille est vidée. « SpaceTron arrive ! », une barre de vie fine tout en haut, 32 coups pour l'abattre ; il tire ses missiles roses deux par deux, tout droit, de ses deux côtés (retour 135 ; `?bossTir=oblique` : ils se referment sur le vaisseau, le premier réglage ; `?bossTir=alterne` : une salve sur deux, un seul missile au milieu) ; à mi-vie, il enrage (plus vite, plus souvent) ; au dernier quart, trois missiles à la fois, ceux des côtés au bout de ses ailes (retours 137 et 138). Il explose en plusieurs fois ; avec F16, la Terre est sauvée à chaque fois. Réglages : `BOSS` dans `star-squadron.js`, ou `?boss=largeur,vie,cadence,tir,ecart` (l'écart des missiles des côtés quand il en tire trois, en largeur de SpaceTron) ; `?vague=7` pour l'affronter tout de suite | Il se bat comme un alien ordinaire : là d'un coup, sans barre ni rage, un seul tir droit, il disparaît sans éclat |

**Les bugs mineurs publiés (retour 140, GDD 1.16)** : `&mineur=F07,F14` (Must compris). Chacun se joue comme le dit la phrase de sa carte (`carte.phrase.mineur.Fxx`), assez souvent pour se voir en moins d'une minute, sans gâcher la partie ; un crash de la même fonctionnalité passe avant. Le panneau n'écrit « Publiée avec un bug mineur » que si l'équipe le connaissait (`&mineurConnu=`) : vérifié et publié quand même, ou signalé depuis par une carte Feedback. Les autres, l'équipe les découvre en jouant, comme ses gamers. F01 une fois sur deux, un autre vaisseau que celui choisi ; F02 un clignotement toutes les 5 s ; F03 une fois sur deux, le compteur de boucliers ne baisse pas ; F04 une fois sur deux, le deuxième canon ne tire pas ; F05 un alien sur deux traverse le vaisseau ; F06 un alien sur trois demande deux tirs ; F07 le vaisseau glisse quand on lâche la touche ; F08 une montée de difficulté sur deux, avec le temps, est perdue ; F09 un alien décalé dans chaque grille ; F10 trois fois sur dix, deux rangs d'un coup ; F12 quand il reste deux aliens, la vague suivante arrive (6 fois sur 10), et les deux aliens sont poussés vers le bas ; F13 le message de game over disparaît et revient ; F14 toutes les 20 s, le score affiché se fige 4 s puis repart faux (le bilan donne le vrai) ; F15 trois missiles d'aliens sur dix ont notre couleur ; F16 l'écran de victoire disparaît et revient ; F17 un alien touché sur deux reste une seconde avant d'exploser ; F18 le fond saute toutes les 8 s ; F19 le texte de l'intro sort de l'écran ; F20 4 fois sur 10, au bord, SpaceTron reste coincé 3 s ; F21 toutes les 5 s, un alien change de forme ; F22 après une pause, le vaisseau part 2/3 de seconde à gauche ; F23 le son de l'explosion arrive une seconde trop tard ; F24 4 fois sur 10, le missile détruit disparaît mais touche encore.

**Le banc des bugs mineurs** (`tests/banc-mineurs.html?n=4&f=F07,F14`, sans `f` : tous sauf F22, que le robot ne peut pas tester : il ne fait jamais de pause). Mesures du 21 déc. 2026 : les 22 bugs testés se montrent, sans jamais faire planter le jeu ; 19 dès la première série (4 parties chacun), F03 dans 4 parties sur 6 (avec les vagues, le robot qui n'esquive pas), F05 dans 2 sur 6 (il faut qu'un alien descende jusqu'au vaisseau : avec F03, F08, F10, F12 et le bon robot).

**Les Pas fun des Must (GDD 0.97, retour 113)** : `&pasfun=F02,F06,F07,F09,F13` marche aussi pour les Must, comme le dit la phrase de leur carte. F02 : le vaisseau est minuscule (45 %), on le perd de vue. F06 : les tirs des aliens filent 2,6 fois plus vite, impossibles à éviter. F07 : le vaisseau est lent et lourd (40 % de sa vitesse). F09 : la grille bouge à peine (30 % de sa vitesse) et tire trois fois moins souvent. F13 : le game over tombe d'un coup, sans explosion ni son : on ne voit pas ce qui nous a eus.

**Les bugs bloquants publiés (GDD 0.87)** : `&crash=F17` (Must compris). La fonctionnalité plante comme le dit la phrase de sa carte (`carte.phrase.bloquant.Fxx`) : l'image se fige, puis « Le jeu a planté ! », la phrase, la fonctionnalité en cause et « Rejouer ». F01 au choix du 3e vaisseau ; F02 écran vide (ni vaisseau ni aliens), 3 s ; F03 au premier bouclier perdu ; F04 à l'alien doré touché ; F05 quand un alien touche le vaisseau ; F06 au premier alien touché ; F07 les commandes meurent après 5 s, l'écran du crash 4 s plus tard ; F08 quand la difficulté monte d'un cran (25 s ou la vague 2) ; F09 aucun alien, 5 s ; F10 quand la grille arrive en bas ; F12 au début de la vague 2 ; F13 quand le vaisseau est détruit ; F14 quand le score dépasse 200 ; F15 au 4e tir en moins d'une seconde ; F16 à la victoire ; F17 quand deux aliens explosent en même temps ; F18 ralentit après 30 s, se fige vers une minute ; F19 à la fin de l'intro ; F21 quand un nouveau type d'alien apparaît (sans vagues, dès la première grille) ; F22 en reprenant après une pause ; F23 au premier son, même son coupé ; F24 quand deux missiles se croisent. Éteinte (Off), elle ne plante pas. Vérifié par un robot joueur (26 cas, 17 déc. 2026).

**Le tir continu (GDD 0.66) :** un défaut voulu du MVP. Quand le correctif de FB03 est publié (`&regle=FB03` dans l'adresse), un missile par appui : il faut relâcher Espace pour tirer à nouveau, comme dans SpacePlan (`keys.space.pressed`, dès PP25).

**Les zones de collision (GDD 1.0) :** un autre défaut voulu du MVP. `&regle=FB01` : un tir d'alien ne touche que le cœur du vaisseau ; `&regle=FB02` : notre tir touche l'alien dès son bord, avec 5 pixels de marge. Les deux arrivent ensemble si PIX a codé F06 avec sa fiche de specs, ou une par une avec le correctif de leur carte Feedback. **Le jeu devient plus facile :** avec F12, le robot « moyen » atteint en moyenne la vague 3,1 au lieu de 1,4 (environ 20 parties par cas, un ordre de grandeur) ; à surveiller en jouant.

**Les vagues infinies (GDD 0.70) :** F08 ajoute un niveau à chaque vague et toutes les 25 secondes. À chaque niveau : la grille gagne 0,2 pixel par image (6 au plus ; au-delà, elle tremble sur place et devient facile), les tirs 0,15 (9 au plus), et les aliens tirent 5 images plus tôt. Réglages : `MONTEE` et `VAGUE_VICTOIRE`, dans `star-squadron.js`. Mesuré avec un robot joueur (24 parties par cas), avec F12 et F16 ; part des parties qui passent la 7e vague :

| Avec | Robot moyen | Très bon robot | Très bon robot : vague médiane, durée |
|---|---|---|---|
| Rien d'autre | 0 % | 50 % | 10e, 2 min |
| F03 (boucliers) | 13 % | 100 % | 23e, 5 min |
| F08 | 0 % | 42 % | 6e, 1 min 20 |
| F03, F08 | 4 % | 83 % | 12e, 2 min 45 |
| F03, F05, F08, F10 | 0 % | 92 % | 10e, 2 min |

Le robot moyen s'arrête vers la 5e vague avec les boucliers.

**F08 sans la descente (GDD 0.90) :** sans F10 et F05 (ou F10 en Pas fun), rien ne menace le vaisseau que les tirs. F08 règle alors la difficulté sur les tirs : vitesse +0,25 par niveau (10 au plus), 8 images plus tôt à chaque niveau (10 au plus court), et deux aliens tirent à la fois dès le niveau 3. Réglages : `MONTEE_TIRS`, dans `star-squadron.js`.

**Le banc d'essai** (`tests/banc-difficulte.html?n=24&robot=bon&f=F08,F03|F08,F03,F05,F10`) : le pilote automatique de la streameuse joue chaque combinaison (avec F12, F14, F16 et le correctif FB03), 40 fois plus vite, et donne la vague atteinte. Robot « moyen » : il vise et tire ; « bon » : il esquive aussi les tirs (il ne prévoit pas la descente). Il s'ouvre dans Chrome ; 24 parties par combinaison prennent quelques minutes. Mesures du 17 déc. 2026, robot bon, vague médiane (où il perd) :

| Avec F08 et | Avec la descente (F05, F10) | Sans, avant la 0.90 | Sans, depuis la 0.90 |
|---|---|---|---|
| Rien d'autre | 2e | 4e | 4e |
| F03 (boucliers) | 4e | 7e | 5e |
| F03, F04 (double canon) | 5e | 9e | 6e |
| F03, F04, F24 | — | 9e | 6e |

Sans F08, avec F03 et F04 : la 14e, et 1 partie sur 3 au-delà de la 15e (le jeu sans F08 ne change pas). Un bon joueur va plus loin que ce robot ; ce qui compte, c'est l'écart entre les combinaisons. Le record est gardé dans le navigateur (`orbit.build.records`) ; une nouvelle partie d'Orbit l'efface.

**Le banc d'essai du boss** (`tests/banc-boss.html?n=16&robot=bon&f=|F03|F08&reglages=220,25,90,4|180,25,75,4&vague=7`, GDD 1.12) : le même pilote automatique affronte SpaceTron dès la vague 7 (avec F12, F14, F16, F20 et le correctif FB03), 40 fois plus vite. Un réglage : largeur, vie (les coups qu'il faut), écart entre deux paires de missiles (en images, 60 par seconde), vitesse des missiles. Mesures du 21 déc. 2026, 16 combats par ligne ; part des combats gagnés et durée médiane :

| Réglage | Bon robot, sans boucliers | Bon robot, F08 | Robot moyen, F03 | Robot moyen, F03 et F08 | Robot moyen, sans boucliers |
|---|---|---|---|---|---|
| 180, 25, 75, 4 (le premier essai) | 31 %, 39 s | 13 % | 50 % | 50 % | 0 % |
| **220, 25, 90, 4 (retenu)** | 94 %, 29 s | 100 %, 29 s | 100 %, 33 s (1 bouclier perdu) | 100 % (2 perdus) | 0 à 13 % |
| 220, 20, 90, 3,5 | 100 %, 26 s | 94 % | 100 %, 23 s | 100 % | — |
| 260, 20, 90, 3,5 | 100 %, 22 s | 100 % | 100 %, 20 s | 100 % | — |

**Retour 135 (21 déc. 2026) : 30 coups, et des tirs tout droit.** L'utilisateur a trouvé le combat un peu facile, et les deux missiles qui se rejoignent ne faisaient qu'une menace. Mesures avec 30 coups (220, 30, 90, 4), 16 combats par ligne, relancées une fois :

| Tirs | Bon robot, sans boucliers | Bon robot, F08 | Robot moyen, F03 |
|---|---|---|---|
| Obliques (qui se referment) | 0 à 19 % (il meurt presque toujours à 1 coup de la fin : un défaut du robot, pas un vrai résultat) | 100 %, 38 s | 94 %, 33 s |
| **Verticaux (retenus)** | 94 %, 41 s | 100 %, 41 s | 0 à 6 % (il le suit, et passe sous les missiles tirés juste avant) |
| Alternés (une paire, puis un au milieu) | 94 %, 41 s | 94 %, 41 s | 0 à 6 % |

Avec des tirs tout droit, qui esquive gagne presque toujours ; qui se contente de suivre SpaceTron perd, même avec ses boucliers. L'alternance n'apporte rien de plus : on garde le plus simple.

**Retour 137 (21 déc. 2026) : 32 coups, trois missiles en rage.** Trois colonnes espacées de 66 pixels (0,3 de sa largeur) : le bon robot meurt à mi-vie, 0 % de combats gagnés (à la vague 14 aussi). Missiles des côtés au bout des ailes en rage (0,45 de sa largeur, 99 pixels d'écart) : le bon robot gagne 94 % sans boucliers, 100 % avec, en 43 s ; à 0,5, pareil. Le robot moyen perd, même avec ses boucliers.

**Retour 138 (21 déc. 2026) : les trois missiles au dernier quart de sa vie**, la rage restant à mi-vie (trois missiles dès la mi-vie, en plus de la rage, c'était un peu dur en jouant). Au banc, le bon robot sans boucliers gagne 25 à 69 % des combats selon le passage (0 à 13 % avec F08), 100 % avec ses boucliers : à ce niveau de détail, le robot n'est plus fiable, c'est le jeu à la main qui tranche. Le robot moyen perd, même avec ses boucliers.

À la vague 14, avec F08 (ses missiles vont plus vite), le bon robot sans boucliers gagne 25 % des combats, et 100 % avec F03. Le robot moyen n'esquive jamais : sans boucliers, le premier missile le détruit, contre SpaceTron comme contre les vagues. Un joueur esquive : il se situe entre les deux robots.

**Les dessins, en trois étapes (13 déc. 2026, GDD 0.72 ; la 3e a deux niveaux depuis la 0.75) :** pour comparer, ouvrir `game/spaceplan-builds/essai-visuels.html`.

| | 1. Forme | 2. Design (Sam) | 3. Final (ARTY, `&art=vaisseaux:1:r,aliens:0` : la palette choisie, et `:r` si Sam l'a retouché, GDD 0.75, ou `:2` pour le deuxième choix d'ARTY, GDD 1.4) |
|---|---|---|---|
| Éclaireur | Triangle rouge | Avec F01 : `spaceship002`, cyan | `arty/vaisseau-p-eclaireur` |
| Chasseur | Triangle rouge | Avec F01 : `spaceship000`, rouge | `arty/vaisseau-p-chasseur` |
| Croiseur | Triangle rouge | Avec F01 : `spaceship001`, blanc | `arty/vaisseau-p-croiseur` |
| Aliens (classique, Impériaux, Golgoths) | Rond vert | Avec F21 : `invaderdesign-SP0x-shape0y` | `arty/alien-p-type-couleur` (p : le style a, b ou c) |

**Les trois styles d'ARTY (GDD 0.95)** : a « Sobre » (métal mat), b « Néon » (flashy, en dégradé), c « Arcade » (couleurs franches). **Le premier jet c est raté** (une aile en trop, deux nez, une coque qui glisse ; un alien de travers, une aile perdue, une patte en trop) ; retouché, il retrouve la bonne forme. Le jeu montre les trois dans un ordre tiré pour chaque partie. Les dessins sont écrits par `game/plateau/outils/arty-propositions.py` (à partir des dessins d'avant, recolorés ; le premier jet de l'Éclaireur a un cockpit).

**La direction artistique (GDD 0.96)** : ARTY dessine tout le jeu dans un même style, et l'adresse le dit trois fois : `&art=vaisseaux:1:r,aliens:1:r,decor:1:r`. **Le décor** (`arty/jet|retouche/decor-p.png`, 680 × 600, en pixel art) : un fond d'étoiles et de nébuleuse, fixe ; retouché, il gagne des étoiles en croix et une petite planète ; le jet raté de c a sa planète coupée en deux. Il se raccorde en haut et en bas : **avec F18, il défile** (lentement ; en Pas fun, très vite), et les étoiles de F18 passent devant. Le même décor habille le direct du festival, l'affiche et le diplôme.

**Le bouclier de F03 (GDD 0.96)** : en Pas fun, des boucliers marqués d'un S en pixels, anguleux, qu'on lit 5 (la carte FB14) ; corrigé, le bon nombre et un écu sans lettre, avec un reflet.

Les dessins d'ARTY sont dans `arty/jet/` (son premier jet, plus terne et sans détails), `arty/choix2/` (son deuxième choix, à mi-chemin, sans erreur) et `arty/retouche/` (reflets, ombres, yeux et cockpits allumés). L'image d'un vaisseau retouché est plus haute que large : le bas est la flamme de ses réacteurs, dessinée sous la coque, et elle vacille ; la boîte de collision ne change pas.

Dans les noms des fichiers, `shape00`, `01`, `02` sont le classique, les Impériaux, les Golgoths ; `SP00`, `01`, `02`, le vert, l'orange, le rose. Avec F21, un type par vague, et les couleurs tournent à partir de la 4e ; sans vagues, un type par rangée ; en Pas fun, ils sont tous verts. Sans F21, seulement le classique vert. L'alien bonus est le même dessin, en doré. Les aliens gardent la boîte de collision du MVP ; celle du vaisseau suit la hauteur de son dessin. `&vague=3` commence à la 3e vague, pour essayer.

**Les finitions (13 déc. 2026, GDD 0.74) :** `&fin=F07,F06`. F07 : le vaisseau s'incline dans les virages (le dessin seul : la boîte de collision ne bouge pas). F06 : nos tirs laissent une traînée lumineuse, et un alien touché fait un éclair, une onde, des étincelles et une petite secousse, même sans F17. Elles ont leurs interrupteurs, « Pour la streameuse ».

**Les interrupteurs :** dès qu'une fonctionnalité s'ajoute au MVP, un panneau à gauche du jeu les liste, en deux groupes (13 déc. 2026) : **« Nouveau ce cycle »**, chacune avec un interrupteur On / Off (en éteindre une relance la partie sans elle), puis **« Déjà en ligne »**, celles des cycles d'avant, en petit, sans interrupteur. Un correctif ou une fonctionnalité peaufinée n'est pas une nouveauté. Dans l'adresse : `&neuf=F12` (sans lui, toutes ont un interrupteur). Une fonctionnalité éteinte à la Release n'est pas publiée : elle n'est pas dans la build.

## À décider

- Vérifier les droits : le code et les visuels de SpacePlan appartiennent à Helioso, mais certains visuels ont été générés par IA (même passe de vérification que pour les portraits).
