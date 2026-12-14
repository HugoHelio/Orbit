// visite.js — une bulle qui présente une zone de l'écran, au moment où elle apparaît (GDD 0.80, cycle 1).
// La zone reste claire, cernée d'ambre, avec son numéro ; le reste de l'écran s'assombrit. On ne joue pas pendant ce temps.
// Elle ne connaît ni la partie ni les règles : js/jeu.js lui dit quoi montrer, et quand.

(function () {
  let ouverte = false;

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }

  // o : { cible (l'élément à éclairer), cote (où poser la bulle : « dedans », « gauche », « dessus »), numero, titre,
  //       lignes : des phrases, ou { signe (HTML), texte }, bouton, retour (facultatif) }.
  // Rend « suite » ou « retour », selon le bouton cliqué.
  function montrer(o) {
    const page = document.querySelector(".ecran");
    const couche = h("div", "visite", undefined, document.body);
    const halo = h("div", "visite-halo", undefined, couche);
    h("span", "repere", o.numero, halo);
    const bulle = h("section", "visite-bulle", undefined, couche);
    bulle.setAttribute("role", "dialog");
    bulle.setAttribute("aria-label", o.titre);
    const titre = h("h2", "visite-titre titre-police", undefined, bulle);
    h("span", "repere", o.numero, titre);
    h("span", undefined, o.titre, titre);
    o.lignes.forEach((l) => {
      const p = h("p", l.signe ? "visite-signe" : "", undefined, bulle);
      if (l.signe) h("span", "visite-exemple", undefined, p).innerHTML = l.signe;
      h("span", undefined, l.texte || l, p);
    });
    const pied = h("div", "visite-pied", undefined, bulle);
    const retour = o.retour && h("button", "couche-bouton secondaire", "← " + o.retour, pied);
    const suite = h("button", "couche-bouton bouton-continuer", o.bouton, pied);
    ouverte = true;
    page.inert = true;

    // La zone glisse à sa place pendant que la bulle s'ouvre : on la suit tant que la bulle est là.
    function placer() {
      if (!couche.isConnected) return;
      const z = o.cible.getBoundingClientRect(), b = bulle.getBoundingClientRect(), marge = 16;
      Object.assign(halo.style, { left: z.left + "px", top: z.top + "px", width: z.width + "px", height: z.height + "px" });
      let x, y;
      if (o.cote === "gauche") { x = z.left - b.width - marge; y = z.top + Math.min(70, (z.height - b.height) / 2); }
      else if (o.cote === "dessus") { x = (window.innerWidth - b.width) / 2; y = z.top - b.height - marge; }
      else { x = z.right - b.width - marge; y = z.bottom - b.height - marge; } // en bas à droite : l'orbite et les idées restent visibles
      x = Math.max(marge, Math.min(window.innerWidth - b.width - marge, x));
      y = Math.max(marge, Math.min(window.innerHeight - b.height - marge, y));
      bulle.style.left = Math.round(x) + "px"; bulle.style.top = Math.round(y) + "px";
      requestAnimationFrame(placer);
    }
    placer();
    suite.focus({ preventScroll: true });

    return new Promise((ok) => {
      const fermer = (choix) => { couche.remove(); page.inert = false; ouverte = false; ok(choix); };
      suite.addEventListener("click", () => fermer("suite"));
      if (retour) retour.addEventListener("click", () => fermer("retour"));
    });
  }

  window.Visite = { montrer, estOuverte: () => ouverte };
})();
