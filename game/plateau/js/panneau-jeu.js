// Le panneau d'actions du jeu (docs/jeu/spec-jeu-n1.md) : ce que l'équipe peut faire pendant le temps en cours.
// Il est posé en bas du plateau, sans fond sombre : on voit toujours le plateau au-dessus, et on peut le réduire.
// Il ne connaît pas les règles : js/jeu.js lui décrit les sections, les lignes et les boutons ; un bouton
// impossible est grisé, avec sa raison (donnée par le moteur de règles). Même style que les panneaux d'aiguillage.
//
// contenu = {
//   titre, aide,                       // l'en-tête : le temps et ce qu'on y fait
//   infos: [texte, ...],               // de petites pastilles (heures, tokens, PIX…)
//   sections: [{ titre, vide, lignes: [{ id, nom, detail, correctif, gamer, marque,
//                                       boutons: [{ texte, action, raison, genre, choisi }] }] }],
//   pied: [{ texte, action, principal }]
// }

(function () {
  let racine, t, reduit = false, occupe = false;

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined && texte !== null) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }

  function init(options) {
    racine = options.element;
    t = options.traduire;
  }

  // Pendant une animation, les boutons attendent (un double clic ne joue pas deux fois l'action).
  function verrouiller(oui) {
    occupe = oui;
    racine.classList.toggle("occupe", oui);
  }

  function bouton(parent, b) {
    const e = h("button", "jeu-choix" + (b.genre ? " jeu-choix-" + b.genre : "") + (b.choisi ? " choisi" : ""), b.texte, parent);
    if (b.raison) {
      e.disabled = true;
      e.classList.add("grise");
      e.title = b.raison;
    } else {
      e.addEventListener("click", () => { if (!occupe && b.action) b.action(); });
    }
    return e;
  }

  function montrer(c) {
    racine.innerHTML = "";
    racine.classList.toggle("reduit", reduit);
    const entete = h("div", "jeu-entete", undefined, racine);
    h("span", "aig-icone", "⑂", entete);
    const textes = h("div", "jeu-entete-textes", undefined, entete);
    h("span", "aig-titre", c.titre, textes);
    if (c.aide) h("span", "jeu-aide", c.aide, textes);
    const infos = h("div", "jeu-infos", undefined, entete);
    (c.infos || []).forEach((i) => h("span", "jeu-info" + (i.genre ? " jeu-info-" + i.genre : ""), i.texte, infos));
    const replier = h("button", "jeu-replier", reduit ? "▴" : "▾", entete);
    replier.title = t(reduit ? "jeu.panneau.ouvrir" : "jeu.panneau.reduire");
    replier.addEventListener("click", () => basculer());

    const corps = h("div", "jeu-corps", undefined, racine);
    (c.sections || []).forEach((s) => {
      const sec = h("section", "jeu-section", undefined, corps);
      if (s.titre) h("h3", "jeu-section-titre", s.titre, sec);
      if (!s.lignes || !s.lignes.length) {
        if (s.vide) h("p", "jeu-vide", s.vide, sec);
        return;
      }
      s.lignes.forEach((l) => {
        const ligne = h("div", "jeu-ligne", undefined, sec);
        const ticket = h("div", "aig-ticket jeu-ticket" + (l.correctif ? " correctif" : "") + (l.gamer ? " gamer" : ""), undefined, ligne);
        const haut = h("div", "aig-ticket-haut", undefined, ticket);
        if (l.id) h("span", "aig-ticket-id", l.id, haut);
        h("span", "aig-ticket-nom", l.nom, haut);
        if (l.marque) h("span", "jeu-marque", l.marque, haut);
        if (l.detail) h("div", "aig-ticket-detail", l.detail, ticket);
        const boutons = h("div", "jeu-boutons", undefined, ligne);
        (l.boutons || []).forEach((b) => bouton(boutons, b));
      });
    });
    if (c.pied && c.pied.length) {
      const pied = h("div", "jeu-pied", undefined, racine);
      c.pied.forEach((b) => {
        const e = h("button", "couche-bouton jeu-pied-bouton" + (b.principal ? "" : " secondaire"), b.texte, pied);
        e.addEventListener("click", () => { if (!occupe && b.action) b.action(); });
      });
    }
  }

  function basculer(ouvrir) {
    reduit = ouvrir === undefined ? !reduit : !ouvrir;
    racine.classList.toggle("reduit", reduit);
    const r = racine.querySelector(".jeu-replier");
    if (r) { r.textContent = reduit ? "▴" : "▾"; r.title = t(reduit ? "jeu.panneau.ouvrir" : "jeu.panneau.reduire"); }
    document.dispatchEvent(new CustomEvent("panneau:bascule", { detail: !reduit }));
  }

  window.PanneauJeu = { init, montrer, basculer, verrouiller, estReduit: () => reduit };
})();
