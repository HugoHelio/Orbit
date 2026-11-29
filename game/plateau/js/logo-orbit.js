// Le logo d'Helioso Orbit : le soleil au centre (le pilotage), une orbite au trait fin,
// et 6 planètes posées dessus (les 6 stations du cycle). Une planète est allumée en sarcelle :
// la station où le travail se trouve, comme sur le plateau.
// Les couleurs passent par les classes CSS (.logo-orbit-…), jamais en dur.

(function () {
  const NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // classe : une classe en plus (par exemple pour la taille) ; titre : le texte lu par les lecteurs d'écran.
  window.logoOrbit = function (classe, titre) {
    const svg = el("svg", { viewBox: "0 0 64 64", class: "logo-orbit " + (classe || ""), role: "img", "aria-label": titre || "" });
    const c = 32, r = 24;

    // Le halo du soleil, puis l'orbite, au trait fin.
    el("circle", { cx: c, cy: c, r: 13, class: "logo-orbit-halo" }, svg);
    el("circle", { cx: c, cy: c, r, class: "logo-orbit-trait" }, svg);

    // Les 6 planètes, tous les 60 degrés, en commençant en haut à gauche (le Backlog sur le plateau).
    // La planète tourne doucement sur l'orbite (animation CSS sur le groupe).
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

    // Le soleil.
    el("circle", { cx: c, cy: c, r: 9, class: "logo-orbit-soleil" }, svg);
    return svg;
  };
})();
