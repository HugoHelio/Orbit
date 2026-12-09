// L'annonce d'un nouveau cycle (ou la fin de la démo) : une grande carte au centre du plateau (« Cycle 2 » et son titre),
// reliée par un trait en pointillé au rond de ce cycle, dans le compteur des cycles en haut à droite.
// Elle se ferme par « Continuer », ou après un temps de lecture quand la démo se joue toute seule.
// Les couleurs passent par les classes CSS (.annonce-…), jamais en dur.

(function () {
  const NS = "http://www.w3.org/2000/svg";
  let t;

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function init(options) { t = options.traduire; }

  // Le trait en pointillé, de la carte vers le rond du cycle : un SVG posé sur toute la fenêtre.
  function tracerTrait(carte, rond) {
    const a = carte.getBoundingClientRect(), b = rond.getBoundingClientRect();
    const x1 = a.right - 40, y1 = a.top, x2 = b.left + b.width / 2, y2 = b.bottom + 6;
    const svg = el("svg", { class: "annonce-trait", width: innerWidth, height: innerHeight }, document.body);
    const defs = el("defs", {}, svg);
    el("path", { d: "M0,0 L10,5 L0,10 z", class: "annonce-pointe" },
      el("marker", { id: "annonce-pointe", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 8, markerHeight: 8, orient: "auto" }, defs));
    // Une courbe douce, qui monte vers la droite.
    const cx = x1 + (x2 - x1) * 0.15, cy = y2 + (y1 - y2) * 0.15;
    el("path", { d: `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`, class: "annonce-ligne", "marker-end": "url(#annonce-pointe)" }, svg);
    return svg;
  }

  // o : { cycle: le numéro du cycle qui commence, lire: le temps d'ouverture en ms à ×1 }
  // o.fin : la carte de fin de la démo (le cycle o.cycle est terminé, merci d'avoir suivi la démo).
  async function montrer(o) {
    const couche = document.getElementById("couche-cartes");
    const fond = h("div", "couche-fond aig-fond annonce-fond");
    fond.style.cursor = "default";
    couche.insertBefore(fond, couche.firstChild);
    const carte = h("div", "annonce-cycle" + (o.fin ? " annonce-fin" : ""), undefined, fond);
    if (o.fin) {
      h("div", "annonce-fini", t("annonce.fini").replace("{n}", o.cycle), carte);
      h("div", "annonce-numero titre-police", t("annonce.demo.titre"), carte);
      h("div", "annonce-titre", t("annonce.demo.merci"), carte);
      // Les 3 leçons de la démo, chacune avec ce que le joueur vient de voir (js/lecons.js).
      // o.appel (la démo courte) : pas de bilan, mais un bouton qui ouvre la page d'Orbit sur le site.
      if (!o.appel) Lecons.bilan(carte);
      h("p", "annonce-texte", t("annonce.demo.texte"), carte);
      if (o.appel) {
        const lien = h("a", "couche-bouton annonce-appel", t("annonce.demo.jouer"), carte);
        lien.href = o.appel;
        lien.target = "_blank";
        lien.rel = "noopener";
      }
    } else {
      h("div", "annonce-fini", t("annonce.fini").replace("{n}", o.cycle - 1), carte);
      h("div", "annonce-numero titre-police", t("tableau.cycle").replace("{n}", o.cycle), carte);
      h("div", "annonce-titre", t("cycle." + o.cycle + ".titre"), carte);
      h("p", "annonce-texte", t("annonce.texte").replace("{n}", o.cycle), carte);
    }
    const bouton = h("button", "couche-bouton aig-aide bouton-continuer", t(o.fin ? "annonce.demo.fermer" : "pioche.continuer"), fond);

    // Le rond du cycle qui commence clignote, et le trait le relie à la carte.
    const rond = document.querySelectorAll("#anneaux .anneau")[o.cycle - 1];
    if (rond) rond.classList.add("annonce");
    requestAnimationFrame(() => fond.classList.add("visible"));
    await Anim.pause(400);
    const trait = rond && !document.body.classList.contains("saut") ? tracerTrait(carte, rond) : null;

    await Pioches.attendre(bouton, o.lire || 9000);
    if (trait) trait.remove();
    if (rond) rond.classList.remove("annonce");
    fond.classList.remove("visible");
    await Anim.pause(250);
    fond.remove();
  }

  window.AnnonceCycle = { init, montrer };
})();
