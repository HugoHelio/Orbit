# Étude du jeu par simulation — Orbit : Studio

*Note du 28 novembre 2026 (GDD 0.24) : les cycles se comptent désormais de 1 à 5. Les études ci-dessous datent d'avant et gardent l'ancienne numérotation (cycle 0 = le cycle 1 actuel, cycle 4 = le cycle 5 actuel). Le simulateur, lui, compte de 1 à 5 ; ses résultats sont identiques.*

*Version 2 du 26 novembre 2026. Script : `prototype-papier/outil/simuler.py`, qui lit les cartes dans `docs/jeu/cartes-orbit-studio.md`. 3 000 parties par profil. Relancer : `python prototype-papier/outil/simuler.py` (ou `--rapide`).*

## En bref

- **Le jeu récompense les bonnes décisions.** L'équipe experte fait en moyenne 2,2 fois le score des fonceurs. Trop vérifier coûte aussi : les perfectionnistes finissent derrière les élèves sérieux.
- **Les scores vont de 0 à environ 5 400 points.** Le plafond théorique est de 6 375 points (toutes les étoiles et une note de 5), mais il est hors d'atteinte en 5 cycles.
- **La chance ne pèse que sur les équipes qui ne vérifient pas.** Elle fait varier le score d'environ ±25 % chez les fonceurs, et de moins de ±5 % chez les experts. Notre principe de design est confirmé : chaque hasard se maîtrise par une décision.
- **Le temps est le vrai problème.** Sans chronomètre, 5 cycles prennent environ 2 h 07 pour une classe de 6 équipes, alors qu'une session de 3 h n'en laisse qu'environ 1 h 50 pour jouer. **Décision prise : des cycles chronométrés**, 25 minutes pour le cycle 0, puis 20 minutes.
- **L'étude a trouvé 5 incohérences ou complications.** Les quatre premières sont corrigées, la cinquième est à surveiller pendant la partie test (voir plus bas).

## Les profils d'équipes simulés

Ces équipes ne suivent pas une stratégie fixe comme les robots de la version 1 :
- elles **se trompent** : elles identifient mal un Must, ou perdent une action en hésitant ;
- elles **tentent des choses**, car chaque décision est tirée au hasard selon leur profil ;
- elles **apprennent** : après un cycle à 0 gamer, elles retrouvent les Must, et après un bug publié, elles utilisent davantage SCAN.

| Profil | Comportement |
|---|---|
| Les fonceurs | Tout à PIX, peu de vérification ; ils apprennent un peu après un échec |
| Les élèves sérieux | Font les choses bien, sans tout optimiser |
| Les perfectionnistes | Vérifient tout, écrivent des briefs détaillés ; ils sont lents |
| Le chef de projet débordé | Produit beaucoup, trie peu le feedback |
| Les artistes | Visent les étoiles et le fun, font le test de la version de tout, vérifient peu le code |
| L'équipe experte | Les Must d'abord, PIX vérifié par SCAN, feedback trié |

## Les scores (GDD 0.19 : 12 fonctionnalités au départ, 8 idées de gamers ; relancé le 27 novembre 2026)

*Depuis le GDD 0.19, 8 fonctionnalités sont cachées au départ et n'apparaissent que quand une carte Feedback triée les cite. Les scores baissent de 10 à 15 % (moins de fonctionnalités disponibles tôt), le classement ne change pas, et l'écart entre les équipes qui trient le feedback et les autres se creuse : 3 377 pour les élèves sérieux, 1 722 pour le chef de projet débordé (avant : 3 960 et 1 958).*

| Profil | Score moyen | 10 % pires | Médiane | 10 % meilleurs | Min | Max | Gamers | Note | Premier jouable au cycle 0 | Bugs publiés | Tokens restants |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Les fonceurs | 1 598 | 650 | 1 438 | 2 712 | 0 | 5 000 | 699 | 2,22 | 8 % | 2,2 | 6,0 |
| Les élèves sérieux | 3 377 | 2 325 | 3 488 | 4 250 | 650 | 5 000 | 777 | 4,31 | 42 % | 0,7 | 2,2 |
| Les perfectionnistes | 3 291 | 2 475 | 3 375 | 4 000 | 1 400 | 4 750 | 707 | 4,62 | 73 % | 0,0 | 6,4 |
| Le chef de projet débordé | 1 722 | 675 | 1 562 | 2 900 | 0 | 4 625 | 700 | 2,40 | 29 % | 1,2 | 2,9 |
| Les artistes | 2 462 | 1 375 | 2 450 | 3 500 | 550 | 4 750 | 711 | 3,41 | 16 % | 1,2 | 6,0 |
| L'équipe experte | 3 861 | 3 100 | 3 906 | 4 500 | 1 400 | 5 125 | 810 | 4,75 | 100 % | 0,4 | 1,2 |

*Version précédente (GDD 0.17, les 20 fonctionnalités visibles, sans bonus Nora) : fonceurs 1 871, élèves sérieux 3 960, perfectionnistes 3 740, chef de projet débordé 1 958, artistes 2 944, équipe experte 4 282.*

**Le score minimum est 0.** Il est rare, car presque toutes les équipes trouvent le premier jouable au cycle 1. **Le meilleur score trouvé est 5 375**, en essayant 20 000 stratégies sans erreur. **Le plafond théorique est de 6 375** (51 étoiles × 25 gamers × une note de 5) : il faudrait tout produire, sans un seul défaut.

**Le premier jouable au cycle 0 est un vrai filtre.** Une équipe qui se trompe sur un seul des 5 Must fait 0 au cycle 0, puis rattrape son retard au cycle 1. Ces taux dépendent de notre hypothèse sur la lecture du message de Vera. La partie test dira si elle est trop pessimiste.

**Avant simplification**, avec les mêmes profils, le classement était le même mais plus serré : 3 433 pour l'équipe experte contre 1 877 pour les fonceurs, soit 1,8 fois plus au lieu de 2,2. Écouter les gamers rapportait aussi moins. La simplification rend donc les règles plus simples et les leçons plus nettes.

## La chance

Pour mesurer la chance, on compare les 10 % de parties où l'équipe a tiré le moins de cartes Défaut défavorables avec les 10 % où elle en a tiré le plus. Dans le premier groupe, environ 15 % des cartes sont défavorables ; dans le second, environ 55 %.

| Profil | Score avec de la chance | Score avec de la malchance | Écart |
|---|---|---|---|
| Les fonceurs | 2 713 | 1 715 | **−37 %** |
| Les artistes | 3 520 | 2 811 | −20 % |
| Le chef de projet débordé | 2 307 | 1 835 | −20 % |
| Les élèves sérieux | 4 264 | 3 777 | −11 % |
| L'équipe experte | 4 424 | 4 172 | −6 % |
| Les perfectionnistes | 3 716 | 3 656 | **−2 %** |

**À dire au débrief :** la malchance n'excuse pas un mauvais score. Les équipes qui vérifient ne la subissent presque pas. Ce n'est pas le hasard qui fait perdre, c'est l'absence de vérification.

## Le temps

**Hypothèses de durée** (débutants, sur papier, à caler pendant la partie test) :
- environ 2 minutes pour le message de Vera, 4 minutes de planification, 2 minutes de mini-rétro ;
- de 0,3 à 1,5 minute par action ;
- 2 à 5 minutes pour la release et le comptage ;
- 8 minutes de découverte en plus au cycle 0.

| | Cycle 0 | Cycle 1 | Cycle 2 | Cycle 3 | Cycle 4 | Total |
|---|---|---|---|---|---|---|
| Une équipe (moyenne des profils) | 30 min | 22 min | 22 min | 21 min | 21 min | **1 h 57** |
| Une classe de 6 équipes (on attend la plus lente) | 32 min | 25 min | 25 min | 23 min | 23 min | **2 h 07** (2 h 10 dans 10 % des cas) |

**Le temps disponible :** une session de 3 h moins l'accueil (15 min), le débrief (30 min) et la pause (10 min) laisse environ **1 h 55 de jeu**. Si les règles sont expliquées en jouant le cycle 0, sans séquence de 15 minutes à part, c'est même **2 h 10**.

**Décision :** des **cycles chronométrés, 25 minutes au cycle 0 puis 20 minutes**, soit 1 h 45 de jeu. À la sonnerie, on passe à la release avec ce qui est prêt. Le chronomètre fait aussi partie du jeu : c'est la pression de la deadline. Il reste de la marge pour jouer à SpacePlan, mais seulement au cycle 0 et au festival.

## Les incohérences trouvées

| # | Ce qui n'allait pas | Ce qu'on a fait |
|---|---|---|
| 1 | **La note ne pouvait presque que baisser.** Seules 2 cartes Feedback (des Bug sur F06) la faisaient monter, donc elle n'avait pas de sens positif. | **Simplifié :** toute carte Feedback livrée fait monter la note (+0,5, ou +1 pour Nora). Le travail sur les fonctionnalités donne les gamers, l'écoute des gamers donne la note. |
| 2 | **Une carte Bug portait sur une fonctionnalité qui n'est peut-être pas sortie** (FB12, sur F15). | Avec la règle unique du feedback, la carte attend la sortie de la fonctionnalité. Plus de cas particulier. |
| 3 | **E1 apportait des retours de gamers même à un jeu sans gamers.** | E1 ne fait piocher que si le jeu a des gamers. |
| 4 | **Des calculs inutiles.** La moitié des étoiles arrondie à l'inférieur donnait 1 étoile pour les fonctionnalités à 2 comme à 3 étoiles, et il fallait suivre l'âge de chaque carte dans la file. | Un Pas fun coûte 1 étoile. La pénalité de file se compte à la release : plus de 4 cartes non triées, −0,5. |
| 5 | **Toutes les équipes ont à peu près le même nombre de gamers** (800 à 930) : les différences viennent surtout de la note. La leçon « les agents produisent plus » se voit peu dans les gamers. | **À surveiller** pendant la partie test. Si besoin, on agrandira le backlog avec les demandes des gamers (classement, combat de boss), comme le prévoit la section 0 du GDD. |

**Deux simplifications assumées, à expliquer au débrief si on nous les signale :**
- **Les humains ne produisent jamais de défaut.** Ils sont lents mais savent ce qu'ils font. C'est volontaire : ça rend visible le compromis entre la vitesse et la fiabilité. *Abandonnée avec le GDD 0.34 (5 déc. 2026) : les humains aussi font des bugs, 2 problèmes sur 20 (paquet Humain) ; voir l'étude v7.*
- **PIX ne produit pas de défaut au cycle 0.** C'est un cycle de prise en main, sans pression : PIX est « en démo ».

**À surveiller :** les bonnes équipes approchent la note maximale de 5. Si la partie test le confirme, la note de départ pourra passer à 2,5.

## Étude v3 : les règles du GDD 0.21 (27 novembre 2026)

Trois changements testés l'un après l'autre (1 500 parties par profil, même graine) :
- **B** : les 5 cartes Bug deviennent 2 Bug bloquants (0 étoile, MVP cassé sur un Must) et 3 Bug mineurs (−0,5 de note, les étoiles restent) ;
- **C** : « le sprint final », 2 jetons Prod au cycle 4 ;
- **D** : le travail demandé par un feedback sur une fonctionnalité live est un effort, qui prend le jeton Prod (le ticket correctif).

| Profil | A : règles 0.20 | B : bugs 2 + 3 | C : + sprint final | D : + correctif = Prod (règles 0.21) |
|---|---|---|---|---|
| Les fonceurs | 1 574 | 1 632 | 1 702 | 1 713 |
| Les élèves sérieux | 3 281 | 3 372 | 3 516 | 3 516 |
| Les perfectionnistes | 3 218 | 3 245 | 3 463 | 3 443 |
| Le chef de projet débordé | 1 733 | 1 716 | 1 790 | 1 787 |
| Les artistes | 2 429 | 2 500 | 2 641 | 2 646 |
| L'équipe experte | 3 767 | 3 781 | 3 929 | 3 931 |

**Ce qu'on en retient :** les scores montent de 3 à 8 %, surtout grâce au sprint final ; **le classement des profils ne change pas** (l'équipe experte devant, les fonceurs et le chef de projet débordé derrière). Les bugs mineurs adoucissent un peu la punition des équipes qui vérifient peu, sans les sauver. Le jeton Prod ne change rien aux chiffres : il rend visible une règle qui existait déjà (1 effort humain par cycle). La correction d'un problème trouvé au Test reste 1 heure, hors jeton Prod, comme avant.

**GDD 0.22 : la code review au programmeur.** Même étude (1 500 parties par profil, même graine), règles 0.21 puis code review faite par le programmeur au lieu du responsable :

| Profil | Règles 0.21 | Code review au programmeur (règles 0.22) |
|---|---|---|
| Les fonceurs | 1 713 | 1 711 |
| Les élèves sérieux | 3 516 | 3 523 |
| Les perfectionnistes | 3 443 | 3 496 |
| Le chef de projet débordé | 1 787 | 1 797 |
| Les artistes | 2 646 | 2 673 |
| L'équipe experte | 3 931 | 3 958 |

Effet neutre (0 à +1,5 %) : le programmeur a souvent des heures libres quand PIX produit, et le designer garde les siennes pour le playtest. Le classement ne change pas.

## Étude v4 : et si tous les jetons étaient égaux ? (27 novembre 2026, question de l'utilisateur)

**La question :** le jeton ⚒ Prod (une seule action de production par cycle) est-il compris par les joueurs ? Peut-on le supprimer : 3 jetons égaux, chaque action (prompt, code, code review, playtest, correction, tri) coûte 1 heure ?

Quatre variantes (1 500 parties par profil, même graine). On ajoute un profil test, **« Sans PIX »** : l'équipe experte qui fait tout à la main, sans agent. Si elle gagne, la leçon du jeu (« l'IA déplace le goulot vers la vérification ») disparaît.
- **A** : les règles 0.22 (jeton Prod : 1 effort humain par cycle, 2 au cycle 0 et au cycle 4) ;
- **B** : 3 jetons égaux, sans limite (un humain peut produire 3 efforts par cycle) ;
- **C** : 3 jetons égaux, mais **un effort humain coûte 2 heures** ;
- **D** : **4 jetons égaux par cycle, un effort humain coûte 2 heures**, tout le reste 1 heure. Pas de jeton Prod, pas d'exception au cycle 0 ni au cycle 4.

