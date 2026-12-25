// Les dessins d'ARTY pour Média local : node game/media-local/outils/arty.js (écrit dans images/arty/).
// Trois styles (a Sobre, b Affiche, c Kermesse), trois étapes qui doivent se distinguer du premier coup d'œil :
//   jet : le premier jet, simple ; choix2 : une autre idée (le pont, le grand soleil, une grille) ; retouche : le premier jet, fini par Sam.
// Le premier jet du style c est raté : le nom de la ville est mal écrit, et la date n'existe pas.
const fs = require("fs"), path = require("path"), SORTIE = path.join(__dirname, "../images/arty");
const STYLES = {
  a: { fond: "#f0f3f0", fort: "#1f3a34", vif: "#c9dccf", eau: "#7fa99b", encre: "#1f3a34", papier: "#ffffff", or: "#e8c46a", r: 3, police: "Georgia, serif" },
  b: { fond: "#fff1cf", fort: "#e2401b", vif: "#ffd84d", eau: "#2a7f9e", encre: "#2a1236", papier: "#fffaf0", or: "#ffd84d", r: 0, police: "Arial Black, Impact, sans-serif" },
  c: { fond: "#d8ff3e", fort: "#ff2fa8", vif: "#35e0ff", eau: "#7a00d1", encre: "#7a00d1", papier: "#fff36b", or: "#35e0ff", r: 22, police: "Comic Sans MS, cursive" },
  c2: { fond: "#fff3d6", fort: "#c2307e", vif: "#ffc531", eau: "#2f8fa8", encre: "#4a1650", papier: "#ffffff", or: "#ffc531", r: 16, police: "Trebuchet MS, sans-serif" }
};
const svg = (L, H, d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${H}" width="${L}" height="${H}">${d}</svg>\n`;
const rond = (x, y, r, c, plus = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${plus}/>`;
const bloc = (x, y, l, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="${r}" fill="${c}"/>`;
const trace = (d, c, e, plus = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linecap="round" ${plus}/>`;
const rayons = (x, y, r, c, long = 9, n = 12, e = 4) => Array.from({ length: n }, (_, k) => { const a = k * 2 * Math.PI / n, p = (q) => `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; return trace(`M${p(r + 5)}L${p(r + 5 + long)}`, c, e); }).join("");
const feu = (x, y, r, c, c2) => rayons(x, y, r * 0.2, c, r * 0.6, 10, 2.5) + Array.from({ length: 10 }, (_, k) => { const a = k * Math.PI / 5; return rond((x + (r + 3) * Math.cos(a)).toFixed(1), (y + (r + 3) * Math.sin(a)).toFixed(1), 2.2, c2); }).join("");

// Les mots écrits sur les dessins : le français dans images/arty/, l'anglais dans images/en/arty/.
const MOTS = {
  fr: { dossier: SORTIE, faux: "30 FÉVRIER", date: "SAMEDI 26 JUIN", haut: "LA NUIT DES", bas: "ENTREPRENEURS", jours: ["SAM", "DIM", "VEN"] },
  en: { dossier: path.join(__dirname, "../images/en/arty"), faux: "30 FEBRUARY", date: "SATURDAY 26 JUNE", haut: "ENTREPRENEURS'", bas: "NIGHT", jours: ["SAT", "SUN", "FRI"] }
};
for (const X of [MOTS.fr, MOTS.en]) for (const etape of ["jet", "choix2", "retouche"]) for (const p of ["a", "b", "c"]) {
  const rate = p === "c" && etape === "jet", s = STYLES[p === "c" && !rate ? "c2" : p], fini = etape === "retouche";
  const nom = rate ? "ORBLELE" : "ORBELLE", date = rate ? X.faux : X.date;
  const T = (x, y, t, k, c = s.encre, ancre = "middle") => `<text x="${x}" y="${y}" font-family="${s.police}" font-size="${k}" font-weight="800" text-anchor="${ancre}" fill="${c}">${t}</text>`;
  const vagues = (y, c, e = 7) => trace(`M20 ${y}q20-14 40 0t40 0 40 0 40 0`, c, e);
  const cadre = (c) => bloc(0, 0, 200, 240, c, s.r);
  const triste = (x, y) => rate ? trace(`M${x - 9} ${y - 6}v6M${x + 9} ${y - 6}v6M${x - 12} ${y + 14}q12-10 24 0`, s.encre, 4) : "";
  const maisons = (y) => [30, 66, 112, 148].map((x, k) => { const h = 26 + (k % 2) * 12; return `<path d="M${x} ${y}v-${h}l13-12 13 12v${h}z" fill="${[s.papier, s.vif, s.papier, s.eau][k]}"/>` + (fini ? [[5, 24], [15, 24], [5, 12], [15, 12]].map(([a, b]) => bloc(x + a, y - b, 6, 7, k === 1 ? s.fort : s.or)).join("") + `<path d="M${x - 3} ${y - h + 1}l16-15 16 15" fill="none" stroke="${s.encre}" stroke-width="4"/>` : ""); }).join("");
  // Le pont à trois arches : l'idée du deuxième choix.
  const pont = (x, y, l, c, trou) => bloc(x, y, l, l * 0.3, c) + [0, 1, 2].map((k) => { const w = l / 3, r = w * 0.36, cx = x + w * (k + 0.5); return `<path d="M${cx - r} ${y + l * 0.3}v-${l * 0.06}a${r} ${r} 0 0 1 ${2 * r} 0v${l * 0.06}z" fill="${trou}"/>`; }).join("") + bloc(x - l * 0.05, y - l * 0.05, l * 1.1, l * 0.07, c);
  const lampions = `${trace("M0 14q50 26 100 12t100 6", s.papier, 2)}` + [[22, 24], [55, 30], [90, 28], [126, 24], [165, 26]].map(([x, y], k) => rond(x, y, 8, k % 2 ? s.vif : s.papier) + trace(`M${x - 4} ${y}h8`, s.fort, 1.5)).join("");
  const gens = (y) => [38, 58, 92, 128, 152].map((x, k) => rond(x, y - 15, 4.5, s.papier) + `<path d="M${x - 6} ${y}v-6q0-5 6-5t6 5v6z" fill="${[s.vif, s.papier, s.or, s.papier, s.vif][k]}"/>`).join("");
  const lignes = (r) => [0, 1, 2].map((k) => { const y = 106 + k * 42; return bloc(12, y, 176, 35, rate ? s.vif : s.fond, r) + rond(32, y + 17, 11, [s.fort, s.vif, s.eau][k]) + (fini ? [trace(`M29 ${y + 22}v-10l8-2v9`, s.papier, 2.5), trace(`M25 ${y + 14}h14l-2 9h-10z`, s.encre, 2.2), trace(`M27 ${y + 18}l4 4 7-9`, s.papier, 2.8)][k] + bloc(150, y + 10, 30, 15, [s.fort, s.eau, s.fort][k], 7) + T(165, y + 21, X.jours[k], 8.5, s.papier) : "") + bloc(52, y + 9, [84, 74, 90][k], 6, rate ? s.papier : s.encre, 3) + bloc(52, y + 21, [58, 80, 50][k], 4, s.eau, 2); }).join("");
  const images = etape === "choix2" ? {
    // Une autre idée : le pont pour emblème, fond en couleur, texte au-dessus.
    logo: cadre(s.fort) + rond(100, 124, 44, s.vif) + bloc(0, 150, 200, 90, s.fort) + T(100, 56, nom, 33, s.papier) + pont(30, 124, 140, s.papier, s.fort) + vagues(186, s.eau, 6) + T(100, 224, "LIVE", 22, s.vif),
    affiche: cadre(s.papier) + rond(100, 118, 62, s.vif) + rayons(100, 118, 62, s.vif, 26, 20, 5) + pont(20, 132, 160, s.encre, s.vif) + bloc(0, 180, 200, 60, s.papier) + T(100, 30, X.haut, X === MOTS.en ? 17 : 19, s.fort) + T(100, 52, X.bas, X === MOTS.en ? 22 : 18, s.encre) + bloc(24, 196, 152, 28, s.fort, 14) + T(100, 215, date, 13, s.papier),
    page: cadre(s.fond) + T(12, 24, nom + " LIVE", 14, s.fort, "start") + [[12, 36, s.fort], [104, 36, s.eau], [12, 134, s.vif], [104, 134, s.encre]].map(([x, y, c], k) => bloc(x, y, 84, 90, s.papier, s.r / 2) + bloc(x, y, 84, 52, c, s.r / 2) + [pont(x + 16, y + 26, 52, s.papier, c), rond(x + 42, y + 26, 13, s.papier), trace(`M${x + 34} ${y + 38}v-20l16-4v18`, s.encre, 4), rond(x + 42, y + 28, 10, s.vif) + rayons(x + 42, y + 28, 10, s.vif, 5, 8, 3)][k] + bloc(x + 8, y + 62, 60, 6, s.encre, 3) + bloc(x + 8, y + 75, 40, 4, s.eau, 2)).join("")
  } : {
    logo: cadre(s.papier) + (fini ? rond(100, 88, 72, s.vif) + rond(100, 88, 67, s.papier) : "") + rond(100, 88, 62, s.fort) + rond(100, fini ? 70 : 74, 24, s.vif) + triste(100, 74) + (fini ? rayons(100, 70, 24, s.vif) + `<g transform="translate(47 38) scale(.53)">${maisons(130)}</g>` : "") + `<g transform="translate(20 0) scale(.8 1)">${vagues(112, s.papier)}${fini ? vagues(126, s.eau, 6) : ""}</g>` + T(100, 190, nom, 30) + (fini ? bloc(66, 200, 68, 24, s.fort, 12) + T(100, 218, "LIVE", 17, s.papier) : T(100, 216, "LIVE", 22, s.fort)),
    affiche: cadre(s.fort) + (fini ? lampions + feu(36, 124, 17, s.vif, s.papier) + feu(164, 120, 20, s.papier, s.vif) + feu(100, 124, 12, s.or, s.or) : "") + T(100, fini ? 66 : 72, X.haut, X === MOTS.en ? 17 : fini ? 21 : 18, s.papier) + T(100, fini ? 90 : 96, X.bas, X === MOTS.en ? 24 : fini ? 18 : 17, s.vif) + (fini ? "" : rond(178, 122, 9, s.vif) + (rate ? triste(178, 122) : "")) + maisons(186) + bloc(0, 186, 200, 54, s.eau) + (fini ? `<g opacity=".55">${[43, 79, 125, 161].map((x) => bloc(x - 5, 190, 10, 16, s.or, 4)).join("")}</g>` + gens(190) + bloc(22, 208, 156, 25, s.encre, 12) + T(100, 226, date, 14, s.papier) : T(100, 226, date, 15, s.papier)),
    page: cadre(s.papier) + bloc(0, 0, 200, 34, s.fort, s.r) + (fini ? rond(20, 17, 10, s.vif) + trace("M13 20q4-4 7 0t7 0", s.fort, 3) + T(38, 22, nom + " LIVE", 13, s.papier, "start") + bloc(160, 9, 30, 16, s.vif, 8) : T(58, 23, nom + " LIVE", 12, s.papier)) + bloc(12, 44, 176, 52, fini ? s.eau : s.vif, s.r / 2) + (fini ? feu(160, 62, 11, s.vif, s.papier) + rond(36, 60, 8, s.vif) + `<g transform="translate(42 26) scale(.58)">${maisons(120)}</g>` : "") + lignes(s.r / 2)
  };
  const decor = bloc(0, 0, 640, 400, s.fond) + rond(etape === "choix2" ? 320 : 560, etape === "choix2" ? 250 : 70, etape === "choix2" ? 120 : 42, s.vif) + (fini ? rayons(560, 70, 42, s.vif, 16, 14, 6) + `<g transform="translate(60 20) scale(1.6)">${maisons(186)}</g><g transform="translate(330 40) scale(1.5)">${maisons(186)}</g>` + `<g transform="scale(3.2 1.6)">${lampions}</g>` : etape === "choix2" ? pont(140, 280, 360, s.fort, s.vif) : "") +
    `<path d="M0 330q90-40 180 0t180 0 180 0 180 0v90H0z" fill="${s.eau}"/>` + (fini ? `<path d="M0 362q90-34 180 0t180 0 180 0 180 0v60H0z" fill="${s.fort}" opacity=".6"/>` : "");
  fs.mkdirSync(path.join(X.dossier, etape), { recursive: true });
  for (const k in images) fs.writeFileSync(path.join(X.dossier, etape, `${k}-${p}.svg`), svg(200, 240, images[k]));
  fs.writeFileSync(path.join(X.dossier, etape, `decor-${p}.svg`), svg(640, 400, decor));
}
console.log("Dessins d'ARTY écrits dans " + SORTIE);
