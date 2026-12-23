// Prépare hlc.helioso.com : l'archive jouable de SpacePlan (2024), le premier jeu d'Helioso, telle qu'elle était en
// ligne le 16 févr. 2026 (dépôt HLC, commit « deployment feb » / 92f037af). Copie le dossier public/ de ce commit dans
// hebergement/hlc-archive/ (ignoré par git), sans toucher au dossier de travail du dépôt HLC (modifications en cours).
// Puis corrige les pages légales, les tarifs, les achats et Google Analytics (corriger-hlc.js, hlc-corrections/).
// Usage : node hebergement/preparer-hlc.js, puis firebase deploy --only hosting:hlc (voir hebergement/README.md).
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const COMMIT = '92f037afb1b09145dcb6f2e1221c745ef06b45c6';
const depot = path.join(__dirname, '..', '..', 'HLC');
const sortie = path.join(__dirname, 'hlc-archive');
if (!fs.existsSync(path.join(depot, '.git'))) throw new Error('Dépôt HLC introuvable : ' + depot);

fs.rmSync(sortie, { recursive: true, force: true });
fs.mkdirSync(sortie, { recursive: true });
const archive = path.join(sortie, '..', 'hlc-archive.tar');
execSync(`git -C "${depot}" archive --format=tar -o "${archive}" ${COMMIT} public`);
// Chemins relatifs : le tar de Git Bash prend « C: » pour un serveur distant.
execSync('tar -xf hlc-archive.tar -C hlc-archive --strip-components=1', { cwd: __dirname });
fs.rmSync(archive);
const pages = require('./corriger-hlc.js')(sortie);
let n = 0;
(function compter(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) f.isDirectory() ? compter(path.join(d, f.name)) : n++; })(sortie);
console.log(`hebergement/hlc-archive : ${n} fichiers (SpacePlan, commit ${COMMIT.slice(0, 8)}, ${pages} pieds de page corrigés)`);
