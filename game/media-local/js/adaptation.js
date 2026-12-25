// Ce que le plateau de Studio dessine en dur (vaisseaux, aliens, builds), remplacé pour Média local.
// Se charge après les fichiers du plateau et avant jeu.js. Aucun fichier de game/plateau/ n'est modifié.
(function () {
  const NS = "http://www.w3.org/2000/svg", M = window.MEDIA.fr;
  // La langue du jeu, choisie avec le même bouton que Studio (jeu.js l'écrit sur la page).
  const langue = () => (document.documentElement.lang === "en" ? "en" : "fr"), tr = (k) => SCENARIO.textes[langue()][k] ?? SCENARIO.textes.fr[k];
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
  // partie=<graine> : l'XP et le carnet du mini-jeu suivent la partie en cours, d'une version à l'autre.
  // cycle=<n> : celui où la version a été publiée ; il débloque les secrets de la ville.
  const partie = () => { try { return JSON.parse(localStorage.getItem("helioso-orbit-" + (new URLSearchParams(location.search).get("essai") ? "essai" : "partie"))) || {}; } catch (e) { return {}; } };
  function suite(x) {
    const p = partie(), sans = (y) => y.replace(/&neuf=[^&]*/, ""), v = ((p.ecran && p.ecran.builds) || []).filter((b) => sans(b.page) === sans(x)).pop();
    return "partie=" + (p.graine || "essai") + "&cycle=" + (v ? v.cycle : p.cycle || 1);
  }
  const page = (x) => x && x.replace(BUILD, SITE) + (x.includes("?") ? "&" : "?") + suite(x);
  const versSite = (o) => (o.page ? Object.assign({}, o, { page: page(o.page) }) : o);
  BuildJouable.jouer = (o) => jouer(versSite(o));
  BuildJouable.montrer = (o) => montrer(versSite(o));

  // Une partie reprise sans ses versions gardées (les raccourcis d'essai) demande des noms avant que le plateau soit prêt,
  // et l'écran ne s'ouvrait pas. En attendant le plateau, on donne le nom écrit dans le scénario.
  const nomF = Plateau.nomF;
  Plateau.nomF = (f) => { try { return nomF(f); } catch (e) { return tr("f." + f.replace(/-.*$/, "")) || f; } };

  // La soirée finale : Scarlett se promène en ville, en direct, avec le site de l'équipe (site/, réglage auto=1).
  const soiree = Festival.ouvrir, SITE_L = 900, SITE_H = 560;
  Festival.ouvrir = (o) => {
    soiree(Object.assign({}, o, { build: page(o.build) }));
    const fond = document.querySelector(".festival-fond"), corps = document.querySelector(".festival-corps");
    if (!fond || !corps) return;
    // Le site garde les proportions d'un vrai écran (900 × 560), et tout le cadre est réduit à la place disponible.
    const cadrer = () => {
      const f = corps.querySelector(".festival-build"), e = f && f.parentNode;
      if (!f) return;
      const k = e.clientWidth / SITE_L;
      Object.assign(f.style, { width: SITE_L + "px", height: SITE_H + "px", transform: `scale(${k})`, marginBottom: SITE_H * (k - 1) + "px" });
    };
    new MutationObserver(cadrer).observe(corps, { childList: true });
    new ResizeObserver(cadrer).observe(corps);
    cadrer();
    // Une page tout juste rechargée n'a pas le droit de jouer un son avant un clic : le direct attend ce clic.
    if (corps.classList.contains("festival-scene") && navigator.userActivation && !navigator.userActivation.hasBeenActive) {
      const voile = document.createElement("div"), b = document.createElement("button");
      voile.className = "direct-voile"; b.className = "couche-bouton annonce-appel"; b.textContent = window.MEDIA[langue()].lancerDirect;
      b.addEventListener("click", () => { voile.remove(); Festival.rafraichir(); });
      voile.append(b); fond.append(voile); b.focus();
    }
  };
  // Le son du direct. Seuls, les applaudissements s'entendent à peine : la foule est plus nombreuse, et un petit
  // générique ouvre la soirée. Ensuite, le site de l'équipe se fait entendre quand Scarlett s'en sert.
  const son = Sons.jouer;
  Sons.jouer = (nom, n) => {
    if (nom !== "foule") return son(nom, n);
    if (document.querySelector(".festival-corps.festival-scene")) son("cycle");
    for (let i = 0; i < 10; i++) son("foule");
  };
  const BRUITS = { fiche: ["carte"], marche: ["temps", 2], ok: ["nouveau"], non: ["temps", 0] };
  window.addEventListener("message", (e) => {
    const f = document.querySelector(".festival-build"), x = e.data && BRUITS[e.data.orbelle];
    if (x && f && e.source === f.contentWindow) son(x[0], x[1]);
  });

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
    f.src = SITE + "?vignette=1&f=F01,F03,F10,F12,F14,F15,F18&regle=FB03,FB05&lang=" + langue();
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
  // Les quelques mots écrits dans ces dessins, en anglais.
  const MOTS_EN = {
    "S  D": "S  S", "€ ?": "€?", "0 €": "€0", "Mentions légales": "Legal notice", "Mentions légales · Contact": "Legal notice · Contact", "Cliquez ici": "Click here", "Voir ↗": "Visit ↗",
    "12 juin": "12 June", "3 juin": "3 June", "30 mai": "30 May", "9 juin": "9 June", "4 juin": "4 June", "5 juin": "5 June", "6 juin": "6 June", "Marché": "Market", "14 h ?": "2pm?",
    "juin, ou mai ?": "June, or May?", "Ce week-end": "This weekend", "ven.": "Fri", "sam.": "Sat", "dim.": "Sun", "sam. 20 h": "Sat, 8pm", "0 clic": "0 clicks", "★ PARTENAIRES ★": "★ PARTNERS ★", "FERMÉ": "CLOSED", "Ouvert": "Open", "à 80 m": "80 m away",
    "Concert à Orbelle": "Concert in Orbelle", "Concert des Mariniers": "Mariniers concert", "CONCERT MARINIERS": "MARINIERS CONCERT", "Fanfare sur le quai": "Brass band on the quay", "« en soirée »": "“in the evening”", "20 h 00 ?": "8:00pm?", "API mairie": "town API", "IA": "AI", "1 fiche": "1 page",
    "danser samedi": "dancing Saturday", "Paris, 2019": "Paris, 2019", "0 résultat": "0 results", "Bal de licornes": "Unicorn ball", "sam. 21 h (inventé)": "Sat 9pm (made up)", "samedi, 20 h": "Saturday, 8pm", "Pourquoi partir ?": "Why are you leaving?", "se désinscrire": "unsubscribe",
    "Vends canapé": "Sofa for sale", "Loto · 14 h": "Bingo · 2pm", "Loto · 20 h": "Bingo · 8pm", "Loto": "Bingo", "✓ Bien reçu, en ligne demain": "✓ Got it, live tomorrow", "sam. 20 h, quai": "Sat 8pm, quay"
  };
  function mini(dessin, classe, L, H) {
    const s = el("svg", { viewBox: `0 0 ${L} ${H}`, class: classe, "aria-hidden": "true" });
    el("rect", { width: L, height: H, rx: 8, class: "mi-page" }, s);
    el("rect", { width: L, height: 14, rx: 6, class: "mi-barre" }, s);
    const o = {
      ligne: (x, y, l, c = "mi-gris", h = 6) => el("rect", { x, y, width: l, height: h, rx: h / 2, class: c }, s),
      bloc: (x, y, l, h, c = "mi-carte") => el("rect", { x, y, width: l, height: h, rx: 4, class: c }, s),
      texte: (x, y, t, c = "mi-texte", taille = 12) => el("text", { x, y, class: c, "font-size": taille, "text-anchor": "middle" }, s, (langue() === "en" && MOTS_EN[t]) || t),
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
  // La phrase écrite juste après le dessin a des guillemets français : en anglais, on les change.
  const guillemets = (x) => { const p = x.nextElementSibling; if (p && langue() === "en") p.textContent = p.textContent.replace("« ", "“").replace(" »", "”"); };
  window.SchemasFeedback = { dessiner: (id) => { const x = mini(CIBLES[FB[id]] || CIBLES.F09, "schema-feedback", 200, 110); queueMicrotask(() => guillemets(x)); return x; }, ids: Object.keys(FB) };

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
    listeBonne: (o) => { ["3 juin", "4 juin", "5 juin", "6 juin"].forEach((d, i) => { o.bloc(16, 22 + i * 21, 168, 17); o.texte(46, 35 + i * 21, d, "mi-texte", 11); o.ligne(76, 28 + i * 21, 58, "mi-fonce"); o.ligne(144, 28 + i * 21, 32); }); },
    // Cycles 2 à 5.
    dixJours: (o) => { for (let i = 0; i < 10; i++) { o.bloc(16 + (i % 5) * 35, 28 + Math.floor(i / 5) * 38, 29, 30, i === 2 || i === 3 ? "mi-vif" : "mi-carte"); o.texte(30 + (i % 5) * 35, 48 + Math.floor(i / 5) * 38, String(3 + i)); } },
    deuxDates: (o) => { o.bloc(24, 40, 152, 34); o.texte(100, 63, "05/06/27", "mi-alerte", 20); o.texte(100, 96, "juin, ou mai ?", "mi-texte", 13); },
    pageVide: (o) => { o.trait("M24 28h152v68H24z", "mi-vide"); o.texte(100, 70, "…", "mi-texte", 26); },
    weekendBon: (o) => { o.bloc(50, 22, 100, 22, "mi-vif"); o.texte(100, 38, "Ce week-end", "mi-texte", 13); [0, 1, 2].forEach((i) => { o.bloc(16, 52 + i * 18, 168, 14); o.texte(38, 63 + i * 18, ["ven.", "sam.", "dim."][i], "mi-texte", 10); o.ligne(62, 56 + i * 18, 80, "mi-fonce"); }); },
    autreVille: (o) => { plan(o); epingle(o, 164, 44); o.texte(150, 66, "912 km", "mi-alerte", 15); o.rond(40, 92, 7, "mi-bleu"); o.trait("M50 86L140 48", "mi-vide"); },
    pointsMuets: (o) => { plan(o); [[30, 50], [54, 84], [76, 40], [92, 70], [118, 96], [128, 52], [150, 80], [172, 46]].forEach(([x, y]) => epingle(o, x, y)); },
    timbre: (o) => { o.trait("M70 20h60v84H70z", "mi-carte"); o.bloc(88, 50, 24, 18, "mi-vert"); o.rond(100, 58, 2, "mi-rouge"); o.texte(158, 70, "?", "mi-texte", 28); },
    carteBonne: (o) => { plan(o); epingle(o, 62, 70); o.bloc(84, 34, 100, 36); o.texte(134, 50, "Concert", "mi-texte", 12); o.texte(134, 64, "sam. 20 h", "mi-texte", 11); },
    tropLoin: (o) => { plan(o); o.rond(34, 84, 7, "mi-bleu"); epingle(o, 166, 44); o.texte(104, 82, "47 km", "mi-alerte", 20); },
    ordreBizarre: (o) => { [3, 1, 4, 2].forEach((n, i) => { o.bloc(16, 22 + i * 21, 168, 17); o.texte(30, 35 + i * 21, String(n)); o.ligne(48, 28 + i * 21, 90); }); o.texte(166, 78, "?", "mi-alerte", 30); },
    suivi: (o) => { plan(o); o.trait("M20 96q30-60 60-20t60-20t40-24", "mi-t-rouge"); [[20, 96], [62, 62], [104, 78], [146, 58], [180, 32]].forEach(([x, y]) => o.rond(x, y, 5, "mi-bleu")); },
    autourBon: (o) => { o.rond(100, 104, 60, "mi-halo"); o.rond(100, 98, 7, "mi-bleu"); epingle(o, 70, 76); epingle(o, 132, 70); o.texte(72, 92, "150 m", "mi-texte", 11); o.texte(136, 86, "300 m", "mi-texte", 11); },
    cinqPizzas: (o) => [30, 65, 100, 135, 170].forEach((x) => { o.trait(`M${x - 14} 44h28l-14 44z`, "mi-vif"); o.rond(x - 3, 54, 3, "mi-rouge"); o.rond(x + 3, 65, 3, "mi-rouge"); }),
    partenaires: (o) => { o.bloc(24, 34, 152, 30, "mi-vif"); o.texte(100, 54, "★ PARTENAIRES ★", "mi-texte", 13); o.texte(100, 92, "0 clic", "mi-alerte", 18); },
    ferme: (o) => { CIBLES.F04(o); o.trait("M52 84l96-26", "mi-t-rouge"); o.bloc(64, 58, 72, 24, "mi-rouge"); o.texte(100, 75, "FERMÉ", "mi-blanc", 15); },
    commerceBon: (o) => { o.trait("M24 50h62v48H24z", "mi-carte"); o.trait("M18 50l8-22h58l8 22z", "mi-rouge"); o.bloc(44, 68, 20, 30, "mi-bleu"); o.texte(144, 46, "Ouvert", "mi-texte", 15); o.texte(144, 66, "à 80 m", "mi-texte", 13); o.rond(144, 88, 11, "mi-vert"); o.trait("M138 88l4 4l8-9", "mi-coche"); },
    canada: (o) => { o.bloc(24, 34, 152, 54); o.texte(100, 56, "Concert à Orbelle", "mi-texte", 14); o.texte(100, 78, "(Canada)", "mi-alerte", 16); },
    triplet: (o) => ["Concert des Mariniers", "CONCERT MARINIERS", "Fanfare sur le quai"].forEach((x, i) => { o.bloc(16, 24 + i * 28, 168, 22, i ? "mi-vif" : "mi-carte"); o.texte(100, 39 + i * 28, x, "mi-texte", 12); }),
    enSoiree: (o) => { o.texte(100, 40, "« en soirée »", "mi-texte", 15); o.trait("M100 48v16m-7-7l7 7l7-7"); o.texte(100, 96, "20 h 00 ?", "mi-alerte", 24); },
    robotBon: (o) => { ["API mairie", "sites", "IA"].forEach((x, i) => { o.bloc(12, 24 + i * 28, 66, 22, ["mi-bleu", "mi-vert", "mi-rouge"][i]); o.texte(45, 39 + i * 28, x, "mi-blanc", 11); o.trait(`M82 ${35 + i * 28}L112 63`); }); o.bloc(118, 44, 70, 38); o.texte(153, 60, "1 fiche", "mi-texte", 13); o.trait("M146 70l5 5l10-10"); },
    paris2019: (o) => { o.bloc(24, 24, 152, 22); o.texte(100, 39, "danser samedi", "mi-texte", 12); o.bloc(24, 56, 152, 40, "mi-vif"); o.texte(100, 82, "Paris, 2019", "mi-alerte", 19); },
    nomExact: (o) => { o.bloc(24, 30, 152, 26); o.texte(100, 47, "danser samedi", "mi-texte", 12); o.texte(100, 88, "0 résultat", "mi-alerte", 20); },
    licornes: (o) => { o.bloc(20, 26, 160, 72, "mi-vif"); o.texte(100, 54, "Bal de licornes", "mi-texte", 17); o.texte(100, 78, "sam. 21 h (inventé)", "mi-alerte", 13); },
    rechercheBonne: (o) => { o.bloc(24, 24, 152, 22); o.texte(100, 39, "danser samedi", "mi-texte", 12); o.bloc(24, 56, 152, 38); o.texte(100, 72, "Concert des Mariniers", "mi-texte", 12); o.texte(100, 87, "samedi, 20 h", "mi-texte", 11); },
    quatorze: (o) => { for (let i = 0; i < 14; i++) { const x = 14 + (i % 7) * 25, y = 32 + Math.floor(i / 7) * 34; o.bloc(x, y, 21, 15, "mi-vif"); o.trait(`M${x + 2} ${y + 2}l8 6l8-6`, "mi-vide"); } },
    neufPages: (o) => { for (let i = 8; i >= 0; i--) { o.bloc(30 + i * 9, 24 + i * 3, 60, 58); } [0, 1, 2, 3, 4].forEach((i) => o.ligne(36, 32 + i * 10, 48)); o.texte(156, 40, "9 p.", "mi-alerte", 20); },
    raison: (o) => { o.bloc(16, 28, 168, 66); o.texte(100, 48, "Pourquoi partir ?", "mi-texte", 14); [0, 1, 2].forEach((i) => o.ligne(28, 58 + i * 10, [140, 120, 144][i])); },
    lettreBonne: (o) => { o.bloc(50, 20, 100, 84); o.texte(100, 34, "Ce week-end", "mi-texte", 11); [0, 1, 2, 3, 4].forEach((i) => { o.rond(62, 43 + i * 10, 3); o.ligne(70, 41 + i * 10, 66, "mi-fonce", 4); }); o.texte(100, 100, "se désinscrire", "mi-texte", 7); },
    canape: (o) => { lignes(o, 1); o.bloc(16, 46, 168, 52, "mi-vif"); o.trait("M70 84v-14h60v14M64 70v18h72v-18", "mi-t-rouge"); o.texte(100, 62, "Vends canapé", "mi-texte", 13); },
    deuxLotos: (o) => { ["Loto · 14 h", "Loto · 20 h"].forEach((x, i) => { o.bloc(24, 28 + i * 36, 116, 28, i ? "mi-vif" : "mi-carte"); o.texte(82, 47 + i * 36, x, "mi-texte", 15); }); o.texte(166, 76, "?", "mi-alerte", 34); },
    sixClics: (o) => { for (let i = 0; i < 6; i++) { o.bloc(14 + (i % 3) * 60, 28 + Math.floor(i / 3) * 36, 52, 28); o.texte(40 + (i % 3) * 60, 47 + Math.floor(i / 3) * 36, "Loto", "mi-texte", 13); } },
    formulaireBon: (o) => { o.ligne(20, 28, 40); o.bloc(70, 22, 108, 16); o.ligne(20, 50, 40); o.bloc(70, 44, 108, 16); o.bloc(20, 72, 158, 26, "mi-vert"); o.texte(99, 90, "✓ Bien reçu, en ligne demain", "mi-blanc", 10); },
    melange: (o) => { o.bloc(14, 28, 52, 66, "mi-bleu"); o.texte(40, 68, "O", "mi-blanc", 36); o.trait("M80 90l22-60l22 60z", "mi-vif"); o.rond(160, 62, 26, "mi-rouge"); o.texte(160, 70, "Live", "mi-blanc", 17); },
    illisible: (o) => { for (let i = 0; i < 24; i++) o.rond(12 + (i * 47) % 180, 24 + (i * 31) % 78, 9, ["mi-vif", "mi-rouge", "mi-vert", "mi-bleu"][i % 4]); o.texte(100, 68, "sam. 20 h, quai", "mi-texte", 15); },
    copieArty: (o) => { [30, 112].forEach((x) => { o.bloc(x, 28, 58, 66); o.rond(x + 29, 52, 13); o.ligne(x + 10, 76, 38, "mi-fonce"); }); o.texte(100, 70, "=", "mi-alerte", 26); },
    artyBon: (o) => { o.bloc(0, 14, 200, 40, "mi-bleu"); o.rond(34, 34, 10); o.texte(112, 40, "Orbelle Live", "mi-blanc", 18); [0, 1].forEach((i) => { o.bloc(16, 60 + i * 23, 168, 18); o.ligne(26, 66 + i * 23, 90, "mi-fonce"); }); }
  };
  window.ScenesChoix = {
    init() {}, pause() {}, noms: Object.keys(SCENES).map((n) => "media-" + n),
    creer(nom) {
      const d = SCENES[nom.replace("media-", "")];
      if (!d) throw new Error("scène inconnue : " + nom);
      return mini(d, "scene-choix", 200, 110);
    }
  };

  // L'intro, écran 4 : le brouillon de Max, dessiné à la main sur l'écran de son ordinateur.
  // Il montre les cinq parties du MVP : l'accueil, la liste, la fiche, le lien et les mentions légales.
  function laptop() {
    const s = el("svg", { viewBox: "0 0 340 226", class: "laptop", role: "img", "aria-label": tr("media.brouillon.alt") });
    el("rect", { x: 24, y: 4, width: 292, height: 194, rx: 12, class: "lp-coque" }, s);
    el("rect", { x: 33, y: 13, width: 274, height: 176, rx: 4, class: "lp-ecran" }, s);
    el("path", { d: "M4 200h332l-9 14q-3 6-10 6H23q-7 0-10-6z", class: "lp-clavier" }, s);
    el("path", { d: "M140 200h60q-2 7-9 7h-42q-7 0-9-7z", class: "lp-encoche" }, s);
    const main = (d, c = "") => el("path", { d, class: "lp-main " + c }, s), mot = (x, y, cle, c = "", taille = 11) => el("text", { x, y, "font-size": taille, class: "lp-mot " + c }, s, tr("media.brouillon." + cle));
    mot(45, 37, "titre", "lp-bleu", 17); main("M45 43q60-3 126 1t52-1", "lp-bleu");
    ["1", "2", "3"].forEach((k, i) => { const y = 54 + i * 34; main(`M45 ${y}q62-2 125 1q1 13-1 26q-63 2-124 0q-2-13 0-27z`, i === 1 ? "lp-choisi" : ""); mot(52, y + 18, "liste." + k); });
    main("M174 101q9 1 15-9m-8 1l8-2l2 8", "lp-rouge");
    main("M196 54q50-2 100 1q2 48 0 96q-50 2-101 0q-1-48 1-97z"); mot(204, 73, "fiche.titre", "lp-bleu", 14); mot(204, 92, "fiche.quand"); mot(204, 107, "fiche.ou");
    main("M204 119q42-2 84 1q1 11-1 22q-42 2-83 0q-1-11 0-23z", "lp-bouton"); mot(211, 135, "lien");
    main("M45 164q120-3 251 1"); mot(92, 181, "pied");
    return s;
  }
  // Le Brief : une idée indispensable au MVP brille tant qu'elle n'est pas au Backlog ; quand les 5 y sont, le jeu le dit.
  const MUSTS = SCENARIO.regles.musts;
  function habiller() {
    // La page Crédits est celle du plateau, commune aux deux scénarios.
    document.querySelectorAll('a[href^="credits.html"]').forEach((x) => x.setAttribute("href", "../plateau/" + x.getAttribute("href")));
    const e = document.querySelector(".intro-proto-ecran:not(.lp-pose)");
    if (e) { e.classList.add("lp-pose"); e.replaceChildren(laptop()); }
    document.querySelectorAll(".jeu-compacte:not([data-vu])").forEach((l) => {
      l.dataset.vu = "1";
      if (l.querySelector(".jeu-choix-backlog") && MUSTS.includes(l.querySelector(".jeu-compacte-id")?.textContent)) { l.classList.add("indispensable"); l.title = tr("media.indispensable"); }
    });
    const b = document.querySelector(".jeu-section-backlog"), ids = b ? [...b.querySelectorAll(".jeu-compacte-id")].map((x) => x.textContent) : [];
    if (b && MUSTS.every((m) => ids.includes(m)) && ids.length === MUSTS.length && !b.querySelector(".mvp-complet")) {
      const p = document.createElement("p"); p.className = "mvp-complet"; p.textContent = tr("media.mvpComplet"); b.append(p);
    }
  }
  new MutationObserver(habiller).observe(document.documentElement, { childList: true, subtree: true });

  // L'avis de la bêta (../plateau/js/avis-beta.js) : l'objet du message dit de quel scénario il vient.
  const envoyer = window.fetch;
  window.fetch = function (adresse, o) {
    if (String(adresse).startsWith("https://formspree.io/") && o && o.body) {
      const d = JSON.parse(o.body);
      o = Object.assign({}, o, { body: JSON.stringify(Object.assign(d, { _subject: d._subject.replace("Orbit bêta", "Orbit Média local bêta"), scenario: "Média local (Orbelle Live)" })) });
    }
    return envoyer.call(window, adresse, o);
  };
})();
