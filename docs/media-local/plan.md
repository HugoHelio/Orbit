# Plan : Orbit, version « Média local »

*24 décembre 2026. Le jeu est décrit dans [`gdd-orbit-media-local.md`](gdd-orbit-media-local.md).*

## Où on en est (version 0.9)

| Partie | État |
|---|---|
| Histoire, 23 fonctionnalités, 69 défauts, 42 cartes Feedback | **Écrits**, à relire |
| 12 fiches de specs sur 12 | **Écrites**, à relire |
| Le site, le mini-jeu sur la carte et les 16 sites d'organisateurs | **Faits**, à essayer |
| Le plateau, cycles 1 à 5 | **Jouable**, à essayer |
| La Nuit des Entrepreneurs, l'affiche, les diplômes, le débrief | **Faits**, à essayer |
| Équilibrage | Celui de Studio, vérifié par un test : mêmes efforts, mêmes règles |
| Anglais (`js/cartes-media-en.js`, `js/scenario-media-en.js`, `site/donnees-en.js`), choix du scénario à l'accueil du site | Fait |
| Fiche de l'animateur | À faire |

**Ce qui est vérifié :** un robot a joué chaque cycle, et le cycle 5 jusqu'à la fin, sans erreur. **Ce qui ne l'est pas :** aucune personne n'a encore joué une partie complète.

## Les étapes

| Étape | Ce qu'on fait | C'est fini quand… |
|---|---|---|
| **1. Tes retours** | Tu joues les 5 cycles, comme pour Studio. | Tu as joué une partie entière. |
| **2. Partie test** | 2 ou 3 personnes qui ne jouent pas aux jeux vidéo. | Elles expliquent le jeu sans aide. |
| **3. Finitions** | La fiche de l'animateur. | Un animateur peut lancer Média local seul. |
| **4. Mise en ligne** | À côté de Studio, sur le même site. | Seulement avec ton accord. |

## Quand

Le plan de sprints prévoit ce scénario pour **l'été 2027**, ou plus tôt si le pilote du printemps se fait en GEA, TC ou MMI.
**Proposition :** faire les étapes 1 et 2 quand tu veux, puis attendre de connaître le pilote (sprint S6, fin mars) pour les étapes 3 et 4. Studio, en bêta, garde la priorité.

## Comment c'est construit

Le dossier `game/media-local/` ne copie pas le jeu : il **habille** celui de `game/plateau/`. Une correction dans Studio profite donc aussi à Média local.

| Fichier | Son rôle |
|---|---|
| `js/cartes-media.js` | **Tous les textes du scénario**, à modifier en premier |
| `site/` | Le faux site (`site.js`), la carte de la ville (`carte-jeu.js`) et les sites des organisateurs (`organisateurs.js`) |
| `essais.html` | Des raccourcis pour commencer à n'importe quel cycle |
| `jeu.html`, `js/scenario-media.js`, `js/adaptation.js` | Le plateau habillé en média local |
| `tests/test-media.js` | Vérifie que les règles restent celles de Studio |

**Risque à surveiller :** si un texte de Studio change beaucoup, sa traduction automatique (« gamers » vers « visiteurs ») peut sonner faux. Relancer le test et relire après chaque grosse mise à jour de Studio.
