// Les petits schémas des cartes Feedback, dans le style des prototypes de SpacePlan :
// un écran de jeu sombre, le vaisseau en triangle, les aliens en cercles, les tirs en points,
// les boîtes de collision en carrés. Un schéma explique mieux qu'une phrase, surtout sur une petite carte.
// Toutes les couleurs passent par les classes CSS (.sch-…).

(function () {
  const NS = "http://www.w3.org/2000/svg";
  const LARGEUR = 200, HAUTEUR = 110;

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) {
      if (k === "texte") e.textContent = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  }

  // --- Les briques de dessin ----------------------------------------------------
  function outils(g) {
    const o = {
      vaisseau: (x, y, s = 1, classe = "") => el("polygon", { points: `${x},${y - 13 * s} ${x - 11 * s},${y + 9 * s} ${x + 11 * s},${y + 9 * s}`, class: "sch-vaisseau " + classe }, g),
      // Trois autres silhouettes de vaisseau : fine et rapide, à ailes, large et lourde (FB36, FB42).
      vaisseauFin: (x, y) => el("polygon", { points: `${x},${y - 24} ${x + 6},${y + 4} ${x + 12},${y + 15} ${x},${y + 9} ${x - 12},${y + 15} ${x - 6},${y + 4}`, class: "sch-vaisseau" }, g),
      vaisseauAiles: (x, y) => el("polygon", { points: `${x},${y - 18} ${x + 6},${y - 4} ${x + 24},${y + 12} ${x + 8},${y + 8} ${x},${y + 16} ${x - 8},${y + 8} ${x - 24},${y + 12} ${x - 6},${y - 4}`, class: "sch-vaisseau" }, g),
      vaisseauLarge: (x, y) => el("polygon", { points: `${x - 5},${y - 16} ${x + 5},${y - 16} ${x + 9},${y - 3} ${x + 19},${y - 3} ${x + 19},${y - 12} ${x + 25},${y - 12} ${x + 25},${y + 14} ${x - 25},${y + 14} ${x - 25},${y - 12} ${x - 19},${y - 12} ${x - 19},${y - 3} ${x - 9},${y - 3}`, class: "sch-vaisseau" }, g),
      alien: (x, y, r = 9, classe = "") => el("circle", { cx: x, cy: y, r, class: "sch-alien " + classe }, g),
      alienCarre: (x, y, c = 16) => el("rect", { x: x - c / 2, y: y - c / 2, width: c, height: c, class: "sch-alien" }, g),
      alienLosange: (x, y, c = 11) => el("polygon", { points: `${x},${y - c} ${x + c},${y} ${x},${y + c} ${x - c},${y}`, class: "sch-alien" }, g),
      tir: (x, y, classe = "") => el("circle", { cx: x, cy: y, r: 3.2, class: "sch-tir " + classe }, g),
      tirAlien: (x, y) => el("circle", { cx: x, cy: y, r: 3.2, class: "sch-tir-alien" }, g),
      boite: (x, y, w, h) => el("rect", { x, y, width: w, height: h, class: "sch-boite" }, g),
      texte: (x, y, t, taille = 12, classe = "", ancre = "middle") => el("text", { x, y, "font-size": taille, "text-anchor": ancre, class: "sch-texte " + classe, texte: t }, g),
      trait: (d, classe = "") => el("path", { d, class: "sch-trait " + classe }, g),
      fleche: (x1, y1, x2, y2, classe = "") => {
        const a = Math.atan2(y2 - y1, x2 - x1), p = 6;
        el("path", { d: `M${x1},${y1} L${x2},${y2}`, class: "sch-trait " + classe }, g);
        el("path", {
          d: `M${x2},${y2} L${x2 - p * Math.cos(a - 0.5)},${y2 - p * Math.sin(a - 0.5)} L${x2 - p * Math.cos(a + 0.5)},${y2 - p * Math.sin(a + 0.5)} Z`,
          class: "sch-pointe " + classe
        }, g);
      },
      croix: (x, y, c = 6) => el("path", { d: `M${x - c},${y - c} L${x + c},${y + c} M${x + c},${y - c} L${x - c},${y + c}`, class: "sch-alerte-trait" }, g),
      alerte: (x, y) => { el("circle", { cx: x, cy: y, r: 8, class: "sch-alerte" }, g); o.texte(x, y + 4, "!", 11, "sch-sur-alerte"); },
      ok: (x, y) => { el("circle", { cx: x, cy: y, r: 9, class: "sch-ok" }, g); el("path", { d: `M${x - 4},${y} L${x - 1},${y + 3} L${x + 4},${y - 3}`, class: "sch-sur-ok" }, g); },
      explosion: (x, y, r = 14, classe = "") => {
        const pts = [];
        for (let i = 0; i < 16; i++) {
          const rr = i % 2 ? r * 0.45 : r, a = (i * Math.PI) / 8;
          pts.push(`${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`);
        }
        el("polygon", { points: pts.join(" "), class: "sch-explosion " + classe }, g);
      },
      etoiles: (n, graine = 3) => {
        let s = graine;
        for (let i = 0; i < n; i++) {
          s = (s * 16807) % 2147483647; const x = 8 + (s % 184);
          s = (s * 16807) % 2147483647; const y = 8 + (s % 94);
          el("circle", { cx: x, cy: y, r: 1.1, class: "sch-etoile" }, g);
        }
      },
      grille: (x0, y0, cols, rangs, pas = 18, r = 6, sauf) => {
        for (let i = 0; i < cols; i++) for (let j = 0; j < rangs; j++) {
          if (!sauf || !sauf(i, j)) o.alien(x0 + i * pas, y0 + j * pas, r);
        }
      }
    };
    return o;
  }

  // --- Les schémas (FB01 à FB43 ; chaque carte Feedback doit avoir le sien, les tests le vérifient) -------------------------------------------------------------
  const SCHEMAS = {
    // La boîte de collision du vaisseau est trop large : le tir passe à côté, mais touche la boîte.
    FB01: (o) => { o.vaisseau(100, 70, 1.6); o.boite(64, 34, 72, 64); o.tirAlien(132, 40); o.fleche(150, 18, 136, 36, "sch-alien-trait"); o.alerte(150, 72); },
    // Le tir touche l'alien, mais il ne disparaît pas : la boîte est plus petite que l'alien.
    FB02: (o) => { o.alien(100, 52, 32); o.boite(80, 32, 40, 40); o.tir(128, 76); o.fleche(146, 100, 131, 80); o.alerte(56, 22); },
    // Appuyer sans arrêt sur espace : un mur de tirs.
    FB03: (o) => { o.grille(46, 18, 7, 1, 18, 6); for (let y = 34; y < 82; y += 8) o.tir(100, y); o.vaisseau(100, 92); o.boite(130, 80, 44, 18); o.texte(152, 93, "SPACE ×∞", 9); },
    // Une vague, puis une autre, puis une autre (GDD 0.68).
    FB04: (o) => { [0, 1, 2].forEach((i) => o.grille(22 + i * 64, 20, 3, 2, 14, 4.5)); o.fleche(54, 27, 80, 27, "sch-souhait"); o.fleche(118, 27, 144, 27, "sch-souhait"); [1, 2, 3].forEach((v, i) => o.texte(36 + i * 64, 58, String(v), 13)); o.vaisseau(100, 94); },
    // On détruit les côtés : les aliens restants devraient aller jusqu'aux bords.
    FB05: (o) => { o.grille(64, 22, 5, 3, 18, 6, (i) => i === 0 || i === 4); for (let j = 0; j < 3; j++) { o.croix(64, 22 + j * 18, 4); o.croix(136, 22 + j * 18, 4); } o.fleche(58, 76, 16, 76, "sch-souhait"); o.fleche(142, 76, 184, 76, "sch-souhait"); o.vaisseau(100, 96, 0.8); },
    // Mon missile pourrait détruire celui de l'alien.
    FB06: (o) => { o.alien(100, 18, 10); o.vaisseau(100, 96); o.fleche(100, 82, 100, 62); o.fleche(100, 30, 100, 48, "sch-alien-trait"); o.explosion(100, 56, 13, "sch-souhait"); },
    // Pas de score : deux parties séparées, sur deux écrans, et impossible de savoir qui est le meilleur (GDD 0.42).
    FB07: (o) => { [0, 104].forEach((x) => { o.grille(x + 20, 18, 5, 2, 14, 4.5); o.vaisseau(x + 48, 92, 0.9); o.texte(x + 48, 64, "SCORE ?", 14, "sch-question"); }); el("rect", { x: 96, y: 0, width: 8, height: HAUTEUR, class: "sch-separation" }, o.g); },
    // FB08 (GDD 0.65) : un tir, et le gros vaisseau explose comme le petit. À quoi sert-il ?
    FB08: (o) => { o.tirAlien(44, 16); o.fleche(44, 22, 44, 36, "sch-alien-trait"); o.vaisseau(44, 74); o.explosion(44, 52, 10); o.texte(76, 72, "=", 18); o.tirAlien(116, 16); o.fleche(116, 22, 116, 36, "sch-alien-trait"); o.vaisseauLarge(116, 80); o.explosion(116, 52, 10); o.texte(172, 74, "?", 28, "sch-question"); },
    // Le jeu est stable, rien n'a planté.
    FB09: (o) => { o.etoiles(18); o.grille(64, 22, 5, 2, 18, 6); o.vaisseau(100, 90); o.ok(160, 80); },
    // Trop facile : moins d'aliens et plus gros → plus d'aliens et plus petits (GDD 0.68).
    FB10: (o) => { o.alien(30, 40, 14); o.alien(64, 40, 14); o.fleche(88, 40, 108, 40, "sch-souhait"); o.grille(122, 20, 5, 4, 14, 4.5); o.vaisseau(100, 94, 0.8); },
    // Gagner ou perdre : la fin est décevante.
    FB11: (o) => { el("rect", { x: 14, y: 30, width: 78, height: 44, rx: 6, class: "sch-panneau" }, o.g); o.texte(53, 58, "YOU WIN", 12); el("rect", { x: 108, y: 30, width: 78, height: 44, rx: 6, class: "sch-panneau" }, o.g); o.texte(147, 58, "GAME OVER", 11); o.texte(100, 96, "…", 22); },
    // Je confonds mes missiles et ceux des aliens : ils ont la même couleur.
    FB12: (o) => { o.alien(64, 18, 9); o.alien(136, 18, 9); o.vaisseau(100, 96); o.tir(80, 46); o.tir(120, 40); o.tir(92, 66); o.tir(110, 70); o.texte(100, 52, "?", 20, "sch-question"); },
    // Un bouton pause.
    FB13: (o) => { o.grille(46, 20, 7, 1, 18, 6); o.vaisseau(100, 92); el("circle", { cx: 100, cy: 56, r: 22, class: "sch-souhait-fond" }, o.g); el("rect", { x: 91, y: 45, width: 6, height: 22, class: "sch-pause" }, o.g); el("rect", { x: 103, y: 45, width: 6, height: 22, class: "sch-pause" }, o.g); },
    // L'icône « Shield S » ressemble à un 5.
    FB14: (o) => { el("path", { d: "M70,26 L94,34 V58 Q94,80 70,90 Q46,80 46,58 V34 Z", class: "sch-bouclier" }, o.g); o.texte(70, 68, "S", 26); o.texte(110, 66, "=", 22); o.texte(146, 72, "5", 40, "sch-question"); },
    // Dur au début, puis trop facile : la courbe de difficulté monte puis retombe.
    // Les graphismes sont vraiment cool.
    FB16: (o) => { o.etoiles(26, 7); o.grille(46, 22, 7, 2, 18, 6); o.vaisseau(100, 90); o.explosion(160, 70, 9); o.ok(30, 84); },
    // Différents types d'aliens.
    FB17: (o) => { o.alien(50, 50, 13); o.fleche(70, 50, 86, 50); o.alien(110, 34, 9); o.alienCarre(140, 34); o.alienLosange(170, 34); o.alienCarre(110, 72, 14); o.alienLosange(140, 72); o.alien(170, 72, 9); },
    // Toucher ou être touché : il ne se passe rien. Il faut des explosions.
    FB18: (o) => { o.alien(64, 34, 12); o.tir(64, 52); o.texte(64, 86, "…", 20); o.fleche(90, 50, 112, 50); o.explosion(146, 42, 22, "sch-souhait"); o.vaisseau(146, 92, 0.8); },
    // L'espace paraît statique : des étoiles qui défilent.
    FB19: (o) => { o.etoiles(14, 5); o.vaisseau(100, 90); for (let i = 0; i < 6; i++) o.trait(`M${30 + i * 28},${16 + (i % 3) * 18} v16`, "sch-defile"); },
    // Pas de son.
    FB20: (o) => { el("path", { d: "M70,44 H84 L102,30 V82 L84,68 H70 Z", class: "sch-hautparleur" }, o.g); o.croix(128, 56, 10); },
    // La sensation de puissance du vaisseau est géniale.
    FB21: (o) => { o.vaisseau(100, 80, 1.5); for (let y = 14; y < 56; y += 9) { o.tir(92, y); o.tir(108, y); } o.trait("M66,92 L54,102 M134,92 L146,102 M74,60 L60,56 M126,60 L140,56", "sch-puissance"); o.ok(168, 24); },
    // FB22 (GDD 0.69) : le vaisseau derrière sa bulle, les tirs s'y écrasent ; la difficulté devrait monter, marche après marche.
    FB22: (o) => { el("circle", { cx: 52, cy: 72, r: 28, class: "sch-souhait-fond" }, o.g); o.vaisseau(52, 74, 1.2); [26, 52, 78].forEach((x) => o.alien(x, 14, 7)); o.tirAlien(38, 36); o.tirAlien(66, 36); o.trait("M108,96 H126 V76 H146 V54 H166 V32", "sch-souhait"); o.fleche(166, 38, 166, 18, "sch-souhait"); },
    // Un classement en ligne, et je fais un live.
    FB23: (o) => { el("rect", { x: 40, y: 50, width: 32, height: 44, class: "sch-podium" }, o.g); el("rect", { x: 74, y: 34, width: 32, height: 60, class: "sch-podium" }, o.g); el("rect", { x: 108, y: 62, width: 32, height: 32, class: "sch-podium" }, o.g); o.texte(90, 28, "1", 13); o.texte(56, 44, "2", 13); o.texte(124, 56, "3", 13); el("circle", { cx: 160, cy: 24, r: 5, class: "sch-live" }, o.g); o.texte(176, 28, "LIVE", 10, "", "middle"); },
    // Un combat de boss pour finir en beauté.
    FB24: (o) => { o.alien(100, 34, 26, "sch-boss"); o.tirAlien(84, 66); o.tirAlien(116, 66); o.vaisseau(100, 96, 0.9); o.texte(160, 20, "BOSS", 11); },
    // GDD 0.52 : les Must, avec des chiffres.
    // Un vaisseau minuscule sur un petit écran : on le perd de vue (×3).
    FB28: (o) => { o.etoiles(16); o.grille(64, 22, 5, 2, 18, 6); o.vaisseau(70, 94, 0.35); el("circle", { cx: 70, cy: 93, r: 10, class: "sch-boite" }, o.g); o.texte(70, 72, "?", 16, "sch-question"); o.texte(164, 96, "×3", 16); },
    // Le vaisseau traverse l'écran en 4 secondes : trop lent.
    FB29: (o) => { o.grille(64, 20, 5, 2, 18, 6); o.vaisseau(30, 92); o.fleche(48, 92, 160, 92); o.texte(104, 82, "4 s", 14); o.texte(178, 98, "…", 20); },
    // 5 minutes de jeu, 2 tirs d'aliens : la grille ne fait rien.
    FB30: (o) => { o.grille(64, 22, 5, 2, 18, 6); o.tirAlien(82, 64); o.tirAlien(136, 70); o.vaisseau(100, 94); o.texte(26, 24, "5 min", 12, "", "start"); o.texte(174, 24, "×2", 12); },
    // Game over au bout de 40 secondes, sans comprendre pourquoi (relancé 3 fois).
    FB31: (o) => { o.etoiles(12); o.texte(100, 52, "GAME OVER", 20); o.texte(100, 80, "?", 26, "sch-question"); o.texte(28, 98, "0:40", 12, "", "start"); o.texte(172, 98, "×3", 12); },
    // GDD 0.56 : les gamers demandent les idées de l'équipe.
    // Un seul tir et c'est perdu : on voudrait quelques vies.
    FB32: (o) => { o.alien(56, 18, 10); o.tirAlien(56, 37); o.fleche(56, 43, 56, 57, "sch-alien-trait"); o.vaisseau(56, 89, 1.5); o.explosion(56, 71, 11); o.fleche(88, 56, 108, 56); [128, 152, 176].forEach((x) => o.vaisseau(x, 58, 0.8)); },
    // Les aliens restent en haut : loin du vaisseau, on n'a jamais peur.
    FB33: (o) => { o.grille(46, 16, 7, 2, 18, 6); o.fleche(100, 46, 100, 72, "sch-souhait"); o.vaisseau(100, 94); o.texte(40, 98, "z Z z", 13); },
    // Un alien traverse le vaisseau sans rien lui faire.
    FB34: (o) => { o.trait("M100,12 V44", "sch-defile"); o.vaisseau(100, 72, 2); o.alien(100, 66, 13); o.fleche(100, 82, 100, 104); o.texte(154, 78, "?", 28, "sch-question"); },
    // Toujours le même petit tir → un tir plus fort.
    FB35: (o) => { o.vaisseau(50, 90); o.tir(50, 58); o.tir(50, 34); o.fleche(82, 60, 104, 60); o.vaisseau(146, 90); [58, 34].forEach((y) => [138, 154].forEach((x) => o.tir(x, y))); },
    // Choisir son vaisseau : trois modèles, un cadre autour de celui qu'on prend.
    FB36: (o) => { o.vaisseauFin(44, 56); o.vaisseau(100, 56, 1.5); o.vaisseauLarge(156, 56); o.boite(74, 26, 52, 54); o.texte(44, 98, "1", 12); o.texte(100, 98, "2", 12); o.texte(156, 98, "3", 12); },
    // Qui sont ces aliens, et pourquoi se battre ?
    FB37: (o) => { o.etoiles(12); o.alien(100, 46, 26, "sch-boss"); o.texte(100, 56, "?", 30, "sch-sur-alerte"); o.vaisseau(100, 96, 0.9); },
    // Trois vies, ce serait plus juste : on en perd une, il en reste deux.
    FB38: (o) => { o.vaisseau(52, 52, 1.5); o.vaisseau(100, 52, 1.5); o.vaisseau(148, 52, 1.5); o.texte(100, 98, "×3", 16); },
    // Les aliens ne bougent pas : on voudrait que la grille avance et descende.
    FB39: (o) => { o.grille(28, 22, 5, 2, 18, 6); o.trait("M118,31 H168 V62 H60", "sch-souhait"); o.fleche(64, 62, 48, 62, "sch-souhait"); o.vaisseau(100, 94); o.texte(160, 98, "z Z z", 13); },
    // Les aliens arrivent tout en bas, et rien ne se passe.
    FB40: (o) => { o.trait("M12,78 H188", "sch-defile"); o.fleche(100, 14, 100, 52, "sch-alien-trait"); [28, 52, 148, 172].forEach((x) => o.alien(x, 92, 8)); o.vaisseau(100, 92); o.texte(140, 44, "?", 28, "sch-question"); },
    // Un bonus de puissance à attraper.
    FB41: (o) => { o.grille(46, 16, 7, 1, 18, 6); o.tir(62, 64); o.vaisseau(62, 92); el("circle", { cx: 132, cy: 58, r: 15, class: "sch-souhait-fond" }, o.g); o.texte(132, 65, "+", 20, "sch-question"); o.fleche(118, 72, 82, 88, "sch-souhait"); },
    // D'autres styles de vaisseaux : trois silhouettes différentes, sous le triangle de départ.
    FB42: (o) => { o.vaisseau(100, 24); o.fleche(100, 38, 100, 50); o.vaisseauFin(44, 80); o.vaisseauAiles(100, 80); o.vaisseauLarge(156, 80); },
    // Une petite intro : un écran, un décor, un bouton pour lancer le film.
    FB43: (o) => { o.etoiles(16, 5); el("rect", { x: 50, y: 14, width: 100, height: 60, rx: 6, class: "sch-panneau" }, o.g); el("path", { d: "M92,30 L114,44 L92,58 Z", class: "sch-pointe" }, o.g); o.trait("M62,86 H138 M78,97 H122"); },
    // Les cartes surprises (GDD 0.37) : un problème dans la dernière version, sans dire lequel.
    FB25: (o) => surprise(o),
    FB26: (o) => surprise(o),
    FB27: (o) => surprise(o)
  };

  // La dernière version du jeu, et un grand point d'interrogation : on ne sait pas encore ce qui cloche.
  function surprise(o) {
    o.etoiles(14);
    o.grille(58, 22, 5, 2, 18, 6);
    o.vaisseau(100, 92);
    o.texte(100, 72, "?", 40, "sch-question");
    o.texte(170, 20, "v.2", 11);
  }

  // Dessine le schéma d'une carte Feedback dans un nouvel élément SVG.
  function dessiner(id) {
    const svg = el("svg", { viewBox: `0 0 ${LARGEUR} ${HAUTEUR}`, class: "schema-feedback", "aria-hidden": "true" });
    el("rect", { x: 0, y: 0, width: LARGEUR, height: HAUTEUR, rx: 10, class: "sch-ecran" }, svg);
    const g = el("g", {}, svg);
    const o = outils(g);
    o.g = g;
    if (SCHEMAS[id]) SCHEMAS[id](o);
    return svg;
  }

  window.SchemasFeedback = { dessiner, ids: Object.keys(SCHEMAS) };
})();
