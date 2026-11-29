// La fiche « Lire un ticket » : un ticket du Backlog, agrandi, avec des repères numérotés
// et une légende pour chacun (le numéro et le nom, la lettre du responsable, les étoiles, les cases d'effort).
// Elle s'ouvre au-dessus du plateau, comme le panneau d'aiguillage, et se ferme par « Continuer » ou après un temps.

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

  // o : { f: la fonctionnalité à montrer (une tuile du Backlog), lire: le temps d'ouverture en ms à ×1 }
  async function montrer(o) {
    const tuile = Plateau.elementTuile(o.f);
    if (!tuile) return;
    const def = Plateau.def(o.f);
    const l = Number(tuile.querySelector(".tuile-fond").getAttribute("width"));
    const couche = document.getElementById("couche-cartes");

    const fond = h("div", "couche-fond aig-fond fiche-fond");
    fond.style.cursor = "default";
    couche.insertBefore(fond, couche.firstChild);
    const panneau = h("div", "aiguillage fiche-ticket", undefined, fond);
    const entete = h("div", "aig-entete", undefined, panneau);
    h("span", "aig-icone", "?", entete);
    h("span", "aig-titre", t("fiche.titre"), entete);
    h("div", "aig-question", t("fiche.sous").replace("{f}", Plateau.idBase(o.f)), panneau);

    // Le ticket agrandi : une copie de la tuile, et les repères numérotés posés dessus.
    const svg = el("svg", { viewBox: `-14 -16 ${l + 28} 66`, class: "plateau fiche-ticket-svg" });
    panneau.appendChild(svg);
    const copie = tuile.cloneNode(true);
    copie.removeAttribute("transform");
    copie.removeAttribute("tabindex");
    copie.classList.remove("nouvelle");
    svg.appendChild(copie);
    const xEfforts = l - 12 - (def.efforts * 15) / 2 - 1;
    const reperes = [
      { n: 1, x: 66, y: -8 },             // le numéro et le nom
      { n: 2, x: -6, y: 33 },             // la lettre du responsable
      { n: 3, x: 44 + def.etoiles * 5, y: 44 },   // les étoiles
      { n: 4, x: xEfforts, y: 44 }        // les cases d'effort
    ];
    reperes.forEach((r) => {
      const g = el("g", { class: "fiche-repere", transform: `translate(${r.x},${r.y})` }, svg);
      el("circle", { r: 6 }, g);
      el("text", { y: 2.6, "text-anchor": "middle" }, g).textContent = String(r.n);
    });

    // La légende : un numéro, un texte.
    const lettre = t("role." + def.resp + ".court"), nomResp = t("role." + def.resp);
    const liste = h("ol", "fiche-legende", undefined, panneau);
    [
      t("fiche.l1").replace("{id}", Plateau.idBase(o.f)).replace("{nom}", Plateau.nomF(o.f)),
      t("fiche.l2").replace("{lettre}", lettre).replace("{role}", nomResp),
      t("fiche.l3").replace("{n}", def.etoiles).replace("{gamers}", def.etoiles * 25),
      t("fiche.l4").replace("{n}", def.efforts)
    ].forEach((txt, i) => {
      const li = h("li", "", undefined, liste);
      h("span", "fiche-num", String(i + 1), li);
      h("span", "", txt, li);
    });

    const bouton = h("button", "couche-bouton aig-aide", t("pioche.continuer"), fond);
    requestAnimationFrame(() => fond.classList.add("visible"));
    await new Promise((ok) => {
      let fini = false;
      const finir = () => { if (!fini) { fini = true; ok(); } };
      bouton.addEventListener("click", finir, { once: true });
      if (Pioches.estAuto()) Anim.pause(o.lire || 12000).then(finir);
    });
    fond.classList.remove("visible");
    await Anim.pause(250);
    fond.remove();
  }

  window.FicheTicket = { init, montrer };
})();
