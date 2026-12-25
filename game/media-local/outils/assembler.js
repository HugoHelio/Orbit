// Rassemble la maquette (sans le plateau) dans un dossier autonome, à ouvrir ou à partager tel quel.
// Usage : node game/media-local/outils/assembler.js <dossier de sortie>
const fs = require("fs"), path = require("path");
const ICI = path.join(__dirname, ".."), PLATEAU = path.join(ICI, "../plateau"), SORTIE = process.argv[2];
if (!SORTIE) { console.error("Donner le dossier de sortie."); process.exit(1); }
const ecrire = (nom, contenu) => { const f = path.join(SORTIE, nom); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, contenu); };
const lire = (f) => fs.readFileSync(f, "utf8");

ecrire("index.html", lire(path.join(ICI, "index.html")).replace(/\.\.\/plateau\//g, "plateau/").replace(/\s*<a class="appel" id="lien-jeu".*<\/a>/, ""));
for (const f of ["maquette.css", "maquette.js", "js/cartes-media.js", "js/cartes-media-en.js", "site/donnees-en.js", "site/site.css", "site/site.js", "site/donnees.js", "site/ville-relief.js", "site/carte-jeu.js", "site/organisateurs.js", "site/organisateurs.css"]) ecrire(f, fs.readFileSync(path.join(ICI, f)));
ecrire("site/index.html", lire(path.join(ICI, "site/index.html")).replace(/\.\.\/\.\.\/plateau\//g, "../plateau/"));
ecrire("plateau/style.css", fs.readFileSync(path.join(PLATEAU, "style.css")));
for (const f of fs.readdirSync(path.join(PLATEAU, "polices"))) ecrire("plateau/polices/" + f, fs.readFileSync(path.join(PLATEAU, "polices", f)));
console.log("Maquette assemblée dans " + SORTIE);
