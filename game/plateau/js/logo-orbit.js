// Le logo d'Helioso Orbit : le soleil au centre (le pilotage), une orbite au trait fin,
// et 6 planètes posées dessus (les 6 stations du cycle). Une planète est allumée en sarcelle :
// la station où le travail se trouve, comme sur le plateau.
// Le logo retenu (29 nov. 2026) est la variante « ellipse » : l'orbite inclinée de 20°, large et ouverte
// (réglage D3), vue de biais. La variante « cercle » (vue de dessus, comme le plateau) reste disponible :
// index.html?logo=cercle
// Les couleurs passent par les classes CSS (.logo-orbit-…), jamais en dur.

(function () {
  const NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // Variante « cercle » : l'orbite vue de dessus, les planètes tous les 60 degrés.
  function cercle(svg) {
    const c = 32, r = 24;
    el("circle", { cx: c, cy: c, r: 13, class: "logo-orbit-halo" }, svg);
    el("circle", { cx: c, cy: c, r, class: "logo-orbit-trait" }, svg);
    // La planète tourne doucement sur l'orbite (animation CSS sur le groupe, sur l'accueil).
    const planetes = el("g", { class: "logo-orbit-planetes" }, svg);
    for (let k = 0; k < 6; k++) {
      const a = ((-150 + k * 60) * Math.PI) / 180;
      el("circle", {
        cx: (c + r * Math.cos(a)).toFixed(2),
        cy: (c + r * Math.sin(a)).toFixed(2),
        r: k === 1 ? 4.6 : 3.6,
        class: k === 1 ? "logo-orbit-planete allumee" : "logo-orbit-planete"
      }, planetes);
    }
    el("circle", { cx: c, cy: c, r: 9, class: "logo-orbit-soleil" }, svg);
  }

  // Variante « ellipse » : l'orbite inclinée, vue de biais. La moitié arrière de l'orbite
  // passe derrière le soleil, la moitié avant devant ; les planètes de devant sont plus grosses.
  // reglage : { incl, rx, ry } pour essayer d'autres inclinaisons (par défaut, les valeurs retenues).
  function ellipse(svg, reglage) {
    const o = Object.assign({ incl: -20, rx: 33, ry: 15 }, reglage);
    const c = 32, rx = o.rx, ry = o.ry, incl = o.incl;
    const g = el("g", { transform: `rotate(${incl} ${c} ${c})` });
    const point = (deg) => {
      const a = (deg * Math.PI) / 180;
      return [c + rx * Math.cos(a), c + ry * Math.sin(a)];
    };
    const arc = (de, a) => {
      const [x1, y1] = point(de), [x2, y2] = point(a);
      return `M${x1.toFixed(2)},${y1.toFixed(2)}A${rx},${ry} 0 0 1 ${x2.toFixed(2)},${y2.toFixed(2)}`;
    };
    // Les planètes, tous les 60 degrés ; derrière (sinus < 0) ou devant le soleil.
    // Décalées de 30 degrés : aucune planète ne se cache derrière le soleil ; la planète allumée est devant.
    const angles = [-120, 60, 0, 120, 180, -60];
    const planete = (deg, k, parent) => {
      const [x, y] = point(deg);
      const devant = Math.sin((deg * Math.PI) / 180) > 0;
      el("circle", {
        cx: x.toFixed(2), cy: y.toFixed(2),
        r: (devant ? 3.8 : 2.8) + (k === 1 ? 0.8 : 0),
        class: (k === 1 ? "logo-orbit-planete allumee" : "logo-orbit-planete") + (devant ? "" : " arriere")
      }, parent);
    };

    el("circle", { cx: c, cy: c, r: 12, class: "logo-orbit-halo" }, svg);
    svg.appendChild(g);
    // 1. L'arrière : la moitié haute de l'orbite et ses planètes.
    el("path", { d: arc(180, 360), class: "logo-orbit-trait arriere" }, g);
    angles.forEach((d, k) => { if (Math.sin((d * Math.PI) / 180) <= 0) planete(d, k, g); });
    // 2. Le soleil, par-dessus.
    el("circle", { cx: c, cy: c, r: 8.5, class: "logo-orbit-soleil" }, g);
    // 3. L'avant : la moitié basse de l'orbite et ses planètes, devant le soleil.
    el("path", { d: arc(0, 180), class: "logo-orbit-trait" }, g);
    angles.forEach((d, k) => { if (Math.sin((d * Math.PI) / 180) > 0) planete(d, k, g); });
  }

  // classe : une classe en plus (par exemple pour la taille) ; titre : le texte lu par les lecteurs d'écran.
  // variante : "ellipse" (par défaut, le logo retenu) ou "cercle".
  window.logoOrbit = function (classe, titre, variante, reglage) {
    const v = variante || new URLSearchParams(location.search).get("logo") || "ellipse";
    // L'ellipse est plus large que haute : sa zone de dessin est élargie (80 × 64).
    const svg = el("svg", { viewBox: v === "ellipse" ? "-8 0 80 64" : "0 0 64 64", class: `logo-orbit logo-orbit-${v} ${classe || ""}`, role: "img", "aria-label": titre || "" });
    (v === "ellipse" ? ellipse : cercle)(svg, reglage);
    return svg;
  };
})();
