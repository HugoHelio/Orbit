// La carte du site, la seule : un plan griffonné, puis illustré, avec les événements, quand la Carte (F10) est en ligne. Neuf lieux cliquables, et un habitant qui y va à pied. Tout est dessiné ici, sans image.
// site.js tient les règles ; ce fichier ne fait que montrer la ville et dire quel lieu on a cliqué.
//   const carte = CarteJeu.creer(element, { on, B, C, m, auto, clic(lieu) });
//   carte.habitant(couleurs) ; await carte.aller(lieu) ; carte.retour() ; carte.fiche(evenement) ; carte.viser(oui) ; carte.allumer(lieu)
(function () {
  const NS = "http://www.w3.org/2000/svg", L = 560, H = 470;
  const LIEUX = { mediatheque: [104, 112], place: [236, 158], parc: [444, 150], halle: [140, 236], tanneurs: [66, 338], pont: [318, 300], quai: [206, 410], musee: [372, 432], stade: [486, 366] };
  const SUD = ["quai", "musee", "stade"], MAISON = [318, 214], RIVE = [318, 352];
  const K = { herbe: "#a5d47c", herbe2: "#93c66a", chemin: "#f0dfb6", bord: "#dcc794", eau: "#5cb3e0", eau2: "#8fd0ef", mur: "#fff6e3", ombre: "#24402e", encre: "#24313d", tronc: "#7b5230", feuille: "#4a9a58", feuille2: "#67b56a", rouge: "#dd5136", bleu: "#3f6fb0", rose: "#c94f7c", or: "#ffc531", bois: "#b98350", vitre: "#8fd3ee", gris: "#c9c4ba", blanc: "#ffffff" };
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (n, a, p, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; if (p) p.appendChild(e); return e; };
  const R = (x, y, l, h, c, rx = 0) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${c}" rx="${rx}"/>`, P = (d, c, plus = "") => `<path d="${d}" fill="${c}" ${plus}/>`, O = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const trait = (d, c, e = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const maison = (l, h, toit, plus = "") => `${R(-l / 2, -h, l, h, K.mur)}${P(`M${-l / 2 - 5} ${-h}L${-l / 2 + 7} ${-h - 17}H${l / 2 - 7}L${l / 2 + 5} ${-h}z`, toit)}${plus}`;
  const vitres = (xs, y) => xs.map((x) => R(x, y, 8, 10, K.vitre, 1)).join("");
  const arbre = (x, y, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})">${R(-2, -9, 4, 10, K.tronc)}${O(0, -18, 11, K.feuille)}${O(-3, -21, 6, K.feuille2)}</g>`;
  // Chaque lieu, dessiné autour de (0, 0) : le milieu de son pied.
  const DESSINS = {
    mediatheque: maison(62, 28, K.bleu, vitres([-26, -13, 6, 19], -21) + R(-5, -15, 10, 15, K.tronc) + P("M-12-45q6-5 12 0q6-5 12 0v-14q-6-5-12 0q-6-5-12 0z", K.blanc, `stroke="${K.encre}" stroke-width="1.5"`) + trait("M0-45v-14", K.encre, 1.5)),
    place: `<ellipse cx="0" cy="-8" rx="44" ry="17" fill="${K.gris}"/>` + [[-31, -8, K.rouge], [7, -8, K.bleu], [-12, 6, K.feuille]].map(([x, y, c]) => R(x, y - 13, 24, 13, K.bois) + [0, 1, 2, 3].map((i) => R(x - 2 + i * 7, y - 22, 7, 10, i % 2 ? K.blanc : c)).join("") + O(x + 7, y - 9, 3, K.or) + O(x + 15, y - 9, 3, K.rouge)).join(""),
    parc: `<ellipse cx="0" cy="-10" rx="54" ry="22" fill="${K.feuille2}"/><ellipse cx="12" cy="-6" rx="17" ry="6" fill="${K.eau2}"/>` + arbre(-30, -8, 1.25) + arbre(34, -12, 1.1) + arbre(-6, -18, 1.45) + R(-20, -5, 14, 3, K.bois),
    halle: R(-38, -5, 76, 5, K.gris) + [-34, -16, 2, 20].map((x) => R(x, -27, 5, 24, K.mur)).join("") + R(-27, -14, 9, 9, K.or) + R(9, -13, 9, 8, K.rouge) + P("M-44-26l11-20H33l11 20z", "#e39a32") + P("M-14-46l14-11 14 11z", "#c97f1e"),
    tanneurs: maison(60, 30, K.rose, vitres([-24, 16], -22) + R(-10, -19, 20, 19, K.encre, 2) + O(-4, -58, 9, K.or) + O(8, -56, 9, K.blanc) + O(-7, -60, 1.3, K.encre) + O(-1, -60, 1.3, K.encre) + trait("M-8-55q4 4 8 0M4-52q4-4 8 0M5-58h1M11-58h1", K.encre, 1.5)),
    quai: R(-46, -7, 92, 9, K.bois, 2) + R(-38, -41, 4, 35, K.encre) + R(34, -41, 4, 35, K.encre) + P("M-42-42q42-15 84 0v7h-84z", K.rouge) + [-19, 0, 19].map((x, i) => O(x, -24, 5, ["#f2c9a0", "#8d5a3a", "#d99f6c"][i]) + R(x - 5, -19, 10, 12, [K.bleu, K.or, K.feuille][i], 2)).join("") + `<text x="44" y="-48" font-size="19" fill="${K.encre}">♫</text>`,
    pont: "",
    musee: maison(66, 27, "#5c9a78", vitres([-27, -14, 7, 20], -20) + R(-5, -15, 10, 15, K.tronc)) + P("M-21-47h42l-7 11h-28z", K.encre) + R(-2, -65, 3, 18, K.encre) + P("M2-64l15 13H2z", K.blanc),
    stade: `<ellipse cx="0" cy="-13" rx="48" ry="23" fill="${K.rouge}"/><ellipse cx="0" cy="-13" rx="39" ry="16" fill="${K.feuille}"/><ellipse cx="0" cy="-13" rx="10" ry="5" fill="none" stroke="#fff" stroke-width="1.5"/>` + trait("M0-29v32M-39-17v8M39-17v8", K.blanc, 1.5) + R(-46, -50, 3, 28, K.encre) + P("M-43-50l15 5-15 5z", K.or)
  };
  const fleuve = "M-420 470C-200 470 110 412 178 356S420 300 590 214S800 160 1000 140";

  // Le courant : des vaguelettes dispersées, jamais au milieu ni régulières (sinon, on dirait une route). Hauteur, tirets, durée, épaisseur.
  const COURANT = [[-15, [9, 118, 15, 71, 6, 164], 34, 2], [-7, [13, 187, 8, 96], 25, 2.5], [6, [7, 141, 17, 209], 31, 2], [14, [12, 83, 6, 152, 10, 117], 38, 2.5]];
  function personne(c) {
    const r = (x, y, l, h, k) => R(x, y, l, h, k);
    return `<g class="cj-pas">${r(-3, -4, 2, 4, c.bas)}${r(1, -4, 2, 4, c.bas)}${r(-4, -10, 8, 7, c.haut)}${r(-5, -9, 1, 4, c.peau)}${r(4, -9, 1, 4, c.peau)}${r(-4, -16, 8, 6, c.peau)}${r(-4, -18, 8, 3, c.cheveux)}${r(-4, -16, 1, 3, c.cheveux)}${r(-2, -14, 1, 2, K.encre)}${r(1, -14, 1, 2, K.encre)}${c.chapeau ? r(-5, -18, 10, 2, c.chapeau) + r(-3, -20, 6, 2, c.chapeau) : ""}</g>`;
  }
  const oie = `<path d="M-9-3q0-7 8-7h4v-8q0-4 4-4t4 4l4 1-4 2v9q0 6-7 6h-6q-7 0-7-3z" fill="#fff" stroke="${K.encre}" stroke-width="1"/><path d="M11-18l5 1.5-5 1.5z" fill="#f28a1c"/><circle cx="8" cy="-18" r="1" fill="${K.encre}"/>`;

  // Avant la Carte (F10) : un plan provisoire, griffonné au crayon. Il dit où sont les lieux, et rien d'autre.
  function planBrut(routes) {
    const petites = "M20 60H540M150 30V440M430 60V250M30 260H150M250 380V460M430 300V460";
    return `<filter id="cj-main" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="13"/></filter>`
      + R(-600, -600, 1800, 1700, "#f4f2ec") + `<g filter="url(#cj-main)">${trait(petites, "#d3d0c8", 2)}${trait(fleuve, "#bcd3de", 46)}${trait(fleuve, "#f4f2ec", 41)}${trait(fleuve, "#bcd3de", 2)}${trait(routes, "#8d8a84", 2.5)}</g>`
      + `<text x="548" y="30" text-anchor="end" class="cj-note">${window.VILLE.fr.t.planNote}</text>`;
  }

  const chat = P("M-7 0v-7q0-4 5-4h4q5 0 5 4v7z", "#e39a32") + P("M-7-9v-7l4 3h4l4-3v7z", "#e39a32") + O(-3, -11, 1, K.encre) + O(2, -11, 1, K.encre) + trait("M7-1q7 0 5-8", "#e39a32", 2.5);

  function creer(boite, o) {
    boite.querySelector("svg")?.remove();
    const NOMS = window.VILLE.fr.lieux, s = el("svg", { viewBox: `0 0 ${L} ${H}`, class: "plan-ville", role: "group", "aria-label": window.VILLE.fr.t.planVille });
    boite.prepend(s);
    const routes = Object.entries(LIEUX).map(([l, [x, y]]) => (l === "pont" ? "" : `M${(SUD.includes(l) ? RIVE : MAISON).join(" ")}L${x} ${y + 4}`)).join("") + `M${MAISON.join(" ")}V${RIVE[1]}`;
    const rues = el("g", { class: "cj-rues" }, s), fond = el("g", { class: "cj-belle" }, s);
    rues.innerHTML = planBrut(routes);
    fond.innerHTML = R(-600, -600, 1800, 1700, K.herbe) + [[60, 40], [330, 60], [520, 60], [30, 200], [390, 220], [280, 440], [120, 455], [450, 450], [180, 60], [540, 270]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="42" ry="12" fill="${K.herbe2}"/>`).join("")
      + trait(fleuve, "#4a9fcc", 56) + trait(fleuve, K.eau, 50) + COURANT.map(([y, tirets, duree, e]) => `<path class="cj-eau" d="${fleuve}" transform="translate(0 ${y})" fill="none" stroke="${K.eau2}" stroke-width="${e}" stroke-dasharray="${tirets.join(" ")}" stroke-linecap="round" style="--tour:-${tirets.reduce((a, b) => a + b)}px;animation-duration:${duree}s"/>`).join("")
      + trait(routes, K.bord, 17) + trait(routes, K.chemin, 13)
      + R(303, 262, 30, 66, "#8f5f36", 3) + [0, 1, 2, 3, 4, 5, 6].map((i) => R(306, 265 + i * 9, 24, 7, K.bois)).join("") + R(301, 258, 5, 74, K.gris, 2) + R(330, 258, 5, 74, K.gris, 2);
    // La rivière se pêche, les arbres se secouent, les maisons répondent.
    const onde = el("path", { d: fleuve, fill: "none", stroke: "transparent", "stroke-width": 44, class: "cj-peche" }, s), decor = el("g", { class: "cj-belle" }, s);
    decor.innerHTML = [[34, 70], [176, 78], [330, 118], [372, 74], [528, 92], [510, 196], [30, 170], [208, 262], [28, 262], [118, 312], [258, 446], [290, 398], [428, 372], [440, 448], [546, 300], [130, 448], [60, 452]].map(([x, y], i) => `<g class="cj-arbre" data-x="${x}" data-y="${y}" data-i="${i}">${arbre(x, y, 0.8 + (i % 3) * 0.15)}</g>`).join("")
      + [[300, 74, 1], [368, 176, 2], [496, 246 - 40, 0], [44, 122, 3], [176, 190 + 90, 1], [252, 92, 0], [432, 418, 2], [540, 440, 3], [150, 160, 2]].map(([x, y, t]) => `<g class="cj-maison" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})">${maison(24, 13, [K.rouge, K.bleu, "#e39a32", K.rose][t], R(-3, -9, 6, 9, K.tronc) + R(5, -10, 5, 5, K.vitre))}</g>`).join("");
    // Un indice pour le chat : sa queue rousse dépasse de l'arbre, et bouge.
    if (!o.auto && o.cycle >= 3 && !(o.secrets || []).includes("chat")) {
      const q = decor.querySelector('.cj-arbre[data-i="4"]'); if (q) q.insertAdjacentHTML("beforeend", `<g class="cj-queue" transform="translate(${+q.dataset.x + 7} ${+q.dataset.y - 13})"><circle cx="9" cy="10" r="15" fill="transparent"/><g>${trait("M0 0q9 3 7 11t5 8", "#e8781e", 4.5)}${trait("M11 16q1 2 1 3", "#fff6e3", 4.5)}</g></g>`);
    }
    const nuitee = el("rect", { x: -600, y: -600, width: 1800, height: 1700, class: "cj-nuit" }, s), trajet = el("path", { class: "cj-trajet" }, s), bestioles = el("g", {}, s), lieux = el("g", {}, s), piste = el("g", {}, s), dessus = el("g", {}, s), badges = el("g", { class: "cj-badges" }, dessus);
    // Les oies du fleuve : un clic, un morceau de pain. À force de manger, l'une d'elles devient Gontran.
    const OIES = [];
    [[110, 398], [440, 268]].forEach(([x, y], i) => { const g = el("g", { transform: `translate(${x} ${y})`, class: "cj-oie" }, bestioles); g.innerHTML = `<g class="cj-flotte" style="animation-delay:-${i}s"><circle cy="-8" r="26" fill="transparent"/><g class="cj-taille">${oie}</g></g>`; OIES.push({ x, y, g, pains: 0 }); g.addEventListener("click", () => o.auto || nourrir(OIES[i])); });
    const G = {};
    for (const l in LIEUX) {
      const [x, y] = LIEUX[l], g = G[l] = el("g", { class: "cj-lieu", transform: `translate(${x} ${y})`, "data-lieu": l, role: "button", tabindex: o.auto ? -1 : 0, "aria-label": NOMS[l].nom }, lieux), n = NOMS[l].nom, w = n.length * 6 + 14, bas = l === "pont" ? 0 : 8;
      el("ellipse", { cx: 0, cy: l === "pont" ? -8 : -14, rx: 54, ry: l === "pont" ? 40 : 34, class: "cj-halo" }, g);
      const d = el("g", { class: "cj-dessin" }, g); d.innerHTML = `<g class="cj-belle">${DESSINS[l]}</g><g class="cj-rues">${l === "pont" ? trait("M-9-30v44M9-30v44", "#5c5a56", 2.5) : trait("M-8-17l16 15M8-18l-15 17", "#5c5a56", 3.5)}</g>`;
      const nom = el("g", { class: "cj-etiquette", style: `transform-origin:0 ${bas}px` }, g);
      el("rect", { x: -w / 2, y: bas, width: w, height: 16, rx: 8, class: "cj-plaque" }, nom); el("text", { x: 0, y: bas + 11.8, class: "cj-nom" }, nom, n);
      const aller = () => o.auto || o.clic(l);
      g.addEventListener("click", aller); g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); aller(); } });
    }
    const epingle = el("g", { class: "cj-epingle", visibility: "hidden" }, dessus); epingle.innerHTML = `<g class="cj-saut"><path d="M0 0c-13-16-15-21-15-27a15 15 0 0 1 30 0c0 6-2 11-15 27z" fill="${K.rouge}" stroke="#fff" stroke-width="2"/><circle cy="-27" r="5.5" fill="#fff"/></g>`;
    const metres = el("g", {}, dessus), moi = el("g", { class: "cj-moi" }, piste);
    let pos = MAISON.slice(), fini = false, course = 0;
    const placer = () => moi.setAttribute("transform", `translate(${pos[0]} ${pos[1]}) scale(2.1)`);
    let ou = null, faim = false;
    // De la maison (null) ou d'un lieu à un autre : on change de rive par le pont, jamais par la rivière.
    const cote = (l) => (l && SUD.includes(l) ? RIVE : MAISON), but = (l) => (l === "pont" ? [318, 292] : [LIEUX[l][0], LIEUX[l][1] + 4]);
    const route = (l, de = null) => (l === "pont" ? [cote(de), but(l)] : de === "pont" ? [cote(l), but(l)] : cote(de) === cote(l) ? [cote(l), but(l)] : [cote(de), cote(l), but(l)]);
    const carteOk = () => o.on("F10") && !o.B("F10");
    // Avant la Carte (F10) : le plan provisoire. Après : la belle carte, et le nombre d'événements de chaque lieu.
    function habiller() {
      s.classList.toggle("brut", !carteOk()); badges.innerHTML = ""; if (!carteOk()) return;
      const n = {}; o.evenements().forEach((e) => { const l = o.C("F10") ? "place" : e.lieu; if (!(o.m("F10") && e.id === "contes")) n[l] = (n[l] || 0) + 1; });
      badges.innerHTML = Object.entries(n).map(([l, k]) => [LIEUX[l][0] + 36, LIEUX[l][1] - (l === "pont" ? 24 : 38), k]).concat(o.m("F10") ? [[420, 262, 1]] : []).map(([x, y, k]) => `<g transform="translate(${x} ${y})">${O(0, 0, 10, K.rouge)}<text y="4.5" class="cj-nom">${k}</text></g>`).join("");
    }
    // --- Les secrets de la ville : des surprises facultatives, jamais sur le chemin de l'étape en cours ---------------
    // La nuit, les voisins dorment : un « z z » au-dessus de chaque petite maison, jusqu'à ce qu'on toque.
    const dodos = el("g", { class: "cj-dodos" }, dessus);
    decor.querySelectorAll(".cj-maison").forEach((q) => { el("text", { x: +q.dataset.x + 8, y: +q.dataset.y - 30, "data-m": q.dataset.x }, dodos, "z z"); });
    const TX = window.VILLE.fr.secrets, vus = new Set(o.secrets || []), auHasard = (l) => l[Math.floor(Math.random() * l.length)];
    const trouver = (id, x, y) => { if (vus.has(id)) return; vus.add(id); fete(x, y, 24); setTimeout(() => !fini && o.secret(id), 700); };
    const dessusDe = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(s.getScreenCTM().inverse()); return [p.x, p.y]; };
    let peches = 0, voisins = new Set(), taupes = 0, averti = false;
    // On voit qu'on peut pêcher : la main devient une canne (site.css), un poisson saute, et une bulle le dit une fois.
    onde.addEventListener("pointerenter", (e) => { if (o.auto || averti || vus.has("peche")) return; averti = true; const [x, y] = dessusDe(e.clientX, e.clientY); parole(x, y - 22, TX.hamecon, 2000); });
    const minuteries = [], chaque = (ms, f) => minuteries.push(setInterval(() => !fini && !document.hidden && f(), ms));
    const passer = (g, etapes, duree) => { g.animate(etapes, { duration: duree }).onfinish = () => g.remove(); };
    if (!o.auto) chaque(7000, () => {
      if (vus.has("peche")) return;
      const [x, y] = [[388, 262], [160, 372]][Math.floor(Math.random() * 2)], g = el("g", { class: "cj-poisson" }, bestioles); g.innerHTML = P("M-9 0q9-9 17 0q-8 9-17 0l-6-5v10z", "#f28a1c") + O(4, -1, 1.3, K.encre);
      passer(g, [{ transform: `translate(${x - 18}px, ${y}px) rotate(-50deg)`, opacity: 0 }, { transform: `translate(${x - 10}px, ${y - 20}px) rotate(-30deg)`, opacity: 1, offset: 0.25 }, { transform: `translate(${x}px, ${y - 30}px)`, opacity: 1, offset: 0.5 }, { transform: `translate(${x + 10}px, ${y - 20}px) rotate(30deg)`, opacity: 1, offset: 0.75 }, { transform: `translate(${x + 18}px, ${y}px) rotate(50deg)`, opacity: 0 }], 1100);
    });
    // Cycle 4 : une taupe sort ici ou là. Cycle 5 : la nuit, des étoiles filantes.
    if (!o.auto && o.cycle >= 4) chaque(4500, () => {
      const [x, y] = auHasard([[196, 40], [340, 170], [36, 212], [506, 300], [300, 452], [450, 56], [420, 226]]), g = el("g", { class: "cj-taupe", transform: `translate(${x} ${y})` }, bestioles);
      g.innerHTML = `<circle cy="-8" r="22" fill="transparent"/><ellipse rx="17" ry="5" fill="#5b3f28"/><g class="cj-sort">${P("M-10 1v-12q0-10 10-10t10 10v12z", "#4b4650")}${O(0, -11, 3.2, "#f29ac0")}${O(-4, -15, 1.3, K.blanc)}${O(4, -15, 1.3, K.blanc)}</g>`;
      g.addEventListener("click", () => { parole(x, y - 28, TX.taupe[Math.min(2, taupes++)], 1800); g.remove(); if (taupes === 3) trouver("taupe", x, y - 10); }); setTimeout(() => g.remove(), 3200);
    });
    const filante = () => {
      if (fini || o.auto || o.cycle < 5 || !s.classList.contains("nuit")) return;
      const x = 40 + Math.random() * 260, y = 30 + Math.random() * 40, g = el("g", { class: "cj-etoile" }, dessus); g.innerHTML = `<circle r="36" fill="transparent"/>${P("M-46-20L-3-4L-4 3z", "#ffffff66")}${P("M0-9l2.6 6.2 6.7.5-5.1 4.3 1.6 6.5L0 4l-5.8 3.5 1.6-6.5-5.1-4.3 6.7-.5z", K.or)}`;
      g.addEventListener("click", (e) => { const [a, c] = dessusDe(e.clientX, e.clientY); g.remove(); parole(a, c - 12, TX.etoile, 2400); trouver("etoile", a, c); });
      passer(g, [{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${x + 230}px, ${y + 88}px)` }], 3400);
    };
    chaque(4000, filante);
    onde.addEventListener("click", (e) => {
      if (o.auto) return; const [x, y] = dessusDe(e.clientX, e.clientY), g = el("g", { transform: `translate(${x} ${y})`, class: "cj-bouchon" }, bestioles); g.innerHTML = `<ellipse rx="13" ry="5" fill="none" stroke="#fff" stroke-width="2"/>${O(0, -3, 4, K.rouge)}`;
      setTimeout(() => { g.remove(); if (fini) return; const k = peches++; parole(x, y - 14, k < 3 ? TX.peche[k] : auHasard(TX.peche.slice(3)), 2200); if (k >= 2) trouver("peche", x, y - 10); }, calme ? 1 : 750);
    });
    decor.addEventListener("click", (e) => {
      const a = e.target.closest(".cj-arbre"), m = e.target.closest(".cj-maison"); if (o.auto || !(a || m)) return;
      const q = a || m, x = +q.dataset.x, y = +q.dataset.y; q.classList.remove("bouge"); void q.getBoundingClientRect(); q.classList.add("bouge");
      if (a && q.dataset.i === "4" && o.cycle >= 3) { if (!q.querySelector(".cj-chat")) q.insertAdjacentHTML("beforeend", `<g class="cj-chat" transform="translate(${x + 14} ${y})">${chat}</g>`); parole(x, y - 32, TX.chat, 2200); q.querySelector(".cj-queue")?.remove(); return trouver("chat", x, y - 10); }
      parole(x, y - 32, auHasard(a ? TX.arbres : TX.voisins), 2200);
      if (m) { voisins.add(x); q.classList.add("eveil"); dodos.querySelector(`[data-m="${x}"]`)?.remove(); if (voisins.size >= 3 && o.cycle >= 3) trouver("voisins", x, y - 10); }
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
      aller.onfinish = () => { if (fini) return; q.g.querySelector(".cj-butin")?.remove(); q.g.querySelector(".cj-taille").insertAdjacentHTML("beforeend", `<g class="cj-butin" transform="translate(13 -12)">${butins[quoi]}</g>`); parole(but2[0], but2[1] - 48, TX.vol[quoi], 1900);
        q.g.animate([{ transform: la }, { transform: de }], { duration: calme ? 1 : 1500, delay: calme ? 0 : 350, easing: "ease-in", fill: "backwards" }).onfinish = () => { aller.cancel(); q.occupe = false; if (!fini) trouver(quoi, q.x, q.y - 20); }; };
    }
    const baptiser = (q) => { q.gontran = true; q.g.classList.add("gontran"); q.pains = 5; const t = q.g.querySelector(".cj-taille"); t.setAttribute("transform", "scale(2.25)"); t.insertAdjacentHTML("beforeend", P("M2-22l2-7 3 4 3-4 2 7z", K.or)); };
    if (vus.has("pain")) baptiser(OIES[0]);
    function nourrir(q) {
      if (q.gontran) return voler(q);
      const grosse = q.pains >= 5; q.pains = Math.min(6, q.pains + 1);
      const c = el("g", {}, dessus); c.innerHTML = R(-5, -4, 10, 7, "#c98a3d", 2);
      c.animate([{ transform: `translate(${q.x + 40}px, ${q.y - 70}px)` }, { transform: `translate(${q.x + 12}px, ${q.y - 12}px)` }], { duration: calme ? 1 : 320, easing: "ease-in" }).onfinish = () => {
        c.remove(); if (fini) return; dessus.querySelectorAll(".cj-parole").forEach((z) => z.remove()); q.g.querySelector(".cj-taille").setAttribute("transform", `scale(${1 + q.pains * 0.25})`);
        if (q.pains >= 5 && !grosse && !OIES.some((z) => z.gontran)) { baptiser(q); parole(q.x, q.y - 62, TX.gontran, 2800); trouver("pain", q.x, q.y - 30); }
        else parole(q.x, q.y - 28 - q.pains * 6, window.VILLE.fr.t.kronk);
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
      retour() { course++; ou = null; pos = MAISON.slice(); placer(); },
      // La fiche ouverte sur le site aide dans la ville : la carte (F10) plante une épingle, « Autour de moi » (F05) dit la distance.
      fiche(e) {
        metres.innerHTML = ""; trajet.setAttribute("d", ""); let p = null;
        if (e && carteOk()) p = o.C("F10") ? LIEUX.place : o.m("F10") && e.id === "contes" ? [420, 290] : LIEUX[e.lieu];
        epingle.setAttribute("visibility", p ? "visible" : "hidden"); if (p) epingle.setAttribute("transform", `translate(${p[0]} ${p[1] - 34})`);
        if (!e) return;
        if (o.on("F05") && !o.B("F05")) { const d = Math.round(route(e.lieu).reduce((t, q, i, r) => t + (i ? Math.hypot(q[0] - r[i - 1][0], q[1] - r[i - 1][1]) : 0), 0) * 0.3) * 10, t = o.m("F05") ? (d / 1609).toFixed(2) + " mi" : d + " m"; metres.innerHTML = `<g transform="translate(${MAISON[0] + 52} ${MAISON[1] - 8})"><rect x="-31" y="-15" width="62" height="21" rx="10" fill="#1273ea"/><text y="0" class="cj-nom">${t}</text></g>`; }
        if (o.itineraire) trajet.setAttribute("d", "M" + route(e.lieu).map((q) => q.join(" ")).join("L"));
      },
      viser(oui) { s.classList.toggle("vise", oui); if (oui && !faim && !o.auto && !vus.has("pain")) { faim = true; setTimeout(() => !fini && parole(OIES[0].x, OIES[0].y - 28, window.VILLE.fr.t.faim, 2600), 900); } },
      parole: (t, ms) => parole(pos[0], pos[1] - 44, t, ms), bouger: () => fete(pos[0], pos[1] - 20, 30, true), fete: () => fete(pos[0], pos[1] - 20),
      nuit(oui) { s.classList.toggle("nuit", oui); if (oui) setTimeout(filante, 900); }, faitNuit: () => s.classList.contains("nuit"),
      allumer(l) { G[l].classList.add("allume"); fete(LIEUX[l][0], LIEUX[l][1] - 30, 22); },
      // Le bouquet final, et Gontran, l'oie géante, qui traverse la ville.
      bouquet(seul) {
        for (let i = 0; i < 9; i++) setTimeout(() => !fini && fete(70 + Math.random() * 420, 40 + Math.random() * 120, 34, true), i * 380);
        if (seul) return;
        const g = el("g", {}, dessus); g.innerHTML = `<g transform="scale(3.4)">${oie}</g>`; parole(280, 250, window.VILLE.fr.t.gontran, 3600);
        g.animate([{ transform: "translate(-60px, 372px)" }, { transform: `translate(${L + 60}px, 372px)` }], { duration: calme ? 1 : 4200 }).onfinish = () => g.remove();
      },
      arreter() { fini = true; mesure.disconnect(); minuteries.forEach(clearInterval); s.remove(); }
    };
  }
  window.CarteJeu = { creer, LIEUX, lieux: Object.keys(LIEUX) };
})();
