// Le panneau d'actions du jeu (docs/jeu/spec-jeu-n1.md) : ce que l'équipe peut faire pendant le temps en cours.
// Il est posé en bas du plateau, sans fond sombre : on voit toujours le plateau au-dessus, et on peut le réduire.
// Il ne connaît pas les règles : js/jeu.js lui décrit les sections, les lignes et les boutons ; un bouton
// impossible est grisé, avec sa raison (donnée par le moteur de règles). Même style que les panneaux d'aiguillage.
//
// contenu = {
//   titre, aide,                       // l'en-tête : le temps et ce qu'on y fait
//   infos: [texte, ...],               // de petites pastilles (ce que le dashboard ne dit pas : la charge de PIX, les tests de SCAN)
//   sections: [{ titre, vide, note (une phrase sous le titre), bouton (un bouton pour toute la section), lignes: [{ id, nom, detail, correctif, gamer, marque, eteinte,
//                                       boutons: [{ texte, titre, action, raison, genre, choisi }] }] }],
//   Une section « compacte » tient chaque ticket sur une ligne, pour voir toute la liste d'un coup :
//   { compacte: true, lignes: [{ rang, id, nom, gamer, alerte (un « ! » et sa raison au survol), etoiles, efforts, lettre, action, raison, boutons }] }
//   (action : un clic sur la ligne entière ; les boutons sont de petites pastilles à droite).
//   pied: [{ texte, action, principal }],
//   suivant: { texte, aide, action, raison, retour: { texte, action } }   // le bouton du temps suivant, toujours visible en bas du panneau
//   (genre : la couleur du bouton, par exemple "fun" ; autre : un deuxième petit lien, par exemple passer sans tester)
//   (retour : un petit lien pour revenir à l'étape d'avant, par exemple du prompt à l'assignation)
// }

