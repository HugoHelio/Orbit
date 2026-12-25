// Les souvenirs de Média local : l'affiche de la Nuit et les diplômes, avec la ville de l'équipe à la place des vaisseaux.
// Se charge après ../plateau/js/souvenirs.js et remplace ses trois dessins ; le PDF et la page du débrief restent ceux de Studio.
(function () {
  const anglais = () => document.documentElement.lang === "en", t = (k) => SCENARIO.textes[anglais() ? "en" : "fr"][k] ?? SCENARIO.textes.fr[k], S = SCENARIO;
  const POLICE = '"Inter", "Segoe UI", sans-serif', TITRE = '"Bricolage Grotesque", "Inter", sans-serif';
  // Les couleurs de deux images à imprimer : celles du site, ou celles du style d'ARTY choisi par l'équipe.
  const STYLES = [null, null, null].map((_, i) => [["#1f3a34", "#c9dccf", "#7fa99b", "#f0f3f0"], ["#e2401b", "#ffd84d", "#2a7f9e", "#fff1cf"], ["#c2307e", "#ffc531", "#2f8fa8", "#fff3d6"]][i]);
  const tx = (cle, v) => Object.entries(v || {}).reduce((s, [k, x]) => s.split("{" + k + "}").join(x), t(cle));
  const nombre = (n) => n.toLocaleString(anglais() ? "en-US" : "fr-FR", { maximumFractionDigits: 2 });
  const toile = (l, h) => { const e = document.createElement("canvas"); e.width = l; e.height = h; e.className = "souvenir-toile"; return [e, e.getContext("2d")]; };
  function publie(etat) {
    const live = (f) => (Moteur.allumee(etat, f) ? etat.fonct[f].live : null);
    const v = Object.values(S.regles.arty.visuels).map((f) => (live(f) || {}).visuel).find(Boolean);
    return { live, couleurs: v ? STYLES[v.choix || 0] : ["#0f4c75", "#ffc531", "#4aa3d8", "#e8f0f4"] };
  }
  function ecrire(c, texte, x, y, o) {
    let k = o.taille; const police = () => (c.font = `${o.graisse || 700} ${k}px ${o.titre ? TITRE : POLICE}`);
    police(); while (o.max && k > 12 && c.measureText(texte).width > o.max) { k--; police(); }
    c.fillStyle = o.couleur; c.textAlign = o.centre ? "center" : "left"; c.fillText(texte, x, y);
  }
  function paragraphe(c, texte, x, y, o) {
    c.font = `500 ${o.taille}px ${POLICE}`; const l = [""];
    texte.split(" ").forEach((m) => { const e = (l[l.length - 1] + " " + m).trim(); if (c.measureText(e).width > o.max) l.push(m); else l[l.length - 1] = e; });
    l.forEach((x2, k) => ecrire(c, x2, x, y + k * o.taille * 1.45, Object.assign({}, o, { max: 0, graisse: 500 })));
  }
  // La ville la nuit : le ciel, les maisons aux fenêtres allumées, le pont, le fleuve et ses reflets. Ce que l'équipe a
  // publié s'y voit : les commerces (F04), les photos (F18, un feu d'artifice), la carte (F10, les épingles), la Nuit (F20, les lampions).
  function ville(c, x, y, L, H, etat) {
    const { live, couleurs: [fort, vif, eau, clair] } = publie(etat); let g = 91; const r = () => ((g = (g * 16807) % 2147483647) / 2147483647);
    c.save(); c.beginPath(); c.rect(x, y, L, H); c.clip(); c.translate(x, y);
    const ciel = c.createLinearGradient(0, 0, 0, H); ciel.addColorStop(0, "#0b1534"); ciel.addColorStop(0.7, fort); c.fillStyle = ciel; c.fillRect(0, 0, L, H);
    c.fillStyle = "#fff"; for (let k = 0; k < 90; k++) { c.globalAlpha = 0.3 + r() * 0.6; c.fillRect(r() * L, r() * H * 0.5, 4, 4); } c.globalAlpha = 1;
    c.fillStyle = clair; c.beginPath(); c.arc(L * 0.84, H * 0.29, L * 0.055, 0, 7); c.fill();
    if (live("F18")) [[0.17, 0.33], [0.42, 0.3], [0.64, 0.38]].forEach(([a, b], i) => { c.strokeStyle = [vif, "#ff7a5c", "#fff"][i]; c.lineWidth = L / 170; for (let k = 0; k < 16; k++) { const an = k * Math.PI / 8; c.beginPath(); c.moveTo(L * a + Math.cos(an) * L * 0.025, H * b + Math.sin(an) * L * 0.025); c.lineTo(L * a + Math.cos(an) * L * 0.085, H * b + Math.sin(an) * L * 0.085); c.stroke(); } });
    const sol = H * 0.72, l = L / 9;
    for (let k = 0; k < 9; k++) { const h = l * (1.2 + r() * 1.3), a = k * l; c.fillStyle = [clair, "#f2dcb4", "#dfe6ea", "#f6c9a8"][Math.floor(r() * 4)]; c.fillRect(a + 3, sol - h, l - 6, h); c.fillStyle = ["#7b3527", "#33495a", "#5a2c49"][k % 3]; c.beginPath(); c.moveTo(a - 4, sol - h); c.lineTo(a + l / 2, sol - h - l * 0.55); c.lineTo(a + l + 4, sol - h); c.fill();
      for (let q = 0; q < 2; q++) for (let j = 0; j < Math.floor(h / (l * 0.5)) - (live("F04") ? 1 : 0); j++) { c.fillStyle = r() < 0.75 ? vif : "#33495a"; c.fillRect(a + l * (0.2 + q * 0.38), sol - h + l * (0.15 + j * 0.45), l * 0.22, l * 0.26); }
      if (live("F04")) for (let q = 0; q < 4; q++) { c.fillStyle = q % 2 ? "#fff" : "#d2492a"; c.fillRect(a + l * (0.1 + q * 0.2), sol - l * 0.42, l * 0.2, l * 0.14); }
      if (live("F10") && k % 3 === 1) { const px = a + l / 2, py = sol - h - l * 0.75; c.fillStyle = "#e0432f"; c.beginPath(); c.moveTo(px, py + l * 0.3); c.lineTo(px - l * 0.2, py - l * 0.05); c.arc(px, py - l * 0.1, l * 0.21, Math.PI * 0.9, Math.PI * 2.1); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(px, py - l * 0.1, l * 0.08, 0, 7); c.fill(); } }
    c.fillStyle = eau; c.fillRect(0, sol, L, H - sol); c.fillStyle = "rgba(255,255,255,.3)"; for (let k = 0; k < 34; k++) c.fillRect(r() * L, sol + 14 + r() * (H - sol), L * (0.03 + r() * 0.06), 5);
    c.strokeStyle = "#e9d9b0"; c.lineWidth = L / 40; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(L * (0.2 + k * 0.3), sol + L * 0.16, L * 0.13, Math.PI, 0); c.stroke(); } c.fillStyle = "#e9d9b0"; c.fillRect(0, sol + H * 0.005, L, L / 28);
    if (live("F20")) { c.strokeStyle = "#0b1534"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, sol - l * 0.6); c.quadraticCurveTo(L / 2, sol + l * 0.3, L, sol - l * 0.6); c.stroke(); for (let k = 0; k < 11; k++) { const u = (k + 0.5) / 11, py = (1 - u) ** 2 * (sol - l * 0.6) + 2 * u * (1 - u) * (sol + l * 0.3) + u * u * (sol - l * 0.6); c.fillStyle = k % 2 ? vif : "#ff7a5c"; c.beginPath(); c.arc(L * u, py + l * 0.16, l * 0.15, 0, 7); c.fill(); } }
    // L'oie, évidemment, sur le pont.
    const ox = L * 0.16, e = L / 120, oy = sol - 5 * e; c.fillStyle = "#fff"; c.fillRect(ox, oy, 13 * e, 6 * e); c.fillRect(ox + 10 * e, oy - 8 * e, 3 * e, 10 * e); c.fillRect(ox + 10 * e, oy - 10 * e, 5 * e, 4 * e); c.fillStyle = "#f28a1c"; c.fillRect(ox + 15 * e, oy - 8 * e, 3 * e, 2 * e); c.fillStyle = "#12263a"; c.fillRect(ox + 13 * e, oy - 9 * e, e, e);
    c.restore();
  }
  async function affiche(etat, festival, noms) {
    const L = 1200, H = 1700, [e, c] = toile(L, H); if (document.fonts) await document.fonts.ready;
    const { live, couleurs: [, vif] } = publie(etat), B = "#ffffff"; ville(c, 0, 0, L, H, etat);
    const voile = c.createLinearGradient(0, 1400, 0, H); voile.addColorStop(0, "rgba(11,21,52,0)"); voile.addColorStop(0.25, "rgba(11,21,52,.9)"); c.fillStyle = voile; c.fillRect(0, 1360, L, 340);
    ecrire(c, t("jeu.souvenirs.affiche.haut"), L / 2, 110, { taille: 38, graisse: 800, couleur: vif, centre: 1, max: 1080 });
    ecrire(c, "Orbelle Live", L / 2, 290, { taille: 180, graisse: 800, titre: 1, couleur: B, centre: 1, max: 1080 });
    ecrire(c, t("jeu.souvenirs.affiche.accroche" + (live("F19") ? ".spacetron" : live("F12") ? ".vagues" : "")), L / 2, 385, { taille: 50, couleur: B, centre: 1, max: 1080 });
    const d = [t(`jeu.festival.resultat.${festival.resultat}.titre`)].concat(festival.prix.map((p) => t(`jeu.festival.prix.${p}.titre`)));
    ecrire(c, "★ " + d.join("  ★  ") + " ★", L / 2, 1500, { taille: 36, graisse: 800, couleur: vif, centre: 1, max: 1080 });
    if (etat.gamers) ecrire(c, tx("jeu.souvenirs.chiffres", { gamers: nombre(etat.gamers), note: nombre(etat.note) }), L / 2, 1555, { taille: 30, couleur: B, centre: 1 });
    const equipe = noms.filter(Boolean).length ? noms.filter(Boolean) : S.roles.map((r) => t("nom." + S.equipe[r]));
    ecrire(c, tx("jeu.souvenirs.affiche.generique", { studio: t("studio.nom"), noms: equipe.join(", ") }), L / 2, 1612, { taille: 26, couleur: B, centre: 1, max: 1080 });
    ecrire(c, t("jeu.souvenirs.affiche.agents"), L / 2, 1652, { taille: 22, graisse: 500, couleur: "#d5e0e6", centre: 1, max: 1080 });
    return e;
  }
  async function diplome(etat, festival, role, nom) {
    const L = 2339, H = 1654, [e, c] = toile(L, H); if (document.fonts) await document.fonts.ready;
    const N = "#0D2329", G = "#4B5F63", V = "#0E7C6B", B = 640, x = B + 120, max = L - x - 130;
    c.fillStyle = "#F4FAF9"; c.fillRect(0, 0, L, H); ville(c, 0, 0, B, H, etat); ecrire(c, "Orbelle Live", B / 2, 180, { taille: 92, graisse: 800, titre: 1, couleur: "#fff", centre: 1, max: B - 80 });
    c.fillStyle = "#23C2AA"; c.fillRect(B, 0, 14, H);
    ecrire(c, "Helioso Orbit", x, 170, { taille: 50, graisse: 800, titre: 1, couleur: N }); ecrire(c, t("jeu.souvenirs.diplome.nature"), x, 218, { taille: 30, couleur: G });
    ecrire(c, t("jeu.souvenirs.diplome.titre"), x, 400, { taille: 108, graisse: 800, titre: 1, couleur: V, max }); ecrire(c, t("jeu.souvenirs.diplome.remis"), x, 505, { taille: 36, couleur: G });
    ecrire(c, nom, x, 630, { taille: 104, graisse: 800, titre: 1, couleur: N, max }); c.fillStyle = "#FBAB00"; c.fillRect(x, 670, 220, 9);
    ecrire(c, tx("jeu.souvenirs.diplome.role", { role: t("role." + role), studio: t("studio.nom") }), x, 752, { taille: 44, couleur: N, max });
    paragraphe(c, tx("jeu.souvenirs.diplome.texte" + (festival.resultat === "essai" ? ".essai" : ""), { jeu: t("studio.projet") }), x, 835, { taille: 36, max, couleur: G });
    ecrire(c, "★ " + t(`jeu.festival.resultat.${festival.resultat}.titre`), x, 1130, { taille: 56, graisse: 800, couleur: V, max });
    ecrire(c, festival.prix.map((p) => t(`jeu.festival.prix.${p}.titre`)).join("  ·  "), x, 1205, { taille: 34, couleur: N, max });
    if (etat.gamers) ecrire(c, tx("jeu.souvenirs.chiffres", { gamers: nombre(etat.gamers), note: nombre(etat.note) }), x, 1270, { taille: 34, couleur: G, max });
    ecrire(c, new Date().toLocaleDateString(anglais() ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric" }), x, 1430, { taille: 34, couleur: G });
    paragraphe(c, t("jeu.souvenirs.diplome.mention"), x, 1530, { taille: 24, max, couleur: G });
    return e;
  }
  function telecharger(blob, nom) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); }
  const pourFichier = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  Object.assign(Souvenirs, { affiche, diplome,
    async telechargerDiplome(etat, festival, role, nom) { telecharger(await Souvenirs.pdf(await diplome(etat, festival, role, nom)), [anglais() ? "helioso-orbit-diploma" : "diplome-helioso-orbit", pourFichier(nom)].filter(Boolean).join("-") + ".pdf"); },
    async telechargerAffiche(etat, festival, noms) { const e = await affiche(etat, festival, noms); telecharger(await new Promise((ok) => e.toBlob(ok, "image/png")), anglais() ? "orbelle-live-poster.png" : "affiche-orbelle-live.png"); } });
})();