| Profil | A : jeton Prod (0.22) | B : jetons égaux | C : égaux, effort = 2 h | D : 4 h, effort = 2 h |
|---|---|---|---|---|
| Les fonceurs | 1 711 | 2 448 | 1 430 | 1 993 |
| Les élèves sérieux | 3 523 | 4 521 | 2 604 | 3 977 |
| Les perfectionnistes | 3 496 | 4 281 | 2 520 | 3 558 |
| Le chef de projet débordé | 1 797 | 2 288 | 1 541 | 1 913 |
| Les artistes | 2 673 | 3 429 | 2 011 | 2 837 |
| L'équipe experte | 3 958 | 4 610 | 2 853 | 4 148 |
| **Sans PIX (tout à la main)** | **2 426** | **4 275** | 1 733 | **3 338** |
| Part des efforts faits par PIX | 45 à 61 % | 32 à 43 % | 55 à 69 % | 49 à 55 % |
| MVP au cycle 0 (équipe experte) | 100 % | 100 % | **0 %** | 100 % |

**Ce qu'on en retient :**
- **B casse la leçon.** Les humains deviennent aussi productifs que PIX : l'équipe « Sans PIX » fait presque aussi bien que l'équipe experte (4 275 contre 4 610) et mieux que les perfectionnistes. Les agents ne servent presque plus (un tiers des efforts). C'est ce que la première étude avait déjà montré, et la raison de la limite d'un effort humain par cycle.
- **C garde la leçon mais casse le cycle 0** : avec 3 heures, chaque humain ne produit qu'un effort, et les 5 Must (6 efforts) ne tiennent plus dans le cycle. Personne n'a de MVP au cycle 0.
- **D fonctionne** : scores proches des règles 0.22 (+1 à +16 %), même classement, PIX fait toujours la moitié des efforts, MVP au cycle 0 comme aujourd'hui, même durée de partie (environ 2 heures de jeu simulées). La leçon reste, un peu moins forte : « Sans PIX » perd 20 % face à l'équipe experte (contre 39 % avec le jeton Prod).
- Avec D, la règle se dit en une phrase : **« 4 heures par cycle. Produire un effort prend 2 heures ; tout le reste prend 1 heure. »** Plus de jeton Prod, plus d'élan du lancement ni de sprint final : le cycle 0 marche tout seul (2 efforts par humain + 3 de PIX = 7, pour 6 efforts de Must).

**Décision (27 nov. 2026, GDD 0.23) : la variante D est adoptée.** Le simulateur la prend par défaut (`heures=4`, `effort_humain=2`, plus de plafond d'efforts humains).

## Étude v5 : le Test en deux questions (2 décembre 2026, GDD 0.31)

**La règle testée.** La code review du programmeur ne trouve plus que les bugs, comme SCAN, et on ne relit plus un effort déjà testé par SCAN. Le fun se juge au **test de la version** : le designer joue la fonctionnalité entière (1 heure) et trouve tous ses Pas fun. Option `review_bugs` du simulateur (activée par défaut). 3 000 parties par profil, même graine, avant et après :

| Profil | Score avant | Score après | Écart | Bugs publiés | Code reviews | Tests de la version | Tests SCAN |
|---|---|---|---|---|---|---|---|
| Les fonceurs | 1 987 | 1 965 | −1,1 % | 2,06 → 2,06 | 0,2 → 0,2 | 0,1 → 0,1 | 2,0 → 2,1 |
| Les élèves sérieux | 3 945 | 3 928 | −0,4 % | 0,70 → 0,69 | 1,4 → 0,7 | 0,5 → 0,5 | 6,6 → 6,5 |
| Les perfectionnistes | 3 557 | 3 555 | 0,0 % | 0,07 → 0,03 | 5,7 → 1,3 | 1,9 → 3,8 | 7,8 → 7,8 |
| Le chef de projet débordé | 1 923 | 1 909 | −0,7 % | 1,17 → 1,11 | 0,7 → 0,3 | 0,4 → 0,4 | 5,3 → 5,3 |
| Les artistes | 2 844 | 2 820 | −0,8 % | 1,41 → 1,39 | 0,7 → 0,4 | 4,2 → 4,3 | 4,2 → 4,2 |
| L'équipe experte | 4 154 | 4 139 | −0,3 % | 0,54 → 0,53 | 1,3 → 0,6 | 2,9 → 3,0 | 8,0 → 8,0 |

**Ce qu'on en retient.** La règle est neutre pour l'équilibre (0 à −1,1 %), le classement des profils ne change pas, et la chance pèse autant qu'avant. Les code reviews diminuent de moitié, parce qu'on ne relit plus ce que SCAN a déjà testé : le programmeur garde du temps pour coder. Les équipes qui vérifient tout font deux fois plus de tests de la version, puisque la code review ne voit plus le Pas fun.

## Étude v6 : la note des gamers commence à 2 (2 décembre 2026, GDD 0.32)

Avec les règles 0.31, 3 000 parties par profil, même graine, note de départ 3 puis 2 :

| Profil | Score (départ 3) | Score (départ 2) | Écart | Note finale | Parties à 0 |
|---|---|---|---|---|---|
| Les fonceurs | 1 965 | 1 417 | −27,9 % | 2,52 → 1,81 | 0 % |
| Les élèves sérieux | 3 928 | 3 289 | −16,3 % | 4,58 → 3,81 | 0 % |
| Les perfectionnistes | 3 555 | 2 987 | −16,0 % | 4,72 → 3,95 | 0 % |
| Le chef de projet débordé | 1 909 | 1 361 | −28,7 % | 2,49 → 1,77 | 0 % |
| Les artistes | 2 820 | 2 098 | −25,6 % | 3,59 → 2,66 | 0 % |
| L'équipe experte | 4 139 | 3 692 | −10,8 % | 4,78 → 4,25 | 0 % |

**Ce qu'on en retient.** Le classement ne change pas. Les équipes qui soignent la qualité perdent le moins : l'écart se creuse (l'équipe experte fait 2,1 fois le score des fonceurs avec un départ à 3, 2,6 fois avec un départ à 2). La note devient une vraie conquête : seules les équipes qui livrent les retours des gamers et vérifient leur travail dépassent 4. Le simulateur prend désormais `note_depart=2.0` par défaut.

## Étude v7 : les humains aussi font des bugs (5 décembre 2026, GDD 0.34)

Question de l'utilisateur : la démo enseignait que le code humain n'a jamais de bug. Peut-on donner aux efforts humains leur propre paquet de cartes Qualité, moins risqué, sans casser l'équilibrage ? Avec les règles 0.33, 2 000 parties par profil et par réglage, même graine, plus deux stratégies extrêmes (« Tout à la main » : PIX seulement pour les Must ; « Tout à PIX, bien vérifié »). Score moyen :

| Profil | Actuel (humain sans carte) | 1 bug sur 10 (mineur) | 2 bugs sur 10 (1 bloquant, 1 mineur) | **2 bugs sur 20 (1 bloquant, 1 mineur)** |
|---|---|---|---|---|
| L'équipe experte | 3 694 | 3 216 | 3 020 | **3 206** |
| Tout à PIX, bien vérifié | 3 518 | 3 211 | 3 152 | **3 220** |
| Les élèves sérieux | 3 295 | 2 836 | 2 468 | **2 806** |
| Les perfectionnistes | 3 014 | 2 864 | 2 785 | **2 887** |
| Les artistes | 2 104 | 1 854 | 1 621 | **1 873** |
| Tout à la main | 1 616 | 1 601 | 1 610 | **1 616** |
| Les fonceurs | 1 400 | 1 255 | 1 140 | **1 260** |
| Le chef de projet débordé | 1 357 | 1 209 | 1 082 | **1 173** |

Le réglage « 2 bugs sur 10, deux mineurs » donne presque les mêmes chiffres que « 1 bloquant, 1 mineur ». Aucune partie à 0 ; le temps de jeu ne bouge presque pas (1 à 3 minutes de plus sur la partie).

**Ce qu'on en retient.** L'ordre des stratégies ne change pas : « PIX, mais bien vérifié » reste la meilleure, « tout à la main » fait environ 2 fois moins de points. Les scores baissent surtout pour les équipes qui ne testent pas le code fait à la main, ce qu'on veut punir. 2 bugs sur 10 est trop sévère (−25 % pour les élèves sérieux). **Retenu (choix de l'utilisateur) : 2 bugs sur 20**, la même taille que le paquet PIX, pour une comparaison parlante (PIX 8 problèmes sur 20, humain 2 sur 20). Le simulateur l'applique désormais par défaut (`paquet_humain` dans `REGLES`). **Mise à jour du 5 déc. 2026 : le simulateur suit le GDD 0.28** : 23 tokens IA pour la partie, et les efforts de PIX coûtent 1 token dès le cycle 1 (`tokens` et `pix_c1_payant` dans `REGLES` ; `tokens=20, pix_c1_payant=False` rejoue l'ancienne règle). Comme prévu, rien ne bouge : PIX dépense 3 tokens au cycle 1, il en reste 20 pour la suite. Écart de score inférieur à 1 % pour tous les profils, sur 2 000 parties (par exemple, élèves sérieux 2 796 → 2 810, équipe experte 3 195 → 3 195).

## Étude v8 : deux questions, deux sortes de cartes (5 décembre 2026, GDD 0.35)

