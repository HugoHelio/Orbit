// Les 3 leçons de la démo (GDD 0.33) : avec l'IA, le goulot n'est plus le code.
// Il passe en amont, à la définition des specs, et en aval, à la review : deux étapes humaines.
//
// - Le schéma du goulot : trois cases, Specs | Code | Review, dans le coin du plateau.
//   Les trois cases ont la même taille. Devant les cases des humains (Specs, Review), les tâches s'empilent,
//   comme dans les files d'attente du plateau : c'est là que ça bloque. Dans la case de l'agent (Code), elles filent.
//   Chaque case s'allume quand sa leçon se joue (la pile monte, ou les tâches se mettent à filer).
// - La carte « Leçon n / 3 » : elle s'ouvre au moment où la leçon se joue, puis s'envole vers sa case.
// - Le bilan : les trois leçons, avec ce que le joueur a vu, sur la carte de fin de la démo.
// Les couleurs passent par les classes CSS (.lecon-…), jamais en dur. Les textes sont des clés du scénario.

(function () {
  let t;
  // Les trois temps, dans l'ordre du cycle : qui fait le travail (les humains ou l'agent).
  const LECONS = [{ n: 1, qui: "humain" }, { n: 2, qui: "agent" }, { n: 3, qui: "humain" }];

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }

  // Les icônes : une personne pour les humains, le signe du code pour l'agent (comme le badge de PIX).
  const ICONES = {
    humain: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',
    agent: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>'
  };

  // Le tuyau : les trois cases, reliées par une flèche. allumees : le nombre de cases déjà allumées.
  // cible : la case qu'on désigne (sur la carte d'une leçon).
  function tuyau(o) {
    o = o || {};
    const d = h("div", "lecons-tuyau" + (o.classe ? " " + o.classe : ""));
    LECONS.forEach((l, k) => {
      if (k) h("span", "lecons-fleche", "›", d);
      const c = h("div", "lecon-case lecon-" + l.qui, undefined, d);
      c.dataset.lecon = l.n;
      if (l.n <= (o.allumees || 0)) c.classList.add("allumee");
      if (l.n === o.cible) c.classList.add("cible", "allumee");
      h("span", "lecon-etat", t("lecon." + l.n + ".etat"), c);
      // Devant un goulot, une pile de tâches qui attendent ; dans le code, des tâches qui filent.
      const taches = h("span", l.qui === "humain" ? "lecon-pile" : "lecon-flux", undefined, c);
      for (let k = 0; k < (l.qui === "humain" ? 4 : 2); k++) h("i", undefined, undefined, taches);
      const ic = h("span", "lecon-icone", undefined, c);
      ic.innerHTML = ICONES[l.qui];
      h("span", "lecon-nom", t("lecon." + l.n + ".nom"), c);
      h("span", "lecon-qui", t("lecon.qui." + l.qui), c);
    });
    return d;
  }

  // Dessine le schéma du plateau (toutes les cases éteintes) et celui de la carte d'accueil.
  function dessiner() {
    const plateau = document.getElementById("lecons");
    if (plateau) plateau.replaceChildren(h("div", "lecons-titre", t("lecons.titre")), tuyau());
    const accueil = document.getElementById("accueil-lecons");
    if (accueil) accueil.replaceChildren(tuyau({ classe: "lecons-tuyau-accueil", allumees: 3 }));
  }

  // Allume la case d'une leçon sur le plateau (elle brille un instant, sauf pendant un retour en arrière).
  function allumer(n) {
    const c = document.querySelector(`#lecons .lecon-case[data-lecon="${n}"]`);
    if (!c) return;
    c.classList.add("allumee");
    if (!document.body.classList.contains("saut")) Anim.rejouer(c, "vient-de-s-allumer");
  }

  // Annonce une leçon à venir (la démo courte, pour la leçon 3) : sa case clignote, sans s'allumer.
  function annoncer(n) {
    const c = document.querySelector(`#lecons .lecon-case[data-lecon="${n}"]`);
    if (c) c.classList.add("a-venir");
  }

  // La carte d'une leçon. o : { n: 1, 2 ou 3, lire: le temps d'ouverture en ms à ×1 }.
  // Elle se ferme par « Continuer » (ou après le temps de lecture), puis s'envole vers sa case du plateau.
  async function montrer(o) {
    const couche = document.getElementById("couche-cartes");
    const fond = h("div", "couche-fond aig-fond lecon-fond");
    fond.style.cursor = "default";
    couche.insertBefore(fond, couche.firstChild);
    const carte = h("div", "lecon-carte", undefined, fond);
    h("div", "lecon-etiquette", t("lecon.etiquette").replace("{n}", o.n), carte);
    h("div", "lecon-titre titre-police", t("lecon." + o.n + ".titre"), carte);
    h("p", "lecon-texte", t("lecon." + o.n + ".texte"), carte);
    carte.appendChild(tuyau({ classe: "lecons-tuyau-carte", allumees: o.n - 1, cible: o.n }));
    const bouton = h("button", "couche-bouton aig-aide bouton-continuer", t("pioche.continuer"), fond);

    Sons.jouer("nouveau");
    requestAnimationFrame(() => fond.classList.add("visible"));
    await Pioches.attendre(bouton, o.lire || 12000);
    bouton.remove();

    // L'envol : la carte rétrécit et file vers sa case, qui s'allume à l'arrivée.
    const cible = document.querySelector(`#lecons .lecon-case[data-lecon="${o.n}"]`);
    if (cible && !document.body.classList.contains("saut")) {
      const a = carte.getBoundingClientRect(), b = cible.getBoundingClientRect();
      const dx = b.left + b.width / 2 - (a.left + a.width / 2);
      const dy = b.top + b.height / 2 - (a.top + a.height / 2);
      carte.classList.add("envol");
      carte.style.transform = `translate(${dx}px, ${dy}px) scale(${Math.max(0.08, b.width / a.width)})`;
      fond.classList.add("envol");
      await Anim.pause(650);
    }
    allumer(o.n);
    fond.classList.remove("visible");
    await Anim.pause(250);
    fond.remove();
  }

  // Le bilan, pour la carte de fin : l'idée clé, puis les trois cases allumées, chacune avec ce qu'on a vu.
  function bilan(parent) {
    const d = h("div", "lecons-bilan", undefined, parent);
    h("p", "lecons-cle", t("lecons.cle"), d);
    const grille = h("div", "lecons-bilan-grille", undefined, d);
    LECONS.forEach((l) => {
      const col = h("div", "lecons-bilan-colonne", undefined, grille);
      const tu = tuyau({ classe: "lecons-tuyau-bilan", allumees: 3 });
      // Chaque colonne ne garde que sa case.
      tu.querySelectorAll(".lecon-case").forEach((c) => { if (+c.dataset.lecon !== l.n) c.remove(); });
      tu.querySelectorAll(".lecons-fleche").forEach((f) => f.remove());
      col.appendChild(tu);
      h("strong", "lecons-bilan-titre", t("lecon." + l.n + ".titre"), col);
      h("span", "lecons-bilan-vu", t("lecon." + l.n + ".vu"), col);
    });
    return d;
  }

  function init(options) { t = options.traduire; dessiner(); }

  window.Lecons = { init, dessiner, allumer, annoncer, montrer, bilan };
})();
