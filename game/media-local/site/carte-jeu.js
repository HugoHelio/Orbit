// La carte du site, la seule : un plan griffonné, puis la ville en relief, avec les événements, quand la Carte (F10) est en ligne.
// Neuf lieux cliquables, et un habitant qui y va à pied. Le dessin vient de ville-relief.js (écrit par outils/carte-relief.py).
// site.js tient les règles ; ce fichier ne fait que montrer la ville et dire quel lieu on a cliqué.
//   const carte = CarteJeu.creer(element, { on, B, C, m, auto, clic(lieu) });
//   carte.habitant(couleurs) ; await carte.aller(lieu) ; carte.retour() ; carte.fiche(evenement) ; carte.viser(oui) ; carte.allumer(lieu)
(function () {
  const DESSIN = window.VILLE_RELIEF;
  const NS = "http://www.w3.org/2000/svg", L = 560, H = 470;
  const LIEUX = { mediatheque: [104, 112], place: [236, 158], parc: [444, 150], halle: [140, 236], tanneurs: [66, 338], pont: [318, 300], quai: [206, 410], musee: [372, 432], stade: [486, 366] };
  const SUD = ["quai", "musee", "stade"], MAISON = [318, 214], RIVE = [318, 352], DANS_LEAU = [366, 304], VOUS = [318, 322];
  const K = { herbe: "#a5d47c", herbe2: "#93c66a", chemin: "#f0dfb6", bord: "#dcc794", eau: "#5cb3e0", eau2: "#8fd0ef", mur: "#fff6e3", ombre: "#24402e", encre: "#24313d", tronc: "#7b5230", feuille: "#4a9a58", feuille2: "#67b56a", rouge: "#dd5136", bleu: "#3f6fb0", rose: "#c94f7c", nuit: "#17313c", or: "#ffc531", bois: "#b98350", vitre: "#8fd3ee", gris: "#c9c4ba", blanc: "#ffffff" };
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (n, a, p, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; if (p) p.appendChild(e); return e; };
  const R = (x, y, l, h, c, rx = 0) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${c}" rx="${rx}"/>`, P = (d, c, plus = "") => `<path d="${d}" fill="${c}" ${plus}/>`, O = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const trait = (d, c, e = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Au-dessus de chaque lieu, un pictogramme et le nombre d'événements ; dessous, son nom. [hauteur du pictogramme, bas du nom, dessin]
  const REPERES = {
    mediatheque: [-52, 19, "M-6-4q3-2 6 0q3-2 6 0v8q-3-2-6 0q-3-2-6 0zM0-4v8"], place: [-46, 19, "M-6-1l1.5-4h9l1.5 4zM-5-1v5h10v-5M-2 4v-3h4v3"], parc: [-50, 26, "M0 6v-5M0 1q-6 0-5-4q1-4 5-3q4-1 5 3q1 4-5 4z"],
    halle: [-60, 19, "M-6-1l6-5 6 5M-5 0v5M5 0v5M-1.7 0v5M1.7 0v5M-6 5h12"], tanneurs: [-58, 19, "M-5-4q5 2 10 0v4q-1 5-5 5t-5-5zM-2.5-.5h1M1.5-.5h1M-2 2q2 1.5 4 0"], pont: [-34, 52, "M-7 4v-3q7-8 14 0v3M-3.5 4q3.5-5 7 0M-7 4h3.5M3.5 4h3.5"],
    quai: [-62, 19, "M-2 4v-9l6-1.5v8.5M-2 4a1.7 1.5 0 1 1-1.7-1.5M4 2.5a1.7 1.5 0 1 1-1.7-1.5"], musee: [-54, 18, "M-6 2h12l-2 3h-8zM0 1v-7l5 6M0-5l-4 5"], stade: [-66, 23, "M-5.5 0a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0M0-2.5l2.4 1.7-.9 2.8h-3l-.9-2.8zM0-2.5v-3M2.4-.8l3-1"]
  };
  const fleuve = "M-420 470C-200 470 110 412 178 356S420 300 590 214S800 160 1000 140";

  // Le courant : des vaguelettes dispersées, jamais au milieu ni régulières (sinon, on dirait une route). Hauteur, tirets, durée, épaisseur.
  const COURANT = [[-15, [9, 118, 15, 71, 6, 164], 34, 1.2], [-7, [13, 187, 8, 96], 25, 1.4], [6, [7, 141, 17, 209], 31, 1.2], [14, [12, 83, 6, 152, 10, 117], 38, 1.4]];
  // L'habitant : son portrait dans une épingle, qui se pose là où il est.
  function personne(c) {
    return `<ellipse rx="8" ry="3" fill="#0b1c24" opacity=".3"/><g class="cj-pas">${P("M0 0q-15-15-15-25a15 15 0 0 1 30 0q0 10-15 25z", K.nuit, 'stroke="#fff" stroke-width="2"')}<g transform="translate(0 -25)">${O(0, 0, 11.5, "#f0c98f")}${P("M-8.2 8Q0 1.5 8.2 8A11.5 11.5 0 0 1-8.2 8z", c.haut)}${O(0, -1.5, 5.6, c.peau)}${P("M-6.5-1Q-7-9 0-9T6.5-1Q4-5 0-5T-6.5-1z", c.cheveux)}${c.chapeau ? P("M-8-4.5h16v2h-16zM-5-5q0-5 5-5t5 5z", c.chapeau) : ""}</g></g>`;
  }
  const oie = DESSIN.oie;

  // Avant la Carte (F10) : un plan provisoire, griffonné au crayon. Il dit où sont les lieux, et rien d'autre.
  function planBrut(routes) {
    const petites = "M20 60H540M150 30V440M430 60V250M30 260H150M250 380V460M430 300V460";
    return `<filter id="cj-main" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="13"/></filter>`
      + R(-600, -600, 1800, 1700, "#f4f2ec") + `<g filter="url(#cj-main)">${trait(petites, "#d3d0c8", 2)}${trait(fleuve, "#bcd3de", 46)}${trait(fleuve, "#f4f2ec", 41)}${trait(fleuve, "#bcd3de", 2)}${trait(routes, "#8d8a84", 2.5)}</g>`
      + `<text x="12" y="30" class="cj-note">${window.VILLE[window.LANGUE].t.planNote}</text>`;
  }

  const chat = P("M-7 0v-7q0-4 5-4h4q5 0 5 4v7z", "#e39a32") + P("M-7-9v-7l4 3h4l4-3v7z", "#e39a32") + O(-3, -11, 1, K.encre) + O(2, -11, 1, K.encre) + trait("M7-1q7 0 5-8", "#e39a32", 2.5);

  function creer(boite, o) {
    boite.querySelector("svg")?.remove();
    const NOMS = window.VILLE[window.LANGUE].lieux, s = el("svg", { viewBox: `0 0 ${L} ${H}`, class: "plan-ville", role: "group", "aria-label": window.VILLE[window.LANGUE].t.planVille });
    boite.prepend(s);
    const routes = Object.entries(LIEUX).map(([l, [x, y]]) => (l === "pont" ? "" : `M${(SUD.includes(l) ? RIVE : MAISON).join(" ")}L${x} ${y + 4}`)).join("") + `M${MAISON.join(" ")}V${RIVE[1]}`;
    const rues = el("g", { class: "cj-rues" }, s), fond = el("g", { class: "cj-belle" }, s);
    rues.innerHTML = planBrut(routes);
    fond.innerHTML = DESSIN.defs + DESSIN.fond + COURANT.map(([y, tirets, duree, e]) => `<path class="cj-eau" d="${fleuve}" transform="translate(0 ${y})" fill="none" stroke="#d5edf0" stroke-opacity=".6" stroke-width="${e}" stroke-dasharray="${tirets.join(" ")}" stroke-linecap="round" style="--tour:-${tirets.reduce((a, b) => a + b)}px;animation-duration:${duree}s"/>`).join("");
    // La rivière se pêche, les arbres se secouent, les maisons répondent.
    const onde = el("path", { d: fleuve, fill: "none", stroke: "transparent", "stroke-width": 44, class: "cj-peche" }, s), decor = el("g", { class: "cj-belle" }, s);
    decor.innerHTML = DESSIN.decor;
    // Un indice pour le chat : le bout de sa queue rousse dépasse de l'arbre, et bouge.
    if (!o.auto && o.cycle >= 3 && !(o.secrets || []).includes("chat")) {
      const q = decor.querySelector('.cj-arbre[data-i="4"]'); if (q) q.insertAdjacentHTML("beforeend", `<g class="cj-queue" transform="translate(${+q.dataset.x + 9} ${+q.dataset.y - 10})"><circle cx="4" cy="4" r="11" fill="transparent"/><g>${trait("M0 0q5 1 5 4t2 4", "#cf7424", 2.6)}${trait("M6.700 7.200l.3.8", "#fff6e3", 2.6)}</g></g>`);
    }
    const nuitee = el("rect", { x: -600, y: -600, width: 1800, height: 1700, class: "cj-nuit" }, s), lumieres = el("g", { class: "cj-belle cj-lumieres" }, s), trajet = el("path", { class: "cj-trajet" }, s), bestioles = el("g", {}, s), lieux = el("g", {}, s), piste = el("g", {}, s), dessus = el("g", {}, s), badges = el("g", { class: "cj-badges" }, dessus);
    lumieres.innerHTML = DESSIN.lumieres;
    // Les oies du fleuve : un clic, un morceau de pain. À force de manger, l'une d'elles devient Gontran.
    const OIES = [];
    [[112, 398], [408, 286]].forEach(([x, y], i) => { const g = el("g", { transform: `translate(${x} ${y})`, class: "cj-oie" }, bestioles); g.innerHTML = `<g class="cj-flotte" style="animation-delay:-${i}s"><circle cy="-8" r="26" fill="transparent"/><g class="cj-taille">${oie}</g></g>`; OIES.push({ x, y, g, pains: 0 }); g.addEventListener("click", () => o.auto || nourrir(OIES[i])); });
    const G = {}, PINS = {}, reperes = el("g", {}, null); piste.before(reperes);
    for (const l in LIEUX) {
      const [x, y] = LIEUX[l], [haut, , picto] = REPERES[l], n = NOMS[l].nom, w = n.length * 5.7 + 14;
      const g = G[l] = el("g", { class: "cj-lieu", transform: `translate(${x} ${y})`, "data-lieu": l, role: "button", tabindex: o.auto ? -1 : 0, "aria-label": n }, lieux);
      el("ellipse", { cx: 0, cy: l === "pont" ? -8 : -14, rx: l === "parc" || l === "stade" ? 72 : 56, ry: l === "pont" ? 44 : 36, class: "cj-halo" }, g);
      const d = el("g", { class: "cj-dessin" }, g); d.innerHTML = `<g class="cj-belle">${DESSIN.lieux[l]}</g><g class="cj-rues">${l === "pont" ? trait("M-9-30v44M9-30v44", "#5c5a56", 2.5) : trait("M-8-17l16 15M8-18l-15 17", "#5c5a56", 3.5)}</g>`;
      const nom = el("g", { class: "cj-etiquette" }, el("g", { "data-bas": l }, g));
      el("rect", { x: -w / 2, y: 0, width: w, height: 16, rx: 8, class: "cj-plaque" }, nom); el("text", { x: 0, y: 11.8, class: "cj-nom" }, nom, n);
      const rep = el("g", { class: "cj-belle cj-repere", transform: `translate(${x} ${y + haut})`, "data-repere": l }, reperes);
      rep.innerHTML = `<ellipse cy="20" rx="4" ry="1.4" fill="#0b1c24" opacity=".3"/><g class="cj-pin">${P("M-5 11L0 19L5 11z", K.blanc)}${P("M-4 9L0 16.5L4 9z", K.nuit, 'class="cj-rond"')}<circle r="13.5" fill="${K.nuit}" stroke="#fff" stroke-width="2" class="cj-rond"/><path transform="scale(1.1)" d="${picto}" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      rep.addEventListener("click", () => o.auto || o.clic(l)); PINS[l] = rep;
      const aller = () => o.auto || o.clic(l);
      g.addEventListener("click", aller); g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); aller(); } });
    }
    const epingle = el("g", { class: "cj-epingle", visibility: "hidden" }, dessus); epingle.innerHTML = `<g class="cj-saut"><path d="M0 0c-13-16-15-21-15-27a15 15 0 0 1 30 0c0 6-2 11-15 27z" fill="${K.rouge}" stroke="#fff" stroke-width="2"/><circle cy="-27" r="5.5" fill="#fff"/></g>`;
    const metres = el("g", { class: "cj-metres", transform: `translate(${VOUS.join(" ")})` }, dessus), moi = el("g", { class: "cj-moi" }, piste);
    let pos = MAISON.slice(), fini = false, course = 0;
    const placer = () => moi.setAttribute("transform", `translate(${pos[0]} ${pos[1]}) scale(1.05)`);
    let ou = null, faim = false;
    // De la maison (null) ou d'un lieu à un autre : on change de rive par le pont, jamais par la rivière.
    // Sur le croquis, tout droit ; sur la ville en relief, par les rues dessinées (DESSIN.chemins, depuis le rond-point).
    const carteOk = () => o.on("F10") && !o.B("F10");
    const cote = (l) => (l && SUD.includes(l) ? RIVE : MAISON), but = (l) => (!carteOk() && l !== "pont" ? [LIEUX[l][0], LIEUX[l][1] + 4] : DESSIN.chemins[l].at(-1));
    const chemin = (l) => (!l ? [MAISON] : carteOk() ? DESSIN.chemins[l] : [MAISON].concat(cote(l) === RIVE ? [RIVE] : [], [but(l)]));
    function route(l, de = null) {
      const a = chemin(de), c = chemin(l); let k = 0;
      while (k < a.length && k < c.length && String(a[k]) === String(c[k])) k++;
      return a.slice(k).reverse().concat(c.slice(Math.max(0, k - 1)));
    }
    // Avant la Carte (F10) : le plan provisoire. Après : la belle carte, et le nombre d'événements de chaque lieu.
    function habiller() {
      s.classList.toggle("brut", !carteOk()); badges.innerHTML = "";
      for (const l in REPERES) s.querySelector(`[data-bas="${l}"]`).setAttribute("transform", `translate(0 ${carteOk() ? REPERES[l][1] : l === "pont" ? 0 : 8})`);
      if (!carteOk()) return;
      const n = {}; o.evenements().forEach((e) => { const l = o.C("F10") ? "place" : e.lieu; if (!(o.m("F10") && e.id === "contes")) n[l] = (n[l] || 0) + 1; });
      badges.innerHTML = Object.entries(n).map(([l, k]) => [LIEUX[l][0] + 12, LIEUX[l][1] + REPERES[l][0] - 10, k]).concat(o.m("F10") ? [[DANS_LEAU[0], DANS_LEAU[1], 1]] : []).map(([x, y, k]) => `<g transform="translate(${x} ${y})"><circle r="8" fill="#c4372f" stroke="#fff" stroke-width="1.5"/><text y="3.9" class="cj-nombre">${k}</text></g>`).join("");
    }
    // --- Les secrets de la ville : des surprises facultatives, jamais sur le chemin de l'étape en cours ---------------
    // La nuit, des voisins dorment : un « z z » au-dessus de quelques maisons, jusqu'à ce qu'on toque.
    const dodos = el("g", { class: "cj-dodos" }, dessus);
    decor.querySelectorAll("[data-dort]").forEach((q) => { el("text", { x: +q.dataset.x + 4, y: +q.dataset.y - 20, "data-m": q.dataset.x + "," + q.dataset.y }, dodos, "z z"); });
    const TX = window.VILLE[window.LANGUE].secrets, vus = new Set(o.secrets || []), auHasard = (l) => l[Math.floor(Math.random() * l.length)];
    const trouver = (id, x, y) => { if (vus.has(id)) return; vus.add(id); fete(x, y, 24); setTimeout(() => !fini && o.secret(id), 700); };
    const dessusDe = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(s.getScreenCTM().inverse()); return [p.x, p.y]; };
    let peches = 0, voisins = new Set(), taupes = 0, averti = false;
    // On voit qu'on peut pêcher : la main devient une canne (site.css), un poisson saute, et une bulle le dit une fois.
    onde.addEventListener("pointerenter", (e) => { if (o.auto || averti || vus.has("peche")) return; averti = true; const [x, y] = dessusDe(e.clientX, e.clientY); parole(x, y - 22, TX.hamecon, 2000); });
    const minuteries = [], chaque = (ms, f) => minuteries.push(setInterval(() => !fini && !document.hidden && f(), ms));
    const passer = (g, etapes, duree) => { g.animate(etapes, { duration: duree }).onfinish = () => g.remove(); };
    if (!o.auto) chaque(7000, () => {
      if (vus.has("peche")) return;
      const [x, y] = [[384, 296], [160, 372]][Math.floor(Math.random() * 2)], g = el("g", { class: "cj-poisson" }, bestioles); g.innerHTML = P("M-9 0q9-9 17 0q-8 9-17 0l-6-5v10z", "#f28a1c") + O(4, -1, 1.3, K.encre);
      passer(g, [{ transform: `translate(${x - 18}px, ${y}px) rotate(-50deg)`, opacity: 0 }, { transform: `translate(${x - 10}px, ${y - 20}px) rotate(-30deg)`, opacity: 1, offset: 0.25 }, { transform: `translate(${x}px, ${y - 30}px)`, opacity: 1, offset: 0.5 }, { transform: `translate(${x + 10}px, ${y - 20}px) rotate(30deg)`, opacity: 1, offset: 0.75 }, { transform: `translate(${x + 18}px, ${y}px) rotate(50deg)`, opacity: 0 }], 1100);
    });
    // Cycle 4 : une taupe sort ici ou là. Cycle 5 : la nuit, des étoiles filantes.
    if (!o.auto && o.cycle >= 4) chaque(4500, () => {
      const [x, y] = auHasard(DESSIN.taupes), g = el("g", { class: "cj-taupe", transform: `translate(${x} ${y})` }, bestioles);
      g.innerHTML = `<circle cy="-8" r="22" fill="transparent"/><ellipse rx="17" ry="5" fill="#5b3f28"/><g class="cj-sort">${P("M-10 1v-12q0-10 10-10t10 10v12z", "#4b4650")}${O(0, -11, 3.2, "#f29ac0")}${O(-4, -15, 1.3, K.blanc)}${O(4, -15, 1.3, K.blanc)}</g>`;
      g.addEventListener("click", () => { parole(x, y - 28, TX.taupe[Math.min(2, taupes++)], 1800); g.remove(); if (taupes === 3) trouver("taupe", x, y - 10); }); setTimeout(() => g.remove(), 3200);
    });
    const filante = () => {
      if (fini || o.auto || o.cycle < 5 || !s.classList.contains("nuit") || dessus.querySelector(".cj-etoile")) return;
      const x = 40 + Math.random() * 260, y = 30 + Math.random() * 40, g = el("g", { class: "cj-etoile" }, dessus); g.innerHTML = `<circle r="36" fill="transparent"/>${P("M-46-20L-3-4L-4 3z", "#ffffff66")}${P("M0-9l2.6 6.2 6.7.5-5.1 4.3 1.6 6.5L0 4l-5.8 3.5 1.6-6.5-5.1-4.3 6.7-.5z", K.or)}`;
      g.addEventListener("click", (e) => { const [a, c] = dessusDe(e.clientX, e.clientY); g.remove(); parole(a, c - 12, TX.etoile, 2400); trouver("etoile", a, c); });
      passer(g, [{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${x + 230}px, ${y + 88}px)` }], 3400);
    };
    // Rares : une toutes les 15 à 20 secondes, jamais deux à la fois. La première vient 5 secondes après la tombée de la nuit.
    let prochaine = 0;
    chaque(500, () => { if (s.classList.contains("nuit") && performance.now() > prochaine) { prochaine = performance.now() + 15000 + Math.random() * 5000; filante(); } });
    onde.addEventListener("click", (e) => {
      if (o.auto) return; const [x, y] = dessusDe(e.clientX, e.clientY), g = el("g", { transform: `translate(${x} ${y})`, class: "cj-bouchon" }, bestioles); g.innerHTML = `<ellipse rx="13" ry="5" fill="none" stroke="#fff" stroke-width="2"/>${O(0, -3, 4, K.rouge)}`;
      setTimeout(() => { g.remove(); if (fini) return; const k = peches++; parole(x, y - 14, k < 3 ? TX.peche[k] : auHasard(TX.peche.slice(3)), 2200); if (k >= 2) trouver("peche", x, y - 10); }, calme ? 1 : 750);
    });
    decor.addEventListener("click", (e) => {
      const a = e.target.closest(".cj-arbre"), m = e.target.closest(".cj-maison"); if (o.auto || !(a || m)) return;
      const q = a || m, x = +q.dataset.x, y = +q.dataset.y; q.classList.remove("bouge"); void q.getBoundingClientRect(); q.classList.add("bouge");
      if (a && q.dataset.i === "4" && o.cycle >= 3) { if (!q.querySelector(".cj-chat")) q.insertAdjacentHTML("beforeend", `<g class="cj-chat" transform="translate(${x + 14} ${y})">${chat}</g>`); parole(x, y - 32, TX.chat, 2200); q.querySelector(".cj-queue")?.remove(); return trouver("chat", x, y - 10); }
      parole(x, y - 32, auHasard(a ? TX.arbres : TX.voisins), 2200);
      if (m) { const qui = x + "," + y; if (!voisins.has(qui)) lumieres.insertAdjacentHTML("beforeend", `<circle cx="${x - 3}" cy="${y - 2}" r="7" fill="#ffd97a" opacity=".55"/>`); voisins.add(qui); dodos.querySelector(`[data-m="${qui}"]`)?.remove(); if (voisins.size >= 3 && o.cycle >= 3) trouver("voisins", x, y - 10); }
    });
    // Le papillon fait le tour de la ville.
    const vol = el("g", { class: "cj-papillon", transform: "translate(290 120)" }, bestioles); vol.innerHTML = `<circle r="17" fill="transparent"/><g class="cj-ailes">${P("M0 0q-10-11-11-1t11 5zM0 0q10-11 11-1t-11 5z", K.rose)}</g>${R(-1, -4, 2, 10, K.encre, 1)}`;
    const TOUR = [[290, 120], [190, 200], [90, 170], [60, 260], [200, 330], [400, 390], [460, 300], [380, 210], [500, 110], [390, 60], [290, 120]].map(([x, y]) => ({ transform: `translate(${x}px, ${y}px)` }));
    if (!calme && !o.auto) vol.animate(TOUR, { duration: 42000, iterations: Infinity });
    vol.addEventListener("click", (e) => { if (o.auto) return; const [x, y] = dessusDe(e.clientX, e.clientY); parole(x, y - 14, TX.papillon, 2000); vol.style.display = "none"; setTimeout(() => (vol.style.display = ""), 9000); trouver("papillon", x, y); });
    // Gontran, une fois nourri, vole ce qui traîne : un larcin par clic.
    // Un ballon de foot : cinq taches sur le bord et des coutures, jamais un point au centre (on dirait un œil).
    const BALLON = `<g class="cj-ballon" transform="translate(7 -3)">${O(0, 0, 8, K.encre)}${O(0, 0, 7.1, K.blanc)}<path d="M-3 -6.4L3 -6.4L1.9 -3.6H-1.9ZM5.2 -4.8L7 1.2L4.2 .3L3.6 -2.4ZM-5.2 -4.8L-7 1.2L-4.2 .3L-3.6 -2.4ZM5.6 4.4L1 7L1.6 4.2L3.8 2.8ZM-5.6 4.4L-1 7L-1.6 4.2L-3.8 2.8Z" fill="${K.encre}"/><path d="M-1.9 -3.6L-3.6 -2.4M1.9 -3.6L3.6 -2.4M4.2 .3L3.8 2.8M-4.2 .3L-3.8 2.8M-1.6 4.2H1.6" stroke="${K.encre}" stroke-width=".8" fill="none"/></g>`;
    const butins = { fromage: P("M0 0h13v-8z", K.or), ballon: BALLON, gouter: R(0, -6, 14, 5, "#c98a3d", 2) };
    function voler(q) {
      if (q.occupe) return; if (o.cycle < 2) return parole(q.x, q.y - 62, TX.bientot, 1800); q.occupe = true;
      const quoi = ["fromage", "ballon", "gouter"].find((z) => !vus.has(z)) || auHasard(["fromage", "ballon", "gouter"]), but2 = quoi === "fromage" ? LIEUX.place : quoi === "ballon" ? LIEUX.stade : pos.slice();
      const de = `translate(${q.x}px, ${q.y}px)`, la = `translate(${but2[0] - 30}px, ${but2[1] + 2}px)`; dessus.appendChild(q.g); parole(q.x, q.y - 62, TX.plan, 1200);
      const aller = q.g.animate([{ transform: de }, { transform: la }], { duration: calme ? 1 : 1700, easing: "ease-in-out", fill: "forwards" });
      aller.onfinish = () => { if (fini) return; q.g.querySelector(".cj-butin")?.remove(); q.g.querySelector(".cj-taille").insertAdjacentHTML("beforeend", `<g class="cj-butin" transform="translate(17 -13)">${butins[quoi]}</g>`); parole(but2[0], but2[1] - 48, TX.vol[quoi], 1900);
        q.g.animate([{ transform: la }, { transform: de }], { duration: calme ? 1 : 1500, delay: calme ? 0 : 350, easing: "ease-in", fill: "backwards" }).onfinish = () => { aller.cancel(); q.occupe = false; if (!fini) trouver(quoi, q.x, q.y - 20); }; };
    }
    const baptiser = (q) => { q.gontran = true; q.g.classList.add("gontran"); q.pains = 5; const t = q.g.querySelector(".cj-taille"); t.setAttribute("transform", "scale(2.25)"); t.insertAdjacentHTML("beforeend", P("M6-20.500l1.500-6 3 3.500 3-3.500 1.500 6z", K.or)); };
    if (vus.has("pain")) baptiser(OIES[0]);
    function nourrir(q) {
      if (q.gontran) return voler(q);
      const grosse = q.pains >= 5; q.pains = Math.min(6, q.pains + 1);
      const c = el("g", {}, dessus); c.innerHTML = R(-5, -4, 10, 7, "#c98a3d", 2);
      c.animate([{ transform: `translate(${q.x + 40}px, ${q.y - 70}px)` }, { transform: `translate(${q.x + 12}px, ${q.y - 12}px)` }], { duration: calme ? 1 : 320, easing: "ease-in" }).onfinish = () => {
        c.remove(); if (fini) return; dessus.querySelectorAll(".cj-parole").forEach((z) => z.remove()); q.g.querySelector(".cj-taille").setAttribute("transform", `scale(${1 + q.pains * 0.25})`);
        if (q.pains >= 5 && !grosse && !OIES.some((z) => z.gontran)) { baptiser(q); parole(q.x, q.y - 62, TX.gontran, 2800); trouver("pain", q.x, q.y - 30); }
        else parole(q.x, q.y - 28 - q.pains * 6, window.VILLE[window.LANGUE].t.kronk);
      };
    }
    function parole(x, y, texte, ms = 1500) {
      const w = texte.length * 7.6 + 20, a = Math.max(w / 2 + 4, Math.min(L - w / 2 - 4, x)), g = el("g", { class: "cj-parole", "data-parole": "", transform: `translate(${a} ${Math.max(26, y)})` }, dessus);
      el("rect", { x: -w / 2, y: -24, width: w, height: 24, rx: 12 }, g); el("text", { x: 0, y: -7 }, g, texte); setTimeout(() => g.remove(), ms);
    }
    function fete(x, y, n = 26, ciel) {
      if (calme) return;
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = 30 + Math.random() * (ciel ? 70 : 55), c = el("rect", { x: -3, y: -3, width: 6, height: 6, rx: 1, fill: [K.or, K.rouge, K.blanc, K.rose, K.eau2][i % 5], transform: `translate(${x} ${y})` }, dessus);
        c.animate([{ transform: `translate(${x}px, ${y}px)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * d}px, ${y + Math.sin(a) * d * 0.8}px) rotate(200deg)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.1,.7,.3,1)" }).onfinish = () => c.remove(); }
    }
    function marcher(points, vitesse) {
      const ce = ++course; moi.classList.add("marche");
      return new Promise((ok) => {
        let i = 0, avant = 0;
        const fin = () => { moi.classList.remove("marche"); ok(!fini && ce === course); };
        if (calme) { pos = points[points.length - 1].slice(); placer(); return fin(); }
        // Un minuteur, et non une image par image : l'habitant arrive même si la page est en arrière-plan.
        const h = setInterval(() => {
          if (fini || ce !== course) { clearInterval(h); return fin(); }
          const t = performance.now(), dt = avant ? Math.min(400, t - avant) : 16; avant = t; let reste = (vitesse * dt) / 1000;
          while (reste > 0 && i < points.length) { const dx = points[i][0] - pos[0], dy = points[i][1] - pos[1], d = Math.hypot(dx, dy); if (d <= reste) { pos = points[i].slice(); i++; reste -= d; } else { pos = [pos[0] + (dx / d) * reste, pos[1] + (dy / d) * reste]; reste = 0; } }
          placer(); if (i >= points.length) { clearInterval(h); fin(); }
        }, 16);
      });
    }
    // Les noms gardent à peu près la même taille à l'écran (11,5 px), quelle que soit celle de la carte.
    const mesure = new ResizeObserver(() => { const k = Math.min(boite.clientWidth / L, boite.clientHeight / H); if (k) s.style.setProperty("--nom", Math.max(0.6, Math.min(1.1, 11.5 / 10.8 / k)).toFixed(2)); });
    mesure.observe(boite);
    habiller();
    return {
      habitant(c) { course++; ou = null; moi.innerHTML = personne(c); pos = MAISON.slice(); placer(); fete(pos[0], pos[1] - 18, 10); },
      aller: (l) => { if (ou === l) return marcher([but(l)], 280); const r = route(l, ou); ou = l; return marcher(r, 280); },
      habiller,
      // « Autour de moi » : le joueur, un point bleu sur le pont (jamais une épingle : c'est l'habitant).
      vous(nom) {
        const w = nom.length * 6 + 16;
        metres.innerHTML = nom ? `<circle r="8" class="cj-onde"/><circle r="8" fill="#1273ea" stroke="#fff" stroke-width="3" class="cj-vous"/><g transform="translate(14 0)"><g class="cj-etiquette"><rect y="-10" width="${w}" height="20" rx="10" fill="#1273ea" stroke="#fff" stroke-width="1.5"/><text x="${w / 2}" y="3.6" class="cj-nom">${nom}</text></g></g>` : "";
      },
      retour() { course++; ou = null; pos = MAISON.slice(); placer(); },
      // La fiche ouverte sur le site aide dans la ville : la carte (F10) fait bondir le pictogramme du lieu.
      fiche(e) {
        trajet.setAttribute("d", ""); let vise = null, eau = false;
        if (e && carteOk()) { eau = o.m("F10") && e.id === "contes" && !o.C("F10"); vise = o.C("F10") ? "place" : eau ? null : e.lieu; }
        for (const l in PINS) PINS[l].classList.toggle("ici", l === vise);
        epingle.setAttribute("visibility", eau ? "visible" : "hidden"); if (eau) epingle.setAttribute("transform", `translate(${DANS_LEAU[0]} ${DANS_LEAU[1] + 4})`);
        if (!e) return;
        if (o.itineraire) trajet.setAttribute("d", "M" + route(e.lieu).map((q) => q.join(" ")).join("L"));
      },
      viser(oui) { s.classList.toggle("vise", oui); if (oui && !faim && !o.auto && !vus.has("pain")) { faim = true; setTimeout(() => !fini && parole(OIES[0].x, OIES[0].y - 28, window.VILLE[window.LANGUE].t.faim, 2600), 900); } },
      parole: (t, ms) => parole(pos[0], pos[1] - 46, t, ms), bouger: () => fete(pos[0], pos[1] - 20, 30, true), fete: () => fete(pos[0], pos[1] - 20),
      nuit(oui) { s.classList.toggle("nuit", oui); if (oui) prochaine = Math.max(prochaine, performance.now() + 5000); }, faitNuit: () => s.classList.contains("nuit"),
      allumer(l) { G[l].classList.add("allume"); fete(LIEUX[l][0], LIEUX[l][1] - 30, 22); },
      // Le bouquet final, et Gontran, l'oie géante, qui traverse la ville.
      bouquet(seul) {
        for (let i = 0; i < 9; i++) setTimeout(() => !fini && fete(70 + Math.random() * 420, 40 + Math.random() * 120, 34, true), i * 380);
        if (seul) return;
        const g = el("g", {}, dessus); g.innerHTML = `<g transform="scale(3.4)">${oie}</g>`; parole(280, 250, window.VILLE[window.LANGUE].t.gontran, 3600);
        g.animate([{ transform: "translate(-60px, 372px)" }, { transform: `translate(${L + 60}px, 372px)` }], { duration: calme ? 1 : 4200 }).onfinish = () => g.remove();
      },
      arreter() { fini = true; mesure.disconnect(); minuteries.forEach(clearInterval); s.remove(); }
    };
  }
  window.CarteJeu = { creer, LIEUX, lieux: Object.keys(LIEUX) };
})();