Question de l'utilisateur, en relisant la démo : F17 a 3 efforts, donc 3 cartes « ? », mais 4 vérifications (2 SCAN, 1 code review, 1 test de la version). La 3e carte, relue sans bug, gardait son « ? » : elle répondait à deux questions. Nouvelle règle : la carte Qualité (sous chaque effort) ne dit plus que « ça marche ? » ; une **carte Fun** (sous chaque fonctionnalité finie, dès le cycle 2, quel que soit son auteur) dit « c'est fun ? ». Le designer la retourne par le test de la version ; sinon, les gamers la retournent à la Release. Dans le simulateur : `paquet_pix` et `carte_fun` dans `REGLES` (`None` rejoue l'ancienne règle). Avec les règles 0.34, 2 000 parties par profil et par réglage, même graine. Score moyen :

| Profil | 0.34 (Pas fun sous les efforts de PIX) | Fun 3/20 | **Fun 4/20 (retenu)** | Fun 5/20 | Fun 6/20 | PIX 8 bugs sur 20 + Fun 4/20 |
|---|---|---|---|---|---|---|
| Les fonceurs | 1249 | 1225 | **1217** | 1213 | 1168 | 1050 |
| Les élèves sérieux | 2810 | 2751 | **2689** | 2635 | 2600 | 2338 |
| Les perfectionnistes | 2838 | 2772 | **2726** | 2680 | 2646 | 2618 |
| Le chef de projet débordé | 1220 | 1180 | **1157** | 1127 | 1106 | 1018 |
| Les artistes | 1818 | 1759 | **1746** | 1677 | 1659 | 1418 |
| L'équipe experte | 3195 | 3121 | **3073** | 3000 | 2961 | 2724 |

*Paquet PIX sans Pas fun : 15 OK, 2 bloquants, 3 mineurs (ses bugs ne changent pas). La dernière colonne remplace les 3 Pas fun par des bugs (12 OK, 2 bloquants, 6 mineurs), pour garder « 8 sur 20 » : trop sévère, écartée.*

**Ce qu'on en retient.** L'ordre des stratégies ne change pas. Avec un paquet Fun de 4 Pas fun sur 20 (1 fonctionnalité sur 5), les scores baissent de 2 à 5 % : désormais, une fonctionnalité faite à la main peut aussi être pas fun, et toute fonctionnalité publiée voit son fun testé. Les équipes qui font le test de la version (perfectionnistes, artistes, équipe experte : 4 à 5 tests par partie) publient 2 à 4 fois moins de Pas fun que celles qui laissent les gamers le découvrir (environ 2 Pas fun publiés par partie). **Retenu : paquet PIX 15 / 2 / 3, paquet Fun 16 Fun et 4 Pas fun.** On ne dit plus « 4 fois moins de problèmes » pour les humains, mais « 2 bugs sur 20 au lieu de 5 ».

## Étude v9 : qui fait remonter un défaut publié ? (6 décembre 2026, GDD 0.37)

Question posée en codant le moteur de règles : comment réparer un bug ou un Pas fun que les gamers découvrent à la Release ? Le simulateur le réparait pour 1 heure, sans ticket. La règle 0.36 (un ticket correctif automatique pour tout défaut) rendait les cartes Feedback inutiles. Retenu (0.37) : seul le **bug bloquant** (le crash) crée aussitôt un ticket correctif ; un **bug mineur** ou un **Pas fun** attend une carte Feedback, dont des cartes **Surprise** qui visent un défaut publié pas encore signalé (sinon, un compliment). Dans le simulateur : `correctif_auto` et `surprises` dans `REGLES` ; un correctif coûte 1 effort humain (2 heures) et, publié, rend les étoiles. 2 000 parties par profil et par réglage, même graine. Score moyen :

| Profil | Ancienne (1 h, sans ticket) | 0.36 (tout défaut) | Bloquant seul, 0 surprise | 2 surprises | **3 surprises (retenu)** | 4 surprises | 6 surprises |
|---|---|---|---|---|---|---|---|
| Les fonceurs | 1217 | 1196 | 1227 | 1248 | **1289** | 1249 | 1277 |
| Les élèves sérieux | 2689 | 2535 | 2689 | 2701 | **2680** | 2669 | 2631 |
| Les perfectionnistes | 2726 | 2685 | 2711 | 2645 | **2632** | 2568 | 2518 |
| Le chef de projet débordé | 1157 | 1132 | 1171 | 1141 | **1151** | 1179 | 1154 |
| Les artistes | 1746 | 1665 | 1719 | 1754 | **1752** | 1732 | 1725 |
| L'équipe experte | 3073 | 2972 | 3080 | 2980 | **2941** | 2922 | 2838 |

Avec 3 surprises dans un paquet de 27, une équipe en tire de 0,3 à 1 par partie (une sur trois ou quatre seulement : peu de cartes Feedback sortent en 5 cycles) ; elle trouve un défaut à signaler surtout chez les équipes qui vérifient peu (les fonceurs : 9 fois sur 10 ; les perfectionnistes : 2 fois sur 10, ils n'ont presque rien à signaler). Les correctifs automatiques (bugs bloquants publiés) : environ 1 par partie chez les fonceurs, presque aucun chez les perfectionnistes.

**Ce qu'on en retient.** Le classement ne change pas (seuls les élèves sérieux et les perfectionnistes, très proches, échangent leur place). Les surprises aident un peu les équipes qui publient sans vérifier (leurs défauts finissent par être signalés et réparés) et coûtent un peu aux équipes prudentes (la carte surprise prend la place d'une carte utile et ne trouve rien) : de −4 % à +6 %. **Retenu : 3 cartes Surprise.** Leur nombre est un réglage commode pour la suite.

## Étude v10 : des specs détaillées seulement pour les grosses fonctionnalités (7 décembre 2026, GDD 0.38)

Les specs détaillées (2 heures, 2 cartes Qualité dont on garde la meilleure) ne sont plus possibles pour une fonctionnalité d'un seul effort : 2 heures de specs pour 2 heures de code n'ont pas de sens. 3 000 parties par stratégie :

| Stratégie | Avant (0.37) | Après (0.38) | Écart |
|---|---|---|---|
| Les fonceurs | 1 289 | 1 270 | −1,5 % |
| Les élèves sérieux | 2 666 | 2 655 | −0,4 % |
| Les perfectionnistes | 2 625 | 2 638 | +0,5 % |
| Le chef de projet débordé | 1 151 | 1 175 | +2,1 % |
| Les artistes | 1 736 | 1 740 | +0,2 % |
| L'équipe experte | 2 950 | 2 948 | −0,1 % |

**Ce qu'on en retient.** Rien ne bouge au-delà du hasard, et le classement ne change pas : les équipes réservaient déjà, en pratique, leurs specs détaillées aux grosses fonctionnalités. La règle est plus logique pour les joueurs, sans coût d'équilibrage.

## Étude v12 : un vrai Test dès le cycle 1 (7 décembre 2026, GDD 0.40)

Au cycle 1, les efforts de PIX tirent leur carte Qualité et les fonctionnalités finies leur carte Fun ; on peut donc vérifier (SCAN, code review, test de la version) et corriger dès le cycle 1. 3 000 parties par stratégie.

**Premier essai, le Test complet au cycle 1 (avec 4 heures et le paquet des développeurs) : trop dur.** L'équipe experte n'a plus le MVP au cycle 1 que dans 44 % des parties (100 % avant), et les scores baissent de 18 à 28 % ; l'équipe experte passe même derrière les élèves sérieux. La raison est arithmétique : les 5 Must font 6 efforts, PIX en code 3, les développeurs codent donc les 3 autres, soit 6 de leurs 8 heures. L'un des deux finit à 0 heure, et un bug bloquant trouvé sur sa fonctionnalité ne peut plus être corrigé : la fonctionnalité reste au Test, et le MVP est perdu.

**Les allègements comparés** (score moyen de l'équipe experte, et part des parties avec le MVP au cycle 1) :

| Règle du cycle 1 | Équipe experte | MVP au cycle 1 |
|---|---|---|
| Sans Test (GDD 0.39) | 3 015 | 100 % |
| Test complet, 4 heures | 2 246 | 66 % |
| 5 heures | 2 436 | 70 % |
| 4 efforts de PIX au lieu de 3 | 2 232 | 66 % |
| Le code des développeurs sans carte, 4 heures | 2 549 | 77 % |
| **5 heures, et le code des développeurs sans carte (retenu)** | **2 816** | **90 %** |

*(Dans ces essais, une équipe qui n'a pas encore le MVP publie un Must au bug mineur connu, qui ne casse pas le MVP, au lieu de le garder : c'est ce qu'une équipe qui comprend la règle ferait.)*

**Le résultat, avec la règle retenue :**

| Stratégie | Avant (0.39) | Après (0.40) | Écart | MVP au cycle 1 (avant → après) |
|---|---|---|---|---|
| Les fonceurs | 1 288 | 1 155 | −10,3 % | 9 % → 7 % |
| Les élèves sérieux | 2 717 | 2 512 | −7,5 % | 41 % → 36 % |
| Les perfectionnistes | 2 656 | 2 489 | −6,3 % | 72 % → 68 % |
| Le chef de projet débordé | 1 189 | 1 065 | −10,4 % | 29 % → 25 % |
| Les artistes | 1 825 | 1 657 | −9,2 % | 16 % → 13 % |
| L'équipe experte | 3 030 | 2 804 | −7,5 % | 100 % → 90 % |

Le temps d'une classe de 6 équipes (on attend la plus lente) passe de 131 à 136 minutes : le cycle 1 a maintenant un Test. Meilleur score trouvé : 5 125 (5 375 avant).

**Ce qu'on en retient.** Le classement ne change pas, et les écarts entre stratégies restent nets. Les scores baissent un peu partout : des bugs arrivent dès le cycle 1, et les tokens dépensés par SCAN au cycle 1 manquent ensuite. Ce sont les équipes qui vérifient le moins qui perdent le plus. Un bug bloquant sur un Must peut maintenant coûter le MVP au cycle 1, même à une bonne équipe (1 partie sur 10) : c'est la leçon du Test, apprise dès le premier cycle. À surveiller en jouant : si les équipes débutantes échouent trop souvent au cycle 1, K6 peut conseiller de garder une heure pour corriger.

## Étude v11 : le combat de boss devient une idée de gamer (7 décembre 2026, GDD 0.39)

« Visuels, univers et ton » (3 efforts, 3 étoiles, une idée de départ) est supprimée ; F20 devient le combat de boss contre SpaceTron (3 efforts, 2 étoiles), une idée de gamer révélée par FB24. 11 idées au départ, 9 idées de gamers ; 37 efforts et 50 étoiles au maximum (au lieu de 51). 3 000 parties par stratégie :

| Stratégie | Avant (0.38) | Après (0.39) | Écart |
|---|---|---|---|
| Les fonceurs | 1 270 | 1 288 | +1,4 % |
| Les élèves sérieux | 2 655 | 2 717 | +2,3 % |
| Les perfectionnistes | 2 638 | 2 656 | +0,7 % |
| Le chef de projet débordé | 1 175 | 1 189 | +1,2 % |
| Les artistes | 1 740 | 1 825 | +4,9 % |
| L'équipe experte | 2 948 | 3 030 | +2,8 % |

**Ce qu'on en retient.** Le classement ne change pas. Les scores montent un peu : une grosse fonctionnalité de départ, séduisante mais pas essentielle, disparaît, et le boss n'arrive que si FB24 sort, souvent tard. Les artistes, qui se laissaient tenter par les fonctionnalités d'ambiance, y gagnent le plus.

## Étude v13 : une carte Feedback ne parle que de ce que les gamers ont joué (9 décembre 2026, GDD 0.42)

Une carte Feedback dont la phrase suppose une fonctionnalité pas encore publiée reste dans la pioche (FB08 : F03 et F04 ; FB14 : F03 ; FB22 : F01 ; FB23 : F14) ; on tire la suivante. Option `fb_requiert` du simulateur. 3 000 parties par profil, score moyen :

| Profil | Avant | Règle 0.42 | Écart |
|---|---|---|---|
| Les fonceurs | 1 155 | 1 191 | +3 % |
| Les élèves sérieux | 2 512 | 2 609 | +4 % |
| Les perfectionnistes | 2 489 | 2 552 | +3 % |
| Le chef de projet débordé | 1 065 | 1 062 | 0 % |
| Les artistes | 1 657 | 1 724 | +4 % |
| L'équipe experte | 2 804 | 2 887 | +3 % |

**Effet faible, classement inchangé.** Les cartes qui sortent tôt parlent plus souvent de fonctionnalités en ligne ou à venir, donc rapportent un peu plus de note. Le moteur du jeu donne le même ordre de grandeur (équipe de test : 2 014 → 2 078). *Au passage, la lecture du document des cartes est corrigée : depuis le GDD 0.41, le tableau des phrases par fonctionnalité, rangé sous le paquet PIX, empêchait le simulateur de démarrer.*

## Étude v53 : sans les vagues, un jeu trop court (22 décembre 2026, GDD 1.18)

**La question** (retour 149) : sans les vagues (F12), la partie de Star Squadron s'arrête après une grille, et l'équipe peut quand même finir à 5 étoiles.

**La durée dans la build** (`game/spaceplan-builds/2-update/index.html?auto=1&banc=…`, le pilote automatique de la streameuse, qui vise mieux qu'un humain ; 20 parties par version) :

| Version jouée | Durée médiane | Gagnées |
|---|---|---|
| Les 5 Must, une grille (robot « bon ») | 11 s | 20 / 20 |
| + boucliers, alien bonus, côtés, types de vaisseau, score (robot « moyen ») | 7 s | 20 / 20 |
| + la difficulté, 20 aliens (robot « bon ») | 17 s | 20 / 20 |
| Avec les vagues, le score et la victoire (robot « bon ») | 55 s (de 5 s à 3 min 35) | vague 1 à 10 |

**La règle** : sans les vagues en ligne (avec un MVP), la démo de Vera coûte 0,25 de note et la streameuse compte un défaut de plus (0,25), chaque fois après le plafond de 5. Option `jeu_court` du simulateur. 3 000 parties par profil, mêmes tirages :

| Profil | Fin sans les vagues | Score 1.17 | Score 1.18 | Écart | Note 5 | Notes 5 sans les vagues |
|---|---|---|---|---|---|---|
| Les fonceurs | 51 % | 1 684 | 1 585 | −5,9 % | 1 % → 1 % | 2 → 0 |
| Les élèves sérieux | 10 % | 4 320 | 4 267 | −1,2 % | 39 % → 37 % | 47 → 0 |
| Les perfectionnistes | 16 % | 4 409 | 4 349 | −1,4 % | 66 % → 55 % | 283 → 0 |
| Le chef de projet débordé | 66 % | 1 545 | 1 423 | −7,9 % | 1 % → 1 % | 0 → 0 |
| Les artistes | 26 % | 2 931 | 2 819 | −3,8 % | 8 % → 7 % | 15 → 0 |
| L'équipe experte | 0 % | 4 710 | 4 705 | −0,1 % | 53 % → 53 % | 5 → 0 |

**Ce qu'on en retient.** Plus aucune note 5 sans les vagues. Le classement ne change pas. Les profils du simulateur ne réagissent pas à l'avertissement de la carte E3 : en vrai, une équipe prévenue au cycle 4 peut encore coder les vagues, donc la baisse réelle sera plus faible.

## Étude v52 : les cartes qui racontent un Pas fun, et réparer ce qu'on connaît (22 décembre 2026, GDD 1.17)

Deux règles : une carte qui raconte le Pas fun précis de sa fonctionnalité (FB14, FB28 à FB31) ne sort que si ce Pas fun est en ligne (option `fb_si_pasfun`) ; un défaut que l'équipe connaissait en le publiant se répare dès le cycle 2 (option `reparer_connus_des`, au lieu du cycle 4 pour tous). 3 000 parties par profil, mêmes tirages, règles 1.16 puis 1.17 :

| Profil | Score 1.16 | Score 1.17 | Écart | Note 5 (1.16 → 1.17) | Réparations par l'équipe |
|---|---|---|---|---|---|
| Les fonceurs | 1 674 | 1 684 | +0,6 % | 1 % → 1 % | 1,33 → 1,36 |
| Les élèves sérieux | 4 283 | 4 320 | +0,9 % | 41 % → 39 % | 1,78 → 2,03 |
| Les perfectionnistes | 4 361 | 4 409 | +1,1 % | 66 % → 66 % | 1,45 → 1,66 |
| Le chef de projet débordé | 1 533 | 1 545 | +0,8 % | 1 % → 1 % | 1,33 → 1,44 |
| Les artistes | 2 877 | 2 931 | +1,9 % | 9 % → 8 % | 1,44 → 1,58 |
| L'équipe experte | 4 657 | 4 710 | +1,1 % | 54 % → 53 % | 1,94 → 2,15 |

**Effet faible, classement inchangé.** Les équipes qui testent réparent un peu plus tôt (des gamers retrouvés plus vite) ; la note bouge à peine (les cartes qui racontaient un Pas fun absent donnaient un correctif inutile mais une note de plus : elles ne sortent plus). Les équipes qui ne testent pas ne gagnent presque rien : elles ne savent pas ce qu'elles publient.

## Étude v51 : la charge des rôles en fin de partie (21 décembre 2026, GDD 1.11)

*Script : `game/plateau/tests/banc-charge-roles.js` (vrai moteur, équipes du banc du mini débrief), 300 à 500 parties par profil. Il relève, cycle par cycle et rôle par rôle, les heures par activité, les heures inutilisées et les problèmes connus laissés au Test. Relancer : `node game/plateau/tests/banc-charge-roles.js 500` ; la variable `RESP="F14:programmeur"` essaie une autre répartition.*

**La question** (retour 134) : en fin de partie, Sam (le designer) est-il le goulot, et Max (le programmeur) a-t-il encore du travail ?

**Avant (règles 1.10)**, équipe experte : les fonctionnalités lancées aux cycles 4 et 5 sont F14, F16, F17 et F18 (70 à 90 % des parties), toutes à Sam ; à Max, F05 et parfois le boss (13 %). Sam corrige ce qu'il a codé et teste le fun ; Max passe ses heures à relire le code de PIX et en laisse 1,5 au cycle 5.

| Équipe experte | 1.10 | F14 et F18 à Max | + Max écrit ses prompts (1.11) |
|---|---|---|---|
| Problèmes laissés sur un ticket de Sam (cycles 4 / 5) | 0,58 / 0,48 | 0,36 / 0,22 | 0,35 / 0,20 |
| dont Sam sans heure, Max libre (cycles 4 / 5) | 0,19 / 0,32 | 0,03 / 0,13 | 0,02 / 0,12 |
| Fun pas testé au cycle 4 | 75 % | 56 % | 35 % |
| Fonctionnalités en ligne (Sam / Max) | 9,1 / 6,7 | 7,4 / 8,7 | 7,4 / 8,7 |
| Score · note | 3 812 · 4,52 | 3 780 · 4,38 | 3 765 · 4,38 |

*(problèmes : par partie ; le fun « pas testé » : des cartes Fun encore cachées à la fin du Test)*

**Résultats** : le goulot de Sam baisse nettement sans disparaître (il reste pris au cycle 5, test du fun et retouche d'ARTY) : les choix restent serrés. Les autres profils vont dans le même sens ; « trop ambitieuse » gagne en note 5 (17 → 22 %). Les scores baissent de 1 à 3 %, la note d'environ 0,1 (un peu moins de fonctionnalités en ligne en tout) ; les défauts en ligne ne changent pas. Écartés : F14 avec F17, F17 avec F18 (moins bien) ; « Nora ou le responsable » seulement pour les prompts (mêmes chiffres au banc, mais Sam perdrait le droit d'écrire pour Max).

## Étude v50 : les specs détaillées quand la fiche est prise (21 décembre 2026, GDD 1.6)

*Script : `game/plateau/tests/banc-specs-detaillees.js` (vrai moteur, équipes du banc du mini débrief), 1 000 parties par profil et par variante, mêmes graines.*

**La règle** : une fois la fiche du cycle prise, une grosse fonctionnalité (2 efforts ou plus) qui a une fiche peut avoir des specs détaillées (2 heures, deux cartes Qualité, on garde la meilleure). Avant, la fiche les remplaçait pour de bon.

| Profil | Jamais | Sur les fonctionnalités sans fiche (règle d'avant) | Partout (règle 1.6) |
|---|---|---|---|
| Experte | 3 901 · 0,21 crash | 3 893 · 0,21 crash · 0,5 specs | 3 709 · 0,09 crash · 3,8 specs |
| IA à fond, fiches floues | 3 864 · 0,26 crash | 3 863 · 0,24 crash · 0,5 specs | 3 692 · 0,13 crash · 3,8 specs |
| Trop ambitieuse | 3 716 · 0,12 crash | 3 679 · 0,12 crash · 0,7 specs | 3 362 · 0,11 crash · 4,5 specs |

*(score moyen · crashs publiés par partie · specs détaillées écrites par partie)*

**Résultats** :
- **Avant, le choix n'existait presque plus** : une demi-specs détaillées par partie, faute de grosses fonctionnalités sans fiche (F08 et les idées des gamers).
- **Maintenant, c'est un vrai choix** : partout, elles divisent les crashs publiés par deux, et ajoutent environ 4 heures avant le code, mais coûtent 5 % de score (9 % pour l'équipe trop ambitieuse) : ces heures manquent pour vérifier, corriger et livrer. Aucune stratégie dominante ; une équipe qui les écrit seulement sur ses fonctionnalités les plus risquées fera mieux que ces robots, qui les écrivent partout.
- Le MVP au cycle 1 ne change pas (F09, seule grosse fonctionnalité du cycle 1, a sa fiche).

## Étude v49 : le banc d'essai du mini débrief, « où ça a coincé ? » (21 décembre 2026, retour 124)

*Script : `game/plateau/tests/banc-mini-debrief.js`, avec le vrai moteur du jeu (pas le simulateur Python) ; 500 parties par profil. Relancer : `node game/plateau/tests/banc-mini-debrief.js 500`.*

**La question** : à la fin de chaque cycle, le jeu peut-il dire, d'après des faits, où le travail a coincé (avant le code, le code, après le code), et les trois réponses sortent-elles toutes ? Les heures ne le disaient pas : le code prend presque toujours le plus d'heures.

**Les faits relevés à chaque Release** (une même unité, « un effort qui a coincé ») :
- *Avant le code* : les efforts que PIX pouvait faire et n'a pas faits, faute de prompt (1 par effort) ; les questions de PIX sur la fiche (0,5 par ligne floue).
- *Le code* : les efforts restés au Build, pas finis (1 par effort).
- *Après le code* : les tickets finis restés au Test, les problèmes trouvés par les gamers, les crashs publiés (1 chacun) ; les problèmes connus publiés quand même (0,5).
- La case la plus chargée ressort ; sous 1, « rien n'a vraiment coincé » ; à égalité, la plus en amont.

**Case qui ressort, cycles 1 à 5** :

| Profil | Avant | Code | Après | Rien |
|---|---|---|---|---|
| Experte (IA, fiche, vérifie) | 6 → 2 % | 0 → 14 % | 0 → 59 % | 94 → 23 % |
| IA à fond, fiches floues | 49 → 18 % | 0 → 9 % | 0 → 52 % | 51 → 13 % |
| Pressée (IA, ne vérifie pas) | 0 % | 0 → 8 % | **60 à 94 %** | 6 → 37 % |
| Oublie des prompts | **62 à 86 %** | 0 → 9 % | 0 → 22 % | 6 → 14 % |
| Garde le code pour elle | 0 → 5 % | **60 à 97 %** | 0 → 8 % | 0 → 35 % |
| Trop ambitieuse | 46 → 15 % | 0 → 31 % | 0 → 59 % | 54 → 12 % |
| **Tous profils** | **23 %** | **20 %** | **31 %** | **25 %** |

**Résultats** :
- **Chaque façon de jouer est reconnue.** L'équipe qui ne vérifie pas voit « après le code », celle qui oublie ses prompts « avant le code », celle qui garde le code pour elle « le code ». Les trois cases sortent, et « rien » aussi : l'écran change d'un cycle et d'une équipe à l'autre.
- **Le code ne coince que si l'équipe le garde pour elle.** Une équipe qui confie le code à PIX passe des heures à coder sans y coincer : la tension se déplace avant (les specs) et après (la vérification). C'est la leçon du jeu, vue dans les faits et non dans les heures.
- **Au cycle 1, une bonne équipe n'a souvent rien qui coince** (94 % pour l'équipe experte) : le cycle est petit. L'écran dit alors ce qu'elle a bien fait.
- **L'équipe experte coince après le code aux cycles 4 et 5** (52 à 59 %), surtout parce qu'elle publie des problèmes connus qu'elle n'a pas eu le temps de corriger : c'est vrai, et c'est le moment où la version grossit.
- **Codé tel quel dans le jeu (GDD 1.5)** : le calcul est `Moteur.point` (réglages `regles.miniDebrief`), et le banc le relit, pour ne jamais diverger. Ajout pendant le codage : un crash publié à un cycle d'avant et toujours en ligne compte aussi après le code (sinon « Investisseurs déçus » à côté de « Rien n'a coincé »). Effet sur le banc : moins d'un point.
- Les robots n'assignent jamais plus que leurs heures, sauf le profil « garde le code pour elle » ; de vrais élèves débordent sans doute plus souvent : « le code » sortira un peu plus en classe.

## Étude v48 : la fiche d'ARTY et son deuxième choix (20 décembre 2026, GDD 1.4)

Au cycle 5, la fiche est celle d'ARTY s'il a une commande (5 étoiles au lieu de 4 si elle est claire du premier coup, et pas de style raté). 1 500 parties par profil (score, note, bugs publiés).

| Fiches claires du premier coup | Fonceurs | Élèves sérieux | Perfectionnistes | Équipe experte |
|---|---|---|---|---|
| Une sur deux | 1 740 · 2,20 · 2,37 | 4 246 · 4,54 · 1,31 | 4 306 · 4,82 · 0,41 | 4 669 · 4,67 · 1,65 |
| Toujours | 1 781 · 2,24 · 2,05 | 4 292 · 4,54 · 1,26 | 4 346 · 4,83 · 0,35 | 4 656 · 4,64 · 1,64 |

**Lecture :** effet faible, dans la marge d'une étude à l'autre. L'équipe experte reste devant ; perfectionnistes et élèves sérieux sont toujours à égalité.

## Étude v47 : les fiches des cycles 1 à 4 (20 décembre 2026, GDD 1.3)

F17 en plus, et F16 quand F12 est en ligne. 1 500 parties par profil (score, note, bugs publiés).

| Fiches claires du premier coup | Fonceurs | Élèves sérieux | Perfectionnistes | Équipe experte |
|---|---|---|---|---|
| Une sur deux | 1 657 · 2,11 · 2,28 | 4 322 · 4,58 · 1,34 | 4 323 · 4,84 · 0,42 | 4 623 · 4,67 · 1,71 |
| Toujours | 1 824 · 2,29 · 1,99 | 4 298 · 4,58 · 1,17 | 4 281 · 4,82 · 0,36 | 4 628 · 4,68 · 1,57 |

**Lecture :** les perfectionnistes sont maintenant à égalité avec les élèves sérieux (3 516 en GDD 0.99). L'équipe experte reste devant.

## Étude v46 : les fiches des cycles 1 à 3 (20 décembre 2026, GDD 1.2)

F12 et F14 en plus. 1 500 parties par profil (score, note, bugs publiés).

| Fiches claires du premier coup | Fonceurs | Élèves sérieux | Perfectionnistes | Équipe experte |
|---|---|---|---|---|
| Une sur deux | 1 736 · 2,19 · 2,32 | 4 207 · 4,54 · 1,25 | 4 160 · 4,82 · 0,32 | 4 607 · 4,69 · 1,59 |
| Toujours | 1 747 · 2,21 · 2,03 | 4 231 · 4,56 · 1,18 | 4 189 · 4,83 · 0,26 | 4 591 · 4,68 · 1,56 |

**Lecture :** les perfectionnistes rattrapent presque les élèves sérieux (3 516 en GDD 0.99), car la fiche leur rend une heure par cycle. L'équipe experte reste devant. À surveiller avec les fiches du cycle 4.

## Étude v45 : les fiches des cycles 1 et 2 (20 décembre 2026, GDD 1.1)

F13, F06, F09, puis F03, F10, F05 et F04 ; une fiche par cycle. 1 500 parties par profil (score, note, bugs publiés).

| Fiches claires du premier coup | Fonceurs | Élèves sérieux | Perfectionnistes | Équipe experte |
|---|---|---|---|---|
| Une sur deux | 1 722 · 2,17 · 2,33 | 4 151 · 4,51 · 1,24 | 3 983 · 4,76 · 0,23 | 4 583 · 4,70 · 1,48 |
| Toujours | 1 681 · 2,14 · 2,15 | 4 170 · 4,54 · 1,14 | 3 974 · 4,77 · 0,20 | 4 574 · 4,69 · 1,43 |

**Lecture :** le classement des meilleurs ne change pas. Les perfectionnistes gagnent environ 10 % (3 610 avec les fiches du cycle 1 seules) : ils écrivaient des specs détaillées à 2 heures, la fiche n'en coûte qu'une. Ils restent derrière l'équipe experte et les élèves sérieux.

## Étude v44 : les fiches du cycle 1 et les zones de collision (20 décembre 2026, GDD 1.0)

*La règle codée dans le jeu, maintenant dans `simuler.py` (`fiches`, `fiche_claire`, `fiche_regle`).* F13, F06 et F09 ont une fiche, une par cycle, pour 1 heure ; plus de specs détaillées sur ces trois tickets ; FB01 et FB02 quittent la pioche quand F06 sort avec sa fiche. 1 500 parties par profil (score, note, bugs publiés).

| Fiches | Fonceurs | Élèves sérieux | Perfectionnistes | Équipe experte |
|---|---|---|---|---|
| Aucune (GDD 0.99) | 1 675 · 2,13 · 2,56 | 4 069 · 4,48 · 1,22 | 3 516 · 4,55 · 0,07 | 4 589 · 4,72 · 1,31 |
| Jamais claires du premier coup | 1 676 · 2,13 · 2,58 | 4 092 · 4,51 · 1,17 | 3 618 · 4,61 · 0,13 | 4 577 · 4,70 · 1,37 |
| Une sur deux | 1 627 · 2,08 · 2,46 | 4 076 · 4,50 · 1,15 | 3 610 · 4,60 · 0,11 | 4 571 · 4,72 · 1,36 |
| Toujours claires | 1 689 · 2,15 · 2,31 | 4 072 · 4,49 · 1,11 | 3 644 · 4,63 · 0,08 | 4 567 · 4,70 · 1,37 |

**Lecture :** l'équilibre ne bouge pas, le classement non plus. Une fiche claire aide surtout à sortir le MVP au cycle 1 (élèves sérieux : 63 % au lieu de 57 % ; chef de projet débordé : 52 % au lieu de 45 %).

## Étude v43 : la fiche de specs (20 décembre 2026)

*Variante d'essai, pas dans `simuler.py`. La règle codée : étude v44.* Aux cycles 1 à 4, le premier ticket de PIX qui a une fiche (F13, F06, F09, F03, F10, F12, F14, F17, F16), une par cycle. Claire du premier coup : deux cartes Qualité, on garde la meilleure. 1 500 parties par profil.

| Fiches claires du premier coup | Élèves sérieux (score, note) | Équipe experte (score, note) | Fonceurs (score, note) |
|---|---|---|---|
| Jamais | 4 076 · 4,51 | 4 574 · 4,71 | 1 651 · 2,09 |
| Une sur deux | 4 073 · 4,49 | 4 561 · 4,70 | 1 658 · 2,11 |
| Toujours | 4 115 · 4,55 | 4 552 · 4,70 | 1 691 · 2,15 |

**Lecture :** l'effet est très faible, l'équilibre ne bouge pas ; un peu moins de bugs publiés (élèves sérieux : 1,13 → 1,02). **Une fiche sort dans 98 % des parties au cycle 1, mais 45 %, 52 % et 54 % aux cycles 2, 3 et 4** (condition de F16 non simulée). Avec deux fiches de plus, F05 et F04 (ajoutées le même jour) : 100 %, 71 %, 62 % et 56 % (500 parties par profil).

## Étude v42 : PIX code davantage (19 décembre 2026, GDD 0.98)

**La question** : la leçon du jeu dit qu'avec l'IA, le travail passe avant et après le code. Les heures des équipes disent-elles la même chose ?

**1. Où passent les heures** (le moteur du jeu, équipe automatique, 300 parties par réglage ; heures de l'équipe sur toute la partie) :

| PIX (cycles 1-2 → 3-5), tokens | Specs | Code à la main | Vérifier | Parties où specs + vérifier dépassent le code | Score |
|---|---|---|---|---|---|
| 3 → 4, 32 tokens (GDD 0.97) | 10,1 | 27,8 | 7,3 | 0 % | 3 660 |
| 4 → 5, 38 tokens | 12,5 | 21,9 | 9,5 | 43 % | 3 789 |
| 4 → 6, 40 tokens | 13,8 | 17,1 | 12,5 | 96 % | 3 780 |
| **5 → 6, 42 tokens (GDD 0.98)** | **15,6** | **13,9** | **13,3** | **100 %** | **3 753** |
| 5 → 6, 46 tokens | 15,6 | 13,9 | 12,8 | 100 % | 3 902 |

C'est une équipe qui confie d'abord à PIX. Une équipe qui code d'abord à la main ne change presque pas (34 heures de code, score 3 378) : le débrief lui dit que ses heures sont passées à coder. Sans aucune vérification, l'équipe qui mise sur PIX fait 2 784 au lieu de 3 753 (−26 %). Fonctionnalités en ligne à la fin : 16 sur 20 comme avant, les 5 places du Backlog obligent toujours à choisir.

**2. Les scores** (simulateur, 2 500 parties par profil) :

| Profil | Score (0.97 → 0.98) | Note 5 | MVP au cycle 1 |
|---|---|---|---|
| Les fonceurs | 1 422 → 1 655 | 0 % → 1 % | 9 % → 20 % |
| Les élèves sérieux | 3 853 → 4 073 | 32 % → 39 % | 45 % → 57 % |
| Les perfectionnistes | 3 522 → 3 497 | 46 % → 46 % | 76 % → 81 % |
| Le chef de projet débordé | 1 308 → 1 496 | 0 % → 1 % | 31 % → 44 % |
| Les artistes | 2 475 → 2 721 | 5 % → 6 % | 17 % → 29 % |
| L'équipe experte | 4 117 → 4 592 | 35 % → 53 % | 97 % → 96 % |

**Lecture** : classement inchangé, scores de −1 à +16 %. **À surveiller** : la note 5 de l'équipe experte (53 %), et les tokens qui restent aux équipes qui vérifient peu (20 à 27). Réglages : `pixCapacite`, `tokens` et `evenements[3]` du scénario ; `pix_cap`, `pix_cap_e2` et `tokens` du simulateur.

## Étude v41 : la direction artistique (18 décembre 2026, GDD 0.96)

**La question** : l'utilisateur ne voyait presque jamais un beau jeu à la fin (visuels retouchés, fond étoilé). ARTY fait désormais une seule commande, hors du Backlog, pour tout le jeu (6 tokens offerts par Vera, 1 heure de prompt ; 4 silhouettes, 6 retouchée en une passe de 2 heures par le designer, 3 pour le jet raté) ; et FB19 (« L'espace paraît un peu statique », qui demande F18) devient incontournable dès la Review du cycle 3. Avant : deux visuels de 2 tokens chacun, chacun dans le Backlog et retouché 2 heures. 1 000 parties par profil et par variante (`arty.direction` dans le simulateur).

| Profil | Score (0.95 → 0.96) | Note 5 | Direction commandée | Tout retouché | F18 en ligne |
|---|---|---|---|---|---|
| Les fonceurs | 1 328 → 1 397 | 0 % → 0 % | 87 % | 32 % → 68 % | 1 % → 30 % |
| Les élèves sérieux | 3 536 → 3 833 | 24 % → 31 % | 95 % | 34 % → 69 % | 9 % → 89 % |
| Les perfectionnistes | 2 944 → 3 535 | 28 % → 45 % | 96 % | 0 % → 59 % | 11 % → 88 % |
| Le chef de projet débordé | 1 263 → 1 315 | 0 % → 0 % | 89 % | 42 % → 75 % | 2 % → 17 % |
| Les artistes | 2 333 → 2 471 | 3 % → 4 % | 91 % | 0 % → 46 % | 4 % → 56 % |
| L'équipe experte | 3 934 → 4 158 | 33 % → 37 % | 100 % | 0 % → 45 % | 16 % → 96 % |

**Lecture** : l'objectif de l'utilisateur (au moins la moitié des équipes finissent avec un beau jeu) est atteint : presque toutes ont le premier jet d'ARTY (vaisseaux, aliens et décor), et 45 à 75 % la retouche de Sam (« tout retouché », avant : les deux visuels retouchés). Le fond étoilé n'est plus une rareté, sauf pour les équipes qui trient mal le feedback. Scores de +4 à +20 % (les perfectionnistes gagnent le plus : ils retouchent enfin), classement inchangé. Le simulateur est optimiste sur les heures de Sam au cycle 5 (il retouche avant de coder) : en vrai, la retouche sera un peu plus rare. Les « direction commandée » sous 100 % sont des parties où le simulateur a déjà dépensé des tokens ; dans le jeu, ARTY dessine en premier, avec les tokens de Vera.

## Étude v40 : une proposition ratée chez ARTY (18 décembre 2026, GDD 0.95)

**La question** : l'une des trois propositions d'ARTY est ratée ; gardée sans retouche, elle coûte une silhouette et 0,25 de note au festival. Le simulateur la fait choisir une fois sur trois au hasard, moins si l'équipe regarde bien (`playtest`), et seulement quand le designer ne retouche pas.

| Profil | Avant | Avec la proposition ratée | Dessins ratés publiés (par partie) |
|---|---|---|---|
| Les fonceurs | 1 415 · 1,89 · 0 % | 1 347 · 1,82 · 0 % | 0,18 |
| Les élèves sérieux | 3 547 · 4,22 · 28 % | 3 523 · 4,20 · 24 % | 0,11 |
| Les perfectionnistes | 2 952 · 4,15 · 28 % | 2 943 · 4,13 · 27 % | 0,04 |
| Le chef de projet débordé | 1 285 · 1,77 · 0 % | 1 265 · 1,74 · 0 % | 0,12 |
| Les artistes | 2 314 · 2,99 · 3 % | 2 298 · 2,98 · 3 % | 0,00 |
| L'équipe experte | 4 035 · 4,56 · 44 % | 3 938 · 4,47 · 33 % | 0,21 |

*(Score moyen · note moyenne · part des parties à 5.)* **Lecture** : effet faible (−1 à −2 % de score) ; la note 5 de l'équipe experte passe de 44 % à 33 %. Le classement ne change pas.

## Étude v39 : réparer de soi-même dès le cycle 4 (18 décembre 2026, GDD 0.94)

**La question** : l'équipe peut réparer d'elle-même un défaut en ligne (un ticket correctif, 1 effort, une place du Backlog, sans bonus) dès le cycle 4, et non plus seulement au cycle 5. Le simulateur apprend la réparation (règle `reparer_des`) : une équipe soigneuse (`garder_bug`) répare plus souvent un défaut en ligne pas encore signalé.

**Une découverte d'abord** : jusqu'ici, le simulateur ne faisait jamais réparer l'équipe au cycle 5 (aucun profil n'avait de stratégie de Beta), alors que le jeu le permet depuis la GDD 0.74. **La note 5 de l'étude v38 (14 % pour l'équipe experte) était donc trop basse.**

| Profil | Sans réparation (v38) | Réparer au cycle 5 (le jeu avant) | Réparer dès le cycle 4 (GDD 0.94) |
|---|---|---|---|
| Les fonceurs | 1 268 · 1,74 · 0 % | 1 350 · 1,84 · 0 % | 1 415 · 1,89 · 0 % |
| Les élèves sérieux | 3 373 · 4,04 · 8 % | 3 512 · 4,19 · 23 % | 3 547 · 4,22 · 28 % |
| Les perfectionnistes | 2 845 · 4,06 · 16 % | 2 899 · 4,12 · 26 % | 2 952 · 4,15 · 28 % |
| Le chef de projet débordé | 1 153 · 1,63 · 0 % | 1 241 · 1,73 · 0 % | 1 285 · 1,77 · 0 % |
| Les artistes | 2 160 · 2,84 · 1 % | 2 265 · 2,95 · 3 % | 2 314 · 2,99 · 3 % |
| L'équipe experte | 3 795 · 4,33 · 14 % | 3 991 · 4,53 · 40 % | 4 035 · 4,56 · 44 % |

*(Score moyen · note moyenne · part des parties à 5.)* Réparations décidées par l'équipe : 0,8 à 1,7 par partie. Démo de Vera ratée : presque inchangée (équipe experte 12 % → 10 %, élèves sérieux 12 % → 11 %, fonceurs 13 % → 15 %).

**Lecture** : passer du cycle 5 au cycle 4 change peu (+1 à +5 % de score), et le classement ne bouge pas. **Mais avec les réparations, la note 5 revient à environ 40 % pour l'équipe experte.** À surveiller en jouant.

## Étude v38 : les efforts et l'intérêt revus, la note au quart (17 décembre 2026, GDD 0.93)

**Les questions** : (1) la passe de l'utilisateur sur les efforts et les silhouettes (F05, F14, F15, F18 à 2 silhouettes ; F16 2 efforts ; F19 1 effort et 1 silhouette ; F21 1 effort et 2 silhouettes ; F22 et F24 3 efforts ; finition du vaisseau 1 silhouette ; retouche d'ARTY sans token, 3 silhouettes) garde-t-elle le MVP possible au cycle 1 ? (2) Comment rendre la note 5 plus rare et départager les équipes ? 1 000 parties par profil et par variante, puis l'étude complète (3 000 par profil).

**Le MVP au cycle 1** (moyenne des six profils ; équipe experte ; élèves sérieux) : aujourd'hui (5 efforts de Must) 54 %, 99 %, 58 % ; F06, F07 et F09 à 2 efforts (8 efforts) **0 %** partout (au cycle 1, l'équipe produit 7 efforts au plus : 3 pour PIX, 2 pour chaque développeur) ; F07 et F09 à 2 (7 efforts) 37 %, 97 %, 29 % ; la même avec 6 heures au cycle 1 43 %, 97 %, 48 % ; **F09 seule à 2 (6 efforts) 47 %, 97 %, 45 %, retenue** ; PIX à 4 efforts dès le cycle 1 : +4 points, écarté (la carte E2 perdait son effet).

