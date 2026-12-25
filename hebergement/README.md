# Hébergement d'Helioso Orbit

Le jeu est en ligne en **bêta publique** (GDD 1.19) sur le site Firebase `helioso-orbit` du projet
`helioso-virtual-center` (le projet du Helioso Learning Center) :

- https://orbit.helioso.com (domaine personnalisé, une fois le DNS configuré) ;
- https://helioso-orbit.web.app (adresse Firebase, toujours valable).

`/` est l'accueil, où l'on choisit son projet (`hebergement/accueil/`, depuis le 25 déc. 2026) :

- **Star Squadron** (Orbit : Studio) : `/game/plateau/jeu`, `/star-squadron` ou `/jouer` ; `/play` en anglais ;
- **Orbelle Live** (Orbit : Média local) : `/game/media-local/jeu` ou `/orbelle`.

Les deux jeux gardent leurs parties sous des noms différents : l'un n'efface jamais l'autre. L'avis de la bêta arrive au même endroit
(contact@helioso.com) ; l'objet dit « Orbit Média local bêta » pour Orbelle Live.

## Publier une nouvelle version

Avec l'accord de l'utilisateur seulement :

```
node hebergement/preparer.js
firebase deploy --only hosting:orbit
```

`preparer.js` copie le jeu dans `hebergement/en-ligne/` (ignoré par git), avec la même arborescence que le dépôt,
sans les tests, les outils ni les pages de travail (`essais.html`). Les fichiers du jeu sont gardés 5 minutes en cache
par les navigateurs, les images un jour : une correction est visible très vite.

**Les builds, et toute page rangée dans un dossier (`…/1-mvp/index.html`)** : en ligne, `cleanUrls` redirige
`…/1-mvp/index.html` vers `…/1-mvp`, sans « / » final ; les chemins relatifs (`../builds.css`, `../../plateau/js/…`)
partent alors un dossier trop haut et la page reste blanche (bug du 23 déc. 2026). Chaque build commence donc par une
ligne qui la recharge avec le « / » (voir `game/spaceplan-builds/1-mvp/index.html`) : **une nouvelle build doit la reprendre**.
Ne pas remettre `"trailingSlash": false` dans `firebase.json`.

## hlc.helioso.com : l'archive de SpacePlan

Le site par défaut du même projet (`helioso-virtual-center`, cible `hlc`) garde **SpacePlan (2024), le premier jeu d'Helioso**,
en archive jouable et gratuite (décision de l'utilisateur, 22 déc. 2026), tel qu'il était en ligne le 16 févr. 2026
(dépôt HLC, commit 92f037af ; comptes, crédits gagnés en jouant, codes de chapitre, sans paiement depuis la correction B12).

- `hlc.helioso.com/` redirige (302) vers https://www.helioso.com/learning-center : la racine pourra redevenir l'espace client.
- `hlc.helioso.com/spaceplan` ouvre l'accueil de SpacePlan (`/index.html`) ; les autres adresses de l'archive marchent comme avant.
- Ses conditions et sa politique de confidentialité restent les siennes (`/TermsofUse`, `/PrivacyPolicy`), réécrites en français et en
  anglais : les textes sont dans `hebergement/hlc-corrections/`, leur date dans `corriger-hlc.js`.
- `corriger-hlc.js` corrige l'archive après chaque copie (B12) : pages légales, contact, tarifs retirés (redirigés vers Nos jeux), packs de
  crédits payants remplacés par des crédits offerts dans la boutique, Google Analytics retiré, liens de pied de page. Il s'arrête s'il ne trouve pas ce qu'il attend.

Publier : `node hebergement/preparer-hlc.js` (copie le dossier `public/` de ce commit dans `hebergement/hlc-archive/`,
ignoré par git, sans toucher au dossier de travail du dépôt HLC), puis `firebase deploy --only hosting:hlc`.
**Ne plus déployer l'hébergement depuis les dépôts HLC ou HLCv2.0** : leur `firebase.json` n'a pas ces redirections.
Le projet, sa base de données, ses comptes et ses fonctions sont gardés pour les licences et le multijoueur d'Orbit.
