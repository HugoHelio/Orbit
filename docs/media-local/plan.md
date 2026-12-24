# Plan : Orbit, version « Média local »

*24 décembre 2026. Le jeu est décrit dans [`gdd-orbit-media-local.md`](gdd-orbit-media-local.md).*

## Où on en est

| Partie | État |
|---|---|
| Histoire, 23 fonctionnalités, 69 défauts, 42 cartes Feedback | **Écrits**, à relire |
| Le site : 5 versions, chaque défaut visible, 3 visiteurs | **Fait**, à essayer |
| Le plateau, cycles 1 et 2 | **Jouable**, à essayer |
| Fiches de specs | **3 sur 12** |
| Cycles 3 à 5, fête, débrief | Règles prêtes (celles de Studio), textes et images à adapter |
| Anglais, fiche de l'animateur | À faire |

## Les étapes

| Étape | Ce qu'on fait | C'est fini quand… |
|---|---|---|
| **1. Valider l'idée** | Tu essaies la maquette, puis les cycles 1 et 2. | Les noms et « Clair / Pas clair » sont choisis. |
| **2. Finir le cycle 2** | Les fiches F03, F04, F05 et F10, et tes retours. | Les cycles 1 et 2 se jouent sans rien qui rappelle Studio. |
| **3. Cycles 3 à 5** | Les fiches F12, F14, F16 et F17, les textes, la démo à la mairie. | Une partie va jusqu'à la Fête du Fleuve. |
| **4. La fête et le débrief** | ARTY et sa fiche, Scarlett, le diplôme, l'affiche, le débrief. | On repart avec son PDF. |
| **5. Partie test** | 2 ou 3 personnes qui ne jouent pas aux jeux vidéo. | Elles expliquent le jeu sans aide. |
| **6. Mise en ligne** | Le choix du scénario à l'écran-titre, la fiche de l'animateur. | Seulement avec ton accord. |

## Quand

Le plan de sprints prévoit ce scénario pour **l'été 2027**, ou plus tôt si le pilote du printemps se fait en GEA, TC ou MMI.
**Proposition :** faire l'étape 1 maintenant, puis attendre de connaître le pilote (sprint S6, fin mars) pour les étapes 2 à 6. Studio, en bêta, garde la priorité.

## Comment c'est construit

Le dossier `game/media-local/` ne copie pas le jeu : il **habille** celui de `game/plateau/`. Une correction dans Studio profite donc aussi à Média local.

| Fichier | Son rôle |
|---|---|
| `js/cartes-media.js` | **Tous les textes du scénario**, à modifier en premier |
| `site/` | Le faux site |
| `jeu.html`, `js/scenario-media.js`, `js/adaptation.js` | Le plateau habillé en média local |
| `tests/test-media.js` | Vérifie que les règles restent celles de Studio |

**Risque à surveiller :** si un texte de Studio change beaucoup, sa traduction automatique (« gamers » vers « visiteurs ») peut sonner faux. Relancer le test et relire après chaque grosse mise à jour de Studio.