(function () {
  let racine, t, reduit = false, occupe = false, attente = null;

  // Les flèches pointent où va le bord du panneau : réduit, il se replie vers la droite, contre le dashboard.
  const FLECHE = { ouvert: "›", reduit: "‹" };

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
    if (b.titre) e.title = b.titre;
    if (b.raison) {
      e.disabled = true;
      e.classList.add("grise");
      if (b.raison.trim()) e.title = b.raison;
    } else {
      e.addEventListener("click", (evt) => { evt.stopPropagation(); if (!occupe && b.action) b.action(); });
    }
    return e;
  }

  // Une ligne compacte : [rang] [F09] Grille d'aliens 👤👤 ▭ P [pastilles] (l'intérêt pour les gamers, GDD 0.92)
  function ligneCompacte(parent, l) {
    const ligne = h("div", "jeu-compacte" + (l.gamer ? " gamer" : "") + (l.peaufine ? " peaufine" : "") + (l.visuel ? " visuel" : "") + (l.action && !l.raison ? " cliquable" : ""), undefined, parent);
    if (l.rang) h("span", "jeu-compacte-rang", l.rang, ligne);
    h("span", "jeu-compacte-id", l.id, ligne);
    h("span", "jeu-compacte-nom", l.nom, ligne).title = l.probleme || l.nom;   // le nom entier au survol, s'il est coupé
    // Retour 122 : un ticket correctif rappelle son problème au survol.
    if (l.probleme) h("span", "jeu-marque jeu-probleme", "?", ligne).title = l.probleme;
    if (l.alerte) h("span", "jeu-marque", "!", ligne).title = l.alerte;
    // GDD 1.8 : un ticket revenu au Backlog dit où il en est (« Codée · un bug mineur à corriger »), en clair.
    if (l.etat) { ligne.classList.add("avec-etat"); h("span", "jeu-compacte-etat", l.etat, ligne); }
    const meta = h("span", "jeu-compacte-meta", undefined, ligne);
    const valeur = h("span", "jeu-compacte-valeur", undefined, meta);
    valeur.innerHTML = l.gamers ? Plateau.valeurHTML(l.gamers) : "";
    if (l.titreValeur) valeur.title = l.titreValeur;
    const cases = h("span", "jeu-compacte-efforts", undefined, meta);
    if (l.titreEfforts) cases.title = l.titreEfforts;
    for (let i = 0; i < (l.efforts || 0); i++) h("span", "jeu-compacte-case" + (i < (l.faits || 0) ? " faite" : ""), undefined, cases);
    if (l.lettre) h("span", "jeu-compacte-lettre", l.lettre, meta);
    const boutons = h("span", "jeu-compacte-boutons", undefined, ligne);
    (l.boutons || []).forEach((b) => bouton(boutons, b).classList.add("pastille"));
    if (l.action && !l.raison) {
      ligne.tabIndex = 0;
      ligne.setAttribute("role", "button");
      const go = () => { if (!occupe) l.action(); };
      ligne.addEventListener("click", go);
      ligne.addEventListener("keydown", (evt) => { if (evt.key === "Enter" || evt.key === " ") { evt.preventDefault(); go(); } });
    } else if (l.raison && l.raison.trim()) ligne.title = l.raison;
  }

  // Un interrupteur On / Off (la Release : publier ou retenir une fonctionnalité). i = { allume, on, off, titre, action, fige }
  function interrupteur(parent, i) {
    const b = h("button", "jeu-interrupteur" + (i.allume ? " allume" : "") + (i.fige ? " fige" : ""), undefined, parent);
    if (i.fige) b.setAttribute("aria-disabled", "true");
    b.setAttribute("role", "switch");
    b.setAttribute("aria-checked", i.allume ? "true" : "false");
    b.title = i.titre;
    h("span", "jeu-interrupteur-texte", i.allume ? i.on : i.off, b);
    h("span", "jeu-interrupteur-bouton", undefined, b);
    b.addEventListener("click", (evt) => { evt.stopPropagation(); if (!occupe) i.action(); });
    return b;
  }

  function montrer(c) {
    racine.innerHTML = "";
    racine.classList.toggle("reduit", reduit);
    const entete = h("div", "jeu-entete", undefined, racine);
    const textes = h("div", "jeu-entete-textes", undefined, entete);
    h("span", "zone-etiquette", t("jeu.zone.action"), textes);
    h("span", "aig-titre", c.titre, textes);
    if (c.aide) h("span", "jeu-aide", c.aide, textes);
    const infos = h("div", "jeu-infos", undefined, entete);
    (c.infos || []).forEach((i) => h("span", "jeu-info" + (i.genre ? " jeu-info-" + i.genre : ""), i.texte, infos));
    const replier = h("button", "jeu-replier", reduit ? FLECHE.reduit : FLECHE.ouvert, entete);
    replier.title = t(reduit ? "jeu.panneau.ouvrir" : "jeu.panneau.reduire");
    replier.addEventListener("click", () => basculer());

    const corps = h("div", "jeu-corps", undefined, racine);
    (c.sections || []).forEach((s) => {
      const sec = h("section", "jeu-section" + (s.classe ? " " + s.classe : ""), undefined, corps);
      if (s.titre) h("h3", "jeu-section-titre", s.titre, sec);
      if (s.note) h("p", "jeu-section-note", s.note, sec);
      if (s.bouton) bouton(sec, s.bouton).classList.add("jeu-choix-section");
      if (!s.lignes || !s.lignes.length) {
        if (s.vide) h("p", "jeu-vide", s.vide, sec);
        return;
      }
      if (s.compacte) {
        const liste = h("div", "jeu-liste-compacte", undefined, sec);
        s.lignes.forEach((l) => ligneCompacte(liste, l));
        return;
      }
      s.lignes.forEach((l) => {
        const ligne = h("div", "jeu-ligne" + (l.eteinte ? " eteinte" : ""), undefined, sec);
        const ticket = h("div", "aig-ticket jeu-ticket" + (l.correctif ? " correctif" : "") + (l.peaufine ? " peaufine" : "") + (l.visuel ? " visuel" : "") + (l.gamer ? " gamer" : "") + (l.feedback ? " feedback" : ""), undefined, ligne);
        const haut = h("div", "aig-ticket-haut", undefined, ticket);
        if (l.id) h("span", "aig-ticket-id", l.id, haut);
        h("span", "aig-ticket-nom", l.nom, haut);
        if (l.probleme) { ticket.title = l.probleme; h("span", "jeu-marque jeu-probleme", "?", haut); }
        if (l.marque) h("span", "jeu-marque", l.marque, haut);
        if (l.interrupteur) interrupteur(haut, l.interrupteur);
        if (l.detail) h("div", "aig-ticket-detail", l.detail, ticket);
        const boutons = h("div", "jeu-boutons", undefined, ligne);
        (l.boutons || []).forEach((b) => bouton(boutons, b));
      });
    });
    // Le bouton du temps suivant : en bas, hors du défilement. Panneau réduit, il reste en flèche seule.
    if (c.suivant) {
      const zone = h("div", "jeu-suivant", undefined, racine);
      if (c.suivant.aide) h("p", "jeu-suivant-aide", c.suivant.aide, zone);
      if (c.suivant.retour) {
        const r = h("button", "jeu-suivant-retour", c.suivant.retour.texte, zone);
        r.addEventListener("click", () => { if (!occupe) c.suivant.retour.action(); });
      }
      if (c.suivant.autre) {
        const r = h("button", "jeu-suivant-retour", c.suivant.autre.texte, zone);
        r.addEventListener("click", () => { if (!occupe) c.suivant.autre.action(); });
      }
      const b = h("button", "couche-bouton jeu-suivant-bouton" + (c.suivant.genre ? " " + c.suivant.genre : ""), c.suivant.texte, zone);
      const court = h("button", "jeu-suivant-court", "→", racine);
      court.title = c.suivant.texte;
      [b, court].forEach((e) => {
        if (c.suivant.raison) { e.disabled = true; e.title = c.suivant.raison; }
        else e.addEventListener("click", () => { if (!occupe) c.suivant.action(); });
      });
    }
    if (c.pied && c.pied.length) {
      const pied = h("div", "jeu-pied", undefined, racine);
      c.pied.forEach((b) => {
        const e = h("button", "couche-bouton jeu-pied-bouton" + (b.principal ? "" : " secondaire"), b.texte, pied);
        e.addEventListener("click", () => { if (!occupe && b.action) b.action(); });
      });
    }
    dessinerAttente();
  }

  // Tant que le chrono n'est pas lancé (ou qu'il est en pause), un voile couvre le panneau : on voit les actions,
  // mais l'équipe ne peut pas jouer. a = { texte, bouton: { texte, action } } ou null.
  function attendre(a) {
    attente = a;
    dessinerAttente();
  }

  function dessinerAttente() {
    racine.querySelectorAll(".jeu-attente").forEach((e) => e.remove());
    racine.classList.toggle("en-attente", !!attente);
    if (!attente) return;
    const voile = h("div", "jeu-attente", undefined, racine);
    const boite = h("div", "jeu-attente-boite", undefined, voile);
    h("p", "jeu-attente-texte", attente.texte, boite);
    if (attente.bouton) {
      const b = h("button", "couche-bouton", attente.bouton.texte, boite);
      b.addEventListener("click", attente.bouton.action);
    }
  }

  function basculer(ouvrir) {
    reduit = ouvrir === undefined ? !reduit : !ouvrir;
    racine.classList.toggle("reduit", reduit);
    const r = racine.querySelector(".jeu-replier");
    if (r) { r.textContent = reduit ? FLECHE.reduit : FLECHE.ouvert; r.title = t(reduit ? "jeu.panneau.ouvrir" : "jeu.panneau.reduire"); }
    document.dispatchEvent(new CustomEvent("panneau:bascule", { detail: !reduit }));
  }

  window.PanneauJeu = { init, montrer, basculer, verrouiller, attendre, estReduit: () => reduit };
})();
