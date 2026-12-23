// Les petites scènes animées des fiches de specs (décembre 2026) : le problème que PIX a vu, et ce qu'il va coder.
// Le style des prototypes de SpacePlan, comme les schémas des cartes Feedback : un écran sombre, le vaisseau en triangle,
// les aliens en cercles, les tirs en points. Chaque scène est une boucle : elle reçoit le temps écoulé et se redessine.
// Toutes les couleurs viennent des variables CSS (--ecran-…).
// Le jeu s'en sert pour toutes les fiches (js/fiche-specs.js), et la page outils/cartes-choix.html pour toutes.
// Les mots des scènes du jeu viennent du scénario (clés « scene. »).

(function () {
  const L = 240, H = 150;
  const COULEURS = {
    fond: "--ecran-fond", vaisseau: "--ecran-vaisseau", alien: "--ecran-alien", tir: "--ecran-tir",
    tirAlien: "--ecran-tir-alien", boite: "--ecran-boite", texte: "--ecran-texte", joueur2: "--ecran-joueur2"
  };
  let traduire = (cle) => window.SCENARIO.textes.fr[cle];
  const mot = (cle) => traduire("scene." + cle);
  // Depuis l'adresse de ce fichier : le jeu et la page outils/ ne sont pas dans le même dossier.
  const ARTY = new URL("../../spaceplan-builds/assets/img/arty/", document.currentScript.src).href;
  const images = {};
  function image(nom) {
    if (!images[nom]) { images[nom] = new Image(); images[nom].src = ARTY + nom + ".png"; }
    return images[nom];
  }
  const entre = (s, a, b) => s >= a && s < b;
  const va = (s, a, b, x, y) => x + (y - x) * Math.max(0, Math.min(1, (s - a) / (b - a)));   // de x à y, entre les secondes a et b
  const triangle = (s, periode) => { const p = (s / periode) % 1; return p < 0.5 ? p * 2 : 2 - p * 2; };

  // --- Les briques de dessin ------------------------------------------------------------------------
  function outils(c, C) {
    const o = {
      c, C,
      fond: () => {
        c.fillStyle = C.fond; c.fillRect(0, 0, L, H);
        c.fillStyle = C.texte; c.globalAlpha = 0.35;
        let s = 7;
        for (let i = 0; i < 22; i++) { s = (s * 16807) % 2147483647; const x = s % L; s = (s * 16807) % 2147483647; c.fillRect(x, s % H, 1.4, 1.4); }
        c.globalAlpha = 1;
      },
      vaisseau: (x, y = 130) => { c.fillStyle = C.vaisseau; c.beginPath(); c.moveTo(x, y - 13); c.lineTo(x - 11, y + 9); c.lineTo(x + 11, y + 9); c.fill(); },
      rond: (x, y, r, couleur) => { c.fillStyle = C[couleur]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); },
      cercle: (x, y, r, couleur) => { c.strokeStyle = C[couleur]; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); },
      pave: (x, y, l, h, couleur) => { c.fillStyle = C[couleur]; c.fillRect(x, y, l, h); },
      alien: (x, y, r = 8) => o.rond(x, y, r, "alien"),
      tir: (x, y) => o.rond(x, y, 3.2, "tir"),
      tirAlien: (x, y) => o.rond(x, y, 3.2, "tirAlien"),
      texte: (x, y, s, taille = 13, couleur = "texte", ancre = "center") => {
        c.fillStyle = C[couleur]; c.font = "800 " + taille + "px Inter, 'Segoe UI', sans-serif"; c.textAlign = ancre; c.fillText(s, x, y);
      },
      // p : de 0 (le choc) à 1 (fini). Hors de cet intervalle, rien.
      boum: (x, y, r, p) => {
        if (p < 0 || p > 1) return;
        c.globalAlpha = 1 - p * 0.8; c.fillStyle = C.tir; c.beginPath();
        for (let i = 0; i < 16; i++) {
          const rr = (i % 2 ? 0.45 : 1) * r * (0.4 + 0.6 * p), a = i * Math.PI / 8;
          c.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
        }
        c.fill(); c.globalAlpha = 1;
      },
      grille: (x, y, cols, rangs, pas = 20, r = 7) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rangs; j++) o.alien(x + i * pas, y + j * pas, r); },
      bouclier: (x, y, plein = true) => {
        c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x, y - 8); c.lineTo(x + 6, y - 6); c.lineTo(x + 5, y + 2); c.lineTo(x, y + 8); c.lineTo(x - 5, y + 2); c.closePath();
        c.strokeStyle = C.boite; c.lineWidth = 2; c.globalAlpha = plein ? 1 : 0.3; c.stroke();
        if (plein) { c.fillStyle = C.boite; c.globalAlpha = 0.45; c.fill(); }
        c.globalAlpha = 1;
      },
      voile: (a) => { c.globalAlpha = a; c.fillStyle = C.fond; c.fillRect(0, 0, L, H); c.globalAlpha = 1; },
      // Les vrais dessins d'ARTY.
      pixel: (nom, x, y, l) => { const i = image(nom); if (i.complete && i.naturalWidth) { const h = l * i.naturalHeight / i.naturalWidth; c.drawImage(i, x - l / 2, y - h / 2, l, h); } },
      decor: (nom) => { const i = image(nom); if (i.complete && i.naturalWidth) c.drawImage(i, 0, 100, 680, 425, 0, 0, L, H); },
      lot: (p, etat, k = 0) => {
        o.decor(etat + "/decor-" + p);
        for (let i = 0; i < 5; i++) o.pixel(etat + "/alien-" + p + "-" + (i % 3) + "-" + k, 48 + i * 36, 40, 24);
        ["eclaireur", "chasseur", "croiseur"].forEach((v, i) => o.pixel(etat + "/vaisseau-" + p + "-" + v, 66 + i * 54, 112, 34));
      }
    };
    return o;
  }

  // --- Les scènes : [durée de la boucle en secondes, dessin(o, s)] ------------------------------------
  const SCENES = {
    // Game over
    finClaire: [5, (o, s) => {
      o.grille(60, 28, 7, 2);
      if (s < 1.4) { o.vaisseau(120); o.tirAlien(120, va(s, 0.3, 1.4, 56, 118)); }
      o.boum(120, 126, 24, (s - 1.4) / 0.7);
      if (s > 2.1) { o.voile(0.72); o.texte(120, 74, mot("perdu"), 24); o.pave(82, 90, 76, 22, "joueur2"); o.texte(120, 105, mot("rejouer"), 12); }
    }],

    // Collisions
    choisA: [3.6, (o, s) => {      // le tir passe à côté, l'alien explose quand même
      if (s < 1.5) o.alien(90, 40, 13);
      o.alien(180, 40, 13); o.vaisseau(128);
      if (s < 2) o.tir(128, va(s, 0.3, 2, 112, -6));
      o.boum(90, 40, 24, (s - 1.5) / 0.7);
    }],
    choisB: [5, (o, s) => {        // la bonne : touché, disparu, des deux côtés
      if (s < 1.4) { o.alien(80, 40, 13); o.tir(80, va(s, 0.3, 1.4, 112, 54)); }
      o.boum(80, 40, 24, (s - 1.4) / 0.7);
      o.alien(170, 40, 13);
      if (s < 3.5) { o.vaisseau(va(s, 1.6, 2.3, 80, 170)); if (s > 2.4) o.tirAlien(170, va(s, 2.4, 3.5, 56, 118)); }
      o.boum(170, 126, 24, (s - 3.5) / 0.7);
    }],
    choisC: [3.6, (o, s) => {      // le tir traverse et vide toute la colonne
      const y = va(s, 0.3, 2.2, 112, -8);
      [84, 54, 24].forEach((ay) => { if (y > ay) o.alien(120, ay, 11); else o.boum(120, ay, 20, (ay - y) / 45); });
      [60, 180].forEach((x) => [84, 54, 24].forEach((ay) => o.alien(x, ay, 11)));
      o.vaisseau(120, 134);
      if (entre(s, 0.3, 2.2)) o.tir(120, y);
    }],

    // La grille d'aliens
    grilleBonne: [6, (o, s) => {
      o.grille(16 + 128 * triangle(s, 6), 26, 5, 3); o.vaisseau(120);
      [[1, 60], [3, 160], [4.6, 90]].forEach(([d, x]) => { if (entre(s, d, d + 1.3)) o.tirAlien(x, va(s, d, d + 1.3, 76, 152)); });
    }],
    grilleSort: [5, (o, s) => { o.grille(16 + va(s, 0.4, 4, 0, 250), 26, 6, 3); o.vaisseau(120); if (s > 4) o.texte(120, 74, "…", 26); }],

    // Les boucliers
    deuxBoucliers: [5, (o, s) => {
      o.alien(120, 34, 11);
      for (let i = 0; i < 2; i++) o.bouclier(18 + i * 18, 16, i < (s < 1.3 ? 2 : s < 3.5 ? 1 : 0));
      const touche = s >= 1.3 && s < 2.8 || s >= 3.5;                // touché : le vaisseau clignote
      if (!touche || Math.floor(s * 8) % 2) o.vaisseau(120);
      [[0.2, 1.3], [2.4, 3.5]].forEach(([a, b]) => { if (entre(s, a, b)) o.tirAlien(120, va(s, a, b, 50, 112)); });
    }],
    boucliersPartout: [4, (o, s) => {
      for (let i = 0; i < 24; i++) o.bouclier(18 + (i % 12) * 18.5, 16 + Math.floor(i / 12) * 20);
      o.grille(60, 62, 7, 1); o.vaisseau(120);
      for (let i = 0; i < 4; i++) { const y = 72 + (s * 45 + i * 22) % 60; if (i !== 1 && i !== 2 || y < 112) o.tirAlien(84 + i * 24, y); }
      o.cercle(120, 129, 20, "boite");
    }],

    // La grille qui descend
    descendRang: [8, (o, s) => {
      const k = Math.floor(s / 2), u = (s % 2) / 2;
      o.grille(16 + 108 * (k % 2 ? 1 - u : u), 20 + k * 18, 6, 2); o.vaisseau(120, 136);
    }],
    descendDiagonale: [4, (o, s) => { o.grille(16 + va(s, 0, 4, 0, 60), 16 + s * 27, 6, 2); o.vaisseau(210, 134); }],
    descendChute: [4.5, (o, s) => {
      o.grille(16 + va(s, 0.2, 1.8, 0, 108), va(s, 1.8, 2.2, 20, 112), 6, 2);
      if (s < 2.1) o.vaisseau(190, 134);
      o.boum(190, 128, 30, (s - 2.1) / 0.8);
    }],

    // Les vagues
    vaguesBonnes: [7, (o, s) => {
      const un = s < 3.2, u = un ? s : s - 3.2, cols = un ? 4 : 8, rangs = un ? 1 : 3, x0 = 120 - (cols - 1) * 10;
      o.texte(120, 16, un ? mot("vague") + " 1" : mot("vague") + " 2", 12, "boite");
      for (let i = 0; i < cols; i++) for (let j = 0; j < rangs; j++) {
        if (!un || u < 0.7 + i * 0.5) o.alien(x0 + i * 20, va(u, 0, 0.5, -60, 38) + j * 20, 7);
        else o.boum(x0 + i * 20, 38, 14, (u - 0.7 - i * 0.5) / 0.4);
      }
      o.vaisseau(un ? x0 + va(u, 0.5, 2.2, 0, 60) : 120, 134);
    }],
    vaguesToutes: [4, (o, s) => {
      o.grille(10, va(s, 0.3, 2, -110, 12), 12, 5, 20, 8);
      if (s < 2.6) o.vaisseau(120, 134);
      if (entre(s, 1.6, 3)) for (let i = 0; i < 9; i++) o.tirAlien(16 + i * 26, va(s, 1.6, 2.6, 100, 130));
      o.boum(120, 128, 30, (s - 2.6) / 0.8);
    }],
    vaguesPareilles: [6, (o, s) => {
      const k = Math.floor(s / 1.5), u = s % 1.5;
      o.texte(120, 16, mot("vague") + " " + (k + 14), 12, "boite");
      for (let i = 0; i < 4; i++) {
        if (u < 0.5 + i * 0.22) o.alien(90 + i * 20, va(u, 0, 0.3, -10, 44), 7); else o.boum(90 + i * 20, 44, 13, (u - 0.5 - i * 0.22) / 0.25);
      }
      o.vaisseau(120, 134); o.texte(200, 130, "z Z z", 13);
    }],

    // Le score
    scoreJuste: [5, (o, s) => {
      const touches = [[60, 78, 10, 1], [120, 58, 20, 2.3], [180, 38, 30, 3.6]];
      let total = 0;
      touches.forEach(([, , n, d]) => { if (s >= d) total += n; });
      [78, 58, 38].forEach((y) => [40, 60, 80, 100, 120, 140, 160, 180, 200].forEach((x) => {
        const k = touches.find((a) => a[0] === x);
        if (k && s >= k[3] && y === k[1]) return;
        if (k && y > k[1]) return;             // la colonne est déjà ouverte jusqu'à l'alien visé
        o.alien(x, y, 7);
      }));
      touches.forEach(([x, y, n, d]) => {
        if (entre(s, d - 0.6, d)) o.tir(x, va(s, d - 0.6, d, 116, y + 6));
        if (entre(s, d, d + 0.9)) o.texte(x, y + 5 - (s - d) * 10, "+" + n, 14, "tir");
      });
      o.texte(232, 16, mot("score") + " " + total, 13, "texte", "right");
      o.vaisseau(s < 1.2 ? 60 : s < 2.5 ? va(s, 1.2, 1.6, 60, 120) : va(s, 2.5, 2.9, 120, 180), 134);
    }],
    scoreTrop: [4, (o, s) => {
      o.grille(84, 52, 5, 2, 18, 6); o.vaisseau(120, 134);
      const n = Math.floor(s * 4) * 10;
      o.texte(6, 14, mot("score") + " " + n, 11, "texte", "left"); o.texte(6, 28, mot("niveau"), 11, "boite", "left");
      o.texte(234, 14, mot("pieces") + " " + n * 3, 11, "tir", "right"); o.texte(234, 28, mot("chrono") + " " + (99 - Math.floor(s * 2)), 11, "texte", "right");
      o.pave(4, 84, 66, 38, "joueur2"); o.pave(170, 84, 66, 38, "joueur2");
      o.texte(37, 100, mot("boutique"), 10); o.texte(37, 114, "-50 %", 11, "tir");
      o.texte(203, 100, mot("mission"), 10); o.texte(203, 114, mot("duJour"), 10);
    }],
    scorePareil: [4, (o, s) => {
      let n = 0;
      o.grille(40, 40, 4, 3); o.vaisseau(190, 134);
      [0.8, 1.6, 2.4, 3.2].forEach((d) => {
        if (s >= d) n += 10;
        if (entre(s, d - 0.7, d)) o.tir(190, va(s, d - 0.7, d, 116, 10));
        if (entre(s, d, d + 0.6)) o.texte(190, 46 - (s - d) * 8, "+10", 14, "tir");
      });
      o.texte(232, 16, mot("score") + " " + n, 13, "texte", "right");
    }],

    // Les explosions
    boumJuste: [4.4, (o, s) => explosions(o, s, (x, d) => o.boum(x, 40, 26, (s - d) / 0.5))],
    boumGeant: [3.4, (o, s) => {
      o.grille(60, 30, 7, 2); o.vaisseau(120, 134);
      if (entre(s, 0.2, 0.9)) o.tir(120, va(s, 0.2, 0.9, 116, 56));
      if (s > 0.9) { o.boum(120, 74, 260, va(s, 0.9, 1.5, 0, 0.5)); o.boum(120, 74, 190, va(s, 0.9, 1.5, 0, 0.4)); if (s > 1.5) o.texte(120, 88, "?", 44, "fond"); }
    }],

    // La victoire
    victoireFete: [6.4, (o, s) => {
      o.texte(120, 16, s < 4.4 ? mot("vague") + " 7" : mot("vague") + " 8", 12, "boite"); o.vaisseau(120, 136);
      dernierAlien(o, s);
      if (entre(s, 1.2, 4.4)) {
        for (let i = 0; i < 6; i++) o.boum(24 + i * 38, 36 + (i % 2) * 34, 13, (s * 1.2 + i * 0.3) % 1);
        o.rond(120, 60, 24, "joueur2"); o.rond(112, 54, 8, "alien"); o.rond(129, 68, 9, "alien");
        o.texte(120, 106, mot("terreSauvee"), 14, "tir");
      }
      if (s >= 4.4) o.grille(40, va(s, 4.4, 5, -60, 38), 9, 3);
    }],
    victoirePlate: [4.4, (o, s) => {
      o.texte(120, 16, s < 2.2 ? mot("vague") + " 7" : mot("vague") + " 8", 12, "boite"); o.vaisseau(120, 136);
      dernierAlien(o, s);
      if (entre(s, 1.2, 2.2)) o.texte(120, 78, mot("gagne"), 12);
      if (s >= 2.2) o.grille(40, va(s, 2.2, 2.7, -60, 38), 9, 3);
    }],
    victoireStop: [5, (o, s) => {
      if (s < 1.2) { o.texte(120, 16, mot("vague") + " 7", 12, "boite"); o.vaisseau(120, 136); dernierAlien(o, s); return; }
      if (s < 3.2) for (let i = 0; i < 5; i++) o.boum(40 + i * 40, 30, 14, (s + i * 0.25) % 1);
      o.texte(120, 70, mot("bravo"), 24, "tir");
      if (s > 2.2) { o.texte(120, 100, mot("finDuJeu"), 14); o.texte(120, 120, mot("merci"), 11); }
    }],

    // ARTY, avec les vrais dessins du jeu
    artyCoherent: [4, (o) => o.lot("b", "retouche")],
    artyMelange: [4, (o) => {
      o.decor("jet/decor-c");
      ["alien-a-0-0", "alien-c-1-0", "alien-b-2-0", "alien-c-0-0", "alien-a-2-0"].forEach((n, i) => o.pixel("jet/" + n, 44 + i * 38, 40, [22, 38, 16, 32, 20][i]));
      ["vaisseau-a-eclaireur", "vaisseau-c-chasseur", "vaisseau-b-croiseur"].forEach((n, i) => o.pixel("jet/" + n, 62 + i * 58, 110, [22, 50, 34][i]));
    }],
    artyCopie: [4, (o) => {
      o.grille(60, 30, 7, 1, 20, 6); o.vaisseau(120, 134);
      const { c } = o;
      c.save(); c.translate(120, 80); c.rotate(-0.1);
      c.strokeStyle = o.C.vaisseau; c.lineWidth = 3; c.strokeRect(-104, -19, 208, 36);
      o.texte(0, 5, mot("protege"), 13, "vaisseau");
      c.restore();
    }],
  };
  // Les questions de PIX sur la fiche du Game over (20 déc. 2026) : le problème, et rien d'autre, en 4 secondes.
  SCENES.questionRegle = [4, (o, s) => {            // la grille est vidée, il ne se passe rien
    if (s < 1) { o.alien(120, 44, 9); o.tir(120, va(s, 0.2, 1, 116, 52)); }
    o.boum(120, 44, 20, (s - 1) / 0.5);
    o.vaisseau(120 + (s > 1.6 ? 60 * Math.sin((s - 1.6) * 2) : 0));
    if (s > 1.9) o.texte(120, 88, "?", 40, "boite");
  }];
  SCENES.questionDesign = [4, (o, s) => {           // de beaux effets, mais gagné ou perdu ?
    o.grille(60, 28, 7, 1);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4 + s * Math.PI / 2, r = 20 + (i * 17) % 90;
      o.rond(120 + r * 1.25 * Math.cos(a), 76 + r * 0.6 * Math.sin(a), 2 + (i % 4), ["tir", "boite", "vaisseau", "texte"][i % 4]);
    }
    o.texte(120, 84, mot("fin"), 34, "tir");
    if (s > 1.2) o.texte(120, 116, mot("gagnePerdu"), 15);
  }];
  SCENES.questionTechnique = [4, (o, s) => {        // on rejoue, mais les aliens détruits manquent et un ancien tir tombe
    [120, 150, 180].forEach((x) => o.alien(x, 40, 8));
    [60, 90].forEach((x) => o.cercle(x, 40, 7, "boite"));
    if (s < 1) { o.pave(82, 84, 76, 22, "joueur2"); o.texte(120, 99, mot("rejouer"), 12); o.cercle(120, 95, 6 + s * 14, "texte"); }
    if (s < 2.2) { o.tirAlien(120, va(s, 1, 2.2, 62, 118)); if (s > 1) o.vaisseau(120); }
    o.boum(120, 126, 24, (s - 2.2) / 0.6);
    if (s > 2.8) o.texte(120, 100, mot("dejaPerdu"), 15, "tirAlien");
  }];
  // Les questions de PIX et d'ARTY sur les autres fiches (21 déc. 2026).
  Object.assign(SCENES, {
    collTraverse: [4, (o, s) => {                   // les tirs des aliens passent au travers du vaisseau
      o.alien(120, 34, 12); o.vaisseau(120, 112);
      [0, 1.3, 2.6].forEach((d) => { if (entre(s, d, d + 1.2)) o.tirAlien(120, va(s, d, d + 1.2, 48, 152)); });
    }],
    aliensPartout: [4, (o, s) => { o.vaisseau(120); for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) if ((i * 5 + j * 3) % 7 < s * 3) o.alien(10 + i * 20, 10 + j * 19, 8); }],
    tousTirent: [3.6, (o, s) => {
      o.grille(40, 20, 9, 2); if (s < 1.7) o.vaisseau(120);
      for (let i = 0; i < 9; i++) if (s > 0.4) o.tirAlien(40 + i * 20, va(s, 0.4, 2.1, 50, 160));
      o.boum(120, 126, 24, (s - 1.7) / 0.6);
    }],
    bouclierCombien: [4, (o, s) => {
      o.alien(120, 34, 11); o.vaisseau(120);
      const r = 22 + 3 * Math.sin(s * Math.PI * 2); o.cercle(120, 129, r, "boite"); o.cercle(120, 129, r + 6, "joueur2");
      const u = s % 2; if (u < 1) o.tirAlien(120, va(u, 0, 1, 50, 104));
      if (s > 1) o.texte(120, 84, mot("combien"), 14);
    }],
    deuxTirs: [4, (o, s) => {
      [104, 136].forEach((x, i) => { o.alien(x, 34, 11); if (entre(s, 0.4, 1.6)) o.tirAlien(x, va(s, 0.4 + i * 0.1, 1.5 + i * 0.1, 50, 124)); });
      for (let i = 0; i < 2; i++) o.bouclier(18 + i * 18, 16, s < 1.5 + i * 0.1);
      o.vaisseau(120);
      if (s > 1.9) o.texte(120, 88, mot("dejaZero"), 15, "tirAlien");
    }],
    grilleCassee: [4, (o, s) => {                   // chaque alien fait demi-tour tout seul : la grille se mélange
      for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
        const x = 100 + i * 24 + s * 60, bord = 230;
        o.alien(x < bord ? x : 2 * bord - x, 34 + j * 24 + (x < bord ? 0 : 12), 8);
      }
      o.vaisseau(120);
    }],
    // Les zones de collision (les schémas de la fiche, puis le problème) : autour de l'alien et dans le vaisseau, ou l'inverse.
    zonesBonnes: [4, (o) => zones(o, 17, 8)],
    zonesMauvaises: [4, (o) => zones(o, 9, 19)],
    zonesProbleme: [4, (o, s) => {
      // À gauche, notre tir touche le bord de l'alien et passe ; à droite, un tir frôle le vaisseau et le détruit.
      o.alien(65, 46, 22); carre(o, 65, 46, 12);
      o.vaisseau(65, 132); o.tir(82, va(s, 0.2, 1.8, 112, -8));
      if (entre(s, 0.9, 2.2)) o.texte(65, 92, mot("rate"), 14);
      o.alien(204, 24, 11); if (s < 2.9) { o.vaisseau(180, 124); carre(o, 180, 124, 19); if (s > 1.8) o.tirAlien(196, va(s, 1.8, 2.9, 38, 108)); }
      o.boum(180, 122, 26, (s - 2.9) / 0.7); if (s > 3) o.texte(176, 88, mot("touche"), 14, "tirAlien");
    }],
    // Un alien percute le vaisseau
    chocRien: [4, (o, s) => {                       // l'alien disparaît, le vaisseau n'a rien
      [0, 1.3, 2.6].forEach((d, i) => { if (entre(s, d, d + 0.9)) o.alien(90 + i * 30, va(s, d, d + 0.9, 20, 112), 11); });
      o.vaisseau(90 + va(s, 1, 1.5, 0, 30) + va(s, 2.3, 2.8, 0, 30)); if (s > 1) o.texte(120, 76, mot("pasMal"), 15);
    }],
    chocRouge: [4, (o, s) => {
      const t = s > 1.2 && s < 3.4, dx = t ? 5 * Math.sin(s * 50) : 0;
      o.grille(60 + dx, 28, 7, 2); o.vaisseau(120 + dx); if (s < 1.2) o.alien(120, va(s, 0.1, 1.2, 40, 112), 11);
      if (t) { o.c.globalAlpha = 0.85; o.pave(0, 0, L, H, "vaisseau"); o.c.globalAlpha = 1; o.texte(120, 84, mot("parQuoi"), 17); }
    }],
    chocLoin: [4, (o, s) => {                       // touché alors que l'alien passe à côté
      o.alien(va(s, 0.1, 3, 20, 190), va(s, 0.1, 3, 30, 110), 11);
      if (s < 1.7) { o.vaisseau(180); o.cercle(180, 130, 60, "boite"); }
      o.boum(180, 126, 26, (s - 1.7) / 0.7); if (s > 2) o.texte(90, 136, mot("pasTouche"), 13);
    }],
    chocBon: [4, (o, s) => {
      o.grille(40, 24, 4, 1); if (s < 1.6) { o.alien(150, va(s, 0.2, 1.6, 24, 114), 10); o.vaisseau(150); }
      o.boum(150, 122, 28, (s - 1.6) / 0.8); if (s > 2.4) o.texte(120, 84, mot("perdu"), 22);
    }],
    // L'alien bonus
    bonusTous: [4, (o, s) => {
      for (let i = 0; i < 7; i++) if (s < 0.6 + i * 0.4) o.rond(60 + i * 20, 34, 8, "tir"); else if (s < 1.2 + i * 0.4) o.texte(60 + i * 20, 34 - (s - 0.6 - i * 0.4) * 14, "+1", 12, "boite");
      const n = 1 + Math.min(6, Math.floor(Math.max(0, s - 0.2) / 0.4));
      for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) o.tir(120 + (k - (n - 1) / 2) * 12, 112 - (s * 90 + j * 24) % 72);
      o.vaisseau(120);
    }],
    bonusCache: [4, (o, s) => { o.grille(60, 26, 7, 3); o.vaisseau(120 + 60 * Math.sin(s * Math.PI / 2)); if (s > 0.6) o.texte(120, 100, mot("lequel"), 16); }],
    bonusSansFin: [4, (o, s) => {
      for (let i = 0; i < 8; i++) if (s < 0.4 + i * 0.35) o.grille(50 + i * 20, 24, 1, 3);
      const x = 50 + Math.min(7, s / 0.4) * 20;
      for (let j = 0; j < 4; j++) { const y = 112 - (s * 120 + j * 26) % 100; o.tir(x - 7, y); o.tir(x + 7, y); }
      o.vaisseau(x); if (s > 1) o.texte(120, 100, mot("canonsEncore"), 12, "boite");
    }],
    bonusBon: [6, (o, s) => {
      // Retour 153 : les deux tirs partent du vaisseau et montent jusqu'en haut ; la première paire touche l'alien
      // au-dessus de l'alien bonus, qui explose, puis les tirs continuent (avant, ils s'arrêtaient sous lui).
      const touche = 1.4 + (116 - 31) / 90;          // la première paire atteint l'alien (120, 24)
      for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) {
        const dore = i === 2 && j === 1, cible = i === 2 && j === 0;
        if (dore) { if (s < 1) o.rond(120, 44, 8, "tir"); } else if (!cible || s < touche) o.alien(80 + i * 20, 24 + j * 20, 7);
      }
      if (s < 1) o.tir(120, va(s, 0.2, 1, 116, 52)); o.boum(120, 44, 18, (s - 1) / 0.5); o.vaisseau(120);
      o.boum(120, 24, 18, (s - touche) / 0.5);
      if (entre(s, 1.4, 5)) {
        for (let k = 0; 1.4 + k * 0.29 <= s; k++) { const y = 116 - (s - 1.4 - k * 0.29) * 90; if (y > -6) { o.tir(115, y); o.tir(125, y); } }
        o.texte(10, 130, mot("canons"), 11, "texte", "left"); o.pave(10, 136, va(s, 1.4, 5, 60, 0), 5, "tir");
      }
    }],
    vagueOu: [4, (o, s) => {
      for (let i = 0; i < 20; i++) { const a = i * 0.9, r = 20 + (s * 70 + i * 13) % 110; o.rond(120 + r * Math.cos(a), 60 + r * 0.6 * Math.sin(a), 3, ["tir", "boite", "vaisseau"][i % 3]); }
      o.grille(40, va(s, 0, 1, -50, 34), 9, 2); o.vaisseau(120);
      if (s > 1.2) o.texte(120, 96, mot("quelleVague"), 15);
    }],
    scoreGarde: [4, (o, s) => {
      const neuf = s > 1.8;
      o.texte(232, 16, mot("score") + " 340", 13, neuf ? "tir" : "texte", "right"); o.grille(50, 36, 8, 2); o.vaisseau(120);
      if (!neuf) { o.voile(0.55); o.texte(232, 16, mot("score") + " 340", 13, "texte", "right"); o.texte(120, 80, mot("perdu"), 22); } else o.texte(120, 96, mot("nouvelle"), 14, "boite");
    }],
    boumHasard: [4, (o, s) => {
      o.grille(50, 34, 8, 2); o.vaisseau(120, 134);
      [[40, 90], [190, 70], [100, 100], [220, 120], [20, 40], [150, 90]].forEach(([x, y], i) => o.boum(x, y, 22, (s - 0.2 - i * 0.6) / 0.6));
    }],
    eclatsRestent: [4.4, (o, s) => {
      explosions(o, s, () => {});
      [60, 100, 140, 180].forEach((x, i) => {
        const d = 0.8 + i * 0.9; if (s < d) return;
        for (let k = 0; k < 22; k++) { const a = k * 2.4 + i, r = ((k * 13) % 46) * Math.min(1, (s - d) * 3); o.rond(x + r * Math.cos(a), 50 + r * Math.sin(a) * 1.1, 3.4, k % 2 ? "tir" : "tirAlien"); }
      });
    }],
    victoireTot: [4, (o, s) => {                    // la fête commence alors que la 7e vague vient d'arriver
      o.texte(120, 16, mot("vague") + " 7", 12, "boite"); o.grille(50, va(s, 0, 0.8, -50, 34), 8, 2);
      if (s < 3) o.vaisseau(120, 134);
      if (s > 0.9) { o.texte(120, 92, mot("terreSauvee"), 14, "tir"); o.tirAlien(120, va(s, 1.8, 3, 66, 122)); }
      o.boum(120, 130, 24, (s - 3) / 0.6);
    }],
    artyCharge: [4, (o, s) => {
      o.decor("jet/decor-b");
      for (let i = 0; i < 90; i++) o.rond((i * 47) % 240, (i * 31) % 150, 3 + (i * 7) % 8, ["alien", "tir", "boite", "vaisseau", "joueur2"][i % 5]);
      for (let i = 0; i < 5; i++) o.pixel("jet/alien-b-" + (i % 3) + "-0", 48 + i * 36 + 6 * Math.sin(s * Math.PI / 2), 44, 22);
      o.texte(120, 112, mot("ouAliens"), 15);
    }]
  });
  function carre(o, x, y, demi) { o.c.strokeStyle = o.C.boite; o.c.lineWidth = 2.5; o.c.setLineDash([5, 3]); o.c.strokeRect(x - demi, y - demi, demi * 2, demi * 2); o.c.setLineDash([]); }
  // Deux aliens et vaisseaux en grand, avec leur zone de collision en pointillé (demi-côtés, dessin agrandi deux fois).
  function zones(o, alien, vaisseau) {
    const { c } = o;
    c.save(); c.translate(70, 75); c.scale(2, 2); o.alien(0, 0, 15); carre(o, 0, 0, alien); c.restore();
    c.save(); c.translate(170, 79); c.scale(2.1, 2.1); o.vaisseau(0, 0); carre(o, 0, vaisseau > 12 ? -2 : 3, vaisseau > 12 ? 14 : 4.5); c.restore();
  }
  // Les trois étapes d'ARTY, dans ses trois styles : le premier jet, le deuxième choix, la retouche de Sam.
  ["a", "b", "c"].forEach((p) => ["jet", "choix2", "retouche"].forEach((e) => { SCENES["arty-" + p + "-" + e] = [4, (o) => o.lot(p, e)]; }));
  // Quatre aliens touchés l'un après l'autre ; « effet » dessine ce qui se passe au moment du choc.
  function explosions(o, s, effet) {
    [60, 100, 140, 180].forEach((x, i) => {
      const d = 0.8 + i * 0.9;
      if (s < d) o.alien(x, 40, 10); else effet(x, d);
      if (entre(s, d - 0.45, d)) o.tir(x, va(s, d - 0.45, d, 116, 50));
    });
    o.vaisseau(60 + 40 * Math.min(3, [1.0, 1.9, 2.8].reduce((n, d) => n + va(s, d, d + 0.35, 0, 1), 0)), 134);
  }
  function dernierAlien(o, s) {
    if (s < 0.8) { o.alien(120, 44, 9); o.tir(120, va(s, 0.1, 0.8, 116, 52)); }
    o.boum(120, 44, 20, (s - 0.8) / 0.4);
  }

  // --- Une scène dans un canvas, qui tourne tant qu'elle est visible ------------------------------------
  const actives = new Map();
  const vue = new IntersectionObserver((l) => l.forEach((e) => { const a = actives.get(e.target); if (a) a.visible = e.isIntersecting; }));
  const calme = matchMedia("(prefers-reduced-motion: reduce)");
  let lance = false, pause = false, horloge = 0, avant = 0;

  // « duDebut » : la boucle commence au moment où la scène est créée (sinon, toutes suivent la même horloge).
  function creer(nom, duDebut) {
    if (!SCENES[nom]) throw new Error("scène inconnue : " + nom);
    const canvas = document.createElement("canvas"), k = 2;
    canvas.width = L * k; canvas.height = H * k; canvas.className = "scene-choix";
    const c = canvas.getContext("2d");
    c.scale(k, k); c.imageSmoothingEnabled = false;
    actives.set(canvas, { c, nom, visible: true, depart: duDebut ? horloge : 0 });
    vue.observe(canvas);
    if (!lance) { lance = true; requestAnimationFrame(tourner); }
    return canvas;
  }
  function tourner(ms) {
    if (!pause) horloge += Math.min(0.1, (ms - avant) / 1000);
    avant = ms;
    const style = getComputedStyle(document.documentElement), C = {};
    for (const n in COULEURS) C[n] = style.getPropertyValue(COULEURS[n]).trim();
    actives.forEach((a, canvas) => {
      if (!canvas.isConnected) { actives.delete(canvas); vue.unobserve(canvas); return; }   // la scène a été retirée de la page
      if (!a.visible) return;
      const [duree, dessin] = SCENES[a.nom], o = outils(a.c, C);
      o.fond();
      dessin(o, calme.matches ? duree * 0.6 : (horloge - a.depart) % duree);    // sans animation (réglage du système) : une image fixe
    });
    if (actives.size) requestAnimationFrame(tourner); else lance = false;
  }

  window.ScenesChoix = { init: (o) => { traduire = o.traduire; }, creer, noms: Object.keys(SCENES), pause: (oui) => { pause = oui; } };
})();
