// Les souvenirs du Nebulous Festival (GDD 0.77) : un diplôme par joueur (PDF) et l'affiche du jeu de l'équipe (PNG).
// Tout se dessine dans le navigateur, sans bibliothèque et sans Internet. Les noms ne sont ni envoyés ni gardés.
// Les dessins viennent de js/affiche-images.js (voir outils/affiche-images.py), chargé seulement ici.
// Les couleurs : ce sont celles de deux images à imprimer, les mêmes dans les deux thèmes (pas des composants).

(function () {
  let S, t, langue;
  const NUIT = "#0D2329", NUIT_2 = "#12343D", SARCELLE = "#23C2AA", SARCELLE_TEXTE = "#0E7C6B", AMBRE = "#FBAB00",
        CYAN = "#0AE2EA", CLAIR = "#F4FAF9", GRIS = "#4B5F63", BLANC = "#FFFFFF";
  const POLICE = '"Inter", "Segoe UI", system-ui, sans-serif', TITRE = '"Bricolage Grotesque", "Inter", "Segoe UI", sans-serif';

  function init(o) { S = o.scenario; t = o.traduire; langue = o.langue; }
  function t2(cle, valeurs) {
    let s = t(cle);
    for (const k in valeurs) s = s.split("{" + k + "}").join(valeurs[k]);
    return s;
  }
  const locale = () => (langue() === "fr" ? "fr-FR" : "en-US");
  const nombre = (n) => n.toLocaleString(locale(), { maximumFractionDigits: 2 });

  // --- Les dessins du jeu de l'équipe ------------------------------------------------------

  // Ce que l'équipe a publié décide des dessins : la forme du MVP (null), le design de Sam, ou les visuels d'ARTY.
  function dessins(etat) {
    const live = (f) => (etat.fonct[f] && etat.fonct[f].zone === "live" ? etat.fonct[f].live : null);
    const A = S.regles.arty.visuels, V = S.visuels;
    // GDD 0.96 : la direction artistique habille tout le jeu (vaisseaux, aliens, décor) dans un même style.
    const v = Object.values(A).map((f) => (live(f) || {}).visuel).find(Boolean);
    const style = (chemin) => v && chemin.replace("{etape}", v.retouche ? "retouche" : "jet").replace("{p}", V.propositions[v.choix || 0]);
    const arty = (quoi, k) => v && style(V[quoi][k]);
    const vaisseau = (k) => arty("vaisseaux", k) || (live("F01") ? "spaceships/spaceship00" + [2, 0, 1][k] + ".png" : null);
    const alien = (k) => arty("aliens", k) || (live("F21") ? `invaders/invaderdesign-SP0${k}-shape0${k}.png` : null);
    return {
      vaisseaux: live("F01") ? [vaisseau(0), vaisseau(1), vaisseau(2)] : [vaisseau(1)],      // le Chasseur, si F01 manque
      aliens: live("F21") ? [alien(0), alien(1), alien(2)] : [alien(0)],
      decor: v ? style(V.decor) : null,
      spacetron: !!live("F19"), etoiles: !!live("F18"), explosions: !!live("F17"), vagues: !!live("F12"), score: !!live("F14")
    };
  }

  let charge = null;
  function chargerImages() {
    if (!charge) charge = new Promise((ok) => {
      const s = document.createElement("script");
      s.src = "js/affiche-images.js";
      s.onload = () => ok(window.AFFICHE_IMAGES);
      s.onerror = () => { charge = null; ok({}); };      // sans les dessins, on garde les formes du MVP
      document.head.appendChild(s);
    });
    return charge;
  }
  async function image(nom) {
    const src = nom && (await chargerImages())[nom];
    if (!src) return null;
    return new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  }

  // GDD 0.96 : le décor d'ARTY, en pixels nets, répété pour couvrir la zone.
  function poserDecor(c, img, x, y, l, h) {
    if (!img) return;
    c.save();
    c.beginPath(); c.rect(x, y, l, h); c.clip();
    c.imageSmoothingEnabled = false;
    const k = l / img.width, hi = img.height * k;
    for (let yy = y; yy < y + h; yy += hi) c.drawImage(img, x, yy, l, hi);
    c.restore();
  }

  function poserVaisseau(c, img, x, y, l) {
    if (img) { c.imageSmoothingEnabled = false; c.drawImage(img, x - l / 2, y - l / 2, l, l * img.height / img.width); return; }
    c.fillStyle = "red";
    c.beginPath(); c.moveTo(x - l / 2, y + l / 2); c.lineTo(x + l / 2, y + l / 2); c.lineTo(x, y - l / 2); c.fill();
  }
  function poserAlien(c, img, x, y, l) {
    if (img) { const h = l * img.height / img.width; c.imageSmoothingEnabled = false; c.drawImage(img, x - l / 2, y - h / 2, l, h); return; }
    c.fillStyle = "rgb(4, 236, 62)";
    c.beginPath(); c.arc(x, y, l * 0.4, 0, 2 * Math.PI); c.fill();
  }

  // --- Outils de dessin ----------------------------------------------------------------------

  function toile(l, h) {
    const e = document.createElement("canvas");
    e.width = l; e.height = h;
    return [e, e.getContext("2d")];
  }
  // Un hasard toujours pareil : l'aperçu ne change pas quand on tape un nom.
  function hasard(graine) { let a = graine; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
  function ciel(c, x, y, l, h, n, graine) {
    const r = hasard(graine);
    for (let k = 0; k < n; k++) {
      c.globalAlpha = 0.25 + 0.65 * r();
      c.fillStyle = r() < 0.12 ? CYAN : BLANC;
      const d = r() < 0.15 ? 5 : 3;
      c.fillRect(x + r() * l, y + r() * h, d, d);
    }
    c.globalAlpha = 1;
  }
  // Un texte qui tient toujours dans sa largeur : il rétrécit s'il le faut.
  function ligne(c, texte, x, y, o) {
    let taille = o.taille;
    const police = (n) => { c.font = `${o.graisse || 600} ${n}px ${o.titre ? TITRE : POLICE}`; };
    police(taille);
    while (o.max && taille > 12 && c.measureText(texte).width > o.max) police(--taille);
    c.fillStyle = o.couleur || NUIT;
    c.textAlign = o.centre ? "center" : "left";
    c.fillText(texte, x, y);
    return c.measureText(texte).width;
  }
  // Un texte sur plusieurs lignes ; renvoie la hauteur de la ligne suivante.
  function paragraphe(c, texte, x, y, o) {
    c.font = `${o.graisse || 500} ${o.taille}px ${POLICE}`;
    const lignes = [""];
    texte.split(" ").forEach((m) => {
      const essai = (lignes[lignes.length - 1] + " " + m).trim();
      if (c.measureText(essai).width > o.max && lignes[lignes.length - 1]) lignes.push(m);
      else lignes[lignes.length - 1] = essai;
    });
    lignes.forEach((l, k) => ligne(c, l, x, y + k * o.taille * 1.45, Object.assign({}, o, { max: 0 })));
    return y + lignes.length * o.taille * 1.45;
  }
  function etoile(c, x, y, r, couleur) {
    c.fillStyle = couleur;
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? r * 0.45 : r;
      c.lineTo(x + d * Math.cos(a), y + d * Math.sin(a));
    }
    c.fill();
  }
  // Le logo d'Helioso Orbit : le soleil, l'orbite inclinée et ses six planètes (la même forme que js/logo-orbit.js).
  function logoOrbit(c, x, y, e, trait) {
    c.save();
    c.translate(x, y); c.rotate(-20 * Math.PI / 180); c.scale(e, e);
    c.strokeStyle = trait; c.lineWidth = 1.2;
    const planete = (deg) => {
      const a = deg * Math.PI / 180, devant = Math.sin(a) > 0;
      c.beginPath(); c.arc(33 * Math.cos(a), 15 * Math.sin(a), devant ? 4.4 : 3, 0, 2 * Math.PI);
      c.fillStyle = deg === 60 ? SARCELLE : BLANC; c.fill(); c.stroke();
    };
    c.beginPath(); c.ellipse(0, 0, 33, 15, 0, Math.PI, 2 * Math.PI); c.stroke();
    [-120, -60].forEach(planete);
    c.beginPath(); c.arc(0, 0, 10, 0, 2 * Math.PI); c.fillStyle = AMBRE; c.fill();
    c.beginPath(); c.ellipse(0, 0, 33, 15, 0, 0, Math.PI); c.stroke();
    [60, 0, 120, 180].forEach(planete);
    c.restore();
  }
  // Le logo du jeu : les mêmes lettres en pixels que sur l'écran (js/logo-star-squadron.js), et sa fusée.
  async function logoJeu(c, x, y, l) {
    const svg = window.logoStarSquadron(t("jeu.video.ligne1"), t("jeu.video.ligne2"));
    const fusee = await image("star-squadron-fusee.png");
    c.save();
    c.translate(x, y); c.scale(l / 262, l / 262);
    if (fusee) {
      const e = Math.min(78 / fusee.width, 66 / fusee.height);
      c.drawImage(fusee, 41 - fusee.width * e / 2, 37 - fusee.height * e / 2, fusee.width * e, fusee.height * e);
    }
    c.translate(95, 15);
    svg.querySelectorAll("path").forEach((p) => {
      c.fillStyle = { "logo-contour": NUIT, "logo-lettre-1": BLANC, "logo-lettre-2": AMBRE }[p.getAttribute("class")] || BLANC;
      c.fill(new Path2D(p.getAttribute("d")));
    });
    c.restore();
  }

  // --- L'affiche ---------------------------------------------------------------------------------

  // noms : ceux que les joueurs ont écrits pour leurs diplômes (sinon, ceux de l'équipe du récit).
  async function affiche(etat, festival, noms) {
    const L = 1200, H = 1700, [e, c] = toile(L, H), d = dessins(etat);
    if (document.fonts) await document.fonts.ready;
    const vaisseaux = await Promise.all(d.vaisseaux.map(image)), aliens = await Promise.all(d.aliens.map(image));
    const decor = await image(d.decor);
    const boss = d.spacetron ? await image("brand/SpaceTron-v3-pink.png") : null;

    const fond = c.createLinearGradient(0, 0, 0, H);
    fond.addColorStop(0, "#071318"); fond.addColorStop(0.55, NUIT_2); fond.addColorStop(1, "#071318");
    c.fillStyle = fond; c.fillRect(0, 0, L, H);
    poserDecor(c, decor, 0, 0, L, H);
    ciel(c, 0, 0, L, H, 190, 77);
    // La planète à défendre, en bas.
    const sol = c.createRadialGradient(L / 2, 2250, 700, L / 2, 2250, 1010);
    sol.addColorStop(0, SARCELLE_TEXTE); sol.addColorStop(0.96, "#0B4A45"); sol.addColorStop(1, SARCELLE);
    c.beginPath(); c.arc(L / 2, 2250, 1010, 0, 2 * Math.PI); c.fillStyle = sol; c.fill();

    ligne(c, t("jeu.souvenirs.affiche.haut"), L / 2, 92, { taille: 30, graisse: 800, couleur: CYAN, centre: true, max: 1080 });
    await logoJeu(c, 120, 125, 960);
    ligne(c, t(d.spacetron ? "jeu.souvenirs.affiche.accroche.spacetron" : d.vagues ? "jeu.souvenirs.affiche.accroche.vagues" : "jeu.souvenirs.affiche.accroche"),
      L / 2, 455, { taille: 42, graisse: 700, couleur: BLANC, centre: true, max: 1060 });

    // SpaceTron, immense, derrière sa flotte.
    let haut = 560;
    if (boss) {
      const l = 300, h = l * boss.height / boss.width;
      const halo = c.createRadialGradient(L / 2, 500 + h / 2, 40, L / 2, 500 + h / 2, 280);
      halo.addColorStop(0, "rgba(244, 114, 182, 0.5)"); halo.addColorStop(1, "rgba(244, 114, 182, 0)");
      c.fillStyle = halo; c.fillRect(0, 480, L, 700);
      c.imageSmoothingEnabled = false;
      c.drawImage(boss, L / 2 - l / 2, 500, l, h);
      haut = 500 + h + 70;
    }
    // La flotte en flèche : elle descend vers le vaisseau.
    const rangs = boss ? [5, 4] : [6, 5, 4];
    rangs.forEach((n, r) => {
      for (let k = 0; k < n; k++) poserAlien(c, aliens[r % aliens.length], L / 2 + (k - (n - 1) / 2) * 178, haut + r * 130, 118);
    });
    // Le tir, puis le vaisseau (les trois, si l'équipe les a publiés).
    const y = 1250, bas = haut + rangs.length * 130 - 40;
    const tir = c.createLinearGradient(0, bas, 0, y - 100);
    tir.addColorStop(0, "rgba(255, 251, 230, 1)"); tir.addColorStop(1, "rgba(251, 171, 0, 0)");
    c.fillStyle = tir; c.fillRect(L / 2 - 7, bas, 14, y - 120 - bas);
    etoile(c, L / 2, bas, 34, "#FFFBE6");
    if (vaisseaux.length > 1) {
      poserVaisseau(c, vaisseaux[0], L / 2 - 270, y + 50, 150);
      poserVaisseau(c, vaisseaux[2], L / 2 + 270, y + 50, 150);
    }
    poserVaisseau(c, vaisseaux[vaisseaux.length > 1 ? 1 : 0], L / 2, y, 210);

    // En bas : le résultat, les prix, les chiffres, puis le générique.
    const distinctions = [t("jeu.festival.resultat." + festival.resultat + ".titre")].concat(festival.prix.map((p) => t("jeu.festival.prix." + p + ".titre")));
    ligne(c, "★ " + distinctions.join("  ★  ") + " ★", L / 2, 1468, { taille: 34, graisse: 800, couleur: AMBRE, centre: true, max: 1080 });
    if (etat.gamers) ligne(c, t2("jeu.souvenirs.chiffres", { gamers: nombre(etat.gamers), note: nombre(etat.note) }), L / 2, 1524, { taille: 30, graisse: 700, couleur: BLANC, centre: true });
    const equipe = noms.filter(Boolean).length ? noms.filter(Boolean) : S.roles.map((r) => t("nom." + S.equipe[r]));
    ligne(c, t2("jeu.souvenirs.affiche.generique", { studio: t("studio.nom"), noms: equipe.join(", ") }), L / 2, 1592, { taille: 26, graisse: 600, couleur: BLANC, centre: true, max: 1080 });
    ligne(c, t("jeu.souvenirs.affiche.agents"), L / 2, 1634, { taille: 22, graisse: 500, couleur: "#B9E5DE", centre: true, max: 1080 });
    return e;
  }

  // --- Le diplôme (A4 en largeur, 200 points par pouce) -----------------------------------------------

  async function diplome(etat, festival, role, nom) {
    const L = 2339, H = 1654, [e, c] = toile(L, H), d = dessins(etat);
    if (document.fonts) await document.fonts.ready;
    const vaisseau = await image(d.vaisseaux[d.vaisseaux.length > 1 ? 1 : 0]), aliens = await Promise.all(d.aliens.map(image));
    const decor = await image(d.decor);
    c.fillStyle = CLAIR; c.fillRect(0, 0, L, H);
    // À gauche, une bande de nuit avec le jeu de l'équipe.
    const B = 560;
    const nuit = c.createLinearGradient(0, 0, 0, H);
    nuit.addColorStop(0, "#071318"); nuit.addColorStop(1, NUIT_2);
    c.fillStyle = nuit; c.fillRect(0, 0, B, H);
    poserDecor(c, decor, 0, 0, B, H);
    ciel(c, 0, 0, B, H, 70, 31);
    await logoJeu(c, 50, 90, 460);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) poserAlien(c, aliens[r % aliens.length], 130 + k * 150, 400 + r * 130, 104);
    c.fillStyle = AMBRE; [880, 970, 1060].forEach((y) => c.fillRect(B / 2 - 5, y, 10, 44));
    poserVaisseau(c, vaisseau, B / 2, 1260, 210);
    c.fillStyle = SARCELLE; c.fillRect(B, 0, 14, H);

    // À droite, le diplôme.
    const x = B + 130, max = L - x - 130;
    logoOrbit(c, x + 62, 175, 1.85, NUIT);
    ligne(c, "Helioso Orbit", x + 150, 170, { taille: 50, graisse: 800, titre: true });
    ligne(c, t("jeu.souvenirs.diplome.nature"), x + 150, 218, { taille: 30, couleur: GRIS });
    ligne(c, t("jeu.souvenirs.diplome.titre"), x, 400, { taille: 108, graisse: 800, titre: true, couleur: SARCELLE_TEXTE, max });
    ligne(c, t("jeu.souvenirs.diplome.remis"), x, 505, { taille: 36, couleur: GRIS });
    ligne(c, nom, x, 630, { taille: 104, graisse: 800, titre: true, max });
    c.fillStyle = AMBRE; c.fillRect(x, 670, 220, 9);
    ligne(c, t2("jeu.souvenirs.diplome.role", { role: t("role." + role), studio: t("studio.nom") }), x, 752, { taille: 44, graisse: 700, max });
    const y = paragraphe(c, t2(festival.resultat === "essai" ? "jeu.souvenirs.diplome.texte.essai" : "jeu.souvenirs.diplome.texte", { jeu: t("studio.projet") }), x, 835, { taille: 36, max, couleur: GRIS });

    // Le résultat et les prix de la soirée.
    const distinctions = [["jeu.festival.resultat." + festival.resultat + ".titre", AMBRE]].concat(festival.prix.map((p) => ["jeu.festival.prix." + p + ".titre", SARCELLE]));
    distinctions.forEach(([cle, couleur], k) => {
      etoile(c, x + 26, y + 55 + k * 78, 27, couleur);
      ligne(c, t(cle), x + 76, y + 70 + k * 78, { taille: 44, graisse: 800, max: max - 76 });
    });
    const yc = y + 70 + distinctions.length * 78;
    if (etat.gamers) ligne(c, t2("jeu.souvenirs.chiffres", { gamers: nombre(etat.gamers), note: nombre(etat.note) }), x, yc, { taille: 34, couleur: GRIS });

    ligne(c, new Date().toLocaleDateString(locale(), { day: "numeric", month: "long", year: "numeric" }), x, 1480, { taille: 36, graisse: 700 });
    ligne(c, t("jeu.souvenirs.diplome.mention"), x, 1545, { taille: 26, couleur: GRIS, max });
    return e;
  }

  // --- La page du débrief (GDD 0.78, A4 en largeur) : les chiffres, les deux moments et les réponses de l'équipe ---

  async function pageDebrief(chiffres, reponses, noms) {
    const L = 2339, H = 1654, M = 130, [e, c] = toile(L, H);
    if (document.fonts) await document.fonts.ready;
    c.fillStyle = CLAIR; c.fillRect(0, 0, L, H);
    c.fillStyle = SARCELLE; c.fillRect(0, 0, L, 16);
    logoOrbit(c, M + 62, 150, 1.85, NUIT);
    ligne(c, t("jeu.debrief.page.titre"), M + 160, 170, { taille: 72, graisse: 800, titre: true, couleur: SARCELLE_TEXTE, max: 1300 });
    c.font = `600 32px ${POLICE}`;
    const jour = new Date().toLocaleDateString(locale(), { day: "numeric", month: "long", year: "numeric" });
    ligne(c, jour, L - M - c.measureText(jour).width, 165, { taille: 32, couleur: GRIS });
    const v = { live: chiffres.fonctionnalites };
    for (const k in chiffres) v[k] = nombre(chiffres[k]);
    ligne(c, t2("jeu.debrief.page.chiffres", v), M, 310, { taille: 48, graisse: 800, max: L - 2 * M });
    ligne(c, t2("jeu.debrief.page.travail", v), M, 376, { taille: 34, couleur: GRIS, max: L - 2 * M });
    // Quatre cases. Une case laissée vide reste sur la page : l'équipe peut la remplir à la main.
    const l = (L - 2 * M - 50) / 2, h = 490;
    ["meilleur", "difficile", "appris", "demain"].forEach((cle, k) => {
      const x = M + (k % 2) * (l + 50), y = 440 + Math.floor(k / 2) * (h + 40);
      c.fillStyle = BLANC; c.fillRect(x, y, l, h);
      c.fillStyle = k < 2 ? AMBRE : SARCELLE; c.fillRect(x, y, l, 8);
      ligne(c, t("jeu.debrief.question." + cle), x + 45, y + 78, { taille: 40, graisse: 800, max: l - 90 });
      // Un mot sans fin est coupé, pour ne pas sortir de la case.
      const texte = (reponses[cle] || "").replace(/\s+/g, " ").trim().replace(/\S{42}/g, "$& ");
      if (texte) paragraphe(c, texte, x + 45, y + 150, { taille: 36, graisse: 500, max: l - 90 });
    });
    if (noms.length) ligne(c, t2("jeu.debrief.page.equipe", { noms: noms.join(", ") }), M, 1570, { taille: 34, graisse: 700, max: L - 2 * M });
    return e;
  }

  // --- Les fichiers --------------------------------------------------------------------------------

  // Un PDF d'une page A4 en largeur, avec l'image en plein cadre : la forme la plus simple du format.
  async function pdf(canvas) {
    const blob = await new Promise((ok) => canvas.toBlob(ok, "image/jpeg", 0.93));
    const jpeg = new Uint8Array(await blob.arrayBuffer());
    const morceaux = [], positions = [], enc = new TextEncoder();
    let taille = 0;
    const ecrire = (x) => { const o = typeof x === "string" ? enc.encode(x) : x; morceaux.push(o); taille += o.length; };
    const objet = (texte, flux) => {
      positions.push(taille);
      ecrire(`${positions.length} 0 obj\n${texte}\n`);
      if (flux) { ecrire("stream\n"); ecrire(flux); ecrire("\nendstream\n"); }
      ecrire("endobj\n");
    };
    const dessin = enc.encode("q 841.89 0 0 595.28 0 0 cm /Im0 Do Q");
    ecrire("%PDF-1.4\n");
    objet("<< /Type /Catalog /Pages 2 0 R >>");
    objet("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    objet("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
    objet(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
    objet(`<< /Length ${dessin.length} >>`, dessin);
    const table = taille;
    ecrire(`xref\n0 ${positions.length + 1}\n0000000000 65535 f \n` + positions.map((p) => String(p).padStart(10, "0") + " 00000 n \n").join(""));
    ecrire(`trailer\n<< /Size ${positions.length + 1} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);
    return new Blob(morceaux, { type: "application/pdf" });
  }
  function telecharger(blob, nom) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nom;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  // « Léa Martin » devient « lea-martin » ; un nom sans lettres latines donne un fichier sans nom.
  const pourFichier = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  window.Souvenirs = {
    init, dessins, affiche, diplome, pageDebrief, pdf, poserVaisseau, poserAlien,
    async telechargerDiplome(etat, festival, role, nom) {
      telecharger(await pdf(await diplome(etat, festival, role, nom)), ["diplome-helioso-orbit", pourFichier(nom)].filter(Boolean).join("-") + ".pdf");
    },
    async telechargerDebrief(chiffres, reponses, noms) {
      telecharger(await pdf(await pageDebrief(chiffres, reponses, noms)), "debrief-helioso-orbit.pdf");
    },
    async telechargerAffiche(etat, festival, noms) {
      const canvas = await affiche(etat, festival, noms);
      telecharger(await new Promise((ok) => canvas.toBlob(ok, "image/png")), "affiche-star-squadron.png");
    }
  };
})();
