# Le jeu (prototype web)

Le code du prototype web de Helioso Orbit, écrit avec Claude Code. Les règles techniques sont dans `CLAUDE.md` et dans la section 12 du GDD.

| Dossier | Contenu | État |
|---|---|---|
| `plateau/` | La démo animée du plateau (`docs/jeu/spec-prototype-plateau.md`). Elle s'ouvre en double-cliquant sur `index.html`, sans serveur. | Démo complète et démo courte en cours de relecture |
| `plateau/js/moteur.js` | Le moteur de règles du jeu (`docs/jeu/spec-jeu-n1.md`) : l'état de la partie et les actions de l'équipe, sans dessin. Tests : `node game/plateau/tests/test-moteur.js` | Fait (6 déc. 2026) |
| `plateau/jeu.html` | L'écran du jeu (`js/jeu.js`, `js/panneau-jeu.js`, `jeu.css`) : le plateau de la démo, piloté par le moteur ; un panneau d'actions par temps, le chrono, K6. `jeu.html?nouvelle=1` recommence une partie | Codé (6 déc. 2026), à valider en jouant |
| `spaceplan-builds/` | Le code repris de SpacePlan (prototype, PoC, alpha, bêta), joué à chaque release (`docs/jeu/builds-spaceplan.md`) | Repris tel quel, à adapter en S2 |

Le moteur de règles est écrit (6 déc. 2026). L'écran du jeu (`plateau/jeu.html`) appelle les mêmes fonctions d'affichage que le script de la démo : le moteur décide, l'écran anime puis redessine le plateau à partir de l'état de la partie.
