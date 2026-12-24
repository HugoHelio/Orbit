// La ville d'Orbelle, en petit jeu : on s'y promène avec un habitant, vue de dessus, en pixels.
// Tout est dessiné ici, sans image. La ville reprend le plan du site (window.VILLE, 560 × 280) : 1 case = 10 unités.
// site.js lui dit qui se promène et où il va ; elle répond « arrivé », « étoile », « oie », « tampon ».
//   const ville = VilleJeu.creer(canvas, { extra, on, B, C, m, fin, nuit, auto, dire(type, valeur) });
//   ville.habitant(couleurs) ; ville.aller(lieu, options) ; ville.libre() ; ville.lampions(ms, fini)
(function () {
  const T = 16, COL = 56, LIG = 28;
  // Les couleurs du décor : une image, la même dans les deux thèmes (comme les builds de Star Squadron).
  const K = { herbe: "#8fc866", herbe2: "#83bb5c", rue: "#e9d9b0", rue2: "#dcc896", eau: "#4aa3d8", eau2: "#7cc3ea", pont: "#b98350", pont2: "#8f5f36", place: "#d9d3c7", place2: "#c8c0b1",
    ombre: "rgba(20,40,30,.22)", encre: "#24313d", mur: "#fff4dc", toits: ["#d9573f", "#c94f7c", "#4d77b8", "#e39a32", "#5c9a78"], fenetre: "#8fd3ee", porte: "#7a4a2b", tronc: "#7b5230", feuille: "#3f8f4c", feuille2: "#57ab5d", pelouse: "#6fbf5a",
    blanc: "#ffffff", or: "#ffd23e", orange: "#f28a1c", rouge: "#e0432f", nuit: "rgba(12,18,58,.62)" };
  const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function hasard(g) { return () => ((g = (g * 16807) % 2147483647) / 2147483647); }

  // --- Le plan ---------------------------------------------------------------------------------------------
  const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  const fleuve = [];
  for (let i = 0; i <= 200; i++) { const t = i / 200;
    fleuve.push([bez(-10, 120, 190, 262, t), bez(262, 250, 214, 176, t)], [bez(262, 334, 420, 570, t), bez(176, 138, 178, 132, t)]); }
  const rive = (x) => fleuve.reduce((a, p) => (Math.abs(p[0] - x) < Math.abs(a[0] - x) ? p : a))[1];

  const LIEUX = window.VILLE.fr.lieux, BATIS = { halle: 3, tanneurs: 1, mediatheque: 2, musee: 4 };
  const caseDe = (l) => ({ x: Math.round(LIEUX[l].x / 10), y: Math.round(LIEUX[l].y / 10) });
  const BOUTIQUES = [{ id: "pain", x: 25, y: 8, nom: "PAIN" }, { id: "cafe", x: 34, y: 14, nom: "CAFÉ" }, { id: "velo", x: 43, y: 17, nom: "VÉLO" }];

  function plan() {
    const g = Array.from({ length: LIG }, () => Array(COL).fill("h")), solide = Array.from({ length: LIG }, () => Array(COL).fill(false));
    const poser = (x, y, v) => { if (g[y] && g[y][x] !== undefined) g[y][x] = v; };
    const H = [[9, 0, 40], [21, 0, 22], [6, 33, 56], [25, 0, 56], [20, 26, 53]], V = [[6, 0, 28], [15, 3, 28], [21, 0, 16], [30, 6, 25], [40, 0, 14], [51, 0, 28]];
    H.forEach(([y, a, b]) => { for (let x = a; x < b; x++) { poser(x, y, "r"); poser(x, y + 1, "r"); } });
    V.forEach(([x, a, b]) => { for (let y = a; y < b; y++) { poser(x, y, "r"); poser(x + 1, y, "r"); } });
    for (let y = 6; y < 12; y++) for (let x = 17; x < 25; x++) poser(x, y, "p");
    for (let x = 0; x < COL; x++) { const ry = rive(x * 10 + 5);
      for (let y = 0; y < LIG; y++) if (Math.abs(y * 10 + 5 - ry) < 15) { const pont = [6, 7, 15, 16, 30, 31, 51, 52].includes(x); g[y][x] = pont ? "b" : "e"; solide[y][x] = !pont; } }
    const maisons = [], arbres = [];
    const bloquer = (x, y, l, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + l; i++) if (solide[j]) solide[j][i] = true; };
    for (const l in BATIS) { const c = caseDe(l); maisons.push({ x: c.x - 2, y: c.y - 3, l: 5, h: 2, toit: BATIS[l], nom: l }); bloquer(c.x - 2, c.y - 3, 5, 2); }
    maisons.push({ x: 25, y: 3, l: 5, h: 2, toit: 0, nom: "mairie" }); bloquer(25, 3, 5, 2);
    BOUTIQUES.forEach((b) => { maisons.push({ x: b.x, y: b.y - 2, l: 3, h: 1, toit: 0, boutique: b }); bloquer(b.x, b.y - 2, 3, 1); });
    const r = hasard(4242), prises = Object.keys(LIEUX).map(caseDe);
    const libre = (x, y, l, h) => { for (let j = y - 2; j < y + h + 1; j++) for (let i = x - 1; i < x + l + 1; i++) {
      if (!g[j] || g[j][i] === undefined || solide[j][i]) return false;
      if (j >= y - 1 && j < y + h && i >= x && i < x + l && g[j][i] !== "h") return false; }
      return prises.every((p) => Math.abs(p.x - x - 1) > 4 || Math.abs(p.y - y) > 3); };
    const parc = (x, y) => (x >= 36 && x < 49 && y >= 8 && y < 13) || (x >= 43 && x < 51 && y >= 19 && y < 25);
    for (let k = 0; k < 900; k++) { const x = 1 + Math.floor(r() * 52), y = 2 + Math.floor(r() * 24);
      if (!parc(x, y) && !parc(x + 2, y) && libre(x, y, 3, 1)) { maisons.push({ x, y, l: 3, h: 1, toit: Math.floor(r() * 5) }); bloquer(x, y, 3, 1); } }
    for (let k = 0; k < 240; k++) { const x = Math.floor(r() * COL), y = Math.floor(r() * LIG), dans = x >= 36 && x < 49 && y >= 8 && y < 13;
      if (g[y][x] !== "h" || solide[y][x] || (!dans && r() < 0.45) || (x >= 43 && x < 51 && y >= 19 && y < 25)) continue;
      if (prises.some((p) => Math.abs(p.x - x) < 2 && Math.abs(p.y - y) < 2)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([i, j]) => solide[y + j] && solide[y + j][x + i])) continue;
      arbres.push({ x, y }); solide[y][x] = true; }
    return { g, solide, maisons, arbres };
  }
  const P = plan();
  const libreEn = (x, y) => y >= 0 && y < LIG && x >= 0 && x < COL && !P.solide[y][x];

  // Le plus court chemin, case par case (largeur d'abord).
  function chemin(de, vers) {
    const avant = new Map(), cle = (x, y) => y * COL + x, file = [[de.x, de.y]];
    avant.set(cle(de.x, de.y), null);
    while (file.length) {
      const [x, y] = file.shift();
      if (x === vers.x && y === vers.y) { const c = []; let k = cle(x, y); while (k !== null) { c.unshift({ x: k % COL, y: Math.floor(k / COL) }); k = avant.get(k); } return c; }
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + i, b = y + j; if (libreEn(a, b) && !avant.has(cle(a, b))) { avant.set(cle(a, b), cle(x, y)); file.push([a, b]); } }
    }
    return null;
  }
  // La case libre la plus proche (un clic sur un toit mène devant la maison).
  function proche(x, y) {
    for (let r = 0; r < 8; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && libreEn(x + i, y + j)) return { x: x + i, y: y + j };
    return caseDe("pont");
  }

  // --- Le décor fixe, dessiné une fois ---------------------------------------------------------------------------
  function sol() {
    const c = document.createElement("canvas"); c.width = COL * T; c.height = LIG * T;
    const x = c.getContext("2d"), r = hasard(77), F = (coul, a, b, l, h) => { x.fillStyle = coul; x.fillRect(a, b, l, h); };
    for (let j = 0; j < LIG; j++) for (let i = 0; i < COL; i++) { const v = P.g[j][i], a = i * T, b = j * T;
      F({ h: K.herbe, r: K.rue, e: K.eau, b: K.pont, p: K.place }[v], a, b, T, T);
      if (v === "h") { for (let k = 0; k < 3; k++) F(K.herbe2, a + Math.floor(r() * 14), b + Math.floor(r() * 14), 2, 1); if (r() < 0.05) { const q = [K.or, K.blanc, "#f29ac0"][Math.floor(r() * 3)]; F(q, a + 5, b + 6, 2, 2); F(q, a + 10, b + 11, 2, 2); } }
      if (v === "r") { if (r() < 0.5) F(K.rue2, a + Math.floor(r() * 12), b + Math.floor(r() * 12), 3, 2); }
      if (v === "p") { F(K.place2, a, b + 15, 16, 1); F(K.place2, a + (j % 2 ? 15 : 7), b, 1, 16); }
      if (v === "b") { for (let k = 3; k < 16; k += 5) F(K.pont2, a, b + k, 16, 1); F(K.pont2, a + (P.g[j][i - 1] !== "b" ? 0 : 14), b, 2, 16); }
      if (v === "e" && P.g[j - 1] && P.g[j - 1][i] !== "e" && P.g[j - 1][i] !== "b") F("#3b8bbb", a, b, 16, 3); }
    // Le stade, la scène du quai, les étals du marché.
    F(K.pelouse, 43 * T, 19 * T + 8, 8 * T, 5 * T); x.strokeStyle = K.blanc; x.lineWidth = 1; x.strokeRect(43.5 * T, 20 * T, 7 * T, 4 * T); x.beginPath(); x.moveTo(47 * T, 20 * T); x.lineTo(47 * T, 24 * T); x.arc(47 * T, 22 * T, 12, -Math.PI / 2, 1.5 * Math.PI); x.stroke();
    return c;
  }

  // Les choses hautes, dessinées dans l'ordre (ce qui est plus bas passe devant).
  function maison(x, m, o) {
    const a = m.x * T, b = m.y * T, l = m.l * T, h = m.h * T, haut = b - T, F = (c, i, j, w, e) => { x.fillStyle = c; x.fillRect(i, j, w, e); };
    F(K.ombre, a + 3, b + h - 2, l, 5);
    F(K.mur, a + 1, b - 2, l - 2, h + 2);
    const toit = K.toits[m.toit];
    F(toit, a - 1, haut - 2, l + 2, T + 2); F("rgba(255,255,255,.2)", a - 1, haut - 2, l + 2, 3); F("rgba(0,0,0,.18)", a - 1, b - 2, l + 2, 2);
    const mil = a + l / 2;
    if (m.nom) {
      F(K.porte, mil - 5, b + h - 13, 10, 13); F(K.or, mil + 2, b + h - 7, 1, 2);
      for (let k = 5; k < l - 8; k += 13) if (Math.abs(a + k + 4 - mil) > 11) F(K.fenetre, a + k, b + 6, 7, 9);
      if (m.nom === "mairie") { F(K.mur, mil - 7, haut - 13, 14, 13); F(K.blanc, mil - 4, haut - 10, 8, 8); F(K.encre, mil - 1, haut - 9, 1, 4); F(K.encre, mil - 1, haut - 6, 3, 1); F("#2b56a8", mil + 9, haut - 14, 3, 7); F(K.blanc, mil + 12, haut - 14, 3, 7); F(K.rouge, mil + 15, haut - 14, 3, 7); }
    } else if (m.boutique) {
      const ouverte = o.on("F04") && !o.B("F04");
      if (ouverte) { for (let k = 0; k < l; k += 8) F(k % 16 ? K.blanc : K.rouge, a + k, b, 8, 5); F(K.fenetre, a + 5, b + 6, 14, 8); F(K.porte, a + l - 16, b + 5, 9, 11); }
      else { F("#9aa3a8", a + 5, b + 3, l - 10, 12); for (let k = 5; k < 14; k += 3) F("#7c868b", a + 5, b + k, l - 10, 1); }
    } else { F(K.porte, mil - 4, b + h - 10, 8, 10); F(K.fenetre, a + 6, b + 4, 7, 6); F(K.fenetre, a + l - 13, b + 4, 7, 6); }
  }
  function arbre(x, p) {
    const a = p.x * T + 8, b = p.y * T + 14, F = (c, i, j, w, e) => { x.fillStyle = c; x.fillRect(a + i, b + j, w, e); };
    F(K.ombre, -7, 0, 15, 3); F(K.tronc, -2, -6, 4, 8); F(K.feuille, -8, -18, 16, 11); F(K.feuille, -6, -21, 12, 16); F(K.feuille2, -5, -19, 7, 5); F(K.feuille2, 2, -13, 4, 3);
  }
  function personne(x, p, t, coul) {
    const a = Math.round(p.x), b = Math.round(p.y), pas = p.marche ? Math.floor(t / 130) % 2 : 0, F = (c, i, j, w, e) => { x.fillStyle = c; x.fillRect(a + i, b + j - (pas ? 1 : 0), w, e); };
    x.fillStyle = K.ombre; x.fillRect(a - 5, b - 1, 10, 3);
    if (p.velo) { x.strokeStyle = K.encre; x.lineWidth = 1.5; x.beginPath(); x.arc(a - 6, b - 2, 4, 0, 7); x.moveTo(a + 10, b - 2); x.arc(a + 6, b - 2, 4, 0, 7); x.stroke(); }
    F(coul.bas, -3, -4, 2, pas ? 3 : 4); F(coul.bas, 1, -4, 2, pas ? 5 : 4);
    F(coul.haut, -4, -10, 8, 7); F(coul.peau, -5, -9, 1, 4); F(coul.peau, 4, -9, 1, 4);
    F(coul.peau, -4, -16, 8, 6); F(coul.cheveux, -4, -18, 8, 3); F(coul.cheveux, p.dir === "g" ? 2 : -4, -16, 2, 3); if (p.dir === "h") F(coul.cheveux, -4, -16, 8, 5);
    if (p.dir !== "h") { F(K.encre, p.dir === "g" ? -3 : -2, -14, 1, 2); F(K.encre, p.dir === "d" ? 2 : 1, -14, 1, 2); }
    if (coul.chapeau) { F(coul.chapeau, -5, -18, 10, 2); F(coul.chapeau, -3, -20, 6, 2); }
  }
  function oie(x, o, t) {
    const g = o.geante ? 2.3 : 1, s = o.vx < 0 ? -1 : 1, F = (c, i, j, w, e) => { x.fillStyle = c; x.fillRect(i, j, w, e); };
    x.save(); x.translate(Math.round(o.x), Math.round(o.y)); x.scale(s * g, g);
    F(K.ombre, -6, -1, 12, 3); const p = Math.floor(t / 110) % 2; F(K.orange, -2, -3, 1, 3 - p); F(K.orange, 2, -3, 1, 2 + p);
    F(K.blanc, -6, -9, 11, 6); F("#dfe6ea", -5, -7, 6, 3); F(K.blanc, 3, -15, 3, 8); F(K.blanc, 3, -17, 5, 4); F(K.orange, 8, -15, 3, 2); F(K.encre, 6, -16, 1, 1);
    if (o.geante) { F(K.rouge, 3, -19, 4, 2); F(K.or, 4, -20, 2, 1); }
    x.restore();
  }

  function creer(canvas, o) {
    const x = canvas.getContext("2d"), fond = sol(), r = hasard(o.graine || Math.floor(Math.random() * 1e9) + 1);
    const nuitC = document.createElement("canvas"), nx = nuitC.getContext("2d");
    const depart = caseDe("pont"), centre = (c) => ({ x: c.x * T + 8, y: c.y * T + 13 });
    const moi = Object.assign(centre({ x: depart.x, y: depart.y }), { dir: "b", marche: false, etourdi: 0, boost: 0 });
    let coul = { cheveux: "#8a8f94", haut: "#7a4fa3", bas: "#3a3f55", peau: "#f2c9a0" }, cible = null, route = null, trajet = null, touches = {}, pains = 3, trouvee = false, zoom = 3, cam = { x: 0, y: 0 }, lampes = null, geant = null, temps = 0;
    const grains = [], bulles = [], miettes = [], visites = new Set(), donnees = {};
    const caseMoi = () => proche(Math.floor(moi.x / T), Math.floor((moi.y - 3) / T));
    const caseLibre = () => { for (;;) { const c = { x: 1 + Math.floor(r() * (COL - 2)), y: 1 + Math.floor(r() * (LIG - 2)) }; if (libreEn(c.x, c.y)) return c; } };
    const etoiles = Array.from({ length: 22 }, () => centre(caseLibre()));
    const oies = Array.from({ length: Math.min(7, 3 + Math.floor(o.extra / 3)) }, (_, k) => { const c = centre(proche([22, 33, 44, 11, 26, 38, 50][k], [15, 18, 13, 19, 22, 12, 16][k])); return { x: c.x, y: c.y, vx: 1, vy: 0, colere: 0, fuite: 0, pause: 0 }; });
    const TENUES = ["#e0674b", "#4d77b8", "#5c9a78", "#c94f7c", "#e39a32", "#6b5aa8"], PEAUX = ["#f2c9a0", "#d99f6c", "#8d5a3a", "#5e3a26"], CHEVEUX = ["#3b2a20", "#c98a3d", "#1d1d24", "#8a8f94", "#a03c22"];
    const passants = Array.from({ length: Math.min(26, 8 + o.extra * 2) }, () => Object.assign(centre(caseLibre()), { dir: "b", marche: true, d: [1, 0], reste: 0, coul: { cheveux: CHEVEUX[Math.floor(r() * 5)], haut: TENUES[Math.floor(r() * 6)], bas: "#3a3f55", peau: PEAUX[Math.floor(r() * 4)] } }));

    const solideA = (a, b) => !libreEn(Math.floor(a / T), Math.floor(b / T));
    function bouger(e, dx, dy) {
      const ok = (a, b) => ![[-4, -6], [4, -6], [-4, 0], [4, 0]].some(([i, j]) => solideA(a + i, b + j));
      let bouge = false;
      if (dx && ok(e.x + dx, e.y)) { e.x += dx; bouge = true; }
      if (dy && ok(e.x, e.y + dy)) { e.y += dy; bouge = true; }
      return bouge;
    }
    const bulle = (e, texte, ms = 1600, genre) => { for (let k = bulles.length - 1; k >= 0; k--) if (bulles[k].e === e) bulles.splice(k, 1); bulles.push({ e, texte, fin: temps + ms, genre }); };
    function fete(a, b, genre, n = 34) {
      const C2 = genre === "coeur" ? [K.rouge, "#f29ac0"] : [K.or, K.rouge, K.eau, K.blanc, "#c94f7c", K.feuille2];
      for (let k = 0; k < n; k++) { const an = r() * 6.28, v = 0.4 + r() * 1.7; grains.push({ x: a, y: b - 10, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 1.1, g: 0.035, vie: 60 + r() * 40, c: C2[Math.floor(r() * C2.length)] }); }
    }
    const FLECHES = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];
    const direction = (a, b) => FLECHES[((Math.round(Math.atan2(b.y - a.y, b.x - a.x) / (Math.PI / 4)) % 8) + 8) % 8];

    // --- Une image de jeu ------------------------------------------------------------------------------------
    function avancer(dt) {
      const f = dt / 16.7;
      if (moi.etourdi > 0) moi.etourdi -= dt;
      if (moi.boost > 0) { moi.boost -= dt; if (moi.boost <= 0) moi.velo = false; }
      let dx = 0, dy = 0; const vit = 1.55 * f * (moi.boost > 0 ? 1.65 : 1) * (o.auto ? 1.5 : 1);
      if (touches.g) dx--; if (touches.d) dx++; if (touches.h) dy--; if (touches.b) dy++;
      if (dx || dy) route = null;
      else if (route && route.length) {
        const c = centre(route[0]), ex = c.x - moi.x, ey = c.y - moi.y, d = Math.hypot(ex, ey);
        if (d <= vit + 0.5) { moi.x = c.x; moi.y = c.y; route.shift(); } else { dx = ex / d; dy = ey / d; }
      }
      moi.marche = false;
      if ((dx || dy) && moi.etourdi <= 0) {
        const n = Math.hypot(dx, dy); dx /= n; dy /= n;
        moi.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "g" : "d") : dy < 0 ? "h" : "b";
        if (route) { moi.x += dx * vit; moi.y += dy * vit; moi.marche = true; } else moi.marche = bouger(moi, dx * vit, dy * vit);
      }
      // Les étoiles, les tampons, les boutiques.
      for (let k = etoiles.length - 1; k >= 0; k--) if (Math.hypot(etoiles[k].x - moi.x, etoiles[k].y - moi.y) < 11) { fete(etoiles[k].x, etoiles[k].y, "", 7); etoiles.splice(k, 1); o.dire("etoile"); }
      for (const l in LIEUX) { const c = centre(caseDe(l)); if (!visites.has(l) && Math.hypot(c.x - moi.x, c.y - moi.y) < 20) { visites.add(l); o.dire("tampon", l); } }
      if (o.on("F04") && !o.B("F04")) BOUTIQUES.forEach((b) => { const c = centre({ x: b.x + 1, y: b.y - 1 }); if (Math.hypot(c.x - moi.x, c.y - moi.y) < 17 && !(donnees[b.id] > temps)) {
        donnees[b.id] = temps + 15000; if (b.id === "pain") { pains += 3; o.dire("pains", pains); } else { moi.boost = b.id === "velo" ? 14000 : 8000; moi.velo = b.id === "velo"; }
        bulle(moi, window.VILLE.fr.t["boutique_" + b.id]); } });
      // Les passants se promènent ; on leur demande son chemin en passant tout près.
      passants.forEach((p) => {
        if (Math.hypot(p.x - moi.x, p.y - moi.y) < 17 && cible && !(p.dit > temps)) { p.dit = temps + 9000; p.arret = temps + 1500; bulle(p, window.VILLE.fr.t.parLa.replace("{x}", direction(p, cible)), 1700); }
        if (p.arret > temps) { p.marche = false; return; }
        p.reste -= dt; p.marche = true;
        if (p.reste <= 0) { p.d = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(r() * 4)]; p.reste = 900 + r() * 2600; }
        p.dir = p.d[0] > 0 ? "d" : p.d[0] < 0 ? "g" : p.d[1] < 0 ? "h" : "b";
        if (!bouger(p, p.d[0] * 0.45 * f, p.d[1] * 0.45 * f)) p.reste = 0;
      });
      for (let k = miettes.length - 1; k >= 0; k--) if (miettes[k].fin < temps) miettes.splice(k, 1);
      (geant ? oies.concat(geant) : oies).forEach((e) => {
        const d = Math.hypot(moi.x - e.x, moi.y - e.y), miette = miettes.find((q) => Math.hypot(q.x - e.x, q.y - e.y) < 110), port = e.geante ? 150 : 74;
        if (e.fuite > 0) e.fuite -= dt;
        let vers = null, v = 0.4;
        if (miette) { vers = miette; v = 1; if (Math.hypot(miette.x - e.x, miette.y - e.y) < 6) return; }
        else if (e.fuite > 0) { vers = { x: 2 * e.x - moi.x, y: 2 * e.y - moi.y }; v = 0.9; }
        else if (d < port && !o.auto) { if (!e.colere) { bulle(e, window.VILLE.fr.t.kronk, 900, "oie"); o.dire("kronk"); } e.colere = 1; vers = moi; v = e.geante ? 1.12 : 1.02; }
        else e.colere = 0;
        if (!vers) { e.pause -= dt; if (e.pause <= 0) { const a = r() * 6.28; e.ax = Math.cos(a); e.ay = Math.sin(a); e.pause = 800 + r() * 2000; } e.vx = e.ax; bouger(e, e.ax * v * f, e.ay * v * f); return; }
        const n = Math.hypot(vers.x - e.x, vers.y - e.y) || 1; e.vx = (vers.x - e.x) / n; e.vy = (vers.y - e.y) / n;
        bouger(e, e.vx * v * f, e.vy * v * f);
        if (!miette && e.colere && d < (e.geante ? 17 : 10) && moi.etourdi <= 0 && e.fuite <= 0) { moi.etourdi = 700; route = null; e.fuite = 3200; fete(moi.x, moi.y, "", 5); bulle(moi, window.VILLE.fr.t.aie, 900); o.dire("oie"); }
      });
      for (let k = grains.length - 1; k >= 0; k--) { const q = grains[k]; q.x += q.vx * f; q.y += q.vy * f; q.vy += q.g * f; q.vie -= f; if (q.vie <= 0) grains.splice(k, 1); }
      for (let k = bulles.length - 1; k >= 0; k--) if (bulles[k].fin < temps) bulles.splice(k, 1);
      if (cible && !trouvee && Math.hypot(cible.x - moi.x, cible.y - moi.y) < 15) { trouvee = true; route = null; o.dire("arrive"); }
      if (lampes) {
        lampes.reste -= dt;
        lampes.liste.forEach((l) => { if (!l.on && Math.hypot(l.x - moi.x, l.y - moi.y) < 18) { l.on = true; fete(l.x, l.y - 14, "", 24); o.dire("lampion", lampes.liste.filter((q) => q.on).length); } });
        const n = lampes.liste.filter((l) => l.on).length;
        if (n === lampes.liste.length || lampes.reste <= 0) { const fini = lampes.fini; if (n === lampes.liste.length) lampes.feu = temps + 9000; lampes.fini = null; if (fini) { geant = null; fini(n); } }
        if (lampes.feu > temps && r() < 0.09 * f) fete(cam.x + r() * canvas.width / zoom, cam.y + r() * canvas.height / zoom * 0.7, "", 40);
      }
    }

    function etiquette(texte, a, b, fondC, encre) {
      x.font = `700 ${zoom >= 3 ? 13 : 11}px Inter, system-ui, sans-serif`; const l = x.measureText(texte).width + 12, h = zoom >= 3 ? 20 : 17;
      a = Math.max(l / 2 + 3, Math.min(canvas.width - l / 2 - 3, a)); b = Math.max(h + 3, b);
      x.fillStyle = fondC; x.beginPath(); x.roundRect(a - l / 2, b - h, l, h, 6); x.fill(); x.fillStyle = encre; x.textAlign = "center"; x.fillText(texte, a, b - 6);
    }
    function dessiner() {
      const L = canvas.width / zoom, H = canvas.height / zoom, W = COL * T, HH = LIG * T;
      cam.x = L >= W ? (W - L) / 2 : Math.max(0, Math.min(W - L, moi.x - L / 2)); cam.y = H >= HH ? (HH - H) / 2 : Math.max(0, Math.min(HH - H, moi.y - 8 - H / 2));
      const cx = Math.round(cam.x * zoom) / zoom, cy = Math.round(cam.y * zoom) / zoom;
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = K.herbe2; x.fillRect(0, 0, canvas.width, canvas.height);
      x.imageSmoothingEnabled = false; x.setTransform(zoom, 0, 0, zoom, -cx * zoom, -cy * zoom);
      x.drawImage(fond, 0, 0);
      x.fillStyle = K.eau2;
      for (let j = 0; j < LIG; j++) for (let i = 0; i < COL; i++) if (P.g[j][i] === "e" && (i * 7 + j * 13) % 5 === 0) x.fillRect(i * T + ((temps / 90 + i * 5) % 11), j * T + 6, 5, 1);
      if (trajet && cible && !trouvee) { x.fillStyle = K.rouge; trajet.forEach((c, k) => { if (k % 2 === 0) x.fillRect(c.x * T + 6, c.y * T + 8, 4, 3); }); }
      etoiles.forEach((e, k) => { const s = Math.sin(temps / 220 + k) * 1.5, a = e.x, b = e.y - 5 + s; x.fillStyle = K.or; x.fillRect(a - 1, b - 4, 2, 8); x.fillRect(a - 4, b - 1, 8, 2); x.fillRect(a - 2, b - 2, 4, 4); x.fillStyle = K.blanc; x.fillRect(a - 1, b - 2, 1, 1); });
      miettes.forEach((q) => { x.fillStyle = "#c98a3d"; x.fillRect(q.x - 3, q.y - 3, 6, 4); });
      const hauts = P.maisons.map((m) => [(m.y + m.h) * T - 2, () => maison(x, m, o)]).concat(P.arbres.map((p) => [p.y * T + 14, () => arbre(x, p)]),
        passants.map((p) => [p.y, () => personne(x, p, temps, p.coul)]), oies.concat(geant || []).map((e) => [e.y, () => oie(x, e, temps)]),
        [[moi.y, () => { x.fillStyle = "rgba(255,210,62,.55)"; x.beginPath(); x.ellipse(moi.x, moi.y, 9, 4, 0, 0, 7); x.fill(); personne(x, moi, temps, coul); }]], decor());
      hauts.sort((a, b) => a[0] - b[0]).forEach((h) => h[1]());
      grains.forEach((q) => { x.fillStyle = q.c; x.fillRect(q.x, q.y, 2, 2); });
      if (o.nuit || lampes) nuit(cx, cy);
      x.setTransform(1, 0, 0, 1, 0, 0);
      const E = (a, b) => [(a - cx) * zoom, (b - cy) * zoom];
      for (const l in LIEUX) { const c = caseDe(l), [a, b] = E(c.x * T + 8, c.y * T - (BATIS[l] !== undefined ? 66 : 22)); if (a > -60 && a < canvas.width + 60 && b > 0 && b < canvas.height + 20) etiquette(LIEUX[l].nom, a, b, "rgba(13,35,41,.86)", "#fff"); }
      P.maisons.forEach((m) => { if (!m.boutique && m.nom !== "mairie") return; const [a, b] = E((m.x + m.l / 2) * T, m.y * T - (m.boutique ? 18 : 32)); if (a > -40 && a < canvas.width + 40 && b > 0 && b < canvas.height + 20) etiquette(!m.boutique ? "Mairie" : !o.on("F04") || o.B("F04") ? "Fermé" : o.C("F04") ? "?" : m.boutique.nom, a, b, m.boutique ? "rgba(224,67,47,.92)" : "rgba(43,86,168,.92)", "#fff"); });
      if (cible && !trouvee) reperes(E);
      if (lampes && lampes.fini && !o.C("F20")) lampes.liste.filter((l) => !l.on).forEach((l) => fleche(E(l.x, l.y - 14), K.or));
      bulles.forEach((q) => { const [a, b] = E(q.e.x, q.e.y - (q.e.geante ? 48 : 24)); etiquette(q.texte, a, b, q.genre === "oie" ? K.rouge : "#fff", q.genre === "oie" ? "#fff" : K.encre); });
    }
    // Un repère au bord de l'écran quand sa cible est plus loin.
    function fleche([a, b], coulF) {
      const m = 24, L = canvas.width, H = canvas.height, dedans = a > m && a < L - m && b > m && b < H - m;
      x.fillStyle = coulF; x.strokeStyle = K.encre; x.lineWidth = 2;
      if (dedans) { const s = Math.sin(temps / 180) * 5; x.beginPath(); x.moveTo(a, b - 4 + s); x.lineTo(a - 11, b - 24 + s); x.arc(a, b - 26 + s, 11, Math.PI, 0); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#fff"; x.beginPath(); x.arc(a, b - 26 + s, 4, 0, 7); x.fill(); return; }
      const an = Math.atan2(b - H / 2, a - L / 2), e = Math.min((L / 2 - m) / Math.abs(Math.cos(an) || 1e-6), (H / 2 - m) / Math.abs(Math.sin(an) || 1e-6));
      x.save(); x.translate(L / 2 + Math.cos(an) * e, H / 2 + Math.sin(an) * e); x.rotate(an); x.beginPath(); x.moveTo(14, 0); x.lineTo(-9, -11); x.lineTo(-4, 0); x.lineTo(-9, 11); x.closePath(); x.fill(); x.stroke(); x.restore();
    }
    function reperes(E) {
      // La carte (F10) plante une épingle ; « Autour de moi » (F05) dit la distance.
      if (o.on("F10") && !o.B("F10")) fleche(E(cible.epingle.x, cible.epingle.y - 8), K.rouge);
      if (o.on("F05") && !o.B("F05")) { const d = Math.hypot(cible.x - moi.x, cible.y - moi.y) * 1.2, [a, b] = E(moi.x, moi.y + 14); etiquette(direction(moi, cible) + " " + (o.m("F05") ? (d / 1609).toFixed(2) + " mi" : Math.round(d / 10) * 10 + " m"), a, b, "#2b56a8", "#fff"); }
    }
    // Les décors des lieux sans bâtiment, et les lampions de la Nuit.
    function decor() {
      const l = [], F = (c, i, j, w, e) => { x.fillStyle = c; x.fillRect(i, j, w, e); };
      const place = centre(caseDe("place")), quai = centre(caseDe("quai"));
      [[-44, -6], [30, -6], [-44, 22], [30, 22]].forEach(([i, j], k) => l.push([place.y + j, () => { const a = place.x + i, b = place.y + j; F(K.tronc, a, b - 9, 2, 9); F(K.tronc, a + 18, b - 9, 2, 9); F("#b98350", a, b - 6, 20, 5); F([K.rouge, K.feuille2, K.or, "#c94f7c"][k], a + 2, b - 8, 16, 3); for (let q = 0; q < 20; q += 5) F(q % 10 ? K.blanc : [K.rouge, "#4d77b8", K.feuille, K.orange][k], a - 1 + q, b - 17, 6, 6); }]));
      l.push([quai.y - 6, () => { F("#8f5f36", quai.x - 26, quai.y - 12, 52, 8); F(K.pont, quai.x - 26, quai.y - 14, 52, 3); F(K.encre, quai.x - 24, quai.y - 34, 2, 20); F(K.encre, quai.x + 22, quai.y - 34, 2, 20); F(K.rouge, quai.x - 26, quai.y - 37, 52, 5); [-14, 0, 13].forEach((i, k) => personne(x, { x: quai.x + i, y: quai.y - 13, dir: "b", marche: true }, temps + k * 60, passants[k].coul)); }]);
      if (lampes || (o.on("F20") && !o.B("F20"))) (lampes ? lampes.liste : lampions()).forEach((q) => l.push([q.y, () => { F(K.encre, q.x - 1, q.y - 20, 2, 20); F(q.on || !lampes ? K.or : "#6d7478", q.x - 5, q.y - 27, 10, 9); F(q.on || !lampes ? K.orange : "#555c60", q.x - 5, q.y - 24, 10, 2); }]));
      return l;
    }
    const lampions = () => ["place", "halle", "tanneurs", "quai", "musee"].map((l) => { const c = caseDe(l), q = proche(c.x + 2, c.y + 1); return Object.assign(centre(q), { on: false }); });
    function nuit(cx, cy) {
      const L = Math.ceil(canvas.width / zoom), H = Math.ceil(canvas.height / zoom);
      if (nuitC.width !== L || nuitC.height !== H) { nuitC.width = L; nuitC.height = H; }
      nx.globalCompositeOperation = "source-over"; nx.clearRect(0, 0, L, H); nx.fillStyle = K.nuit; nx.fillRect(0, 0, L, H); nx.globalCompositeOperation = "destination-out";
      const trou = (a, b, ray) => { const g = nx.createRadialGradient(a - cx, b - cy, 2, a - cx, b - cy, ray); g.addColorStop(0, "rgba(0,0,0,.95)"); g.addColorStop(1, "rgba(0,0,0,0)"); nx.fillStyle = g; nx.fillRect(a - cx - ray, b - cy - ray, ray * 2, ray * 2); };
      trou(moi.x, moi.y - 8, 62); (lampes ? lampes.liste.filter((l) => l.on) : lampions()).forEach((l) => trou(l.x, l.y - 20, 74));
      x.drawImage(nuitC, cx, cy);
    }

    let avant = 0, fini = false;
    function taille() { const b = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); canvas.width = Math.max(1, Math.round(b.width * d)); canvas.height = Math.max(1, Math.round(b.height * d)); zoom = Math.max(2, Math.round(Math.min(b.width / 200, b.height / 150)) ) * d; zoom = Math.min(zoom, 3 * d); }
    new ResizeObserver(taille).observe(canvas); taille();
    requestAnimationFrame(function pas(t) {
      if (fini) return; requestAnimationFrame(pas);
      const dt = Math.min(48, t - avant || 16); avant = t;
      temps += dt; avancer(dt);
      dessiner();
    });

    const TOUCHES = { ArrowLeft: "g", ArrowRight: "d", ArrowUp: "h", ArrowDown: "b", q: "g", a: "g", d: "d", z: "h", w: "h", s: "b" };
    const ecrit = (e) => e.target.matches && e.target.matches("input, textarea, select");
    addEventListener("keydown", (e) => { if (ecrit(e) || o.auto) return; const k = TOUCHES[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) { touches[k] = true; e.preventDefault(); } if (e.key === " " && !(e.target.matches && e.target.matches("button"))) { e.preventDefault(); pain(); } });
    addEventListener("keyup", (e) => { const k = TOUCHES[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) touches[k] = false; });
    addEventListener("blur", () => (touches = {}));
    canvas.addEventListener("pointerdown", (e) => { if (o.auto) return; const b = canvas.getBoundingClientRect(), d = canvas.width / b.width; const v = proche(Math.floor((cam.x + (e.clientX - b.left) * d / zoom) / T), Math.floor((cam.y + (e.clientY - b.top) * d / zoom) / T)); route = chemin(caseMoi(), v); canvas.focus({ preventScroll: true }); });
    function pain() { if (pains <= 0) return; pains--; miettes.push({ x: moi.x, y: moi.y, fin: temps + 4500 }); o.dire("pains", pains); }

    return {
      pain, chemin, fete: () => fete(moi.x, moi.y - 6), rate: () => bulle(moi, "…", 1500), dire: (texte, ms) => bulle(moi, texte, ms),
      habitant(c) { coul = c; fete(moi.x, moi.y, "", 12); },
      // epingle : le lieu montré par la carte (il peut être faux) ; itineraire : le chemin en pointillés (finition F06).
      aller(lieu, p = {}) { const c = caseDe(lieu); cible = Object.assign(centre(libreEn(c.x, c.y) ? c : proche(c.x, c.y)), { epingle: p.epingle ? { x: p.epingle.x * 1.6, y: p.epingle.y * 1.6 } : null }); cible.epingle = cible.epingle || { x: cible.x, y: cible.y }; trouvee = false; const v = proche(c.x, c.y); trajet = p.itineraire ? chemin(caseMoi(), v) : null; if (o.auto) route = chemin(caseMoi(), v); },
      libre() { cible = null; trajet = null; },
      lampions(ms, fin) { lampes = { liste: lampions(), reste: ms, fini: fin, feu: 0 }; const c = centre(proche(33, 20)); geant = { x: c.x, y: c.y, vx: 1, vy: 0, colere: 0, fuite: 0, pause: 0, geante: true }; },
      resteLampions: () => (lampes && lampes.fini ? Math.max(0, lampes.reste) : 0),
      // Pour les essais automatiques : marcher tout seul vers une case.
      versCase(c) { route = chemin(caseMoi(), proche(c.x, c.y)); },
      arreter() { fini = true; }
    };
  }
  window.VilleJeu = { creer, chemin, caseDe, proche, lieux: Object.keys(LIEUX), boutiques: BOUTIQUES };
})();
