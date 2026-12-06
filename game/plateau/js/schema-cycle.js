// Le schéma du cycle : pendant l'accueil, quand K6 présente les six temps, un grand cercle
// apparaît au centre du plateau vide, et les temps s'y posent un à un, chacun relié au suivant par une flèche.
// Chaque temps est posé à la place de la station qui lui correspond sur l'orbite du plateau
// (Brief au Backlog, Planning au Prompt, Build au Build, Test au Test, Release à la Release,
// Review au Feedback) : le joueur retrouve ensuite le même cycle, aux mêmes endroits.
// Le lecteur appelle SchemaCycle.montrer("brief") quand le projecteur éclaire un temps du bandeau.
// Les couleurs passent par les classes CSS (.schema-…), jamais en dur.

(function () {
  const NS = "http://www.w3.org/2000/svg";
  // Le centre et l'ellipse : exactement ceux de l'orbite du plateau (js/plateau.js, G), dans le même cadre
  // que le plateau pendant l'accueil : chaque pastille est posée pile là où apparaîtra sa station.
  const CX = 700, CY = 500, RX = 400, RY = 320, CADRE = "40 48 1340 982";
  let racine = null;

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const point = (deg) => [CX + RX * Math.cos((deg * Math.PI) / 180), CY + RY * Math.sin((deg * Math.PI) / 180)];

  // conteneur : l'élément HTML où dessiner ; S : le scénario ; t : la traduction.
  function dessiner(conteneur, S, t) {
    conteneur.innerHTML = "";
    const svg = el("svg", { viewBox: CADRE, class: "schema-svg", role: "img", "aria-label": t("schema.titre") }, conteneur);
    const defs = el("defs", {}, svg);
    el("path", { d: "M0,0 L10,5 L0,10 z", class: "schema-pointe-forme" },
      el("marker", { id: "schema-pointe", viewBox: "0 0 10 10", refX: 7, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs));

    // L'ellipse, en pointillé léger : le chemin que suit chaque cycle, comme l'orbite du plateau.
    el("ellipse", { cx: CX, cy: CY, rx: RX, ry: RY, class: "schema-cercle" }, svg);

    // Au centre : « Un cycle », et sa durée.
    el("text", { x: CX, y: CY - 6, class: "schema-centre" }, svg).textContent = t("schema.centre");
    el("text", { x: CX, y: CY + 40, class: "schema-centre-duree" }, svg).textContent = t("schema.duree");

    // L'angle de chaque temps : celui de sa station sur le plateau (S.stations, dans le même ordre que S.temps).
    const angle = (k) => S.stations[k % S.stations.length].angle, rayonPastille = 60;   // la taille d'une station du plateau
    // Les flèches d'abord (sous les pastilles) : de chaque temps vers le suivant, le long du cercle.
    S.temps.forEach((tp, k) => {
      // La flèche part et arrive au bord des pastilles (l'écart dépend du rayon local de l'ellipse).
      const a1 = angle(k), a2 = angle(k + 1) + (k + 1 >= S.stations.length ? 360 : 0);
      const rayon = (a) => Math.hypot(RX * Math.sin((a * Math.PI) / 180), RY * Math.cos((a * Math.PI) / 180));
      const ecart = (a) => (rayonPastille / rayon(a)) * (180 / Math.PI) + 4;
      const [x1, y1] = point(a1 + ecart(a1)), [x2, y2] = point(a2 - ecart(a2));
      el("path", {
        d: `M${x1.toFixed(1)},${y1.toFixed(1)} A${RX},${RY} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)}`,
        class: "schema-fleche", "data-temps": tp, pathLength: 1, "marker-end": "url(#schema-pointe)"
      }, svg);
    });
    // Puis les pastilles : le numéro, le nom du temps, et ce qu'on y fait.
    S.temps.forEach((tp, k) => {
      const deg = angle(k);
      const [x, y] = point(deg);
      const g = el("g", { class: "schema-temps", "data-temps": tp, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, svg);
      const corps = el("g", { class: "schema-temps-corps" }, g);
      el("circle", { r: rayonPastille, class: "schema-pastille" }, corps);
      el("text", { y: 16, class: "schema-numero" }, corps).textContent = String(k + 1);
      // Le nom et la phrase : sur le côté pour les temps de gauche et de droite, en dessous pour ceux
      // du haut et du bas (pour celui du haut, à l'intérieur de l'orbite, faute de place au-dessus).
      const dehors = Math.abs(Math.sin((deg * Math.PI) / 180)) >= 0.9 ? 1 : 0;
      const cote = Math.cos((deg * Math.PI) / 180);
      const lx = dehors ? 0 : (cote > 0 ? 1 : -1) * (rayonPastille + 20);
      const ly = dehors ? rayonPastille + 44 : -6;
      const ancre = dehors ? "middle" : cote > 0 ? "start" : "end";
      el("text", { x: lx, y: ly, "text-anchor": ancre, class: "schema-nom" }, corps).textContent = t("temps." + tp);
      el("text", { x: lx, y: ly + 36, "text-anchor": ancre, class: "schema-phrase" }, corps).textContent = t("schema." + tp);
    });
    racine = svg;
  }

  // Fait apparaître un temps (et la flèche du temps précédent vers lui), et l'allume.
  // Les temps d'avant restent visibles. null : plus rien d'allumé.
  // "tout" : le cycle entier d'un coup, sans temps allumé (la démo courte).
  function montrer(tp) {
    if (!racine) return;
    racine.querySelectorAll(".schema-temps.actif").forEach((e) => e.classList.remove("actif"));
    if (!tp) return;
    if (tp === "tout") { racine.querySelectorAll(".schema-temps, .schema-fleche").forEach((e) => e.classList.add("visible")); return; }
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