**La note 5** (part des parties à 5 : moyenne, équipe experte, élèves sérieux) : aujourd'hui 26 %, 69 %, 44 %. Note de départ à 1 : 14 %, 51 %, 24 %. Plafond de 4,5 s'il reste un bug en ligne : 17 %, 45 %, 33 %. Plafond s'il reste un bug ou un Pas fun : 5 %, 12 %, 7 %, mais **30 % des équipes finissent pile à 4,5** (deux équipes ont la même note 15 fois sur 100). Plafond si un bug a été publié pendant la partie : 9 %, 21 %, 16 % (trop punitif). **Retenu : la note au quart et la streameuse** (bug mineur −0,25, démo de Vera avec un bug mineur +0,25, +0,25 par finition ; au festival, −0,25 par défaut léger encore en ligne et −0,5 par crash, après le plafond de 5) : note 5 dans 6 %, 14 %, 7 % ; deux équipes ont la même note 7 fois sur 100 ; les notes de 4 à 5 se répartissent sur 4 / 4,25 / 4,5 / 4,75 / 5. Un correctif à +0,25 au lieu de +0,5 a été écarté (sélection au festival : 24 % au lieu de 40 %).

**L'étude complète** (GDD 0.93) :

| Profil | Score moyen | Gamers | Note | Note 5 | MVP au cycle 1 | Tokens restants |
|---|---|---|---|---|---|---|
| Les fonceurs | 1 268 | 705 | 1,74 | 0 % | 9 % | 18,4 |
| Les élèves sérieux | 3 373 | 829 | 4,04 | 8 % | 45 % | 7,8 |
| Les perfectionnistes | 2 845 | 694 | 4,06 | 16 % | 76 % | 10,6 |
| Le chef de projet débordé | 1 153 | 687 | 1,63 | 0 % | 32 % | 14,3 |
| Les artistes | 2 160 | 743 | 2,84 | 1 % | 18 % | 13,0 |
| L'équipe experte | 3 795 | 875 | 4,33 | 14 % | 98 % | 1,3 |

