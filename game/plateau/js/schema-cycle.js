// Le schéma du cycle : pendant l'accueil, quand K6 présente les six temps, un grand cercle
// apparaît au centre du plateau vide, et les temps s'y posent un à un (Brief en haut, puis dans
// le sens des aiguilles d'une montre), chacun relié au suivant par une flèche.
// Le lecteur appelle SchemaCycle.montrer("brief") quand le projecteur éclaire un temps du bandeau.
// Les couleurs passent par les classes CSS (.schema-…), jamais en dur.

(function () {
  const NS = "http://www.w3.org/2000/svg";
  const C = 300, R = 200;          // centre et rayon du cercle (unités du viewBox 600 × 600)
  let racine = null;

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const point = (deg, r) => [C + r * Math.cos((deg * Math.PI) / 180), C + r * Math.sin((deg * Math.PI) / 180)];

  // conteneur : l'élément HTML où dessiner ; S : le scénario ; t : la traduction.
  function dessiner(conteneur, S, t) {
    conteneur.innerHTML = "";
    const svg = el("svg", { viewBox: "0 0 600 600", class: "schema-svg", role: "img", "aria-label": t("schema.titre") }, conteneur);
    const defs = el("defs", {}, svg);
    el("path", { d: "M0,0 L10,5 L0,10 z", class: "schema-pointe-forme" },
      el("marker", { id: "schema-pointe", viewBox: "0 0 10 10", refX: 7, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs));

    // Le cercle, en pointillé léger : le chemin que suit chaque cycle.
    el("circle", { cx: C, cy: C, r: R, class: "schema-cercle" }, svg);

    // Au centre : « Un cycle », et sa durée.
    el("text", { x: C, y: C - 4, class: "schema-centre" }, svg).textContent = t("schema.centre");
    el("text", { x: C, y: C + 26, class: "schema-centre-duree" }, svg).textContent = t("schema.duree");

    const n = S.temps.length, pas = 360 / n, rayonPastille = 34;
    // Les flèches d'abord (sous les pastilles) : de chaque temps vers le suivant, le long du cercle.
    S.temps.forEach((tp, k) => {
      const ecart = (rayonPastille / R) * (180 / Math.PI) + 4;    // la flèche part et arrive au bord des pastilles
      const [x1, y1] = point(-90 + k * pas + ecart, R), [x2, y2] = point(-90 + (k + 1) * pas - ecart, R);
      el("path", {
        d: `M${x1.toFixed(1)},${y1.toFixed(1)} A${R},${R} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)}`,
        class: "schema-fleche", "data-temps": tp, pathLength: 1, "marker-end": "url(#schema-pointe)"
      }, svg);
    });
    // Puis les pastilles : le numéro, le nom du temps, et ce qu'on y fait.
    S.temps.forEach((tp, k) => {
      const deg = -90 + k * pas;
      const [x, y] = point(deg, R);
      const g = el("g", { class: "schema-temps", "data-temps": tp, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, svg);
      const corps = el("g", { class: "schema-temps-corps" }, g);
      el("circle", { r: rayonPastille, class: "schema-pastille" }, corps);
      el("text", { y: 9, class: "schema-numero" }, corps).textContent = String(k + 1);
      // Le nom et la phrase, à l'extérieur du cercle (au-dessus pour le haut, en dessous pour le bas).
      const dehors = Math.sin((deg * Math.PI) / 180) <= -0.9 ? -1 : Math.sin((deg * Math.PI) / 180) >= 0.9 ? 1 : 0;
      const cote = Math.cos((deg * Math.PI) / 180);
      const lx = dehors ? 0 : (cote > 0 ? 1 : -1) * (rayonPastille + 12);
      const ly = dehors ? dehors * (rayonPastille + 26) - (dehors < 0 ? 18 : 0) : -4;
      const ancre = dehors ? "middle" : cote > 0 ? "start" : "end";
      el("text", { x: lx, y: ly, "text-anchor": ancre, class: "schema-nom" }, corps).textContent = t("temps." + tp);
      el("text", { x: lx, y: ly + 22, "text-anchor": ancre, class: "schema-phrase" }, corps).textContent = t("schema." + tp);
    });
    racine = svg;
  }

  // Fait apparaître un temps (et la flèche du temps précédent vers lui), et l'allume.
  // Les temps d'avant restent visibles. null : plus rien d'allumé.
  function montrer(tp) {
    if (!racine) return;
    racine.querySelectorAll(".schema-temps.actif").forEach((e) => e.classList.remove("actif"));
    if (!tp) return;
    const ordre = [...racine.querySelectorAll(".schema-temps")].map((e) => e.dataset.temps);
    const k = ordre.indexOf(tp);
    if (k < 0) return;
    for (let i = 0; i <= k; i++) {
      racine.querySelector(`.schema-temps[data-temps="${ordre[i]}"]`).classList.add("visible");
      if (i > 0) racine.querySelector(`.schema-fleche[data-temps="${ordre[i - 1]}"]`).classList.add("visible");
    }
    // Au dernier temps, la flèche qui revient au premier : le cycle recommence.
    if (k === ordre.length - 1) racine.querySelector(`.schema-fleche[data-temps="${tp}"]`).classList.add("visible");
    racine.querySelector(`.schema-temps[data-temps="${tp}"]`).classList.add("actif");
  }

  window.SchemaCycle = { dessiner, montrer };
})();
