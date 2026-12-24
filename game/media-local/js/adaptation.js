// Ce que le plateau de Studio dessine en dur (vaisseaux, aliens, builds), remplacé pour Média local.
// Se charge après les fichiers du plateau et avant jeu.js. Aucun fichier de game/plateau/ n'est modifié.
(function () {
  const NS = "http://www.w3.org/2000/svg", M = window.MEDIA.fr;
  const SITE = "../media-local/site/index.html", BUILD = "../spaceplan-builds/1-mvp/index.html";
  function el(tag, attrs, parent, texte) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }

  // La build de Star Squadron devient le site, avec les mêmes réglages dans l'adresse.
  const { jouer, montrer } = window.BuildJouable;
  const versSite = (o) => (o.page ? Object.assign({}, o, { page: o.page.replace(BUILD, SITE) }) : o);
  BuildJouable.jouer = (o) => jouer(versSite(o));
  BuildJouable.montrer = (o) => montrer(versSite(o));

  // Le logo du produit : Orbelle Live.
  window.logoStarSquadron = function () {
    const s = el("svg", { viewBox: "0 0 210 46", class: "logo-jeu logo-orbelle", role: "img", "aria-label": M.site });
    el("rect", { width: 210, height: 46, rx: 9, class: "lo-fond" }, s);
    el("circle", { cx: 24, cy: 18, r: 7, class: "lo-soleil" }, s);
    el("path", { d: "M9 29q7.5-7 15 0t15 0M12 37q6-5 12 0t12 0", class: "lo-eau" }, s);
    el("text", { x: 48, y: 31, class: "lo-nom" }, s, M.site);
    return s;
  };

  // L'intro : la tablette de Vera montre le vrai site, dans sa version finale.
  Festival.jouerTout = function (toile) {
    const f = document.createElement("iframe");
    f.src = SITE + "?auto=1&f=F01,F03,F10,F12,F14,F15,F18&regle=FB03,FB05";
    f.className = "apercu-site"; f.tabIndex = -1; f.title = M.site;
    toile.replaceWith(f);
  };

  // La table à dessin de l'intro : le plan de la ville, au trait, à la place des vaisseaux.
  window.DecorTable = { creer(canvas) {
    const c = canvas.getContext("2d");
    function dessiner() {
      const L = (canvas.width = innerWidth), H = (canvas.height = innerHeight), style = getComputedStyle(canvas);
      c.fillStyle = style.getPropertyValue("--bg"); c.fillRect(0, 0, L, H);
      c.strokeStyle = style.getPropertyValue("--line"); c.lineCap = "round";
      c.globalAlpha = 0.55; c.lineWidth = 2;
      for (let x = -H; x < L; x += 130) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + H * 0.5, 0); c.stroke(); }
      for (let y = 60; y < H; y += 120) { c.beginPath(); c.moveTo(0, y); c.lineTo(L, y + 50); c.stroke(); }
      c.globalAlpha = 1; c.strokeStyle = style.getPropertyValue("--surface-2"); c.lineWidth = 90;
      c.beginPath(); c.moveTo(-60, H * 0.86); c.bezierCurveTo(L * 0.3, H * 0.95, L * 0.5, H * 0.2, L + 60, H * 0.3); c.stroke();
    }
    dessiner(); addEventListener("resize", dessiner);
    return { titre() {}, arreter() { removeEventListener("resize", dessiner); } };
  } };

  // --- Les petits dessins : une page web miniature, avec ce qui compte en couleur ---------------------------
  function mini(dessin, classe, L, H) {
    const s = el("svg", { viewBox: `0 0 ${L} ${H}`, class: classe, "aria-hidden": "true" });
    el("rect", { width: L, height: H, rx: 8, class: "mi-page" }, s);
    el("rect", { width: L, height: 14, rx: 6, class: "mi-barre" }, s);
    const o = {
      ligne: (x, y, l, c = "mi-gris", h = 6) => el("rect", { x, y, width: l, height: h, rx: h / 2, class: c }, s),
      bloc: (x, y, l, h, c = "mi-carte") => el("rect", { x, y, width: l, height: h, rx: 4, class: c }, s),
      texte: (x, y, t, c = "mi-texte", taille = 12) => el("text", { x, y, class: c, "font-size": taille, "text-anchor": "middle" }, s, t),
      trait: (d, c = "mi-trait") => el("path", { d, class: c }, s),
      rond: (x, y, r, c = "mi-vif") => el("circle", { cx: x, cy: y, r, class: c }, s)
    };
    dessin(o);
    return s;
  }
  const lignes = (o, n = 4, c) => { for (let i = 0; i < n; i++) { o.bloc(16, 24 + i * 20, 168, 15); o.ligne(22, 29 + i * 20, 60 + ((i * 37) % 50), c); } };

  // Les cartes Feedback : la fonctionnalité dont parle le visiteur (cible), en couleur sur la page.
  const CIBLES = {
    F01: (o) => { ["mi-vif", "mi-bleu", "mi-vert"].forEach((c, i) => o.bloc(16 + i * 58, 26, 50, 16, c)); o.ligne(16, 56, 150); o.ligne(16, 72, 120); o.ligne(16, 88, 140); },
    F02: (o) => { o.bloc(0, 14, 200, 50, "mi-bleu"); o.texte(100, 46, "?", "mi-blanc", 30); o.ligne(16, 76, 130); o.ligne(16, 92, 100); },
    F03: (o) => { o.bloc(56, 26, 88, 72); o.bloc(56, 26, 88, 16, "mi-rouge"); o.texte(100, 80, "S  D", "mi-texte", 26); },
    F04: (o) => { o.trait("M50 50h100v48H50z", "mi-carte"); o.trait("M42 50l12-24h92l12 24z", "mi-rouge"); o.bloc(88, 66, 24, 32, "mi-bleu"); },
    F05: (o) => { plan(o); o.rond(100, 62, 16, "mi-halo"); o.rond(100, 62, 7, "mi-bleu"); },
    F06: (o) => { o.bloc(16, 28, 76, 66); o.trait("M100 60h52m-14-12l14 12l-14 12"); o.texte(174, 70, "?", "mi-texte", 28); },
    F07: (o) => { o.ligne(20, 28, 110, "mi-fonce", 10); o.ligne(20, 48, 150); o.ligne(20, 62, 130); o.bloc(20, 78, 62, 20, "mi-vif"); o.texte(140, 96, "€ ?", "mi-texte", 22); },
    F08: (o) => { lignes(o, 3); o.rond(156, 62, 20, "mi-vert"); o.trait("M147 62l7 7l12-14", "mi-coche"); },
    F09: (o) => lignes(o, 4, "mi-fonce"),
    F10: (o) => { plan(o); epingle(o, 60, 50); epingle(o, 128, 84); epingle(o, 156, 44); },
    F12: (o) => { lignes(o, 4); o.rond(100, 62, 22, "mi-bleu"); o.trait("M90 62a10 10 0 1 1 4 8m-6 2l6-2l-2-7", "mi-coche"); },
    F13: (o) => { o.ligne(20, 28, 140); o.ligne(20, 42, 110); o.bloc(0, 82, 200, 28, "mi-bleu"); o.texte(100, 101, "@", "mi-blanc", 17); },
    F14: (o) => { o.bloc(24, 42, 152, 28); o.trait("M44 56m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M49 61l7 7"); o.ligne(68, 53, 60); },
    F15: (o) => { lignes(o, 4); ["mi-vif", "mi-bleu", "mi-vert", "mi-rouge"].forEach((c, i) => o.rond(170, 31 + i * 20, 6, c)); },
    F16: (o) => { [26, 48].forEach((y) => { o.ligne(24, y, 40); o.bloc(74, y - 5, 104, 16); }); o.bloc(74, 74, 64, 20, "mi-vif"); o.texte(106, 88, "+", "mi-texte", 18); },
    F17: (o) => { o.trait("M50 32h100v62H50z", "mi-carte"); o.trait("M50 32l50 36l50-36"); o.rond(150, 32, 9, "mi-rouge"); },
    F18: (o) => { o.bloc(46, 26, 108, 72, "mi-bleu"); o.trait("M46 98l34-38l22 22l16-16l36 32z", "mi-vert"); o.rond(132, 44, 8); },
    F19: (o) => { [60, 100, 140].forEach((x, i) => { o.rond(x, 50, 12, ["mi-vif", "mi-bleu", "mi-vert"][i]); o.trait(`M${x - 18} 94q18-44 36 0z`, ["mi-vif", "mi-bleu", "mi-vert"][i]); }); },
    F20: (o) => { o.bloc(0, 14, 200, 96, "mi-fonce"); [[60, 46], [130, 38], [100, 72]].forEach(([x, y], i) => { for (let a = 0; a < 8; a++) o.trait(`M${x + 6 * Math.cos(a * 0.785)} ${y + 6 * Math.sin(a * 0.785)}L${x + 17 * Math.cos(a * 0.785)} ${y + 17 * Math.sin(a * 0.785)}`, ["mi-t-vif", "mi-t-rouge", "mi-t-bleu"][i]); }); },
    F21: (o) => { o.trait("M54 40h70l24 22l-24 22H54z", "mi-vert"); o.rond(128, 62, 5, "mi-carte"); o.texte(88, 69, "0 €", "mi-blanc", 18); },
    F22: (o) => { CIBLES.F03(o); o.rond(148, 94, 12, "mi-vert"); o.texte(148, 100, "+", "mi-blanc", 18); },
    F23: (o) => { o.bloc(30, 34, 62, 40, "mi-bleu"); o.texte(61, 61, "FR", "mi-blanc", 20); o.bloc(108, 52, 62, 40, "mi-rouge"); o.texte(139, 79, "EN", "mi-blanc", 20); },
    F24: (o) => { lignes(o, 4); o.trait("M100 88c-36-22-26-46-10-44c6 1 10 8 10 8s4-7 10-8c16-2 26 22-10 44z", "mi-rouge"); },
    compliment: (o) => { o.trait("M100 26l10 22l24 3l-18 16l5 24l-21-12l-21 12l5-24l-18-16l24-3z", "mi-vif"); },
    commentaires: (o) => { o.trait("M36 30h90v34H70l-16 14v-14H36z", "mi-bleu"); o.trait("M90 60h76v28h-12v12l-14-12H90z", "mi-rouge"); },
    surprise: (o) => { lignes(o, 4); o.texte(100, 84, "?", "mi-t-question", 60); }
  };
  function plan(o) { o.trait("M0 88q60 6 96-26t104-14", "mi-eau"); o.trait("M40 14v96M0 44h200M150 14v96", "mi-rue"); }
  function epingle(o, x, y) { o.trait(`M${x} ${y}c-9-11-10-14-10-18a10 10 0 0 1 20 0c0 4-1 7-10 18z`, "mi-rouge"); o.rond(x, y - 18, 3.5, "mi-carte"); }
  const FB = Object.fromEntries(SCENARIO.cartes.feedback.map((c) => [c.id, c.type === "surprise" ? "surprise" : c.type === "compliment" ? "compliment" : c.vera ? "commentaires" : c.idee || c.cible]));
  window.SchemasFeedback = { dessiner: (id) => mini(CIBLES[FB[id]] || CIBLES.F09, "schema-feedback", 200, 110), ids: Object.keys(FB) };

  // Les scènes des fiches de specs : ce que donne une réponse floue, et l'image de fin.
  const SCENES = {
    copie: (o) => { o.texte(100, 34, "Mentions légales", "mi-texte", 12); o.ligne(24, 44, 150); o.ligne(24, 56, 130); o.trait("M70 90v-20h16l10 10q30 2 30 10z", "mi-rouge"); },
    cachee: (o) => { [0, 1, 2].forEach((i) => o.bloc(18 + i * 34, 24 + i * 24, 90, 17, i === 2 ? "mi-vif" : "mi-carte")); o.texte(168, 90, "?", "mi-texte", 26); },
    perso: (o) => { o.rond(52, 52, 14); o.trait("M30 98q22-40 44 0z", "mi-vif"); [0, 1, 2, 3, 4, 5].forEach((i) => o.bloc(92 + (i % 3) * 32, 30 + Math.floor(i / 3) * 34 + (i % 2) * 6, 26, 18, "mi-rouge")); },
    legalBonne: (o) => { o.ligne(20, 26, 100, "mi-fonce", 8); o.ligne(20, 42, 150); o.ligne(20, 54, 130); o.bloc(0, 82, 200, 28, "mi-bleu"); o.texte(100, 100, "Mentions légales · Contact", "mi-blanc", 11); },
    accueilMairie: (o) => { o.trait("M46 50l54-26l54 26z", "mi-bleu"); [56, 84, 112, 134].forEach((x) => o.bloc(x, 54, 10, 34, "mi-bleu")); o.texte(172, 92, "?", "mi-texte", 28); },
    cliquezIci: (o) => { o.ligne(20, 28, 120); o.bloc(48, 48, 104, 28, "mi-vif"); o.texte(100, 67, "Cliquez ici", "mi-texte", 13); o.texte(172, 72, "?", "mi-texte", 24); },
    perdu: (o) => { o.trait("M20 26h60v70H20z", "mi-vide"); o.trait("M92 60h36m-12-10l12 10l-12 10"); o.bloc(138, 26, 46, 70, "mi-bleu"); },
    lienBon: (o) => { o.bloc(14, 26, 84, 72); o.ligne(22, 36, 56, "mi-fonce"); o.bloc(22, 68, 66, 18, "mi-vif"); o.texte(55, 81, "Voir ↗", "mi-texte", 11); o.bloc(112, 34, 74, 60, "mi-vert"); o.trait("M136 64l9 9l17-20", "mi-coche"); },
    desordre: (o) => { ["12 juin", "3 juin", "30 mai", "9 juin"].forEach((d, i) => { o.bloc(16, 22 + i * 21, 168, 17, i === 1 ? "mi-vif" : "mi-carte"); o.texte(48, 35 + i * 21, d, "mi-texte", 11); o.ligne(84, 28 + i * 21, 80); }); },
    pave: (o) => { for (let i = 0; i < 9; i++) o.ligne(16, 22 + i * 9.5, i === 8 ? 90 : 168, i ? "mi-gris" : "mi-fonce", 5); },
    invente: (o) => { o.bloc(20, 34, 160, 44); o.texte(74, 62, "Marché", "mi-texte", 16); o.texte(142, 62, "14 h ?", "mi-alerte", 18); },
    listeBonne: (o) => { ["3 juin", "4 juin", "5 juin", "6 juin"].forEach((d, i) => { o.bloc(16, 22 + i * 21, 168, 17); o.texte(46, 35 + i * 21, d, "mi-texte", 11); o.ligne(76, 28 + i * 21, 58, "mi-fonce"); o.ligne(144, 28 + i * 21, 32); }); }
  };
  window.ScenesChoix = {
    init() {}, pause() {}, noms: Object.keys(SCENES).map((n) => "media-" + n),
    creer(nom) {
      const d = SCENES[nom.replace("media-", "")];
      if (!d) throw new Error("scène inconnue : " + nom);
      return mini(d, "scene-choix", 200, 110);
    }
  };

  // Pas d'avis de la bêta ici : ce prototype n'est pas en ligne, et ses retours se donnent de vive voix.
  const motAvis = SCENARIO.textes.fr["beta.avis.bouton"];
  new MutationObserver(() => document.querySelectorAll("button").forEach((b) => { if (b.textContent.includes(motAvis)) b.remove(); }))
    .observe(document.documentElement, { childList: true, subtree: true });
})();
