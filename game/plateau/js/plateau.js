// Le dessin du plateau en SVG.
// Ces fonctions ne savent pas d'où viennent les ordres : aujourd'hui l'état « vitrine »,
// demain le script de la démo, plus tard le vrai moteur de règles.

(function () {
  const NS = "http://www.w3.org/2000/svg";
  const PORTRAITS = "../../assets/personnages/";

  // La géométrie du plateau (unités du viewBox).
  const G = {
    largeur: 1400, hauteur: 1040,
    cx: 700, cy: 500,          // centre : le soleil
    rx: 400, ry: 320,          // l'ellipse de l'orbite
    rSoleil: 140,
    rStation: 60
  };

  let svg, calques, S, t;

  // --- Petits outils ---------------------------------------------------------

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) {
      if (k === "texte") e.textContent = attrs[k];
      else if (k === "href") e.setAttribute("href", attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  }

  function surOrbite(angle, decalage) {
    const a = (angle * Math.PI) / 180;
    const d = decalage || 0;
    return { x: G.cx + (G.rx + d) * Math.cos(a), y: G.cy + (G.ry + d) * Math.sin(a) };
  }

  // Point entre une station et le soleil (là où se garent les tickets).
  function versLeCentre(p, distance) {
    const dx = G.cx - p.x, dy = G.cy - p.y;
    const n = Math.hypot(dx, dy);
    return { x: p.x + (dx / n) * distance, y: p.y + (dy / n) * distance };
  }

  function station(id) { return S.stations.find((s) => s.id === id); }
  function posStation(id) { return surOrbite(station(id).angle); }

  function abreger(texte, max) {
    return texte.length > max ? texte.slice(0, max - 1).trimEnd() + "…" : texte;
  }

  // Générateur pseudo-aléatoire fixe : le ciel étoilé est le même à chaque ouverture.
  function aleatoire(graine) {
    let s = graine;
    return () => ((s = (s * 16807) % 2147483647) / 2147483647);
  }

  // --- Les icônes des stations (dessinées au trait, centrées sur 0,0) -------

  const ICONES = {
    backlog: "M-13,-10 H13 M-13,0 H13 M-13,10 H5",
    prompt: "M-14,-11 H14 V7 H-2 L-9,14 V7 H-14 Z",
    build: "M-6,-11 L-15,0 L-6,11 M6,-11 L15,0 L6,11",
    test: "M-3,-3 m-9,0 a9,9 0 1,0 18,0 a9,9 0 1,0 -18,0 M4,4 L14,14",
    release: "M0,-15 C8,-8 8,4 5,9 H-5 C-8,4 -8,-8 0,-15 Z M-5,9 L-10,15 M5,9 L10,15 M0,-5 v0.1",
    // Review et Feedback : une flèche qui revient (on regarde en arrière, les retours reviennent).
    // Plus d'étoile ici (GDD 0.45) : l'étoile est réservée à la note des gamers.
    feedback: "M-12.5,-6 A14,14 0 1,1 -14,3 M-15,-15 L-12.5,-6 L-3,-8.5"
  };

  // L'intérêt d'une fonctionnalité pour les gamers (GDD 0.92) : de 1 à 4 silhouettes, sans chiffre. C'est une
  // estimation de l'équipe : personne ne sait d'avance combien de gamers une fonctionnalité attirera. Le moteur,
  // lui, compte 1 silhouette = gamersParEtoile gamers, mais ne l'affiche jamais. Les étoiles ne servent qu'à la
  // note des gamers sur 5. n : le nombre de silhouettes ; s : l'échelle.
  const SILHOUETTE = { tete: { cx: 0, cy: -3.4, r: 2.7 }, corps: "M-4.8,5 Q-4.8,-0.2 0,-0.2 Q4.8,-0.2 4.8,5 Z" };
  const ECART_SILHOUETTES = 8.5;
  function valeurGamers(parent, x, y, n, s, classe) {
    const g = el("g", { class: "valeur-gamers " + (classe || ""), transform: `translate(${x},${y}) scale(${s})` }, parent);
    for (let i = 0; i < Math.min(n, 4); i++) {
      const un = el("g", { transform: `translate(${i * ECART_SILHOUETTES},0)` }, g);
      el("circle", Object.assign({ class: "silhouette" }, SILHOUETTE.tete), un);
      el("path", { d: SILHOUETTE.corps, class: "silhouette" }, un);
    }
    return g;
  }
  // La même silhouette, à glisser dans du HTML (le panneau, les pop-up).
  const SILHOUETTE_HTML = `<svg class="silhouette-html" viewBox="-6 -7 12 12.5" aria-hidden="true"><circle class="silhouette" cx="0" cy="-3.4" r="2.7"/><path class="silhouette" d="${SILHOUETTE.corps}"/></svg>`;

  // --- Les calques -----------------------------------------------------------

  function init(svgElement, scenario, traduire) {
    svg = svgElement;
    S = scenario;
    t = traduire;
    cadrer();
    svg.innerHTML = "";
    vu.station = null; vu.posees = {}; vu.files = {}; vu.choisi = null;
    vu.pris = {};
    S.roles.forEach((r) => { vu.pris[r] = Array(S.heuresParRole).fill(false); });
    for (const f in tickets) delete tickets[f];

    definitions();
    calques = {};
    ["ciel", "orbite", "liens", "zones", "pioches", "evenement", "files", "stations", "soleil", "planetes",
     "satellites", "jetons", "idees", "tickets", "panneaux", "bulles", "loupe", "glisse"].forEach((nom) => {
      calques[nom] = el("g", { class: "calque-" + nom }, svg);
    });
    // Les parties du plateau que la démo cache au départ, puis fait apparaître (data-partie).
    ["orbite", "stations", "files"].forEach((nom) => calques[nom].setAttribute("data-partie", "orbite"));
    calques.soleil.setAttribute("data-partie", "pilotage");

    dessinerCiel();
    dessinerOrbite();
    dessinerFiles();
    dessinerStations();
    dessinerSoleil();
    dessinerPlanetes();
    dessinerSatellites();
    dessinerLegende();
    dessinerPioches();
    dessinerZones();
  }

  // Le Backlog est un zoom : ouvert, on voit les Idées et le Backlog à gauche ; fermé, le plateau seul.
  // Au départ, le Backlog est fermé : l'écran d'accueil reste simple.
  // Le zoom : false (zones fermées), true (Idées et Backlog) ou "seul" (le Backlog seul, sans les Idées :
  // pour l'aiguillage, le regard reste sur le Backlog).
  let zonesOuvertes = false, zoomEnCours = 0;
  function cadreVoulu() {
    return zonesOuvertes === true ? [-345, 48, G.largeur + 325, G.hauteur - 58] : [40, 48, G.largeur - 60, G.hauteur - 58];
  }
  function cadrer() {
    zoomEnCours++;
    svg.setAttribute("viewBox", cadreVoulu().join(" "));
    svg.classList.toggle("zones-fermees", !zonesOuvertes);
    svg.classList.toggle("zones-backlog-seul", zonesOuvertes === "seul");
  }
  // Le zoom glisse doucement d'un cadre à l'autre (ms : sa durée, à la vitesse ×1).
  // Renvoie une promesse, résolue quand le zoom est fini.
  function basculerZones(ouvrir, ms) {
    const avant = zonesOuvertes;
    zonesOuvertes = ouvrir === undefined ? !zonesOuvertes : ouvrir;
    if (!ms || avant === zonesOuvertes || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cadrer();
      return Promise.resolve(zonesOuvertes);
    }
    const de = svg.getAttribute("viewBox").split(/\s+/).map(Number), vers = cadreVoulu();
    const duree = ms / (((window.Anim && Anim.vitesse) || 1) * ((window.Anim && Anim.tempo) || 1)), debut = performance.now(), moi = ++zoomEnCours;
    svg.classList.toggle("zones-fermees", !zonesOuvertes);
    svg.classList.toggle("zones-backlog-seul", zonesOuvertes === "seul");
    return new Promise((ok) => {
      function image(maintenant) {
        if (moi !== zoomEnCours) return ok(zonesOuvertes);
        const k = Math.min(1, (maintenant - debut) / duree), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        svg.setAttribute("viewBox", de.map((v, i) => v + (vers[i] - v) * e).join(" "));
        // Un minuteur plutôt que requestAnimationFrame : le zoom finit même si l'onglet est caché.
        if (k < 1) setTimeout(() => image(performance.now()), 16); else ok(zonesOuvertes);
      }
      image(debut);
    });
  }

  // --- Les pioches (paquets de cartes à tirer) -------------------------------

  // Les dispositions possibles des pioches (essais) : index.html?pioches=droite, gauche, eclatees ou bas.
  // titre : où écrire « Pioches » (null = pas de titre commun).
  const DISPOSITIONS = {
    bas: { titre: { x: 860, y: 874 }, pioches: { evenement: [737, 930], feedback: [819, 930], test: [901, 930], humain: [983, 930], fun: [1065, 930] } },
    droite: { titre: null, etiquette: "gauche", pioches: { evenement: [1332, 340], feedback: [1332, 428], test: [1332, 516], humain: [1332, 604], fun: [1332, 692] } },
    gauche: { titre: { x: 150, y: 490 }, pioches: { evenement: [68, 546], feedback: [150, 546], test: [232, 546], humain: [314, 546], fun: [396, 546] } },
    // Chaque pioche près de sa source : Vera, la communauté, SCAN.
    eclatees: { titre: null, pioches: { evenement: [70, 246], feedback: [440, 905], test: [1330, 560], humain: [1330, 660], fun: [1330, 760] } }
  };
  const DOS = { l: 56, h: 78 };
  let disposition = "droite";

  function dessinerPioches() {
    const choix = new URLSearchParams(location.search).get("pioches");
    if (choix && DISPOSITIONS[choix]) disposition = choix;
    const D = DISPOSITIONS[disposition];
    if (D.titre) el("text", { x: D.titre.x, y: D.titre.y, class: "pioches-titre", "text-anchor": "middle", texte: t("pioche.titre") }, calques.pioches);
    // « test » : les cartes Qualité du paquet PIX ; « humain » : celles du paquet Humain (GDD 0.34) ;
    // « fun » : les cartes Fun, une sous chaque fonctionnalité finie (GDD 0.35).
    ["evenement", "feedback", "test", "humain", "fun"].forEach((type) => {
      const [x, y0] = D.pioches[type];
      // Dans le jeu, la colonne descend un peu : la réserve de PIX (4 cases au cycle 3) touchait le nom « Événements ».
      const y = y0 + (disposition === "droite" && document.body.classList.contains("mode-jeu") ? 24 : 0);
      const g = el("g", { class: "pioche pioche-" + type, "data-pioche": type, "data-partie": "pioche-" + type, transform: `translate(${x},${y})`, tabindex: 0, role: "button" }, calques.pioches);
      // Le corps du paquet (ce qui grossit sous le projecteur) : trois dos décalés, on voit que c'est un paquet de cartes.
      const corps = el("g", { class: "pioche-corps" }, g);
      [6, 3, 0].forEach((d, i) => {
        el("rect", { x: -DOS.l / 2 + d, y: -DOS.h / 2 + d, width: DOS.l, height: DOS.h, rx: 7,
          class: "dos-carte " + ["dessous dessous-2", "dessous dessous-1", "dessus"][i] }, corps);
      });
      const dessus = el("g", { class: "dos-motif" }, corps);
      dessinerMotifDos(dessus, type, 0.55);
      // Le nom et le compteur : sous le paquet, ou à sa gauche quand les pioches sont en colonne.
      // Un nom long (« Contrôle Qualité développeurs ») passe sur deux lignes, coupé au milieu.
      const lignes = couperNom(t("pioche." + type));
      const dy = (lignes.length - 1) * 15;
      if (D.etiquette === "gauche") {
        lignes.forEach((l, i) => el("text", { x: -DOS.l / 2 - 12, y: -2 - dy / 2 + i * 15, class: "pioche-nom", "text-anchor": "end", texte: l }, corps));
        el("text", { x: -DOS.l / 2 - 12, y: 15 + dy / 2, class: "pioche-compte", "text-anchor": "end", texte: "" }, corps);
      } else {
        lignes.forEach((l, i) => el("text", { x: 0, y: DOS.h / 2 + 20 + i * 15, class: "pioche-nom", "text-anchor": "middle", texte: l }, corps));
        el("text", { x: 0, y: DOS.h / 2 + 37 + dy, class: "pioche-compte", "text-anchor": "middle", texte: "" }, corps);
      }
    });
  }

  // Coupe un nom de plus de 16 lettres en deux lignes, au dernier espace
  // (« Contrôle Qualité » / « PIX », « Contrôle Qualité » / « développeurs »).
  function couperNom(nom) {
    const i = nom.lastIndexOf(" ");
    if (nom.length <= 16 || i < 0) return [nom];
    return [nom.slice(0, i), nom.slice(i + 1)];
  }

  // Le motif au dos d'une carte (aussi utilisé pour la grande carte qui vole).
  function dessinerMotifDos(g, type, echelle) {
    const m = el("g", { transform: `scale(${echelle})` }, g);
    if (type === "test" || type === "humain" || type === "fun") {
      el("text", { x: 0, y: 18, class: "dos-lettre", "text-anchor": "middle", texte: "?" }, m);
    } else if (type === "feedback") {
      el("path", { d: "M-26,-22 H26 Q34,-22 34,-14 V10 Q34,18 26,18 H-4 L-18,32 V18 H-26 Q-34,18 -34,10 V-14 Q-34,-22 -26,-22 Z", class: "dos-icone" }, m);
    } else {
      el("path", { d: "M0,-34 L10,-10 L34,-10 L14,4 L22,30 L0,14 L-22,30 L-14,4 L-34,-10 L-10,-10 Z", class: "dos-icone" }, m);
    }
  }

  function majPioche(type, n) {
    const g = svg.querySelector(`.pioche[data-pioche="${type}"]`);
    g.querySelector(".pioche-compte").textContent = n > 0 ? t(n > 1 ? "pioche.cartes" : "pioche.carte").replace("{n}", n) : t("pioche.vide");
    g.classList.toggle("vide", n <= 0);
  }

  // L'événement du cycle : une petite carte posée à côté de Vera.
  function poserEvenement(id) {
    calques.evenement.innerHTML = "";
    if (!id) return;
    const g = el("g", { class: "evenement-pose", "data-partie": "evenement", transform: "translate(445,104)", tabindex: 0, role: "button" }, calques.evenement);
    el("rect", { x: -17, y: -23, width: 34, height: 46, rx: 4, class: "dos-carte evenement-mini" }, g);
    el("text", { x: 0, y: 6, class: "evenement-mini-id", "text-anchor": "middle", texte: id }, g);
    el("text", { x: 26, y: -6, class: "evenement-titre" , texte: t("evenement.du.cycle") }, g);
    el("text", { x: 26, y: 12, class: "evenement-texte", texte: abreger(t("carte." + id + ".titre"), 22) }, g);
    el("title", { texte: t("carte." + id + ".titre") + " " + t("carte." + id + ".effet") }, g);   // au survol : l'événement et son effet
  }

  // Un peu plus tard, la carte reste seule : son texte s'efface (il chargeait l'écran, près de Planning et prompt).
  function reduireEvenement() {
    const g = calques.evenement.querySelector(".evenement-pose");
    if (g) g.classList.add("reduit");
  }

  // La légende de l'effort : relie les tickets aux heures et aux tokens du tableau de bord.
  function dessinerLegende() {
    const g = el("g", { class: "legende", transform: "translate(782,940)", "data-partie": "pioche-test" }, calques.liens);
    const fond = el("rect", { x: -16, y: -30, width: 500, height: 100, rx: 14, class: "legende-fond" }, g);
    el("text", { x: 0, y: -6, class: "legende-titre", texte: t("legende.titre") }, g);
    [["humain", "legende.humain"], ["agent", "legende.agent"], ["", "legende.afaire"]].forEach(([qui, cle], i) => {
      const y = 18 + i * 21;
      el("rect", { x: 0, y: y - 9, width: 26, height: 8, rx: 4, class: "case-effort" + (qui ? " faite par-" + qui : "") }, g);
      el("text", { x: 38, y: y, class: "legende-texte", texte: t(cle) }, g);
    });
    // Les petites cartes Qualité sous les efforts de PIX : ce qu'elles veulent dire.
    const x2 = 244;
    el("text", { x: x2, y: -6, class: "legende-titre", texte: t("legende.test.titre") }, g);
    ["cachee", "ok", "bug"].forEach((etat, i) => {
      const y = 18 + i * 21;
      const c = el("g", { class: "carte-test " + etat, transform: `translate(${x2 + 8},${y - 4}) scale(0.8)` }, g);
      miniCarteTest(c, etat);
      el("text", { x: x2 + 24, y: y, class: "legende-texte", texte: t("legende.test." + etat) }, g);
    });
    // La carte Fun, sous chaque fonctionnalité finie (GDD 0.35).
    const x3 = x2 + 172;
    el("text", { x: x3, y: -6, class: "legende-titre", texte: t("legende.fun.titre") }, g);
    ["cachee", "fun", "pasfun"].forEach((etat, i) => {
      const y = 18 + i * 21;
      const c = el("g", { class: "carte-test paquet-fun " + etat, transform: `translate(${x3 + 8},${y - 4}) scale(0.8)` }, g);
      miniCarteTest(c, etat);
      el("text", { x: x3 + 24, y: y, class: "legende-texte", texte: t("legende.fun." + etat) }, g);
    });
    // Le cadre prend la largeur des textes (+ une marge), une fois les polices chargées.
    // On mesure les textes sans le cadre (sinon il grandirait à chaque mesure).
    const ajuster = () => {
      try {
        fond.setAttribute("width", 0);
        const b = g.getBBox();
        fond.setAttribute("width", Math.ceil(b.x + b.width + 32));
      } catch (e) { fond.setAttribute("width", 500); }
    };
    ajuster();
    if (document.fonts) document.fonts.ready.then(ajuster);
  }

  function definitions() {
    const defs = el("defs", {}, svg);
    const m = el("marker", {
      id: "pointe", viewBox: "0 0 10 10", refX: 8, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"
    }, defs);
    el("path", { d: "M0,0 L10,5 L0,10 Z", class: "pointe" }, m);
    const m2 = el("marker", {
      id: "pointe-equipe", viewBox: "0 0 10 10", refX: 8, refY: 5,
      markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse"
    }, defs);
    el("path", { d: "M0,0 L10,5 L0,10 Z", class: "pointe-equipe" }, m2);
    const m3 = el("marker", {
      id: "pointe-retour", viewBox: "0 0 10 10", refX: 8, refY: 5,
      markerWidth: 4.5, markerHeight: 4.5, orient: "auto-start-reverse"
    }, defs);
    el("path", { d: "M0,0 L10,5 L0,10 Z", class: "pointe-retour" }, m3);

    // Un cercle de découpe pour les portraits.
    const clip = el("clipPath", { id: "rond", clipPathUnits: "objectBoundingBox" }, defs);
    el("circle", { cx: 0.5, cy: 0.5, r: 0.5 }, clip);

    // Le halo doux du soleil.
    const halo = el("radialGradient", { id: "halo-soleil" }, defs);
    el("stop", { offset: "55%", class: "halo-soleil-centre" }, halo);
    el("stop", { offset: "100%", class: "halo-soleil-bord" }, halo);
  }

  function dessinerCiel() {
    const r = aleatoire(42);
    for (let i = 0; i < 170; i++) {
      const x = -345 + r() * (G.largeur + 345), y = r() * G.hauteur;
      const taille = r() < 0.12 ? 2.4 : r() * 1.3 + 0.5;
      el("circle", {
        cx: x.toFixed(1), cy: y.toFixed(1), r: taille.toFixed(2),
        class: "etoile" + (r() < 0.25 ? " scintille" : ""),
        style: `animation-delay:${(r() * 6).toFixed(2)}s`
      }, calques.ciel);
    }
  }

  function dessinerOrbite() {
    const g = calques.orbite;
    el("ellipse", { cx: G.cx, cy: G.cy, rx: G.rx + 26, ry: G.ry + 26, class: "orbite-anneau" }, g);
    el("ellipse", { cx: G.cx, cy: G.cy, rx: G.rx, ry: G.ry, class: "orbite-trace" }, g);
    el("ellipse", { cx: G.cx, cy: G.cy, rx: G.rx, ry: G.ry, class: "orbite-flux" }, g);
    el("ellipse", { cx: G.cx, cy: G.cy, rx: COULOIR.rx, ry: COULOIR.ry, class: "couloir" }, g);

    // Les deux aiguillages (GDD 0.21) : à la sortie du Backlog (qui produit ?)
    // et à la sortie du Test (corriger ou publier quand même ?).
    AIGUILLAGES.forEach((a) => {
      const p = surOrbite(a.angle);
      const ga = el("g", { class: "aiguillage-repere", "data-aiguillage": a.id, transform: `translate(${p.x},${p.y})` }, g);
      // Le corps (halo, rond et Y) grossit et brille quand l'aiguillage est actif : c'est là que l'équipe décide.
      const corps = el("g", { class: "aiguillage-corps" }, ga);
      el("circle", { r: 30, class: "aiguillage-halo" }, corps);
      el("circle", { r: 17, class: "aiguillage-rond" }, corps);
      el("path", { d: "M0,10 V1 M0,1 L-7,-8 M0,1 L7,-8", class: "aiguillage-icone" }, corps);
      el("text", { x: a.x, y: a.y, class: "aiguillage-nom", "text-anchor": a.ancre, texte: t("aiguillage.repere." + a.id) }, ga);
      el("title", { texte: t("aiguillage." + a.id + ".aide") }, ga);
    });

    // Des chevrons qui indiquent le sens du flux, entre les stations sans file.
    [120].forEach((angle) => {
      const p = surOrbite(angle);
      const a = (angle * Math.PI) / 180;
      const dir = (Math.atan2(G.ry * Math.cos(a), -G.rx * Math.sin(a)) * 180) / Math.PI;
      el("path", {
        d: "M-7,-9 L4,0 L-7,9", class: "chevron",
        transform: `translate(${p.x},${p.y}) rotate(${dir})`
      }, g);
    });
  }

  const AIGUILLAGES = [
    { id: "backlog", angle: -120, x: -24, y: -14, ancre: "end" },
    { id: "test", angle: 60, x: 24, y: 24, ancre: "start" }
  ];
  function activerAiguillage(id, oui) {
    const g = svg.querySelector(`.aiguillage-repere[data-aiguillage="${id}"]`);
    if (g) g.classList.toggle("actif", !!oui);
  }

  function dessinerFiles() {
    S.files.forEach((file) => {
      const p = surOrbite(file.angle);
      const g = el("g", { class: "file" + (file.principale ? " file-principale" : ""), "data-file": file.id }, calques.files);
      const h = 17, ecart = 6, l = 54;
      const total = file.places * h + (file.places - 1) * ecart;
      el("rect", {
        x: p.x - l / 2 - 8, y: p.y - total / 2 - 8, width: l + 16, height: total + 16,
        rx: 10, class: "file-fond"
      }, g);
      for (let i = 0; i < file.places; i++) {
        // On remplit par le bas : la file « monte » quand le travail s'entasse.
        const y = p.y + total / 2 - h - i * (h + ecart);
        el("rect", { x: p.x - l / 2, y, width: l, height: h, rx: 4, class: "case-file", "data-index": i }, g);
      }
      // Seulement le titre : le concept des files d'attente sera expliqué plus tard dans la démo
      // (les textes « file.principale » et « file.trier » sont gardés pour ce moment-là).
      if (file.principale) {
        const tx = p.x + l / 2 + 20;
        el("text", { x: tx, y: p.y + 4, class: "etiquette-file forte", texte: t("file.titre") }, g);
      }
    });
  }

  function dessinerStations() {
    S.stations.forEach((s) => {
      const p = surOrbite(s.angle);
      const g = el("g", { class: "station", "data-station": s.id, transform: `translate(${p.x},${p.y})` }, calques.stations);
      el("circle", { r: G.rStation + 16, class: "station-halo" }, g);
      el("circle", { r: G.rStation, class: "station-planete" }, g);
      el("circle", { r: G.rStation - 12, class: "station-interieur" }, g);
      el("path", { d: ICONES[s.icone], class: "station-icone", transform: "scale(1.35)" }, g);

      // L'étiquette va à l'extérieur de l'orbite : au-dessus en haut, en dessous en bas.
      const enHaut = p.y < G.cy;
      const y0 = enHaut ? -G.rStation - 40 : G.rStation + 32;
      el("text", { x: 0, y: y0, class: "station-nom", "text-anchor": "middle", texte: t("station." + s.id) }, g);
      el("text", { x: 0, y: y0 + 20, class: "station-aide", "text-anchor": "middle", texte: t("station." + s.id + ".aide") }, g);
    });
  }

  function dessinerSoleil() {
    const g = el("g", { class: "soleil", transform: `translate(${G.cx},${G.cy})` }, calques.soleil);
    el("circle", { r: G.rSoleil + 46, fill: "url(#halo-soleil)", class: "soleil-halo" }, g);
    el("circle", { r: G.rSoleil, class: "soleil-disque" }, g);
    el("text", { x: 0, y: -92, class: "soleil-titre", "text-anchor": "middle", texte: t("pilotage.titre") }, g);

    S.roles.forEach((role, i) => {
      const y = -50 + i * 52;
      const ligne = el("g", { class: "role", "data-role": role, transform: `translate(0,${y})` }, g);
      // Le médaillon est dans son propre groupe : quand K6 présente le rôle, il grossit (voir style.css).
      const medaillon = el("g", { class: "role-portrait" }, ligne);
      if (S.portraitsRoles && S.portraitsRoles[role]) portrait(medaillon, S.portraitsRoles[role], -98, 0, 22, "equipe");
      el("text", { x: -68, y: -1, class: "role-nom", texte: t("role." + role) }, ligne);
      if (S.equipe && S.equipe[role]) el("text", { x: -68, y: 15, class: "role-personne", texte: t("nom." + S.equipe[role]) }, ligne);
      el("g", { class: "jetons-role", "data-role": role }, ligne);
      dessinerJetons(role);
    });
  }

  // Les jetons Heure d'un rôle au pilotage : 4 par cycle, tous égaux (GDD 0.23) ; 5 au cycle 1 du jeu (GDD 0.40).
  // Un jeton parti laisse sa place vide (il est posé sur une station).
  const JETON = { x0: 47, pas: 23, r: 11 };
  function dessinerJetons(role) {
    const g = svg.querySelector(`.jetons-role[data-role="${role}"]`);
    if (!g) return;
    g.innerHTML = "";
    vu.pris[role].forEach((pris, j) => {
      badgeRole(g, role, JETON.x0 + j * JETON.pas, 0, JETON.r, "jeton-soleil" + (pris ? " utilise" : "")).dataset.index = j;
    });
  }

  // Prendre un jeton au pilotage : le plus à droite encore libre. Renvoie null s'il n'y en a plus.
  function prendreJeton(role) {
    const p = vu.pris[role];
    for (let j = p.length - 1; j >= 0; j--) {
      if (!p[j]) { p[j] = true; dessinerJetons(role); return { index: j }; }
    }
    return null;
  }
  function libererJetons() {
    S.roles.forEach((r) => { vu.pris[r] = vu.pris[r].map(() => false); dessinerJetons(r); });
  }
  function jetonsLibres(role) { return vu.pris[role].filter((x) => !x).length; }
  function etatJetons() {
    const o = {};
    S.roles.forEach((r) => (o[r] = { pris: vu.pris[r].slice() }));
    return o;
  }

  function portrait(parent, fichier, x, y, r, classe) {
    el("circle", { cx: x, cy: y, r: r + 3, class: "portrait-cadre " + (classe || "") }, parent);
    el("circle", { cx: x, cy: y, r, class: "portrait-fond" }, parent);
    el("image", {
      href: PORTRAITS + fichier, x: x - r, y: y - r, width: 2 * r, height: 2 * r,
      "clip-path": "url(#rond)", class: "pixel", preserveAspectRatio: "xMidYMid slice"
    }, parent);
  }

  // Le badge d'un rôle : une pastille avec sa lettre (CP, D, P). Plus lisible qu'un petit visage.
  function badgeRole(parent, role, x, y, r, classe) {
    const g = el("g", { class: "badge-role " + (classe || ""), "data-role": role, transform: `translate(${x},${y})` }, parent);
    el("circle", { r, class: "badge-role-fond" }, g);
    el("text", {
      x: 0, y: r * 0.36, class: "badge-role-lettre", "text-anchor": "middle",
      style: `font-size:${(r * (t("role." + role + ".court").length > 1 ? 0.85 : 1.1)).toFixed(1)}px`,
      texte: t("role." + role + ".court")
    }, g);
    return g;
  }

  function fleche(d, libelle, lx, ly, ancre, classe, parent) {
    const p = parent || calques.liens;
    el("path", { d, class: "fleche " + (classe || ""), "marker-end": `url(#${classe ? "pointe-equipe" : "pointe"})` }, p);
    if (libelle) el("text", { x: lx, y: ly, class: "fleche-libelle " + (classe || ""), "text-anchor": ancre || "middle", texte: libelle }, p);
  }

  function dessinerPlanetes() {
    // Nebulous Publishing, l'éditeur, en haut à gauche : il donne la mission, le brief
    // et le cadre, qui arrivent au Backlog. Les idées de l'équipe y arrivent aussi.
    const neb = el("g", { class: "planete planete-editeur", "data-planete": "nebulous", "data-partie": "vera" }, calques.planetes);
    const n = { x: 150, y: 112 };
    el("ellipse", { cx: n.x, cy: n.y, rx: 70, ry: 15, class: "planete-anneau", transform: `rotate(-14 ${n.x} ${n.y})` }, neb);
    el("circle", { cx: n.x, cy: n.y, r: 44, class: "planete-disque" }, neb);
    portrait(neb, S.personnages.vera, n.x, n.y, 28);
    el("text", { x: n.x + 66, y: n.y - 10, class: "planete-nom", "text-anchor": "start", texte: t("planete.nebulous") }, neb);
    el("text", { x: n.x + 66, y: n.y + 10, class: "planete-aide", "text-anchor": "start", texte: t("planete.nebulous.aide") }, neb);
    el("text", { x: n.x + 66, y: n.y + 30, class: "planete-personne", "text-anchor": "start", texte: t("nom.vera") }, neb);
    // Vera commande un jeu pour le Nebulous Festival : elle ne choisit ni le jeu ni ses fonctionnalités.
    // Les idées viennent de l'équipe (pas de flèche vers les Idées).
    // L'équipe choisit dans les Idées et range dans le Backlog.
    const zi = ZONES.idees, zb = ZONES.backlog;
    const lz = el("g", { class: "liens-zones" }, calques.liens);
    fleche(`M${zi.x + zi.l + 4},${zb.y + 86} H${zb.x - 6}`, "", 0, 0, "middle", "fleche-equipe", lz);
    t("fleche.choix").split(" / ").forEach((ligne, i) =>
      el("text", { x: (zi.x + zi.l + zb.x) / 2, y: zb.y + 56 + i * 15, class: "fleche-libelle fleche-equipe", "text-anchor": "middle", texte: ligne }, lz));
    // Les idées de gamers arrivent par le feedback trié.
    const ff = surOrbite(180);
    fleche(`M${ff.x - 36},${ff.y + 96} Q${ff.x - 120},${ZONES.cachees.y + 30} ${zi.x + zi.l + 4},${ZONES.cachees.y + 20}`, t("fleche.idees.gamers"), 150, ZONES.cachees.y - 6, "middle", "fleche-equipe", lz);

    // La communauté, en bas à gauche : reçoit les releases, renvoie le feedback.
    const com = el("g", { class: "planete planete-communaute", "data-planete": "communaute", "data-partie": "communaute" }, calques.planetes);
    const c = { x: 205, y: 905 };
    el("circle", { cx: c.x, cy: c.y, r: 58, class: "planete-disque" }, com);
    el("path", { d: "M-22,10 a22,22 0 0,1 44,0 M-11,-12 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0", class: "planete-icone", transform: `translate(${c.x},${c.y + 4})` }, com);
    el("text", { x: c.x, y: c.y + 88, class: "planete-nom", "text-anchor": "middle", texte: t("planete.communaute") }, com);
    const r = posStation("release"), f = posStation("feedback");
    const lc = el("g", { class: "liens-communaute", "data-partie": "communaute" }, calques.liens);
    fleche(`M${r.x - 64},${r.y + 22} Q${r.x - 170},${c.y + 10} ${c.x + 80},${c.y + 4}`, t("fleche.release"), 560, 935, "middle", "", lc);
    fleche(`M${c.x + 6},${c.y - 66} Q${c.x + 20},${f.y + 40} ${f.x - 58},${f.y + 26}`, t("fleche.retours"), 186, 780, "middle", "", lc);
  }

  function dessinerSatellites() {
    const places = {
      pix:  { x: 1205, y: 225, r: 36 },
      arty: { x: 1075, y: 132, r: 28 },     // au-dessus du Build, loin des pioches (cycle 5, GDD 0.73)
      scan: { x: 1205, y: 785, r: 36 }
    };
    S.agents.forEach((a) => {
      const p = places[a.id];
      const s = posStation(a.station);
      const verrou = a.verrouJusquAuCycle !== undefined;
      // Chaque agent est une partie du plateau, qu'on peut cacher (la démo, qui s'arrête au cycle 2, cache toujours ARTY).
      const partie = a.id;
      el("line", { x1: s.x, y1: s.y, x2: p.x, y2: p.y, class: "attache" + (verrou ? " verrou" : ""), "data-partie": partie }, calques.liens);

      const g = el("g", { class: "satellite" + (verrou ? " verrouille" : ""), "data-agent": a.id, "data-partie": partie }, calques.satellites);
      el("circle", { cx: p.x, cy: p.y, r: p.r + 12, class: "satellite-anneau" }, g);
      if (a.image) {
        portrait(g, a.image, p.x, p.y, p.r, "agent");
      } else {
        el("circle", { cx: p.x, cy: p.y, r: p.r, class: "satellite-vide" }, g);
        el("path", { d: "M-9,-2 V-8 a9,9 0 0,1 18,0 V-2 M-13,-2 H13 V14 H-13 Z", class: "cadenas", transform: `translate(${p.x},${p.y - 2})` }, g);
      }
      el("text", { x: p.x, y: p.y + p.r + 32, class: "satellite-nom", "text-anchor": "middle", texte: t("agent." + a.id) }, g);
      el("text", {
        x: p.x, y: p.y + p.r + 50, class: "satellite-role", "text-anchor": "middle",
        texte: verrou ? t("agent.verrou").replace("{n}", a.verrouJusquAuCycle) : t("agent." + a.id + ".role")
      }, g);
    });
    G.places = places;
  }

  // --- Les fonctions d'état (appelées par la vitrine, puis par le script) ----

  // Ce que le plateau montre en ce moment (pour que les animations partent du bon endroit).
  const vu = { station: null, posees: {}, files: {}, pris: {} };

  function illuminerStation(id) {
    vu.station = id;
    // Une station qui s'allume éteint les aiguillages : la décision est prise, le cycle avance.
    if (id) svg.querySelectorAll(".aiguillage-repere.actif").forEach((g) => g.classList.remove("actif"));
    svg.querySelectorAll(".station").forEach((g) => g.classList.toggle("active", g.dataset.station === id));
  }

  // n peut dépasser la taille de la file : elle déborde (elle tremble et rougit).
  // o.calme (le jeu) : une file n'est jamais « pleine » ; ce qui dépasse s'affiche en « +n », sans clignoter.
  function remplirFile(id, n, o = {}) {
    const g = svg.querySelector(`.file[data-file="${id}"]`);
    const avant = vu.files[id] || 0;
    vu.files[id] = n;
    const cases = g.querySelectorAll(".case-file");
    cases.forEach((c) => {
      const i = +c.dataset.index;
      c.classList.toggle("pleine", i < n);
      // Une case qui vient de se remplir « arrive » (petit rebond).
      c.classList.remove("arrive");
      if (i < n && i >= avant) {
        void c.getBoundingClientRect();
        c.classList.add("arrive");
      }
    });
    if (o.calme) {
      g.classList.remove("saturee", "deborde");
      let plus = g.querySelector(".file-plus");
      if (n > cases.length) {
        if (!plus) {
          const fond = g.querySelector(".file-fond").getBBox();
          plus = el("text", { x: fond.x + fond.width + 6, y: fond.y + fond.height / 2 + 5, class: "file-plus" }, g);
        }
        if (plus.textContent !== "+" + (n - cases.length)) {
          plus.textContent = "+" + (n - cases.length);
          plus.classList.remove("arrive");
          void plus.getBoundingClientRect();
          plus.classList.add("arrive");
        }
      } else if (plus) plus.remove();
      return;
    }
    g.classList.toggle("saturee", n >= cases.length);
    if (n > cases.length && n > avant) {
      g.classList.remove("deborde");
      void g.getBoundingClientRect();
      g.classList.add("deborde");
    }
  }

  // Le nom d'une file, à côté d'elle (le jeu : « Attend ses specs », « Attend sa vérification »), avec une bulle d'aide.
  function etiqueterFile(id, texte, aide) {
    const g = svg.querySelector(`.file[data-file="${id}"]`);
    if (!g) return;
    let e = g.querySelector(".etiquette-file-jeu");
    if (!e) {
      const fond = g.querySelector(".file-fond").getBBox();
      e = el("text", { x: fond.x + fond.width / 2, y: fond.y - 9, "text-anchor": "middle", class: "etiquette-file etiquette-file-jeu" }, g);
    }
    e.textContent = texte;
    let titre = g.querySelector("title");
    if (!titre) titre = el("title", {}, g);
    titre.textContent = aide || texte;
  }

  // La réserve d'un agent pour ce cycle (PIX : 5 efforts) : des cases sous son nom, pleines quand elles sont prises.
  // pris : les efforts déjà faits ou prévus ; ce qui dépasse la réserve attend le cycle suivant (« +n »).
  // secours (retour 125, PIX au Test) : une case à part, après un écart, pour corriger un bug de son code :
  // true, libre (vide) ; false, utilisée (pleine) ; undefined, cachée.
  function reserveAgent(id, pris, cap, aide, secours) {
    const g = svg.querySelector(`.satellite[data-agent="${id}"]`);
    const p = G.places && G.places[id];
    if (!g || !p) return;
    let r = g.querySelector(".reserve");
    if (r && +r.dataset.cap !== cap) { r.remove(); r = null; }
    if (!r) {
      r = el("g", { class: "reserve", "data-cap": cap }, g);
      const c = 13, ecart = 5, larg = cap * c + (cap - 1) * ecart;
      for (let i = 0; i < cap; i++) {
        el("rect", { x: p.x - larg / 2 + i * (c + ecart), y: p.y + p.r + 60, width: c, height: c, rx: 3, class: "reserve-case", "data-index": i }, r);
      }
      el("rect", { x: p.x + larg / 2 + 11, y: p.y + p.r + 60, width: c, height: c, rx: 3, class: "reserve-case reserve-secours" }, r);
      el("text", { x: p.x + larg / 2 + 8, y: p.y + p.r + 71, class: "reserve-plus", "data-x": p.x + larg / 2 + 8 }, r);
      el("title", {}, r);
    }
    const sec = r.querySelector(".reserve-secours");
    sec.style.display = secours === undefined ? "none" : "";
    sec.classList.toggle("prise", secours === false);
    const plus = r.querySelector(".reserve-plus");
    plus.setAttribute("x", +plus.dataset.x + (secours === undefined ? 0 : 19));
    const avant = +(r.dataset.pris || 0);
    r.dataset.pris = pris;
    // Seulement les cases du cycle (la case de secours n'a pas d'index : sans ce filtre, elle était vidée aussitôt).
    // Au Test (secours défini), une case du cycle restée vide ne sert plus : PIX ne code plus. Elle s'efface,
    // pour que la seule case libre qu'on voie soit celle du secours.
    r.querySelectorAll(".reserve-case[data-index]").forEach((c) => {
      const i = +c.dataset.index;
      c.classList.toggle("prise", i < pris);
      c.classList.toggle("perdue", secours !== undefined && i >= pris);
      c.classList.remove("arrive");
      if (i < pris && i >= avant) { void c.getBoundingClientRect(); c.classList.add("arrive"); }
    });
    r.querySelector(".reserve-plus").textContent = pris > cap ? "+" + (pris - cap) : "";
    r.querySelector("title").textContent = aide || "";
  }

  // L'état de départ (vitrine) : n jetons de ce rôle sont déjà partis, en partant de la droite.
  // Le nombre de jetons Heure de chaque rôle ce cycle (GDD 0.40 : 5 au cycle 1, 4 ensuite).
  function nombreJetons(n) {
    S.roles.forEach((r) => {
      if (vu.pris[r].length === n) return;
      vu.pris[r] = Array(n).fill(false);
      dessinerJetons(r);
    });
  }

  function utiliserHeures(role, n) {
    vu.pris[role] = vu.pris[role].map((x, j) => j >= vu.pris[role].length - n);
    dessinerJetons(role);
  }

  // Où se trouve un jeton Heure au pilotage (index 0 à 2, de gauche à droite).
  function posJetonSoleil(role, index) {
    return { x: G.cx + JETON.x0 + index * JETON.pas, y: G.cy - 50 + S.roles.indexOf(role) * 52 };
  }

  // Où se pose le i-ème jeton Heure sur une station : comme une petite lune sur le bord de la planète.
  // En haut, l'étiquette est au-dessus de la planète : les jetons vont sur sa droite.
  // Sur Build, ils vont à gauche, pour ne pas croiser le lien de PIX.
  // Sur Build, ils descendent (pas négatif) pour ne pas cacher le nom de la station.
  const DEPART_JETONS = { build: 200 }, PAS_JETONS = { build: -36 };
  function posHeurePosee(stationId, i) {
    const p = surOrbite(station(stationId).angle);
    const depart = DEPART_JETONS[stationId] !== undefined ? DEPART_JETONS[stationId] : p.y < G.cy ? -30 : -130;
    const pas = PAS_JETONS[stationId] !== undefined ? PAS_JETONS[stationId] : 34;
    const a = ((depart + i * pas * 0.85) * Math.PI) / 180;
    const r = G.rStation + 4;
    return { x: p.x + r * Math.cos(a), y: p.y + r * Math.sin(a) };
  }

  // Les jetons Heure posés sur une station. roles : la liste des propriétaires,
  // par exemple ["chef", "designer"] (un jeton par heure), avec la lettre de chacun.
  // Un jeton posé vaut { role, depuis } (depuis : sa place au pilotage) ; un simple nom de rôle suffit aussi.
  function poserHeures(stationId, roles) {
    const liste = (roles || []).map((x) => (typeof x === "string" ? { role: x, depuis: null } : Object.assign({}, x)));
    vu.posees[stationId] = liste;
    calques.jetons.querySelectorAll(`[data-station="${stationId}"]`).forEach((e) => e.remove());
    if (!liste.length) return;
    const g = el("g", { class: "jetons-poses", "data-station": stationId }, calques.jetons);
    liste.forEach((j, i) => {
      const p = posHeurePosee(stationId, i);
      badgeRole(g, j.role, p.x, p.y, 14, "heure-posee").dataset.index = i;
    });
  }
  function elementHeurePosee(stationId, i) {
    return calques.jetons.querySelector(`.jetons-poses[data-station="${stationId}"] .heure-posee[data-index="${i}"]`);
  }

  function activerAgent(id, actif) {
    const g = svg.querySelector(`.satellite[data-agent="${id}"]`);
    if (g) g.classList.toggle("actif", actif);
  }

  function afficherBulle(id, visible, cleTexte) {
    calques.bulles.querySelectorAll(`[data-agent="${id}"]`).forEach((e) => e.remove());
    if (!visible) return;
    const p = G.places[id];
    const texte = t(cleTexte || "agent." + id + ".bulle");
    const l = Math.round(texte.length * 8.8) + 40, h = 50;
    // Au-dessus de PIX, sous les étiquettes de SCAN : la bulle ne cache ni les files ni les pioches.
    const dessous = id === "scan";
    const x = Math.min(1372 - l, Math.max(p.x - l / 2, 880));
    const y = dessous ? p.y + p.r + 66 : p.y - p.r - 30 - h;
    const tx = Math.max(x + 24, Math.min(x + l - 24, p.x));
    const g = el("g", { class: "bulle", "data-agent": id }, calques.bulles);
    const queue = dessous
      ? `M${x + 12},${y} H${tx - 10} L${tx},${y - 16} L${tx + 10},${y} H${x + l - 12}`
      : `M${x + 12},${y} H${x + l - 12}`;
    const basQ = dessous ? `H${x + 12}` : `H${tx + 10} L${tx},${y + h + 16} L${tx - 10},${y + h} H${x + 12}`;
    el("path", {
      d: `${queue} Q${x + l},${y} ${x + l},${y + 12} V${y + h - 12} Q${x + l},${y + h} ${x + l - 12},${y + h}
          ${basQ} Q${x},${y + h} ${x},${y + h - 12} V${y + 12} Q${x},${y} ${x + 12},${y} Z`,
      class: "bulle-fond"
    }, g);
    el("text", { x: x + l / 2, y: y + 31, class: "bulle-texte", "text-anchor": "middle", texte: texte }, g);
  }

  // --- Les trois zones des fonctionnalités -----------------------------------
  // Idées (pas encore choisies) → Backlog (choisies, par priorité) → couloir du cycle (autour du soleil).

  const ZONES = {
    idees: { x: -332, y: 232, l: 292, h: 470 },
    cachees: { y: 622 },
    backlog: { x: 48, y: 232, l: 176, places: 5 }
  };
  const TUILE = { l: 133, h: 40, pas: 46 };

  function dessinerZones() {
    const zi = ZONES.idees, zb = ZONES.backlog;
    // Les Idées sont dans leur propre groupe : on peut les cacher et ne garder que le Backlog.
    const g = el("g", { class: "zone-idees" }, calques.zones);
    el("rect", { x: zi.x, y: zi.y, width: zi.l, height: zi.h, rx: 16, class: "zone-fond idees" }, g);
    el("text", { x: zi.x + 14, y: zi.y + 26, class: "zone-titre", texte: t("zone.idees.titre") }, g);
    el("text", { x: zi.x + 14, y: zi.y + 44, class: "zone-aide", texte: t("zone.idees.aide") }, g);
    // La légende du talon ambre : une idée de gamer, venue du feedback.
    el("rect", { x: zi.x + 14, y: zi.y + 52, width: 10, height: 13, rx: 3, class: "tuile-talon gamer" }, g);
    el("text", { x: zi.x + 30, y: zi.y + 62, class: "zone-aide", texte: t("zone.legende.gamer") }, g);
    // La pile des idées de gamers, encore cachées.
    const p = el("g", { class: "pile-cachees", transform: `translate(${zi.x + 40},${ZONES.cachees.y + 22})` }, g);
    [4, 2, 0].forEach((d) => el("rect", { x: -24 + d, y: -30 + d, width: 48, height: 64, rx: 6, class: "dos-idee" }, p));
    el("path", { d: "M-11,-10 H11 Q15,-10 15,-6 V4 Q15,8 11,8 H-2 L-8,14 V8 H-11 Q-15,8 -15,4 V-6 Q-15,-10 -11,-10 Z", class: "dos-idee-icone" }, p);
    el("text", { x: 38, y: -8, class: "zone-titre petit", texte: t("zone.cachees") }, p);
    el("text", { x: 38, y: 12, class: "zone-aide compte-cachees", texte: "" }, p);
    // GDD 0.86 : le panier, les idées que l'équipe a mises de côté pour Star Squadron 2. Il apparaît au cycle 3.
    const pa = el("g", { class: "pile-panier", transform: `translate(${zi.x + 40},${ZONES.cachees.y - 58})`, style: "display:none" }, g);
    el("path", { d: "M-12,-16 Q0,-34 12,-16", class: "panier-anse" }, pa);
    el("path", { d: "M-24,-16 H24 L18,22 H-18 Z", class: "panier-corps" }, pa);
    [-10, 0, 10].forEach((x) => el("path", { d: `M${x},-12 L${x * 0.75},18`, class: "panier-tresse" }, pa));
    el("text", { x: 38, y: -8, class: "zone-titre petit", texte: t("zone.panier") }, pa);
    el("text", { x: 38, y: 12, class: "zone-aide compte-panier", texte: "" }, pa);

    const hb = 46 + zb.places * TUILE.pas;
    const gb = calques.zones;
    const pb = posStation("backlog"), r = G.rStation;
    const haut = { x: pb.x + r * Math.cos((232 * Math.PI) / 180), y: pb.y + r * Math.sin((232 * Math.PI) / 180) };
    const bas = { x: pb.x + r * Math.cos((136 * Math.PI) / 180), y: pb.y + r * Math.sin((136 * Math.PI) / 180) };
    const coin1 = { x: zb.x + zb.l, y: zb.y + 8 }, coin2 = { x: zb.x + zb.l, y: zb.y + hb - 90 };
    el("path", { d: `M${haut.x},${haut.y} L${coin1.x},${coin1.y} L${coin2.x},${coin2.y} L${bas.x},${bas.y} Z`, class: "zoom-cone" }, gb);
    el("path", { d: `M${haut.x},${haut.y} L${coin1.x},${coin1.y} M${bas.x},${bas.y} L${coin2.x},${coin2.y}`, class: "zoom-trait" }, gb);
    el("rect", { x: zb.x, y: zb.y, width: zb.l, height: hb, rx: 14, class: "zone-fond backlog" }, gb);
    el("text", { x: zb.x + 12, y: zb.y + 24, class: "zone-titre", texte: t("zone.backlog.titre") }, gb);
    el("text", { x: zb.x + 12, y: zb.y + 40, class: "zone-aide", texte: t("zone.backlog.aide") }, gb);
    for (let i = 0; i < zb.places; i++) {
      const y = zb.y + 50 + i * TUILE.pas;
      el("rect", { x: zb.x + 26, y, width: zb.l - 34, height: TUILE.h, rx: 8, class: "place-vide" }, gb);
      el("text", { x: zb.x + 14, y: y + 25, class: "place-rang", "text-anchor": "middle", texte: String(i + 1) }, gb);
    }
  }

  // La définition d'une fonctionnalité. Un ticket correctif (« F06-c », GDD 0.21) reprend sa fonctionnalité :
  // 1 effort, pas d'étoile de plus (elle est déjà live).
  function def(f) {
    const base = S.fonctionnalites[idBase(f)];
    // Les visuels d'ARTY (« F02-v », GDD 0.73) : ils habillent une fonctionnalité en ligne.
    if (estVisuel(f)) return Object.assign({}, base, { efforts: 1, etoiles: S.regles.arty.etoiles, visuel: true, resp: "designer", ideeGamer: false });
    if (!estCorrectif(f)) return base;
    // Une finition (« F07-p », GDD 0.74) : 1 effort aussi, mais la fonctionnalité attire des gamers de plus.
    if (estPeaufine(f)) return Object.assign({}, base, { efforts: 1, etoiles: etoilesFinition(idBase(f)), peaufine: true, ideeGamer: false });
    return Object.assign({}, base, { efforts: 1, etoiles: 0, correctif: true, ideeGamer: false });
  }
  // GDD 0.93 : chaque finition a sa valeur (un nombre seul : la même pour toutes).
  function etoilesFinition(f) {
    const e = S.regles.peaufiner.etoiles;
    return typeof e === "number" ? e : e[f] || 0;
  }
  // Un correctif : « F06-c », puis « F06-c2 » si la même fonctionnalité en a un deuxième (moteur de règles).
  function estCorrectif(f) { return /-(c\d*|p)$/.test(f); }
  function estPeaufine(f) { return /-p$/.test(f); }
  function estVisuel(f) { return /-v$/.test(f); }
  function idBase(f) { return f.replace(/-(c\d*|p|v)$/, ""); }
  function nomF(f) {
    if (estVisuel(f)) return t("ticket.visuel." + idBase(f));
    // Une finition a son propre nom (GDD 0.74) ; « Peaufiner … » reste pour les parties commencées avant.
    const finition = "ticket.finition." + idBase(f);
    if (estPeaufine(f) && t(finition) !== finition) return t(finition);
    if (estPeaufine(f)) return t("ticket.peaufiner.nom").replace("{nom}", t("f." + idBase(f)));
    return estCorrectif(f) ? t("ticket.correctif.nom").replace("{nom}", t("f." + idBase(f))) : t("f." + f);
  }

  // Une tuile : une fonctionnalité pas encore lancée (dans les Idées ou le Backlog).
  function tuile(parent, f, x, y, l, classe) {
    const d = def(f);
    const g = el("g", { class: "tuile " + classe + (d.ideeGamer ? " idee-gamer" : "") + (d.correctif ? " correctif" : d.peaufine ? " peaufine" : d.visuel ? " visuel" : ""), "data-f": f, transform: `translate(${x},${y})`, tabindex: 0, role: "button" }, parent);
    el("rect", { x: 0, y: 0, width: l, height: TUILE.h, rx: 8, class: "tuile-fond" }, g);
    el("path", { d: `M8,0 H32 V${TUILE.h} H8 Q0,${TUILE.h} 0,${TUILE.h - 8} V8 Q0,0 8,0 Z`, class: "tuile-talon" + (d.ideeGamer ? " gamer" : "") + (d.correctif ? " correctif" : d.peaufine ? " peaufine" : d.visuel ? " visuel" : "") }, g);
    // La bordure par-dessus le talon : le talon coloré ne mord plus sur elle (comme le contour des tickets).
    el("rect", { x: 0, y: 0, width: l, height: TUILE.h, rx: 8, class: "tuile-contour" }, g);
    el("text", { x: 16, y: 17, class: "tuile-id", "text-anchor": "middle", texte: idBase(f) }, g);
    el("text", { x: 16, y: 32, class: "tuile-lettre", "text-anchor": "middle", texte: t("role." + d.resp + ".court") }, g);
    el("text", { x: 39, y: 17, class: "tuile-nom", texte: abreger(nomF(f), l > 150 ? 17 : 15) }, g);
    if (d.etoiles) valeurGamers(g, 44, 29, d.etoiles, 0.9, "ticket-valeur");
    for (let i = 0; i < d.efforts; i++) {
      el("rect", { x: l - 12 - (d.efforts - i) * 15, y: 25, width: 12, height: 6, rx: 3, class: "case-effort" }, g);
    }
    return g;
  }

  // idees : les fonctionnalités visibles pas encore choisies ; cachees : combien d'idées de gamers restent cachées.
  function poserIdees(idees, cachees, nouvelle) {
    calques.idees.querySelectorAll(".tuile-idee").forEach((e) => e.remove());
    const zi = ZONES.idees;
    idees.forEach((f, i) => {
      const x = zi.x + 9 + (i % 2) * (TUILE.l + 8), y = zi.y + 74 + Math.floor(i / 2) * TUILE.pas;
      const g = tuile(calques.idees, f, x, y, TUILE.l, "tuile-idee");
      if (f === nouvelle) g.classList.add("nouvelle");
    });
    const c = svg.querySelector(".compte-cachees");
    if (c) c.textContent = t("zone.cachees.compte").replace("{n}", cachees);
  }

  // GDD 0.86 : n cartes au panier ; visible : le panier existe (dès le cycle 3, ou s'il n'est pas vide).
  function poserPanier(n, visible) {
    const p = svg.querySelector(".pile-panier");
    if (!p) return;
    p.style.display = visible || n ? "" : "none";
    p.classList.toggle("vide", !n);
    p.querySelector(".compte-panier").textContent = t("zone.panier.compte").replace("{n}", n);
  }

  function poserBacklog(liste) {
    calques.idees.querySelectorAll(".tuile-backlog").forEach((e) => e.remove());
    const zb = ZONES.backlog;
    liste.slice(0, zb.places).forEach((f, i) => tuile(calques.idees, f, zb.x + 26, zb.y + 50 + i * TUILE.pas, zb.l - 34, "tuile-backlog"));
  }

  // Le couloir du cycle : chaque station a sa place sur un anneau entre l'orbite et le soleil.
  const COULOIR = { rx: 255, ry: 205 };
  // Où se rangent les tickets d'une même station (décalages [x, y] par rang) : du côté où il y a
  // de la place, jamais vers la planète ni vers le soleil. Sur les côtés, on empile vers le haut ou
  // vers le bas (60 d'écart : les petites cartes Qualité sous un ticket ne touchent pas le suivant) ;
  // en haut et en bas de l'orbite (Prompt, Release), on aligne à gauche et à droite.
  // La deuxième rangée de Prompt passe sous la première (sans toucher le soleil), celle de Release au-dessus.
  const RANGS = {
    bas: [[0, 0], [0, 60], [0, 120], [0, -60], [0, 180]],
    haut: [[0, 0], [0, -60], [0, -120], [0, 60], [0, -180]],
    enHaut: [[0, 0], [-142, 0], [142, 0], [-75, 58], [75, 58]],
    enBas: [[0, 0], [-142, 0], [142, 0], [-75, -58], [75, -58]]
  };
  function rangsStation(stationId) {
    const a = station(stationId).angle;
    const s = Math.sin((a * Math.PI) / 180), c = Math.cos((a * Math.PI) / 180);
    if (Math.abs(c) < 0.3) return s < 0 ? RANGS.enHaut : RANGS.enBas;  // en haut ou en bas de l'orbite
    return s < 0 ? RANGS.bas : RANGS.haut;              // la planète est au-dessus : on descend, et inversement
  }
  // Le jeu : dès que le Build et le Test ont plus de tickets que de places entre eux (des tickets reportés d'un cycle à
  // l'autre, cycle 3), leurs rangées se resserrent pour que les tickets ne se recouvrent pas. n : les tickets des deux.
  // La pile déborde aussi un peu au-dessus du Build et au-dessous du Test (50 au plus), où il y a de la place.
  let pasSerre = null, marge = 0;
  function serrerCouloir(n) {
    const y = (st) => COULOIR.ry * Math.sin((station(st).angle * Math.PI) / 180);
    const entre = y("test") - y("build");
    marge = Math.max(0, Math.min(50, (60 * (n - 1) - entre) / 2));
    pasSerre = n > 5 ? (entre + 2 * marge) / (n - 1) : null;
  }
  function decalageCouloir(stationId, index) {
    if (pasSerre && stationId === "build") return { x: 0, y: pasSerre * index - marge };
    if (pasSerre && stationId === "test") return { x: 0, y: marge - pasSerre * index };
    const r = rangsStation(stationId);
    const d = r[index] || [0, 60 * index];
    return { x: d[0], y: d[1] };
  }
  function placeCouloir(stationId, index) {
    const a = (station(stationId).angle * Math.PI) / 180, d = decalageCouloir(stationId, index);
    return { x: G.cx + COULOIR.rx * Math.cos(a) + d.x, y: G.cy + COULOIR.ry * Math.sin(a) + d.y };
  }

  // Une carte Fonctionnalité = un ticket qui voyage sur l'orbite.
  // À gauche le talon (son numéro), puis son nom, sa valeur (les étoiles)
  // et sa barre d'effort (le travail à faire : une case = un effort).
  const TICKET = { g: -92, d: 92, h: 30, talon: -50 };
  const EFFORT = { largeur: 26, ecart: 4, compact: 15 };
  const tickets = {};

  // Dans le couloir, le ticket est compact : numéro, lettre du responsable, nom court, barre d'effort.
  // Au survol, la loupe montre le ticket complet (avec les étoiles).
  const COMPACT = { l: 132, h: 36, talon: 30 };
  function poserTicket(v, index) {
    tickets[v.f] = { v, index };
    const def = Plateau.def(v.f);
    const p = placeCouloir(v.station, index);
    const g = el("g", {
      class: "ticket compact" + (vu.choisi === v.f ? " choisi" : ""), "data-f": v.f,
      transform: `translate(${p.x},${p.y})`, tabindex: 0, role: "button"
    }, calques.tickets);
    const L = -COMPACT.l / 2, R = COMPACT.l / 2, H = COMPACT.h / 2, T = L + COMPACT.talon;
    el("rect", { x: L, y: -H, width: COMPACT.l, height: COMPACT.h, rx: 8, class: "ticket-fond" }, g);
    el("path", { d: `M${L + 8},${-H} H${T} V${H} H${L + 8} Q${L},${H} ${L},${H - 8} V${-H + 8} Q${L},${-H} ${L + 8},${-H} Z`, class: "ticket-talon" + (def.ideeGamer ? " gamer" : "") + (def.correctif ? " correctif" : def.peaufine ? " peaufine" : def.visuel ? " visuel" : "") }, g);
    el("rect", { x: L, y: -H, width: COMPACT.l, height: COMPACT.h, rx: 8, class: "ticket-contour" }, g);
    el("text", { x: (L + T) / 2, y: -2, class: "ticket-id compact", "text-anchor": "middle", texte: idBase(v.f) }, g);
    el("text", { x: (L + T) / 2, y: 13, class: "tuile-lettre", "text-anchor": "middle", texte: t("role." + def.resp + ".court") }, g);
    const x0 = T + 7;
    el("text", { x: x0, y: -3, class: "ticket-nom compact", texte: abreger(nomF(v.f), 14) }, g);
    const lc = EFFORT.compact, ecart = 3;
    for (let i = 0; i < def.efforts; i++) {
      const qui = (v.efforts || [])[i];
      el("rect", {
        x: x0 + i * (lc + ecart), y: 5, width: lc, height: 7, rx: 3.5,
        class: "case-effort" + (qui ? " faite par-" + (qui === "pix" || qui === "arty" ? "agent" : "humain") : ""), "data-index": i
      }, g);
    }
    poserCartesTest(g, v, x0, lc, ecart, H, true, R);
    poserAttente(g, v, R, H);
    poserHeuresTicket(g, v);
    return g;
  }

  // Les heures réservées par le responsable pour coder le ticket (le jeu, au Planning et au Build) :
  // une rangée de jetons sous le ticket. v.heures : [{ role, manque }] ; un jeton « manque » est une case vide
  // (l'heure n'est pas disponible ce cycle).
  const HEURE_TICKET = { x0: -COMPACT.l / 2 + 9, pas: 17, y: COMPACT.h / 2 + 10, r: 7.5 };
  function poserHeuresTicket(g, v) {
    if (!v.heures || !v.heures.length) return;
    const r = el("g", { class: "heures-ticket" }, g);
    v.heures.forEach((h, i) => {
      badgeRole(r, h.role, HEURE_TICKET.x0 + i * HEURE_TICKET.pas, HEURE_TICKET.y, HEURE_TICKET.r,
        "heure-reservee" + (h.manque ? " manque" : "")).dataset.index = i;
    });
    el("title", { texte: t("ticket.heures.aide") }, r);
  }
  // Où se pose le i-ème jeton réservé d'un ticket (coordonnées du plateau).
  function posHeureTicket(f, i) {
    const memo = tickets[f];
    if (!memo) return null;
    const p = placeCouloir(memo.v.station, memo.index);
    return { x: p.x + HEURE_TICKET.x0 + i * HEURE_TICKET.pas, y: p.y + HEURE_TICKET.y };
  }

  // Ce qu'attend un ticket : PIX (un prompt, puis des tokens), son responsable (2 heures par effort,
  // badge à sa lettre), ou une vérification au Test (la loupe). Rien : il peut avancer.
  function attente(v) {
    const d = def(v.f);
    const faits = (v.efforts || []).filter(Boolean).length;
    if (v.enCorrection) return "corr";
    if ((v.station === "prompt" || v.station === "build") && faits < d.efforts && v.par) return v.par === "pix" || v.par === "arty" ? v.par : "humain";
    if (v.station === "test" && ((v.cartesTest || []).some((c) => !c.revelee) || (v.carteFun && !v.carteFun.revelee))) return "verif";
    return null;
  }
  function poserAttente(g, v, R, H) {
    const a = attente(v);
    if (!a) return;
    const d = def(v.f);
    // « arty » : un prompt, puis l'équipe regarde son premier jet (le badge est à la lettre du designer).
    const b = el("g", { class: "attente attente-" + (a === "arty" ? "humain" : a), transform: `translate(${R - 6},${-H - 3})` }, g);
    el("circle", { r: 11, class: "attente-fond" }, b);
    if (a === "pix") el("text", { x: 0, y: 3.5, class: "attente-texte code", "text-anchor": "middle", texte: "</>" }, b);
    else if (a === "humain" || a === "arty" || a === "corr") el("text", { x: 0, y: 4, class: "attente-texte", "text-anchor": "middle", texte: t("role." + d.resp + ".court") }, b);
    else el("path", { d: ICONES.test, class: "attente-icone", transform: "scale(0.42)" }, b);
    el("title", { texte: t("ticket.attend." + a) }, b);
  }

  // La loupe : le ticket complet, dessiné par-dessus le ticket compact survolé.
  function montrerLoupe(f) {
    calques.loupe.innerHTML = "";
    const memo = tickets[f];
    if (!memo) return;
    const p = placeCouloir(memo.v.station, memo.index);
    const g = el("g", { class: "loupe" + (vu.choisi === f ? " choisi" : ""), transform: `translate(${p.x},${p.y - 4})` }, calques.loupe);
    dessinerTicketComplet(g, memo.v);
  }
  function cacherLoupe() { calques.loupe.innerHTML = ""; }

  function dessinerTicketComplet(g, v) {
    const def = Plateau.def(v.f);
    g.classList.add("ticket");
    const { g: L, d: R, h: H, talon: T } = TICKET;

    // La forme du ticket, avec deux encoches à la ligne de découpe.
    const forme = `M${L + 8},${-H} H${T - 6} A6,6 0 0,0 ${T + 6},${-H} H${R - 8} Q${R},${-H} ${R},${-H + 8}
      V${H - 8} Q${R},${H} ${R - 8},${H} H${T + 6} A6,6 0 0,0 ${T - 6},${H} H${L + 8} Q${L},${H} ${L},${H - 8}
      V${-H + 8} Q${L},${-H} ${L + 8},${-H} Z`;
    el("path", { d: forme, class: "ticket-fond" }, g);
    el("path", {
      d: `M${L + 8},${-H} H${T - 6} A6,6 0 0,0 ${T},${-H + 6} V${H - 6} A6,6 0 0,0 ${T - 6},${H} H${L + 8}
        Q${L},${H} ${L},${H - 8} V${-H + 8} Q${L},${-H} ${L + 8},${-H} Z`,
      class: "ticket-talon" + (def.ideeGamer ? " gamer" : "") + (def.correctif ? " correctif" : def.peaufine ? " peaufine" : def.visuel ? " visuel" : "")
    }, g);
    el("line", { x1: T, y1: -H + 8, x2: T, y2: H - 8, class: "ticket-decoupe" }, g);
    el("path", { d: forme, class: "ticket-contour" }, g);
    el("text", { x: (L + T) / 2, y: -9, class: "ticket-id", "text-anchor": "middle", texte: idBase(v.f) }, g);
    // La lettre du responsable : c'est lui qui la produit et la corrige.
    if (def.resp) badgeRole(g, def.resp, (L + T) / 2, 12, 11, "ticket");

    const x0 = T + 9;
    el("text", { x: x0, y: -11, class: "ticket-nom", texte: abreger(nomF(v.f), 17) }, g);
    // Un visuel retouché par le designer vaut plus que le premier jet (GDD 0.75), le deuxième choix aussi (GDD 1.4).
    const etoiles = v.retouche ? S.regles.arty.retouche.etoiles : v.deuxieme ? S.regles.arty.deuxieme.etoiles : def.etoiles - (v.rate ? 1 : 0);
    if (etoiles) valeurGamers(g, x0 + 6, 5, etoiles, 1.05, "ticket-valeur");
    const faits = (v.efforts || []).filter(Boolean).length;
    el("text", {
      x: R - 9, y: 10, class: "ticket-effort", "text-anchor": "end",
      texte: t("ticket.effort").replace("{n}", faits).replace("{total}", def.efforts)
    }, g);

    // La barre d'effort : une case de taille fixe par effort (1 effort = 1 heure ou 1 token).
    // Faite par l'équipe : ambre, comme les heures. Faite par PIX : cyan, comme les tokens.
    const lc = EFFORT.largeur, ecart = EFFORT.ecart;
    for (let i = 0; i < def.efforts; i++) {
      const qui = (v.efforts || [])[i];
      el("rect", {
        x: x0 + i * (lc + ecart), y: 15, width: lc, height: 8, rx: 4,
        class: "case-effort" + (qui ? " faite par-" + (qui === "pix" || qui === "arty" ? "agent" : "humain") : ""), "data-index": i
      }, g);
    }

    poserCartesTest(g, v, x0, lc, ecart, H, false, R);
    return g;
  }

  // L'effort sous lequel se trouve la k-ième carte Qualité d'un ticket : une carte du paquet PIX va sous
  // un effort de PIX, une carte du paquet Humain sous un effort humain (GDD 0.34), dans l'ordre.
  function indexEffortCarte(v, k) {
    const cartes = v.cartesTest || [];
    // Le jeu (moteur de règles) dit lui-même sous quel effort est chaque carte.
    if (cartes[k] && cartes[k].effort !== undefined) return cartes[k].effort;
    const humaine =(c) => { const d = c && S.cartes.test.find((x) => x.id === c.id); return !!d && d.paquet === "humain"; };
    const genre = humaine(cartes[k]) ? "humain" : "pix";
    const rang = cartes.slice(0, k).filter((c) => humaine(c) === (genre === "humain")).length;
    const efforts = (v.efforts || []).map((q, i) => (q === genre ? i : -1)).filter((i) => i >= 0);
    return efforts[rang] !== undefined ? efforts[rang] : k;
  }

  // Les cartes Qualité, cachées sous les efforts (de PIX ou des humains).
  // compact : sur un ticket du couloir, les cartes sont plus petites et à cheval sur le bord du bas,
  // pour ne pas déborder sur le ticket voisin.
  function poserCartesTest(g, v, x0, lc, ecart, H, compact, R) {
    // Une carte Qualité vaut { id, revelee } : son type vient du paquet du scénario.
    (v.cartesTest || []).forEach((carte, k) => {
      const i = indexEffortCarte(v, k);
      const def = S.cartes.test.find((c) => c.id === carte.id);
      const etat = carte.revelee && def ? def.type : "cachee";
      const c = el("g", {
        class: "carte-test " + etat + (def && def.paquet === "humain" ? " humain" : "") + (etat === "cachee" ? " cliquable" : "") + (carte.arrivant ? " arrivant" : "") + (etat === "cachee" && carte.testee ? " sans-bug" : ""),
        "data-carte": carte.id || "", "data-f": v.f,
        transform: compact
          ? `translate(${x0 + i * (lc + ecart) + lc / 2},${H + 4}) scale(0.75)`
          : `translate(${x0 + i * (lc + ecart) + lc / 2},${H + 14})`
      }, g);
      miniCarteTest(c, etat);
      // L'infobulle dit ce qu'est cette petite carte (et ce qu'on peut en faire).
      el("title", { texte: t("carte.test.aide." + etat) }, c);
    });
    // La carte Fun (GDD 0.35) : une seule, sous la fonctionnalité entière, à droite du ticket.
    const fun = v.carteFun;
    if (fun) {
      const def = S.cartes.test.find((c) => c.id === fun.id);
      const etat = fun.revelee && def ? def.type : "cachee";
      const c = el("g", {
        class: "carte-test paquet-fun " + etat + (etat === "cachee" ? " cliquable" : "") + (fun.arrivant ? " arrivant" : ""),
        "data-carte": fun.id, "data-f": v.f,
        transform: compact ? `translate(${R - 10},${H + 4}) scale(0.75)` : `translate(${R - 14},${H + 14})`
      }, g);
      miniCarteTest(c, etat);
      el("title", { texte: t("carte.fun.aide." + etat) }, c);
    }
  }

  // Une petite carte Qualité ou Fun : « ? » cachée, « ✓ » OK, « ♥ » Fun, « ! » Bug ou Pas fun.
  // (Plus d'étoile ici, GDD 0.45 : l'étoile est réservée à la note des gamers.)
  function miniCarteTest(c, etat) {
    el("rect", { x: -8, y: -10, width: 16, height: 21, rx: 3, class: "carte-test-fond" }, c);
    const lettre = etat === "cachee" ? t("carte.test.cachee") : etat === "ok" ? "✓" : etat === "fun" ? "♥" : "!";
    el("text", { x: 0, y: 4.5, class: "carte-test-texte", "text-anchor": "middle", texte: lettre }, c);
  }

  // Les trois vérifications du Test (GDD 0.21), près de la station : qui, ce que ça coûte, ce que ça trouve.
  // Le Test pose deux questions (GDD 0.31) : ça marche ? (SCAN ou code review, effort par effort) ; c'est fun ? (test de la version).
  // actif : la vérification en cours ("scan", "review", "version"), null pour aucune, false pour cacher le panneau.
  function montrerVerifications(actif) {
    calques.panneaux.querySelectorAll(".verifs").forEach((e) => e.remove());
    if (actif === false) return;
    const l = 250, h = 32 + 3 * 26;
    const g = el("g", { class: "verifs", transform: "translate(724,648)" }, calques.panneaux);
    el("rect", { x: 0, y: 0, width: l, height: h, rx: 12, class: "verifs-fond" }, g);
    el("text", { x: 12, y: 20, class: "verifs-titre", texte: t("verif.titre") }, g);
    [["scan", null], ["review", "programmeur"], ["version", "designer"]].forEach(([id, role], i) => {
      const y = 28 + i * 26;
      const r = el("g", { class: "verif" + (actif === id ? " active" : ""), "data-verif": id, transform: `translate(0,${y})` }, g);
      el("rect", { x: 6, y: 0, width: l - 12, height: 23, rx: 7, class: "verif-fond" }, r);
      if (role) badgeRole(r, role, 20, 11.5, 8.5, "verif-badge");
      else {
        el("circle", { cx: 20, cy: 11.5, r: 8.5, class: "verif-agent" }, r);
        el("text", { x: 20, y: 15, class: "verif-agent-texte", "text-anchor": "middle", texte: "S" }, r);
      }
      el("text", { x: 36, y: 16, class: "verif-texte", texte: t("verif." + id) }, r);
    });
    // Le panneau s'élargit si un texte est plus long que prévu (selon la langue).
    let large = l;
    g.querySelectorAll(".verif-texte").forEach((e) => { large = Math.max(large, 36 + e.getComputedTextLength() + 14); });
    if (large > l) {
      g.querySelector(".verifs-fond").setAttribute("width", large);
      g.querySelectorAll(".verif-fond").forEach((e) => e.setAttribute("width", large - 12));
    }
  }

  // La flèche rouge de la petite boucle : le ticket recule (du Test au Build), entre le couloir et l'orbite.
  function flecheRetour(de, vers) {
    const a1 = station(de).angle - 8, a2 = station(vers).angle + 8, pts = [];
    for (let k = 0; k <= 24; k++) {
      const a = ((a1 + (a2 - a1) * (k / 24)) * Math.PI) / 180;
      pts.push(`${(G.cx + (COULOIR.rx + 85) * Math.cos(a)).toFixed(1)},${(G.cy + (COULOIR.ry + 70) * Math.sin(a)).toFixed(1)}`);
    }
    return el("path", { d: "M" + pts.join(" L"), class: "fleche-retour", "marker-end": "url(#pointe-retour)" }, calques.panneaux);
  }

  // La fonctionnalité choisie (clic sur son ticket) : le banc d'essai, puis le joueur, agissent sur elle.
  function choisir(f) {
    vu.choisi = vu.choisi === f ? null : f;
    calques.tickets.querySelectorAll(".ticket").forEach((e) => e.classList.toggle("choisi", e.dataset.f === vu.choisi));
    document.dispatchEvent(new CustomEvent("plateau:choix", { detail: vu.choisi }));
  }

  // Retirer un ticket du couloir (quand il est publié, par exemple).
  function retirerTicket(f) {
    const e = calques.tickets.querySelector(`.ticket[data-f="${f}"]`);
    if (e) e.remove();
    delete tickets[f];
  }

  function viderTickets() { calques.tickets.innerHTML = ""; }

  // Redessiner un ticket après un changement (un effort fait, une carte Qualité ajoutée ou retournée).
  function majTicket(f, changer) {
    const memo = tickets[f];
    if (!memo) return;
    changer(memo.v);
    const ancien = calques.tickets.querySelector(`.ticket[data-f="${f}"]`);
    const suivant = ancien ? ancien.nextSibling : null;
    if (ancien) ancien.remove();
    const g = poserTicket(memo.v, memo.index);
    if (suivant) calques.tickets.insertBefore(g, suivant);
  }

  function ticket(f) { return tickets[f] && tickets[f].v; }
  function ticketsA(stationId) { return Object.values(tickets).map((m) => m.v).filter((v) => v.station === stationId); }

  // Déplacer un ticket (pendant un voyage) : x, y en coordonnées du plateau.
  function placerTicket(f, x, y) {
    const e = elementTicket(f);
    if (e) e.setAttribute("transform", `translate(${x},${y})`);
  }
  // Changer la place d'un ticket une fois le voyage fini (station et rang dans la station).
  function rangerTicket(f, stationId, index) {
    const memo = tickets[f];
    if (!memo) return;
    memo.v.station = stationId;
    memo.index = index;
    const p = placeCouloir(stationId, index);
    placerTicket(f, p.x, p.y);
  }
  function rangTicket(f) { return tickets[f] ? tickets[f].index : -1; }
  // Réserver la place d'arrivée d'un ticket qui part (sans le bouger) : si plusieurs tickets
  // partent en même temps, chacun a sa place.
  function reserverTicket(f, stationId, index) {
    const memo = tickets[f];
    if (!memo) return;
    memo.v.station = stationId;
    memo.index = index;
  }

  // Le coin haut-gauche d'une tuile dans les Idées (rang i) ou dans le Backlog (rang i),
  // ou d'une tuile posée sur la place d'un ticket du couloir (pour la faire voler).
  function cibleTuile(zone, i, stationId) {
    const zi = ZONES.idees, zb = ZONES.backlog;
    if (zone === "backlog") return { x: zb.x + 26, y: zb.y + 50 + i * TUILE.pas };
    if (zone === "idees") return { x: zi.x + 9 + (i % 2) * (TUILE.l + 8), y: zi.y + 74 + Math.floor(i / 2) * TUILE.pas };
    const p = placeCouloir(stationId || "prompt", i);
    return { x: p.x - COMPACT.l / 2, y: p.y - TUILE.h / 2 };
  }

  // La bulle de Vera (l'éditeur), à droite de sa planète : un message sur plusieurs lignes.
  function bulleVera(cleTexte) {
    calques.bulles.querySelectorAll(".bulle-vera").forEach((e) => e.remove());
    if (!cleTexte) return;
    const mots = t(cleTexte).split(" "), lignes = [];
    let ligne = "";
    mots.forEach((m) => {
      if ((ligne + " " + m).trim().length > 46) { lignes.push(ligne.trim()); ligne = m; } else ligne += " " + m;
    });
    if (ligne.trim()) lignes.push(ligne.trim());
    // Zones ouvertes : la bulle va à gauche de la planète, au-dessus des Idées (la place est libre).
    // Zones fermées : sous la planète, vers la droite.
    const h = 22 + lignes.length * 21;
    const g = el("g", { class: "bulle bulle-vera" }, calques.bulles);
    let x, y, l = 430, forme;
    if (zonesOuvertes === true) {
      x = 88 - l; y = 112 - h / 2;
      const ym = 112;
      forme = `M${x + 12},${y} H${x + l - 12} Q${x + l},${y} ${x + l},${y + 12} V${ym - 9} L${x + l + 16},${ym} L${x + l},${ym + 9}
          V${y + h - 12} Q${x + l},${y + h} ${x + l - 12},${y + h} H${x + 12} Q${x},${y + h} ${x},${y + h - 12}
          V${y + 12} Q${x},${y} ${x + 12},${y} Z`;
    } else {
      x = 120; y = 176;
      forme = `M${x + 12},${y} H${x + 20} L${x + 26},${y - 16} L${x + 44},${y} H${x + l - 12} Q${x + l},${y} ${x + l},${y + 12}
          V${y + h - 12} Q${x + l},${y + h} ${x + l - 12},${y + h} H${x + 12} Q${x},${y + h} ${x},${y + h - 12}
          V${y + 12} Q${x},${y} ${x + 12},${y} Z`;
    }
    el("path", { d: forme, class: "bulle-fond" }, g);
    lignes.forEach((txt, i) => el("text", { x: x + 16, y: y + 27 + i * 21, class: "bulle-texte vera", texte: txt }, g));
  }

  // Faire briller une case d'effort qui vient d'être faite.
  function animerCase(f, index) {
    const c = svg.querySelector(`.ticket[data-f="${f}"] .case-effort[data-index="${index}"]`);
    if (c) c.classList.add("se-remplit");
  }

  // Les éléments à l'écran (pour faire voler une carte depuis ou vers eux).
  function elementPioche(type) { return svg.querySelector(`.pioche[data-pioche="${type}"] .dos-carte.dessus`); }
  function elementCarteTest(id) { return svg.querySelector(`.carte-test[data-carte="${id}"]`); }
  function elementTicket(f) { return svg.querySelector(`.ticket[data-f="${f}"]`); }
  function elementFile(id) { return svg.querySelector(`.file[data-file="${id}"] .file-fond`); }
  function elementEvenement() { return svg.querySelector(".evenement-pose rect") || svg.querySelector('.planete[data-planete="nebulous"] .planete-disque'); }
  function elementPlanete(id) { return svg.querySelector(`.planete[data-planete="${id}"] .planete-disque`); }
  function elementSvg() { return svg; }
  function elementZone(id) { return svg.querySelector(`.zone-fond.${id}`); }

  function zoneSous(x, y) {
    const zi = ZONES.idees, zb = ZONES.backlog;
    if (x >= zi.x && x <= zi.x + zi.l && y >= zi.y && y <= zi.y + zi.h) return { zone: "idees" };
    const hb = 46 + zb.places * TUILE.pas;
    if (x >= zb.x && x <= zb.x + zb.l && y >= zb.y && y <= zb.y + hb) {
      return { zone: "backlog", index: Math.max(0, Math.min(zb.places - 1, Math.floor((y - zb.y - 50) / TUILE.pas))) };
    }
    if (((x - G.cx) / G.rx) ** 2 + ((y - G.cy) / G.ry) ** 2 < 1) return { zone: "cycle" };
    return null;
  }

  // Les coordonnées du plateau sous le pointeur.
  function pointPlateau(evt) {
    const p = svg.createSVGPoint();
    p.x = evt.clientX; p.y = evt.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }

  // Le fantôme d'une tuile qu'on glisse.
  function creerFantome(tuileEl) {
    calques.glisse.innerHTML = "";
    const c = tuileEl.cloneNode(true);
    c.classList.add("fantome");
    calques.glisse.appendChild(c);
    return c;
  }
  function viderFantome() { calques.glisse.innerHTML = ""; }
  function montrerCibles(depuis, oui) {
    svg.classList.toggle("glisse-en-cours", oui);
    svg.classList.toggle("depuis-backlog", oui && depuis === "backlog");
  }
  function elementTuile(f) { return svg.querySelector(`.tuile[data-f="${f}"]`); }
  function elementPileCachees() { return svg.querySelector(".pile-cachees rect:last-of-type"); }
  function elementPanier() { return svg.querySelector(".pile-panier .panier-corps"); }
  function placeBacklogLibre(n) {
    const zb = ZONES.backlog;
    return n < zb.places;
  }

  window.Plateau = {
    elementZone, init, illuminerStation, remplirFile, etiqueterFile, reserveAgent, nombreJetons, utiliserHeures, poserHeures,
    activerAgent, afficherBulle, poserTicket, viderTickets, majTicket, ticket, ticketsA,
    majPioche, poserEvenement, reduireEvenement, dessinerMotifDos, poserIdees, poserBacklog, retirerTicket, montrerLoupe, cacherLoupe,
    placeBacklogLibre, basculerZones, zoneSous, pointPlateau, creerFantome, viderFantome, montrerCibles,
    indexEffortCarte, elementPioche, elementCarteTest, elementTicket, elementFile, elementEvenement, elementPlanete, elementSvg,
    elementTuile, elementPileCachees, elementPanier, poserPanier,
    // Pour les animations (js/animations.js) : l'état visible et la géométrie.
    serrerCouloir, placerTicket, rangerTicket, rangTicket, reserverTicket, animerCase, elementHeurePosee, cibleTuile, bulleVera,
    silhouetteHTML: () => SILHOUETTE_HTML,
    // n silhouettes (1 à 4), sans chiffre (GDD 0.92).
    // max : 4 silhouettes au plus (GDD 0.92) ; l'écran d'ARTY va jusqu'à 6 (la direction artistique retouchée, GDD 0.96).
    valeurHTML: (n, max) => `<span class="valeur-html">${SILHOUETTE_HTML.repeat(Math.max(0, Math.min(n, max || 4)))}</span>`,
    def, nomF, estCorrectif, idBase, prendreJeton, libererJetons, jetonsLibres, jetons: etatJetons,
    activerAiguillage, montrerVerifications, flecheRetour,
    stationActive: () => vu.station,
    choisir, choisi: () => vu.choisi,
    heuresPosees: (st) => (vu.posees[st] || []).slice(),
    toutesHeuresPosees: () => JSON.parse(JSON.stringify(vu.posees)),
    heuresUtilisees: () => { const o = {}; S.roles.forEach((r) => (o[r] = vu.pris[r].filter(Boolean).length)); return o; },
    niveauFile: (id) => vu.files[id] || 0,
    outils: {
      el, badgeRole, valeurGamers, posJetonSoleil, posHeurePosee, posHeureTicket, placeCouloir, posStation,
      angleStation: (id) => station(id).angle,
      surOrbite, G, COULOIR, decalageCouloir, places: () => G.places, calque: (nom) => calques[nom]
    }
  };
})();
