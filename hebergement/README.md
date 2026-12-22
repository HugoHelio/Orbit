# Hébergement d'Helioso Orbit

Le jeu est en ligne en **bêta publique** (GDD 1.19) sur le site Firebase `helioso-orbit` du projet
`helioso-virtual-center` (le projet du Helioso Learning Center) :

- https://orbit.helioso.com (domaine personnalisé, une fois le DNS configuré) ;
- https://helioso-orbit.web.app (adresse Firebase, toujours valable).

`/` mène à l'écran-titre du jeu (`/game/plateau/jeu`), `/play` à la version anglaise.

## Publier une nouvelle version

Avec l'accord de l'utilisateur seulement :

```
node hebergement/preparer.js
firebase deploy --only hosting:orbit
```

`preparer.js` copie le jeu dans `hebergement/en-ligne/` (ignoré par git), avec la même arborescence que le dépôt,
sans les tests, les outils ni les pages de travail (`essais.html`). Les fichiers du jeu sont gardés 5 minutes en cache
par les navigateurs, les images un jour : une correction est visible très vite.

## hlc.helioso.com

Le site par défaut du même projet (`helioso-virtual-center`, cible `hlc`) n'affiche plus l'ancien Helioso Learning Center
(SpacePlan) : toutes ses adresses redirigent en 301 vers https://www.helioso.com/learning-center, et ses anciennes pages
légales vers celles de helioso.com. `firebase deploy --only hosting:hlc` pour le republier.
**Ne plus déployer l'hébergement depuis les dépôts HLC ou HLCv2.0** : cela remettrait l'ancien site en ligne.
Le projet, sa base de données, ses comptes et ses fonctions sont gardés pour les licences et le multijoueur.