Les scores baissent de 10 à 20 % (moins de gamers : 1 100 au maximum au lieu de 1 325, et une note plus dure) ; le classement ne change pas ; les tokens restants sont semblables. Meilleur score trouvé : 5 375.

## Étude v37 : FB22 attend les vagues (17 décembre 2026, GDD 0.91)

**La question** : FB22 (« Ça devrait se corser ! », qui demande F08) ne sortait que si les boucliers (F03) étaient en ligne : dans 1 % des parties de l'équipe automatique des tests du moteur. Elle attend maintenant les vagues (F12). Moteur, 500 parties : FB22 dans 4 % des parties (1 % avant), F08 demandée dans 21 % (18 %), en ligne dans 19 % (16 %).

Au simulateur (`--rapide`), les scores bougent de −1 % (le chef de projet débordé) à +3 % (les fonceurs, les perfectionnistes) ; le classement ne change pas.

## Étude v36 : la récompense de la victoire toujours demandée (17 décembre 2026, GDD 0.89)

**La question** : FB11 (« Que je gagne ou que je perde, la fin est décevante ») est la seule carte qui fait apparaître F16, Victoire et récompense. Dans le moteur du jeu (300 parties d'une équipe raisonnable), elle ne sortait que dans 62 parties, et F16 n'était en ligne que dans 41. Incontournable dès la Review du cycle 3 : elle sort dans les 300 parties, et F16 est en ligne dans 241.

Au simulateur (600 parties par profil), les scores bougent de −7 % (les fonceurs, le chef de projet débordé : F16 coûte 3 efforts) à +1 % ; le classement ne change pas.

## Étude v35 : la mise à jour de PIX pour de bon, et le budget de tokens (17 décembre 2026, GDD 0.88)

**La question** : la carte E2 annonce une mise à jour de PIX (4 efforts au lieu de 3) ; jusqu'ici, elle ne valait que pour le cycle 3. Si PIX garde ses 4 efforts aux cycles 4 et 5, les tokens suffisent-ils ? 1 500 parties par profil ; « à sec » : moins d'un token à la fin de la partie (les 4 tokens offerts par Vera au cycle 5 compris).

| Profil | Avant (cycle 3 seulement, 30 tokens) | 4 pour de bon, 30 tokens | 4 pour de bon, 32 tokens | 34 tokens |
|---|---|---|---|---|
| Les fonceurs | 1 612, à sec 0 % | 1 605, 0 % | 1 612, 0 % | 1 613, 0 % |
| Les élèves sérieux | 3 959, 7 % | 3 940, 8 % | 4 009, 2 % | 4 009, 0 % |
| Les perfectionnistes | 3 242, 1 % | 3 266, 1 % | 3 265, 0 % | 3 259, 0 % |
| Le chef de projet débordé | 1 495, 0 % | 1 512, 1 % | 1 503, 0 % | 1 502, 0 % |
| Les artistes | 2 514, 0 % | 2 581, 0 % | 2 552, 0 % | 2 544, 0 % |
| L'équipe experte | 4 261, 46 % | 4 271, 63 % | 4 363, 37 % | 4 439, 14 % |

**Choix : 4 efforts pour de bon et 32 tokens.** Les scores bougent peu (de 0 à +2 %) et le classement ne change pas. Avec 30 tokens, une équipe qui utilise bien l'IA finit à sec presque deux fois sur trois ; avec 32, un peu moins souvent qu'aujourd'hui. Avec 34 ou plus, les tokens ne comptent presque plus. Dans le simulateur : `pix_e2_permanent=True`, `tokens=32`.

## Étude v34 : le panier (16 décembre 2026, GDD 0.86)

**La question** : FB06, FB13, FB20 et FB23 ne sortent plus avant le cycle 3 ; au tri, l'équipe garde l'idée (4 efforts, +25 gamers) ou la met au panier. Le simulateur ne joue que le panier (ses équipes ne prennent jamais une idée aussi peu rentable) : il mesure l'effet des cartes plus tardives. 600 parties par profil, même graine.

| Profil | Score, cartes dès le cycle 1 | Dès le cycle 3 | Écart |
|---|---|---|---|
| Les fonceurs | 1 591 | 1 654 | +4 % |
| Les élèves sérieux | 3 908 | 3 980 | +2 % |
| Les perfectionnistes | 3 213 | 3 208 | 0 % |
| Le chef de projet débordé | 1 523 | 1 456 | −4 % |
| Les artistes | 2 486 | 2 489 | 0 % |
| L'équipe experte | 4 287 | 4 285 | 0 % |

**Du bruit** : les cartes du panier ne rapportaient rien, qu'elles sortent tôt ou tard ; le classement ne change pas, ni la part des parties où le score, les explosions, les vagues ou les types d'aliens sont en ligne. Une conséquence, mesurée au passage : FB06 visait F15 (les types de missiles) ; F15 n'apparaît plus que par FB12, et n'est en ligne que dans 2 à 19 % des parties (5 à 35 % avant). À surveiller ; si F15 manque, FB12 pourrait devenir incontournable. Garder une idée du panier coûte 4 efforts pour +25 gamers et +0,5 de note : l'animateur verra en salle si des équipes le font, et pourquoi.

## Étude v33 : le score et les explosions toujours demandés (16 décembre 2026, GDD 0.85)

**La question** : une partie tire une dizaine de cartes Feedback sur 44. FB07 (le score, F14) et FB18 (les explosions, F17) sont les seules cartes qui font apparaître ces deux idées de gamers. Tirées au hasard, elles sortent dans 24 à 33 % des parties. Et si elles devenaient incontournables, FB07 dès la Review du cycle 2 et FB18 dès celle du cycle 3 ? 600 parties par profil, même graine.

| Profil | Score avant | Après | Écart | Score (F14) en ligne, avant → après | Explosions (F17) en ligne, avant → après |
|---|---|---|---|---|---|
| Les fonceurs | 1 623 | 1 621 | 0 % | 5 % → 44 % | 2 % → 13 % |
| Les élèves sérieux | 3 870 | 3 942 | +2 % | 13 % → 89 % | 11 % → 41 % |
| Les perfectionnistes | 3 187 | 3 298 | +3 % | 11 % → 76 % | 4 % → 17 % |
| Le chef de projet débordé | 1 487 | 1 493 | 0 % | 2 % → 28 % | 2 % → 6 % |
| Les artistes | 2 524 | 2 628 | +4 % | 7 % → 63 % | 6 % → 27 % |
| L'équipe experte | 4 203 | 4 317 | +3 % | 18 % → 96 % | 14 % → 54 % |

**Les deux fonctionnalités entrent enfin dans les parties**, sans changer le classement. Les équipes révèlent une idée de gamer de plus (de 1,0 à 1,4 de plus par partie), ce qui aide aussi les fins de partie, où le Backlog se vidait. En contrepartie, l'intro (F19) est moins souvent faite par les équipes soigneuses (élèves sérieux : 76 % → 58 % ; équipe experte : 58 % → 23 %) : elles préfèrent ce que les gamers demandent. Les explosions (3 efforts) restent un vrai choix en fin de partie.

**Correction du simulateur** : `generer_kit.py` lisait mal la cible d'une carte dont la parenthèse ne contient que « incontournable dès… » (FB07, FB18) ; c'est réglé.

## Étude v32 : les vagues toujours demandées (15 décembre 2026, GDD 0.84)

**La question** : FB04 (« Une seule grille, et c'est fini ? Envoyez-nous d'autres vagues d'aliens ! ») est la seule carte qui fait apparaître F12 (les vagues). Tirée au hasard, combien de fois sort-elle ? Et si elle devient incontournable dès la Review du cycle 2, comme FB05 ? 1 000 parties par profil pour la sortie de la carte, 600 pour les scores (`--rapide`), même graine.

| Profil | FB04 jamais sortie, avant | Après | Score avant | Score après | Écart |
|---|---|---|---|---|---|
| Les fonceurs | 73 % | 0 % | 1 586 | 1 623 | +2 % |
| Les élèves sérieux | 72 % | 0 % | 3 581 | 3 870 | +8 % |
| Les perfectionnistes | 75 % | 0 % | 2 968 | 3 187 | +7 % |
| Le chef de projet débordé | 70 % | 0 % | 1 477 | 1 487 | +1 % |
| Les artistes | 70 % | 0 % | 2 332 | 2 524 | +8 % |
| L'équipe experte | 67 % | 0 % | 3 969 | 4 203 | +6 % |

**Avant, 7 parties sur 10 ne voyaient jamais les vagues**, alors que le jeu s'arrête dès la grille vidée. Après, la carte sort au cycle 2 dans 84 à 91 % des parties (au cycle 1 dans 3 à 14 %, au cycle 3 sinon). Les scores montent un peu (une idée de plus, à 2 efforts et +75 gamers), le classement ne change pas. Cela aide aussi les fins de partie, où les idées s'épuisaient.

## Étude v31 : l'effort de secours de PIX, et F11 devient un correctif (14 décembre 2026, GDD 0.76)

**Les questions** : PIX ne corrige plus qu'un bug par cycle, et seulement dans son propre code (`pix_secours=1`, `pix_son_code=True`) ; F11 (1 effort, +75 gamers) quitte le jeu et FB05 devient un bug de F09. Combien de fonctionnalités la démo de Vera doit-elle demander ? 4 000 parties par profil, même graine.

| Profil | Score 0.75 | Score 0.76 | Écart | Démo ratée, 0.75 (12) | 0.76 si on gardait 12 | 0.76 avec 11 |
|---|---|---|---|---|---|---|
| Les fonceurs | 1 643 | 1 583 | −4 % | 54 % | 82 % | 13 % |
| Les élèves sérieux | 4 056 | 3 637 | −10 % | 14 % | 45 % | 13 % |
| Les perfectionnistes | 3 300 | 2 982 | −10 % | 69 % | 94 % | 64 % |
| Le chef de projet débordé | 1 500 | 1 459 | −3 % | 63 % | 83 % | 8 % |
| Les artistes | 2 532 | 2 310 | −9 % | 46 % | 80 % | 32 % |
| L'équipe experte | 4 358 | 3 974 | −9 % | 10 % | 38 % | 10 % |

**11 est le bon nombre** : les équipes soigneuses ratent la démo aussi souvent qu'avant. Elle devient plus facile pour les équipes pressées ; à surveiller en jouant. **La baisse des scores vient surtout de F11** (75 gamers pour 1 effort) : la règle de PIX seule, mesurée à part (avec 12 fonctionnalités), change les scores de −4 à +1 %. Le classement ne change pas. Une nouvelle fonctionnalité à la place de F11 rendrait ces points.

**Essayé et écarté** : compter la correction de PIX dans ses efforts du cycle (6 000 parties par profil) : de 0 à −4 % ; au moment de corriger, PIX est déjà plein 6 à 8 fois sur 10.

## Étude v30 : ARTY version 2 (13 décembre 2026, GDD 0.75)

Un visuel demande 1 heure de prompt (chef de projet, sinon designer) et 2 tokens ; on garde le premier jet (+50 gamers), ou le designer le retouche (2 heures et 1 token de plus, +100 au lieu de +50). Plus de série hors style (`arty` dans `simuler.py`, clé « arty » du profil). 2 000 parties par profil, même graine, l'équipe écoute les gamers au cycle 5.

| Profil | Premier jet gardé (écart avec une équipe sans ARTY) | Un visuel retouché (écart avec le premier jet) | Les deux retouchés (écart avec le premier jet) |
|---|---|---|---|
| Les fonceurs | +5 % | +3 % | −5 % |
| Les élèves sérieux | +6 % | 0 % | −3 % |
| Les perfectionnistes | +4 % | −5 % | −5 % |
| Le chef de projet débordé | +6 % | +1 % | −6 % |
| Les artistes | +8 % | −5 % | −9 % |
| L'équipe experte | +7 % | −1 % | −2 % |

Retoucher un visuel vaut à peu près autant que garder le premier jet : c'est un vrai choix. Retoucher les deux prend toutes les heures de Sam, qui ne corrige plus et ne finit plus rien. À +150 gamers, la retouche gagnait presque toujours : on garde +100. *Limite : dans la simulation, la retouche passe avant tout le reste ; de vraies équipes retoucheront avec les heures qui restent, ce qui coûte moins.*

## Étude v29 : les finitions à la place de « Peaufiner » (13 décembre 2026, GDD 0.74)

Deux finitions seulement (F07 et F06 : +50 gamers chacune, les deux : +0,5 de note) ; ailleurs, les humains réparent les problèmes connus, sans gain (`finitions` et `toutes` dans `simuler.py`). 2 000 parties par profil, même graine. Écart avec une équipe qui ne fait qu'ajouter :

| Profil | Peaufiner (0.73) | Finitions (0.74), à l'écoute | Finitions faites (sur 2) |
|---|---|---|---|
| Les fonceurs | +9 % | +15 % | 1,4 |
| Les élèves sérieux | +7 % | +8 % | 1,4 |
| Les perfectionnistes | +5 % | +5 % | 1,0 |
| Le chef de projet débordé | +5 % | +15 % | 1,6 |
| Les artistes | +8 % | +9 % | 1,1 |
| L'équipe experte | +9 % | +7 % | 1,2 |

Finir le jeu reste plus payant qu'ajouter, pour tous les profils, et le classement ne change pas. La prime de note aide surtout les équipes qui n'ont pas encore 5. *Limite : sans joueurs, on ne sait pas si le choix est tentant.*

## Étude v28 : F21 et ARTY (13 décembre 2026, GDD 0.73)

F21 « Plusieurs types d'aliens » (2 efforts, +75 gamers) devient une idée de gamer, révélée par FB17. Au cycle 5, ARTY arrive avec 4 tokens : deux visuels à 2 tokens et 1 heure du designer, une série sur quatre à refaire pour 1 token, +50 gamers chacun (`arty` et `sans` dans `simuler.py`). 3 000 parties par profil, même graine, l'équipe peaufine au cycle 5 et écoute les gamers (`beta="ecoute"`).

| Profil | 0.72 | Avec F21 | Avec F21 et ARTY | Écart total | Visuels publiés (sur 2) |
|---|---|---|---|---|---|
| Les fonceurs | 1 623 | 1 639 | 1 733 | +7 % | 1,6 |
| Les élèves sérieux | 4 028 | 4 094 | 4 262 | +6 % | 1,7 |
| Les perfectionnistes | 3 353 | 3 399 | 3 616 | +8 % | 1,9 |
| Le chef de projet débordé | 1 461 | 1 470 | 1 562 | +7 % | 1,7 |
| Les artistes | 2 518 | 2 570 | 2 715 | +8 % | 1,7 |
| L'équipe experte | 4 328 | 4 360 | 4 580 | +6 % | 1,9 |

**Classement inchangé.** Une équipe qui n'ajoute que des fonctionnalités au cycle 5 gagne un peu plus (+9 à +16 %). La démo de Vera (12 fonctionnalités au cycle 4) est réussie aussi souvent qu'avant : F21 ne la rend pas plus facile. **À surveiller :** presque toutes les équipes simulées prennent les deux visuels ; si de vraies équipes font toutes ce choix sans hésiter, baisser le gain ou monter le coût.

## Étude v27 : l'Alpha demande 12 fonctionnalités (13 décembre 2026, GDD 0.71)

**La question** : au cycle 4, combien de fonctionnalités en ligne les investisseurs de Vera doivent-ils attendre, et avec quelles conséquences ?

**Ce que les équipes ont en ligne**, dans le moteur du jeu (équipe « raisonnable », 2 000 parties) : 10 à la fin du cycle 3 et 12 à la fin du cycle 4 (médianes). Avec 3 heures par joueur au lieu de 4 : 9 et 10. Part des équipes qui atteignent chaque nombre à la fin du cycle 4 :

| Équipe | 10 | 11 | **12** | 13 |
|---|---|---|---|---|
| Raisonnable | 100 % | 100 % | **63 %** | 19 % |
| Raisonnable, 3 heures par joueur | 100 % | 41 % | **3 %** | 0 % |

**La règle retenue** (conquis : +0,5 ; convaincus : 0 ; déçus : −0,5), 3 000 parties par profil :

| Profil | Avant (0.70) | Après (0.71) | Écart | Note 5 avant | Note 5 après | Conquis | Convaincus | Déçus |
|---|---|---|---|---|---|---|---|---|
| Les fonceurs | 1 317 | 1 445 | +10 % | 0 % | 1 % | 32 % | 13 % | 55 % |
| Les élèves sérieux | 3 369 | 3 537 | +5 % | 39 % | 54 % | 75 % | 10 % | 14 % |
| Les perfectionnistes | 3 213 | 3 069 | −4 % | 48 % | 38 % | 31 % | 0 % | 69 % |
| Le chef de projet débordé | 1 185 | 1 284 | +8 % | 1 % | 1 % | 31 % | 5 % | 64 % |
| Les artistes | 2 196 | 2 322 | +6 % | 4 % | 9 % | 44 % | 12 % | 44 % |
| L'équipe experte | 3 681 | 3 785 | +3 % | 62 % | 75 % | 81 % | 9 % | 10 % |

**Ce qu'on apprend :**
- **Le classement ne change pas.** Les perfectionnistes perdent un peu : ils livrent propre, mais peu. C'est la leçon voulue d'une Alpha.
- **L'ancienne règle ne demandait rien à une équipe soigneuse** : elle n'avait aucun bug en ligne au cycle 4.
- **Sans le bonus**, l'équipe experte finit à 5 dans 64 % des parties au lieu de 75 %, mais réparer un bug mineur avant la démo ne sert plus à rien. Bonus gardé.

*Limite : les équipes du simulateur ne cherchent pas à atteindre 12 ; de vraies équipes, prévenues par Vera, le feront, mais elles joueront aussi plus lentement.* Réglage de `simuler.py` : `demo` (`None` = l'ancienne règle).

## Étude v26 : FB22 demande la difficulté (13 décembre 2026, GDD 0.69)

**La question** : FB22 visait F16 (avec F01 en ligne) ; elle vise maintenant F08, et ne sort que si les boucliers (F03) sont en ligne, pas F08. Est-ce que cela change l'équilibre ? 3 000 parties par profil.

| Profil | Avant (0.68) | Après (0.69) | Écart | Note avant | Note après |
|---|---|---|---|---|---|
| Les fonceurs | 1 300 | 1 317 | +1 % | 1,90 | 1,92 |
| Les élèves sérieux | 3 391 | 3 369 | −1 % | 4,31 | 4,28 |
| Les perfectionnistes | 3 210 | 3 213 | 0 % | 4,56 | 4,56 |
| Le chef de projet débordé | 1 177 | 1 185 | +1 % | 1,76 | 1,77 |
| Les artistes | 2 142 | 2 196 | +3 % | 2,98 | 3,03 |
| L'équipe experte | 3 644 | 3 681 | +1 % | 4,60 | 4,63 |

**Effet faible, classement inchangé.**

## Étude v25 : la note commence plus bas (13 décembre 2026, GDD 0.67)

**La question** : depuis les cartes incontournables (étude v24), la note finit souvent à 5 et ne départage plus les bonnes équipes. Et si elle commençait plus bas ? 3 000 parties par profil, les mêmes pour chaque départ. Part des parties qui finissent à 5, et score moyen :

| Profil | Départ à 2 | **Départ à 1,5** | Départ à 1 |
|---|---|---|---|
| Les fonceurs | 1 % · 1 431 | **0 % · 1 336** | 0 % · 1 312 |
| Les élèves sérieux | 58 % · 3 601 | **39 % · 3 383** | 24 % · 3 181 |
| Les perfectionnistes | 75 % · 3 386 | **50 % · 3 215** | 23 % · 2 953 |
| Le chef de projet débordé | 1 % · 1 329 | **1 % · 1 213** | 1 % · 1 167 |
| Les artistes | 11 % · 2 431 | **5 % · 2 185** | 3 % · 2 065 |
| L'équipe experte | 76 % · 3 793 | **61 % · 3 661** | 42 % · 3 454 |
| L'équipe experte qui vérifie tout | 83 % · 3 694 | **66 % · 3 581** | 42 % · 3 367 |

**Choisi : 1,5.** À 1, la note départage encore mieux, mais elle est déjà au minimum : un bug publié au cycle 1 ne coûte plus rien. Réglage de `simuler.py` : `note_depart`.

## Étude v24 : les cartes incontournables (13 décembre 2026, GDD 0.66)

**La question** : le tir continu (FB03) et les aliens des côtés (FB05) sont des défauts que tout joueur remarque, mais leur carte ne sortait que dans 26 % et 27 % des parties (12 % au tri du cycle 2). Que change une sortie garantie ? Règle testée : FB03 dès la première Review avec des gamers, elle vise F07 (un correctif d'1 effort) ; FB05 dès la Review du cycle 2, si F11 n'est pas en ligne ; FB10 vise F08 au lieu de F12. 3 000 parties par profil.

| Profil | Score avant (0.65) | Score après (0.66) | Écart | Note 5 avant | Note 5 après |
|---|---|---|---|---|---|
| Les fonceurs | 1 295 | 1 431 | +10 % | 0 % | 1 % |
| Les élèves sérieux | 3 444 | 3 601 | +5 % | 50 % | 58 % |
| Les perfectionnistes | 3 176 | 3 386 | +7 % | 56 % | 75 % |
| Le chef de projet débordé | 1 209 | 1 329 | +10 % | 1 % | 1 % |
| Les artistes | 2 206 | 2 431 | +10 % | 7 % | 11 % |
| L'équipe experte | 3 652 | 3 793 | +4 % | 68 % | 76 % |
| L'équipe experte qui vérifie tout | 3 537 | 3 694 | +4 % | 74 % | 83 % |

**Ce qu'on apprend :**
- **Le classement ne change pas**, et « écouter les gamers » reste la meilleure stratégie au cycle 5 (étude v23).
- **Tout le monde gagne un peu** : ces deux cartes demandent 1 effort chacune pour 0,5 de note, moins que la plupart des autres.
- **La note touche 5 plus souvent** : à surveiller, elle départage moins les bonnes équipes.

**Dans la build** (un robot qui garde Espace enfoncé sans bouger, 16 parties) : sans limite, il vide la grille 14 fois, en 5 secondes ; avec un tir par appui, un seul missile part. En appuyant 5 fois par seconde, il gagne 11 fois ; en bougeant sans viser, 4 fois ; à 3 appuis par seconde, 8 fois et 1 fois. Réglage de `simuler.py` : `fb_incontournables`.

## Étude v23 : la Beta, ajouter ou peaufiner ? (13 décembre 2026, adoptée à +50 : GDD 0.64)

**La question** : au cycle 5 (la Beta, jouée au Nebulous Festival), un ticket « Peaufiner » peut-il apprendre à arrêter d'ajouter du contenu avant une étape importante, sans l'interdire ? Règle testée : 1 effort du responsable (2 heures, jamais PIX), une seule fois par fonctionnalité en ligne ; ses problèmes sont réparés et elle gagne des gamers. 2 000 parties par profil, les mêmes pour chaque stratégie jusqu'à la fin du cycle 4.

Quatre stratégies au cycle 5 : **ajouter** (comme avant) ; **gel strict** (on finit ce qui est commencé et on peaufine) ; **gel à l'écoute** (pareil, plus les idées demandées par les gamers et pas encore livrées) ; **mélange** (les développeurs peaufinent, PIX ajoute).

Score moyen, avec **+50 gamers** par fonctionnalité peaufinée :

| Profil | Ajouter | Gel strict | **Gel à l'écoute** | Mélange | Écoute contre ajouter |
|---|---|---|---|---|---|
| Les fonceurs | 1 301 | 1 376 | **1 473** | 1 471 | +13 % |
| Les élèves sérieux | 3 442 | 3 702 | **3 879** | 3 880 | +13 % |
| Les perfectionnistes | 3 194 | 3 308 | **3 502** | 3 369 | +10 % |
| Le chef de projet débordé | 1 223 | 1 343 | **1 435** | 1 434 | +17 % |
| Les artistes | 2 232 | 2 324 | **2 487** | 2 422 | +11 % |
| L'équipe experte | 3 636 | 4 081 | **4 150** | 4 032 | +14 % |
| L'équipe experte qui vérifie tout | 3 527 | 3 850 | **3 887** | 3 752 | +10 % |

**Ce qu'on apprend :**
- **À +25 gamers, la leçon ne passe pas** : le gel strict fait moins bien qu'ajouter pour 5 profils sur 7. À +50, il fait mieux pour tous.
- **Le gel strict coûte de la note** : il laisse tomber des idées demandées par les gamers (+0,5 de note chacune). La meilleure Beta finit ce qui est commencé, livre ce que les gamers ont demandé, et peaufine le reste.
- **Ce n'est pas une recette** : même à +50, la meilleure stratégie fait moins bien qu'ajouter dans 11 à 26 % des parties.
- **L'écart entre gel à l'écoute et mélange est faible**, nul pour 3 profils : PIX peut encore ajouter sans gêner les développeurs. La leçon porte surtout sur le temps des développeurs.
- **Trois règles de plus n'apportent rien de nécessaire** : la streameuse joue à tout le jeu (essayé aussi à +25), un Pas fun publié au festival coûte 1 de note, une Beta sans nouveauté gagne 0,5 de note. Écartées.

**Vérifié avec le moteur du jeu** (équipe « raisonnable » des tests) : ajouter 3 206, gel strict 3 423, gel à l'écoute 3 420, soit environ +7 %. La leçon passe aussi, avec un écart plus petit.

*Limites : le simulateur ne limite pas le Backlog à 5 places quand l'équipe ajoute, et ne dit pas si de vrais joueurs verront le choix.* Réglages de `simuler.py` : `peaufiner` (allumé à +50 depuis la 0.64 ; les profils de base continuent d'ajouter, leurs résultats ne changent pas), `festival_tout`, `festival_pasfun`, `bonus_gel`, et la clé `beta` d'un profil.

## Étude v22 : la démo de Vera et une carte Feedback de plus (13 décembre 2026, GDD 0.63)

**Deux questions** : l'événement E3 du cycle 4 ne jouait presque jamais (au plus 16 parties sur 1 000), et les idées s'épuisaient aux cycles 4 et 5. Deux règles testées ensemble, 6 000 parties par profil :
1. au Brief du cycle 4, chaque bug en ligne revient en ticket correctif ; à la Release, s'il reste un bug en ligne, la note baisse de 0,5, une seule fois ;
2. une carte Feedback de plus au début des cycles 4 et 5, si le jeu a des gamers.

| Profil | Règle 0.62 | Carte de plus seule | Démo seule | **Règle 0.63** | Écart | Un bug en ligne au cycle 4 | Démo ratée |
|---|---|---|---|---|---|---|---|
| Les fonceurs | 1 355 | 1 352 | 1 281 | **1 272** | −6 % | 85 % | 29 % |
| Les élèves sérieux | 3 082 | 3 470 | 2 989 | **3 409** | +11 % | 43 % | 17 % |
| Les perfectionnistes | 2 938 | 3 190 | 2 943 | **3 181** | +8 % | 3 % | 1 % |
| Le chef de projet débordé | 1 270 | 1 238 | 1 260 | **1 187** | −7 % | 62 % | 13 % |
| Les artistes | 2 106 | 2 328 | 1 982 | **2 229** | +6 % | 62 % | 27 % |
| L'équipe experte | 3 415 | 3 702 | 3 354 | **3 646** | +7 % | 39 % | 15 % |

**Classement inchangé, écart plus grand** entre les équipes qui vérifient et trient, et les autres. Dans le moteur du jeu (équipe « raisonnable », 1 000 parties), les équipes avec moins de 3 tickets au Planning passent de 6 à 2 % au cycle 4, et de 40 à 11 % au cycle 5. Durée d'une classe : 136 minutes (p90 : 140).

**À surveiller** : l'équipe experte finit à 5 sur 5 dans 69 % des parties (53 % avant). *Limite : les équipes du simulateur réparent toujours avant d'avancer ; de vraies équipes rateront sans doute la démo plus souvent.* Réglages : `feedback_plus` et `demo_vera` de `simuler.py`.

## Étude v21 : le designer teste toute la version (12 décembre 2026, GDD 0.60)

**Question de l'utilisateur** : un joueur s'attend à voir toutes les fonctionnalités quand il « teste la version ». Faut-il tout retourner d'un coup, et pour combien d'heures ?

Un coût fixe a d'abord été essayé (3 000 parties par profil) : à 1 heure, les scores bougeaient de 0 à +4 % ; à 2 heures dès le début, les équipes soigneuses perdaient (artistes −7 %, perfectionnistes −4 %) ; à 3 heures, jusqu'à −17 %. **Règle adoptée** : 1 heure, et 2 heures à partir de 10 fonctionnalités dans la version (idée de l'utilisateur).

| Profil | Règle 0.59 | **Règle 0.60** | Écart | Pas fun publiés par partie |
|---|---|---|---|---|
| Les fonceurs | 1 349 | **1 351** | 0 % | 1,9 → 1,7 |
| Les élèves sérieux | 3 086 | **3 074** | 0 % | 1,9 → 1,3 |
| Les perfectionnistes | 2 951 | **2 963** | 0 % | 0,9 → 0,1 |
| Le chef de projet débordé | 1 239 | **1 261** | +2 % | 1,7 → 1,2 |
| Les artistes | 2 090 | **2 101** | +1 % | 0,9 → 0,1 |
| L'équipe experte | 3 398 | **3 434** | +1 % | 1,3 → 0,3 |

**Effet faible, classement inchangé** : on voit plus de Pas fun avant la Release, mais les corriger coûte toujours les heures du responsable. Dans le moteur du jeu (équipe « raisonnable », 1 000 parties), la version atteint 10 fonctionnalités au cycle 3 dans 58 % des parties, et au cycle 4 dans presque toutes. Durée d'une classe : 134 minutes (p90 : 138). Réglage : `test_version` de `simuler.py` (`None` = l'ancienne règle).

## Étude v20 : PIX corrige au Test, et moins de bugs en série (12 décembre 2026, GDD 0.59)

**Question de l'utilisateur** : au Test, PIX pourrait corriger un bug pour 1 token ; une correction (PIX ou développeur) aurait une très faible chance de laisser un bug ; et enchaîner deux problèmes sur une même fonctionnalité est pénible, surtout au début.

**D'où venaient les problèmes en série ?** Avec la règle 0.58, une correction au Test réussissait toujours. Les séries venaient des tirages. Part des parties touchées au moins une fois, dans le moteur du jeu (3 000 parties, équipe « raisonnable » / équipe « tout à l'IA ») :

| Ce qui arrive | Avant la fin du cycle 2 | Du cycle 3 | Du cycle 5 |
|---|---|---|---|
| Deux problèmes ou plus sur une fonctionnalité (bugs et Pas fun) | 27 / 32 % | 47 / 52 % | 72 / 76 % |
| dont deux bugs ou plus | 9 / 9 % | 21 / 22 % | 43 / 42 % |
| Un ticket correctif qui a lui-même un bug | 5 / 11 % | 10 / 14 % | 17 / 24 % |

Un ticket correctif tirait une carte Qualité ordinaire : il ratait 1 fois sur 4 s'il est fait par PIX, 1 fois sur 10 par un développeur.

**Règle adoptée** : (1) au Test, PIX corrige un bug pour 1 token, sans toucher à sa capacité du cycle ; un Pas fun reste corrigé par le responsable ; (2) cycles 1 et 2 : un seul problème par fonctionnalité, une correction réussit toujours ; (3) à partir du cycle 3 : 5 % de chance qu'une correction laisse un bug mineur, la même pour PIX et pour un développeur, visible tout de suite.

| Profil | Règle 0.58 | **Règle 0.59** | Écart |
|---|---|---|---|
| Les fonceurs | 1 279 | **1 349** | +5 % |
| Les élèves sérieux | 2 857 | **3 087** | +8 % |
| Les perfectionnistes | 2 875 | **2 952** | +3 % |
| Le chef de projet débordé | 1 173 | **1 240** | +6 % |
| Les artistes | 1 935 | **2 091** | +8 % |
| L'équipe experte | 3 394 | **3 399** | 0 % |

**Classement inchangé.** À 5 %, le risque ne pèse presque rien sur les scores ; à 10 %, l'effet reste faible ; à 25 % (le risque du code neuf), il annule l'essentiel du gain. Laisser PIX corriger aussi les Pas fun n'apporte rien de plus.

**Dans le moteur du jeu, les trois règles ensemble** (3 000 parties, équipe « raisonnable », qui fait corriger les bugs par PIX) : plus aucune fonctionnalité à deux problèmes aux cycles 1 et 2 ; 25 % des parties en ont eu une à la fin du cycle 3 (47 % avant), 51 % à la fin du cycle 5 (72 % avant). Une partie sur 7 voit au moins une correction laisser un bug. Score moyen 2 914 (2 775 avant). Tokens restants à la fin de chaque cycle : 28, 20, 12, 5,5 et 2,7 : les corrections de PIX ne vident pas la réserve.

Durée d'une classe de 6 équipes : 136 minutes (p90 : 141), inchangée. Meilleur score trouvé : 5 250.

**Limite** : dans `simuler.py`, un ticket correctif ne rate jamais (le moteur, lui, applique les 5 %). Réglages : `pix_corrige`, `rechute`, `rechute_des`, `rechute_cachee`, `un_bug_par_ticket`.

## Étude v19 : 30 tokens IA pour la partie (12 décembre 2026, GDD 0.58)

Le budget passe de 23 à 30 tokens (`tokens=30` dans `simuler.py`). Étude complète (3 000 parties par profil), même graine. « À sec » : la partie finit avec 0 ou 1 token.

| Profil | 23 tokens | 26 | **30** | 36 | Écart 23 → 30 | À sec (23 → 30) |
|---|---|---|---|---|---|---|
| Les fonceurs | 1 262 | 1 276 | **1 279** | 1 279 | +1 % | 3 → 0 % |
| Les élèves sérieux | 2 805 | 2 832 | **2 857** | 2 850 | +2 % | 55 → 4 % |
| Les perfectionnistes | 2 800 | 2 859 | **2 875** | 2 897 | +3 % | 72 → 10 % |
| Le chef de projet débordé | 1 139 | 1 170 | **1 173** | 1 184 | +3 % | 16 → 0 % |
| Les artistes | 1 908 | 1 921 | **1 935** | 1 929 | +1 % | 20 → 0 % |
| L'équipe experte | 3 137 | 3 262 | **3 394** | 3 470 | +8 % | 94 → 40 % |

**Dans le moteur du jeu** (1 000 parties de 5 cycles), tokens restants en moyenne à la fin de chaque cycle :

| Équipe | Budget | C1 | C2 | C3 | C4 | C5 | Score |
|---|---|---|---|---|---|---|---|
| Raisonnable | 23 | 21 | 14 | 7 | 0,8 | 0,5 | 2 412 |
| Raisonnable | **30** | 28 | 21 | 14 | 7,8 | 2,2 | 2 759 |
| Tout à l'IA, correctifs compris | 23 | 17 | 10 | 3 | 0 | 0 | 2 211 |
| Tout à l'IA, correctifs compris | **30** | 24 | 17 | 10 | 3,8 | 0 | 2 557 |

**30 est le bon palier.** À 26, la pénurie freine encore le cycle 5 ; à 36, presque aucun gain de plus (0 à +2 %) et le budget n'est plus une contrainte. À 30, une équipe qui confie tout à l'IA garde un peu moins de 4 tokens pour le cycle 5 : il faut encore choisir. Le classement des profils ne change pas.

## Étude v18 : les gamers demandent aussi les idées de l'équipe (12 décembre 2026, GDD 0.56)

12 cartes Feedback de plus (FB32 à FB43 dans `cartes-orbit-studio.md`, que le simulateur relit), **deux par idée de l'équipe** qui n'est pas un Must (F01, F03, F04, F05, F10, F19). Une telle carte reste dans la pioche si l'idée est déjà publiée ou pas encore arrivée (`fb_demandes` dans `simuler.py` ; False = la règle 0.55). Étude complète (3 000 parties par profil), même graine. (Un premier essai à une carte par idée donnait de −1 à +1 % : trop peu visible en jouant.)

| Profil | Règle 0.55 | Règle 0.56 | Écart | Note finale | Gamers |
|---|---|---|---|---|---|
| Les fonceurs | 1 327 | 1 262 | −5 % | 1,99 → 1,94 | 645 → 632 |
| Les élèves sérieux | 2 811 | 2 805 | 0 % | 3,80 → 3,93 | 733 → 707 |
| Les perfectionnistes | 2 771 | 2 800 | +1 % | 4,12 → 4,26 | 668 → 653 |
| Le chef de projet débordé | 1 181 | 1 139 | −4 % | 1,82 → 1,79 | 624 → 615 |
| Les artistes | 1 926 | 1 908 | −1 % | 2,80 → 2,84 | 676 → 661 |
| L'équipe experte | 3 131 | 3 137 | 0 % | 4,18 → 4,36 | 745 → 717 |

**Effet faible sur les profils, classement inchangé.** Les équipes qui trient leur feedback gagnent de la note ; elles perdent un peu de gamers, car les nouvelles cartes prennent la place des cartes qui révèlent les idées de gamers (plus rentables). Les équipes qui trient peu (fonceurs, chef débordé) perdent un peu : plus de cartes dans la pioche, ce sont surtout des demandes qu'elles ne servent pas, et quelques-unes arrivent trop tard (idée déjà publiée au moment du tri : 0,3 carte par partie).

**Le cas du retour de l'utilisateur : une équipe qui ne livre que ses propres idées.** Mesuré avec le moteur du jeu (1 000 parties, l'équipe raisonnable des tests, mais sans jamais d'idée de gamer) : note finale moyenne 2,74 → 3,10, note au-dessus de 2 dans 79 → 90 % des parties, score 1 457 → 1 642 (+13 %). Elle reste loin derrière l'équipe raisonnable qui livre aussi les idées des gamers (2 491 → 2 415) : écouter sa communauté reste la meilleure stratégie.

## Étude v17 : Game over passe à 1 effort (11 décembre 2026, GDD 0.55)

F13 « Game over : on peut perdre » passe de 2 efforts à 1 (dans `cartes-orbit-studio.md`, que le simulateur relit) : les 5 Must font 5 efforts au lieu de 6. Étude complète (3 000 parties par profil), même graine, avec la règle 0.54 (l'intro au cycle 2) des deux côtés.

| Profil | Avant (v16) | Règle 0.55 | Écart | Jouable au cycle 1 | Bugs publiés |
|---|---|---|---|---|---|
| Les fonceurs | 1 222 | 1 327 | +9 % | 8 → 17 % | 2,7 → 2,6 |
| Les élèves sérieux | 2 592 | 2 811 | +8 % | 37 → 52 % | 1,4 → 1,3 |
| Les perfectionnistes | 2 561 | 2 771 | +8 % | 68 → 78 % | 0,2 → 0,2 |
| Le chef de projet débordé | 1 133 | 1 181 | +4 % | 24 → 43 % | 1,7 → 1,6 |
| Les artistes | 1 730 | 1 926 | +11 % | 13 → 27 % | 2,0 → 1,9 |
| L'équipe experte | 2 903 | 3 131 | +8 % | 90 → 98 % | 1,3 → 1,2 |

**Le cycle 1 devient nettement plus accessible, le classement ne change pas.** La durée du cycle 1 bouge à peine (de 33 à 36 minutes selon les profils) ; une classe de 6 équipes joue la partie en 135 minutes environ (p90 : 139). Meilleur score trouvé : 5 125 (plafond théorique 6 250). Comme pour la v16, le simulateur tire l'erreur de choix des Must au hasard : le gain réel pour des novices devrait être plus grand.

## Étude v16 : l'intro arrive au cycle 2 (11 décembre 2026, GDD 0.54)

F19 n'est plus visible au départ : elle rejoint les idées au cycle 2 (`arrivees={"F19": 2}` dans `simuler.py`). Étude complète (3 000 parties par profil), même graine.

| Profil | Avant (v15) | Règle 0.54 | Écart | Jouable au cycle 1 (avant → après) |
|---|---|---|---|---|
| Les fonceurs | 1 233 | 1 222 | −1 % | 7 → 8 % |
| Les élèves sérieux | 2 600 | 2 592 | 0 % | 36 → 37 % |
| Les perfectionnistes | 2 552 | 2 561 | 0 % | 66 → 68 % |
| Le chef de projet débordé | 1 110 | 1 133 | +2 % | 24 → 24 % |
| Les artistes | 1 744 | 1 730 | −1 % | 14 → 13 % |
| L'équipe experte | 2 918 | 2 903 | −1 % | 90 → 90 % |

**Effet faible, classement inchangé.** Attention : le simulateur tire l'erreur de choix des Must au hasard (`must` du profil), avec la même probabilité quel que soit le nombre d'idées ; il ne mesure donc pas ce que la règle vise (moins d'équipes trompées par « Intro »). À vérifier en jouant.

## Étude v15 : un seul Pas fun au cycle 1, FB15 retirée (11 décembre 2026, GDD 0.53)

Au cycle 1, une seule carte Pas fun au plus (`pasfun_max_c1=1` dans `simuler.py` : un Pas fun de trop retourne sous la pioche, on tire la carte Fun suivante) ; FB15 quitte le paquet Feedback (30 cartes). Étude complète (3 000 parties par profil), même graine. Avant la règle, avec 5 Must et 4 Pas fun sur 20 cartes Fun, environ une partie sur quatre tirait au moins 2 Pas fun au cycle 1 (calcul : 1 − P(0) − P(1) ≈ 25 %).

| Profil | Avant (v14) | Règle 0.53 | Écart |
|---|---|---|---|
| Les fonceurs | 1 213 | 1 233 | +2 % |
| Les élèves sérieux | 2 621 | 2 600 | −1 % |
| Les perfectionnistes | 2 566 | 2 552 | −1 % |
| Le chef de projet débordé | 1 093 | 1 110 | +2 % |
| Les artistes | 1 728 | 1 744 | +1 % |
| L'équipe experte | 2 915 | 2 918 | 0 % |

**Effet faible, classement inchangé.** La règle protège surtout le moral au cycle 1 ; sur la partie entière, un Pas fun de moins au cycle 1 pèse peu.

## Étude v14 : 4 cartes Feedback pour les Must, avec des chiffres (11 décembre 2026, GDD 0.52)

Le paquet Feedback passe de 27 à 31 cartes : FB28 à FB31, des cartes Pas fun qui citent F02, F07, F09 et F13 (une fonctionnalité live : un ticket correctif). Étude complète (3 000 parties par profil), même graine.

**Correction préalable** : depuis le GDD 0.47, la valeur d'une fonctionnalité s'écrit « +50 » dans `docs/jeu/cartes-orbit-studio.md` ; `generer_kit.py` ne comptait que les étoiles (★, 🕹️) et lisait 0 partout (scores négatifs). Il lit maintenant le nombre de gamers (+50 = 2 étoiles de 25 gamers). La colonne « Avant » est la règle 0.51 avec cette correction.

| Profil | Avant | Règle 0.52 | Écart |
|---|---|---|---|
| Les fonceurs | 1 170 | 1 213 | +4 % |
| Les élèves sérieux | 2 594 | 2 621 | +1 % |
| Les perfectionnistes | 2 581 | 2 566 | −1 % |
| Le chef de projet débordé | 1 086 | 1 093 | +1 % |
| Les artistes | 1 700 | 1 728 | +2 % |
| L'équipe experte | 2 922 | 2 915 | 0 % |

**Effet faible, classement inchangé.** Un peu moins de gamers (les cartes qui révèlent des idées sortent un peu moins souvent), un peu plus de note (plus de cartes livrées par des correctifs).

## Historique : la version 1 de l'étude

La première étude utilisait des robots à stratégie fixe et a conduit à 4 réglages :
- un humain produit 1 bloc par cycle au maximum ;
- plus de bonus « release sans défaut » ;
- la note reste entre 1 et 5 ;
- au cycle 0, chaque humain produit 2 blocs. Une première version donnait 5 blocs à PIX au cycle 0 : elle a été écartée car illogique, avec des résultats identiques.

Elle avait montré que les humains produisaient autant que PIX, et que la note saturait ou s'effondrait.
