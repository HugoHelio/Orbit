// Prépare le dossier mis en ligne sur orbit.helioso.com (hebergement/en-ligne, ignoré par git) : une copie du jeu,
// avec la même arborescence que le dépôt (les chemins relatifs « ../../assets » et « ../plateau » restent justes),
// sans les pages et fichiers de travail. Usage : node hebergement/preparer.js, puis
// firebase deploy --only hosting:orbit   (voir hebergement/README.md).
const fs = require('fs');
const path = require('path');

const racine = path.join(__dirname, '..');
const sortie = path.join(__dirname, 'en-ligne');
const dossiers = ['game/plateau', 'game/spaceplan-builds', 'game/media-local', 'assets'];
// Pages et fichiers de travail, jamais en ligne.
const exclus = [/[\\/]tests([\\/]|$)/, /[\\/]outils([\\/]|$)/, /__pycache__/, /[\\/]essais\.html$/, /[\\/]essai-[^\\/]*\.html$/,
  /media-local[\\/](index\.html|maquette\.(js|css))$/, /\.(py|md|log)$/, /[\\/]\./];

fs.rmSync(sortie, { recursive: true, force: true });
let n = 0, octets = 0;
function copier(src, dst) {
  if (exclus.some((r) => r.test(src))) return;
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const f of fs.readdirSync(src)) copier(path.join(src, f), path.join(dst, f));
  } else {
    fs.copyFileSync(src, dst);
    n += 1; octets += st.size;
  }
}
for (const d of dossiers) copier(path.join(racine, d), path.join(sortie, d));
copier(path.join(__dirname, 'accueil'), sortie);      // la racine du site : le choix du scénario
console.log(`hebergement/en-ligne : ${n} fichiers, ${(octets / 1048576).toFixed(1)} Mo`);
