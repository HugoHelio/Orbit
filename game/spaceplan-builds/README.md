# Les versions jouables de SpacePlan

Le mini-jeu SpacePlan (un shoot'em up en JavaScript sur `canvas`) à ses 4 étapes de développement (dans Orbit : MVP, Mise à jour, Alpha, Beta ; voir `docs/jeu/builds-spaceplan.md`), repris du projet SpacePlan (même titulaire) et désormais sous **licence Helioso** (voir `LICENSE.md` à la racine).

| Dossier | Étape | Source d'origine |
|---|---|---|
| `1-mvp/` | MVP (conception) : les 5 *Must* | `SP-C14-Proto-SpacePlan-Playtest` |
| `2-update/` | Mise à jour (pré-production) : F11, F15, F17 | `SP-PP25-PoC-SpacePlan-Playtest` |
| `3-alpha/` | Alpha (production) | `SP-PR13-Alpha-Playtest` |
| `4-beta/` | Bêta (finalisation), avec ses images | `SP-CL10-Beta-SpacePlan-Playtest` |
| `assets/img/` | Images partagées (vaisseaux, aliens, compte à rebours) | `public/assets/img` |

**État (5 déc. 2026) :** **le MVP et la Mise à jour sont jouables seuls** : `1-mvp/index.html` et `2-update/index.html` (`?lang=en` pour l'anglais). Ils partagent un seul moteur, `star-squadron.js` (le code du MVP), avec un interrupteur par fonctionnalité publiée : chaque page dit les siennes (`window.BUILD = { f: ["F17", "F18"] }`), et l'adresse peut les changer pour essayer (`?f=F17`). Les textes viennent du fichier du scénario du plateau ; la page commune est `builds.css`. La démo ouvre le MVP à la fin du cycle 1 et la Mise à jour à la fin du cycle 2. `2-update/game.js` (la base SpacePlan PP25) et les dossiers Alpha et Beta sont copiés tels quels, pour référence. Ils dépendent encore de la plateforme SpacePlan (`SP-main.js`, jQuery, chemins `../../../assets/`). Les rendre jouables seuls, dans le navigateur, est une tâche du sprint S3. *Le 12 déc. 2026 (GDD 0.61) : vaisseau et aliens 25 % plus petits et grille de 5 × 3 dans toutes les builds (`star-squadron.js`).*

**Usage dans Orbit : Studio :** à chaque release, l'équipe joue à la version qui correspond à ce qu'elle a livré. Plus tard, le jeu numérique activera les fonctionnalités une par une (voir la section 12 du GDD).
