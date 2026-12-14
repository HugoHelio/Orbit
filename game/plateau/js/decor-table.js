// decor-table.js — la table à dessin, le décor de l'entrée dans le jeu (js/intro.js).
// Vue de dessus : un tapis de découpe, un café, un nuancier. Sur l'écran-titre, une feuille où un crayon trace un vaisseau,
// le remplit pixel par pixel, puis le vaisseau décolle. Aux écrans suivants, la feuille glisse hors de la table.
// La scène mesure 1920 × 1080 et couvre la fenêtre ; elle est dessinée à la taille exacte de l'écran, pour rester nette.

(function () {
  const L = 1920, H = 1080;
  const CASE_12 = 19;                               // sur la feuille, 12 points de l'image d'un vaisseau mesurent 19 unités
  const ECH = CASE_12 / 12, VL = 288 * ECH, VH = 336 * ECH;
  const FL = 650, FH = 720;                         // la feuille
  const FEUILLE = { x: 1270, y: 540, angle: -0.052 };
  const VISUELS = "../spaceplan-builds/assets/img/arty/retouche/";
  // Les moments du dessin d'un vaisseau, en secondes.
  const T = { trait: 2.8, couleur: 7.2, pose: 8.0, vol: 12.2, depart: 13.4, fin: 14.2 };

  const borne = (x) => Math.max(0, Math.min(1, x));
  const doux = (x) => { x = borne(x); return x * x * (3 - 2 * x); };
  const pret = (i) => i.complete && i.naturalWidth > 0;
  const image = (src) => { const i = new Image(); i.src = src; return i; };
  function hasard(graine) { let a = graine; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
  const rond = (c, x, y, l, h, rayon) => { c.beginPath(); c.roundRect(x, y, l, h, rayon); };
  const cercle = (c, rayon) => { c.beginPath(); c.arc(0, 0, rayon, 0, 2 * Math.PI); };

  // Le contour d'une forme, en traits continus : chaque bord de case, dans l'ordre.
  function contour(lignes) {
    const plein = (x, y) => (lignes[y] || "")[x] === "#";
    const bords = new Map(), ajouter = (a, b) => { const k = a.join(); if (!bords.has(k)) bords.set(k, []); bords.get(k).push(b); };
    lignes.forEach((ligne, y) => [...ligne].forEach((_, x) => {
      if (!plein(x, y)) return;
      if (!plein(x, y - 1)) ajouter([x, y], [x + 1, y]);
      if (!plein(x + 1, y)) ajouter([x + 1, y], [x + 1, y + 1]);
      if (!plein(x, y + 1)) ajouter([x + 1, y + 1], [x, y + 1]);
      if (!plein(x - 1, y)) ajouter([x, y + 1], [x, y]);
    }));
    const segments = [];
    while (bords.size) {
      let k = bords.keys().next().value;
      while (bords.has(k)) {
        const suite = bords.get(k), b = suite.pop();
        if (!suite.length) bords.delete(k);
        segments.push([k.split(",").map(Number), b]);
        k = b.join();
      }
    }
    return segments;
  }

  // canvas : la toile qui couvre la fenêtre. Rend { titre(oui), arreter() }.
  function creer(canvas) {
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = canvas.getContext("2d");
    const aliens = ["a-0-0", "b-1-1", "c-2-0"].map((n) => image(VISUELS + "alien-" + n + ".png"));
    const vaisseaux = ["a-chasseur", "a-croiseur", "a-eclaireur"].map((nom) => {
      const forme = window.FORMES_VAISSEAUX[nom], cases = [];
      // Le remplissage : ligne par ligne, de bas en haut, en allant et venant.
      for (let y = forme.lignes.length - 1; y >= 0; y--) {
        const ligne = [...forme.lignes[y]].map((s, x) => (s === "#" ? [x, y] : null)).filter(Boolean);
        cases.push(...(y % 2 ? ligne : ligne.reverse()));
      }
      return { img: image(VISUELS + "vaisseau-" + nom + ".png"), pas: forme.case, segments: contour(forme.lignes), cases };
    });

    let ech = 1, gx = 0, gy = 0;                    // l'échelle de la scène, et son décalage pour la centrer
    let tapis = null, papiers = null;               // les deux couches fixes, dessinées une seule fois par taille de fenêtre
    let surTitre = true, sortie = 0;                // 0 : la feuille est sur la table ; 1 : elle a glissé dehors
    // Le vaisseau sans la lueur de ses flammes : faite pour un fond noir, elle salirait le papier.
    function net(v) {
      if (v.net) return v.net;
      const e = document.createElement("canvas"); e.width = 288; e.height = 336;
      const x = e.getContext("2d"); x.beginPath();
      v.cases.forEach(([a, b]) => x.rect(a * v.pas, b * v.pas, v.pas, v.pas));
      x.clip(); x.drawImage(v.img, 0, 0); return (v.net = e);
    }

    let t = 0, avant = 0, pointe = null, vivant = true;

    // Les ombres ne suivent pas l'échelle de la toile : on la leur donne.
    function avecOmbre(x, flou, dy, force, dessin) {
      x.save(); x.shadowColor = "rgba(3, 18, 20, " + force + ")"; x.shadowBlur = flou * ech; x.shadowOffsetY = dy * ech; dessin(); x.restore();
    }
    function couche(dessin) {
      const e = document.createElement("canvas"); e.width = Math.ceil(L * ech); e.height = Math.ceil(H * ech);
      const x = e.getContext("2d"); x.scale(ech, ech); x.imageSmoothingQuality = "high"; dessin(x); return e;
    }

    function dessinerTapis(f) {
      const g = f.createRadialGradient(1250, 380, 100, 960, 540, 1300);
      g.addColorStop(0, "#1A6A66"); g.addColorStop(0.55, "#11494C"); g.addColorStop(1, "#0A2C33");
      f.fillStyle = g; f.fillRect(0, 0, L, H);
      for (let k = 0; k * 40 < L; k++) {
        f.fillStyle = k % 5 ? "rgba(190, 240, 232, .06)" : "rgba(190, 240, 232, .16)";
        f.fillRect(k * 40, 0, 1.5, H);
        if (k * 40 < H) f.fillRect(0, k * 40, L, 1.5);
      }
      f.strokeStyle = "rgba(190, 240, 232, .10)"; f.lineWidth = 2;
      f.beginPath(); f.moveTo(0, 1080); f.lineTo(1080, 0); f.stroke();
      [400, 600].forEach((rayon) => { f.beginPath(); f.arc(400, 1080, rayon, Math.PI, 2 * Math.PI); f.stroke(); });
      // La tasse, en bas à gauche.
      f.save(); f.translate(80, 1035);
      avecOmbre(f, 34, 14, 0.5, () => { f.fillStyle = "#B4C4C0"; cercle(f, 128); f.fill(); });
      f.strokeStyle = "#98ACA7"; f.lineWidth = 3; cercle(f, 104); f.stroke();
      f.save(); f.rotate(-0.7); f.fillStyle = "#C9574A"; rond(f, 65, -14, 62, 28, 14); f.fill(); f.restore();
      avecOmbre(f, 18, 8, 0.35, () => { f.fillStyle = "#C9574A"; cercle(f, 82); f.fill(); });
      f.fillStyle = "#DD9085"; cercle(f, 75); f.fill(); f.fillStyle = "#3A2217"; cercle(f, 68); f.fill();
      f.strokeStyle = "rgba(214, 160, 120, .5)"; f.lineWidth = 5; f.beginPath(); f.arc(0, 2, 57, 3.4, 5.1); f.stroke();
      f.restore();
      // Le nuancier, en bas à droite.
      f.save(); f.translate(1845, 1120); f.rotate(-0.2);
      ["#E5484D", "#F26B5B", "#FBAB00", "#6DBE4B", "#23C2AA", "#0AE2EA", "#8B5CF6"].forEach((coul, k) => {
        f.save(); f.rotate(-1.15 + k * 0.2);
        avecOmbre(f, 10, 3, 0.4, () => { f.fillStyle = "#FDFEFD"; rond(f, -28, -240, 56, 250, 8); f.fill(); });
        f.fillStyle = coul; rond(f, -22, -234, 44, 84, 5); f.fill(); f.restore();
      });
      f.restore();
    }

    function dessinerPapiers(f) {
      const r = hasard(41);
      [[1780, 215, 0.13, 0, "#6DBE4B"], [1796, 490, -0.08, 1, "#FBAB00"], [1770, 765, 0.07, 2, "#A78BFA"]].forEach(([x, y, angle, k, teinte]) => {
        const img = aliens[k];
        f.save(); f.translate(x, y); f.rotate(angle);
        avecOmbre(f, 26, 10, 0.5, () => { f.fillStyle = "#F8FBF9"; rond(f, -105, -110, 210, 232, 8); f.fill(); });
        f.fillStyle = "#0B1526"; rond(f, -91, -96, 182, 160, 4); f.fill();
        for (let j = 0; j < 16; j++) { f.fillStyle = "rgba(230, 237, 243, .5)"; f.fillRect(-88 + r() * 174, -92 + r() * 150, 2.5, 2.5); }
        if (pret(img)) { const h = 118 * img.height / img.width; f.drawImage(img, -59, -16 - h / 2, 118, h); }
        [0.5, 0.32].forEach((l, j) => { f.fillStyle = j ? "#B9CAC9" : teinte; rond(f, -91, 78 + j * 17, 182 * l, 8, 4); f.fill(); });
        f.fillStyle = "rgba(251, 214, 130, .82)"; f.rotate(-0.06); f.fillRect(-36, -126, 72, 28);
        f.restore();
      });
      // La feuille : un papier quadrillé, tenu par deux bouts de ruban, sur une autre feuille.
      f.save(); f.translate(FEUILLE.x, FEUILLE.y); f.rotate(FEUILLE.angle);
      f.save(); f.rotate(0.085); avecOmbre(f, 30, 12, 0.4, () => { f.fillStyle = "#D6E4E0"; f.fillRect(-FL / 2, -FH / 2, FL, FH); }); f.restore();
      avecOmbre(f, 50, 20, 0.55, () => { f.fillStyle = "#FAFCFA"; f.fillRect(-FL / 2, -FH / 2, FL, FH); });
      const x0 = -VL / 2, y0 = -VH / 2, C = CASE_12;
      f.fillStyle = "rgba(35, 150, 170, .17)";
      for (let k = -3; k <= 27; k++) f.fillRect(x0 + k * C - 0.75, y0 - 2 * C, 1.5, 32 * C);
      for (let k = -2; k <= 30; k++) f.fillRect(x0 - 3 * C, y0 + k * C - 0.75, 30 * C, 1.5);
      // Les traits de construction : l'axe du vaisseau et deux cercles.
      f.strokeStyle = "rgba(75, 95, 99, .35)"; f.lineWidth = 2; f.setLineDash([12, 7]);
      f.beginPath(); f.moveTo(0, y0 - C); f.lineTo(0, y0 + 29 * C); f.moveTo(x0 - 2 * C, 84); f.lineTo(x0 + 26 * C, 84); f.stroke();
      f.setLineDash([]); f.strokeStyle = "rgba(75, 95, 99, .20)";
      [114, 232].forEach((rayon) => { f.beginPath(); f.arc(0, 46, rayon, 0, 2 * Math.PI); f.stroke(); });
      f.fillStyle = "rgba(251, 214, 130, .85)";
      [[-FL / 2, -0.78], [FL / 2, 0.78]].forEach(([x, a]) => { f.save(); f.translate(x, -FH / 2); f.rotate(a); f.fillRect(-52, -15, 104, 30); f.restore(); });
      f.restore();
    }

    // La pointe du crayon est en (x, y) ; « leve » l'écarte de la feuille.
    function crayon(x, y, leve) {
      c.save(); c.translate(x, y); c.rotate(0.62); c.scale(0.85, 0.85);
      c.save(); c.shadowColor = "rgba(3, 18, 20, .4)"; c.shadowBlur = (16 + leve * 22) * ech; c.shadowOffsetX = (-10 - leve * 22) * ech; c.shadowOffsetY = (16 + leve * 26) * ech;
      c.fillStyle = "#FBAB00"; c.fillRect(-17, -440, 34, 386); c.restore();
      c.fillStyle = "#E39A00"; c.fillRect(-17, -440, 11, 386); c.fillStyle = "#FFD06A"; c.fillRect(7, -440, 10, 386);
      c.fillStyle = "#F1D3A8"; c.beginPath(); c.moveTo(-17, -54); c.lineTo(17, -54); c.lineTo(0, 0); c.fill();
      c.fillStyle = "#0D2329"; c.beginPath(); c.moveTo(-5.5, -17); c.lineTo(5.5, -17); c.lineTo(0, 0); c.fill();
      c.fillStyle = "#B9CAC9"; c.fillRect(-18, -466, 36, 28); c.fillStyle = "#F26B5B"; rond(c, -17, -504, 34, 40, 10); c.fill();
      c.restore();
    }

    function dessinerVaisseau() {
      const v = vaisseaux[Math.floor(t / T.fin) % vaisseaux.length], u = calme ? 10 : t % T.fin;
      if (!pret(v.img)) return;
      const x0 = -VL / 2, y0 = -VH / 2, C = v.pas * ECH;
      const n = Math.floor(v.segments.length * borne(u / T.trait));
      const m = Math.floor(v.cases.length * borne((u - T.trait) / (T.couleur - T.trait)));
      c.save(); c.translate(FEUILLE.x, FEUILLE.y); c.rotate(FEUILLE.angle);
      // 1. Le trait de crayon. Il reste sur la feuille quand le vaisseau décolle, puis s'efface.
      c.globalAlpha = u > T.depart ? 1 - borne((u - T.depart) / 0.7) : 1;
      c.strokeStyle = "#31474D"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath();
      for (let k = 0; k < n; k++) { const [a, b] = v.segments[k]; c.moveTo(x0 + a[0] * C, y0 + a[1] * C); c.lineTo(x0 + b[0] * C, y0 + b[1] * C); }
      c.stroke(); c.globalAlpha = 1;
      if (u < T.couleur) {
        // 2. Les pixels, case par case : on découvre l'image du vaisseau à travers les cases déjà remplies.
        if (m) {
          c.save(); c.beginPath();
          for (let k = 0; k < m; k++) c.rect(x0 + v.cases[k][0] * C - 0.3, y0 + v.cases[k][1] * C - 0.3, C + 0.6, C + 0.6);
          c.clip(); c.drawImage(v.img, x0, y0, VL, VH); c.restore();
          const [x, y] = v.cases[Math.min(m, v.cases.length - 1)];
          c.fillStyle = "rgba(10, 226, 234, .55)"; c.fillRect(x0 + x * C - 3, y0 + y * C - 3, C + 6, C + 6);
        }
      } else {
        // 3. Il s'allume, se soulève de la feuille, puis s'envole.
        const leve = doux((u - T.pose) / 1.1), vol = Math.pow(borne((u - T.vol) / (T.depart - T.vol)), 2.4);
        const taille = 1 + leve * 0.07, flotte = leve * Math.sin((u - T.pose) * 2.4) * 7;
        c.save(); c.translate(0, flotte - leve * 22 - vol * 1300); c.scale(taille, taille);
        const halo = c.createRadialGradient(0, 228, 8, 0, 228, 175);
        halo.addColorStop(0, "rgba(251, 171, 0, " + 0.42 * borne((u - T.couleur) / 0.6) + ")"); halo.addColorStop(1, "rgba(251, 171, 0, 0)");
        c.fillStyle = halo; c.fillRect(-230, 30, 460, 400);
        c.save(); c.shadowColor = "rgba(3, 18, 20, " + 0.4 * leve + ")"; c.shadowBlur = 30 * leve * ech; c.shadowOffsetX = 22 * leve * ech; c.shadowOffsetY = 40 * leve * ech;
        c.drawImage(net(v), x0, y0, VL, VH); c.restore();
        // Les flammes vacillent : le bas du vaisseau est redessiné, plus ou moins étiré.
        const feu = 1 + (0.06 + 0.12 * Math.abs(Math.sin(t * 17))) * leve + vol * 1.6;
        c.drawImage(net(v), 0, 300, 288, 36, x0, y0 + 300 * ECH, VL, 36 * ECH * feu);
        c.restore();
      }
      // Le crayon suit le trait, puis les cases ; il s'écarte quand le vaisseau est fini.
      let but = v.cases[v.cases.length - 1];
      if (n < v.segments.length) but = v.segments[n][0];
      else if (m < v.cases.length) but = [v.cases[m][0] + 0.5, v.cases[m][1] + 0.5];
      but = [x0 + but[0] * C, y0 + but[1] * C];
      pointe = !pointe || u < 0.05 ? but : [pointe[0] + (but[0] - pointe[0]) * 0.35, pointe[1] + (but[1] - pointe[1]) * 0.35];
      const ecart = doux((u - T.couleur) / 0.7);
      if (!calme && u < T.couleur + 0.75) crayon(pointe[0] + ecart * 900, pointe[1] - ecart * 500, ecart);
      c.restore();
    }

    function mesurer() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(window.innerWidth * dpr); canvas.height = Math.round(window.innerHeight * dpr);
      ech = Math.max(canvas.width / L, canvas.height / H);
      gx = (canvas.width - L * ech) / 2; gy = (canvas.height - H * ech) / 2;
      tapis = couche(dessinerTapis); papiers = null;
      dessiner();
    }

    function dessiner() {
      if (!papiers && aliens.every(pret)) papiers = couche(dessinerPapiers);
      c.setTransform(ech, 0, 0, ech, gx, gy);
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
      c.drawImage(tapis, 0, 0, L, H);
      if (sortie < 1 && papiers) {
        c.save(); c.translate(doux(sortie) * 1250, 0);
        c.drawImage(papiers, 0, 0, L, H);
        dessinerVaisseau();
        c.restore();
      }
    }

    function pas(maintenant) {
      if (!vivant) return;
      requestAnimationFrame(pas);
      const dt = avant ? Math.min(0.05, (maintenant - avant) / 1000) : 0;
      avant = maintenant;
      const but = surTitre ? 0 : 1, bouge = sortie !== but;
      if (bouge) sortie = calme ? but : but ? Math.min(1, sortie + dt / 0.7) : Math.max(0, sortie - dt / 0.7);
      // Rien ne bouge : inutile de redessiner (la feuille est sortie, ou les animations sont coupées).
      if (!bouge && (!surTitre || (calme && papiers))) return;
      if (!calme && surTitre) t += dt;
      dessiner();
    }

    window.addEventListener("resize", mesurer);
    mesurer();
    requestAnimationFrame(pas);
    return {
      titre(oui) { if (oui && !surTitre) { t = 0; pointe = null; } surTitre = oui; },
      arreter() { vivant = false; window.removeEventListener("resize", mesurer); }
    };
  }

  window.DecorTable = { creer };
})();
