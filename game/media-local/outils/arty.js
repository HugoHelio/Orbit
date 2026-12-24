// Les dessins d'ARTY pour Média local : node game/media-local/outils/arty.js (écrit dans images/arty/).
// Trois styles (a Sobre, b Affiche, c Kermesse), trois étapes : jet (le premier jet), choix2 (fiche claire), retouche (par Sam).
// Le premier jet du style c est raté : le nom de la ville est mal écrit, et la date n'existe pas.
const fs = require("fs"), path = require("path"), SORTIE = path.join(__dirname, "../images/arty");
const STYLES = {
  a: { fond: "#f0f3f0", fort: "#1f3a34", vif: "#c9dccf", eau: "#7fa99b", encre: "#1f3a34", papier: "#ffffff", r: 3, police: "Georgia, serif" },
  b: { fond: "#fff1cf", fort: "#e2401b", vif: "#ffd84d", eau: "#2a7f9e", encre: "#2a1236", papier: "#fffaf0", r: 0, police: "Arial Black, Impact, sans-serif" },
  c: { fond: "#d8ff3e", fort: "#ff2fa8", vif: "#35e0ff", eau: "#7a00d1", encre: "#7a00d1", papier: "#fff36b", r: 22, police: "Comic Sans MS, cursive" },
  c2: { fond: "#fff3d6", fort: "#c2307e", vif: "#ffc531", eau: "#2f8fa8", encre: "#4a1650", papier: "#ffffff", r: 16, police: "Trebuchet MS, sans-serif" }
};
const svg = (L, H, d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${H}" width="${L}" height="${H}">${d}</svg>\n`;
for (const etape of ["jet", "choix2", "retouche"]) for (const p of ["a", "b", "c"]) {
  const rate = p === "c" && etape === "jet", s = STYLES[p === "c" && !rate ? "c2" : p], n = { jet: 0, choix2: 1, retouche: 2 }[etape];
  const nom = rate ? "ORBLELE" : "ORBELLE", date = rate ? "30 FÉVRIER" : "SAMEDI 5 JUIN";
  const T = (x, y, t, k, c = s.encre, g = 800) => `<text x="${x}" y="${y}" font-family="${s.police}" font-size="${k}" font-weight="${g}" text-anchor="middle" fill="${c}">${t}</text>`;
  const vagues = (y, c, e = 7) => `<path d="M20 ${y}q20-14 40 0t40 0 40 0 40 0" fill="none" stroke="${c}" stroke-width="${e}" stroke-linecap="round"/>`;
  const soleil = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${s.vif}"/>` + (n ? Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6; return `<path d="M${x + (r + 5) * Math.cos(a)} ${y + (r + 5) * Math.sin(a)}L${x + (r + 13) * Math.cos(a)} ${y + (r + 13) * Math.sin(a)}" stroke="${s.vif}" stroke-width="4" stroke-linecap="round"/>`; }).join("") : "") + (rate ? `<path d="M${x - 9} ${y - 6}v6M${x + 9} ${y - 6}v6M${x - 12} ${y + 14}q12-10 24 0" stroke="${s.encre}" stroke-width="4" fill="none"/>` : "");
  const maisons = (y) => [30, 66, 112, 148].map((x, k) => `<path d="M${x} ${y}v-${26 + (k % 2) * 12}l13-12 13 12v${26 + (k % 2) * 12}z" fill="${[s.papier, s.vif, s.papier, s.eau][k]}"/>` + (n ? `<rect x="${x + 9}" y="${y - 18}" width="8" height="10" fill="${k === 1 ? s.fort : s.vif}"/>` : "")).join("");
  const cadre = (c) => `<rect width="200" height="240" rx="${s.r}" fill="${c}"/>`;
  const lampions = n > 1 ? `<path d="M0 18q100 34 200 0" fill="none" stroke="${s.papier}" stroke-width="2"/>` + [25, 62, 100, 138, 175].map((x, k) => `<circle cx="${x}" cy="${[27, 35, 38, 35, 27][k]}" r="7" fill="${k % 2 ? s.vif : s.papier}"/>`).join("") : "";
  const images = {
    logo: cadre(s.papier) + `<circle cx="100" cy="88" r="62" fill="${s.fort}"/>` + soleil(100, 74, 24) + `<g transform="translate(20 0) scale(.8 1)">${vagues(108, s.papier)}${n ? vagues(124, s.papier, 5) : ""}</g>` + T(100, 188, nom, 30) + T(100, 216, "LIVE", 22, s.fort),
    affiche: cadre(s.fort) + lampions + T(100, 72, "LA NUIT DES", 18, s.papier) + T(100, 96, "ENTREPRENEURS", 17, s.vif) + soleil(176, 118, 9) + maisons(186) + `<rect y="186" width="200" height="54" fill="${s.eau}"/>` + (n ? `<g opacity=".5">${vagues(200, s.papier, 3)}</g>` : "") + T(100, 226, date, 15, s.papier),
    page: cadre(s.papier) + `<rect width="200" height="34" rx="${s.r}" fill="${s.fort}"/>` + T(58, 23, nom + " LIVE", 12, s.papier) + (n ? `<rect x="12" y="44" width="176" height="52" rx="${s.r / 2}" fill="${s.eau}"/>` + `<g transform="translate(60 52) scale(.4)">${maisons(108)}</g>` : `<rect x="12" y="44" width="176" height="52" rx="${s.r / 2}" fill="${s.vif}"/>`) +
      [0, 1, 2].map((k) => `<rect x="12" y="${106 + k * 42}" width="176" height="35" rx="${s.r / 2}" fill="${rate ? s.vif : s.fond}"/><circle cx="32" cy="${123 + k * 42}" r="10" fill="${[s.fort, s.vif, s.eau][k]}"/><rect x="52" y="${115 + k * 42}" width="${[92, 74, 104][k]}" height="6" rx="3" fill="${rate ? s.papier : s.encre}"/><rect x="52" y="${127 + k * 42}" width="${[58, 80, 50][k]}" height="4" rx="2" fill="${s.eau}"/>`).join("")
  };
  fs.mkdirSync(path.join(SORTIE, etape), { recursive: true });
  for (const k in images) fs.writeFileSync(path.join(SORTIE, etape, `${k}-${p}.svg`), svg(200, 240, images[k]));
  fs.writeFileSync(path.join(SORTIE, etape, `decor-${p}.svg`), svg(640, 400, `<rect width="640" height="400" fill="${s.fond}"/><path d="M0 330q90-40 180 0t180 0 180 0 180 0v90H0z" fill="${s.eau}"/>${n ? `<path d="M0 362q90-34 180 0t180 0 180 0 180 0v60H0z" fill="${s.fort}" opacity=".6"/>` : ""}<circle cx="560" cy="70" r="42" fill="${s.vif}"/>`));
}
console.log("Dessins d'ARTY écrits dans " + SORTIE);
