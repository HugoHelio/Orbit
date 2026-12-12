// Les aiguillages (GDD 0.21) : les moments où l'équipe décide, rendus visibles.
// - À la sortie du Backlog : qui produit chaque ticket ? PIX (par le Prompt) ou son responsable (2 heures par effort).
// - À la sortie du Test : un problème est trouvé. PIX le corrige (un bug seulement), son responsable, ou on publie quand même ?
// - Au Planning, des Idées au Backlog : quelles idées l'équipe fait-elle entrer au Backlog pour ce cycle ?
// Un panneau s'ouvre au-dessus du plateau : une ligne par ticket, une colonne par choix,
// avec ce que coûte chaque choix. Un choix impossible est grisé, avec sa raison.
// Dans la démo, le choix vient du script ; le moteur de règles laissera cliquer les joueurs.

(function () {
  let S, t, couche;

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }

  const COLONNES = { backlog: ["pix", "resp"], test: ["corrigerpix", "corriger", "publier"], idees: ["backlog", "idees"] };

  function init(options) {
    S = options.scenario;
    t = options.traduire;
    couche = options.couche;
  }

  // Le texte d'un bouton de choix pour un ticket.
  function libelle(col, f) {
    const resp = Plateau.def(f).resp;
    const lettre = t("role." + resp + ".court"), nom = t("nom." + S.equipe[resp]);
    return t("aig.bouton." + col).replace("{lettre}", lettre).replace("{nom}", nom);
  }

  function raison(cle, f) {
    const resp = Plateau.def(f).resp;
    return t(cle).replace("{nom}", t("nom." + S.equipe[resp]));
  }

  // o : { sortie: "backlog" | "test", lignes: [{ f, choix, grises: { colonne: cléDeLaRaison }, detail: clé }],
  //       lire: le temps (ms, à ×1) pendant lequel le panneau reste ouvert une fois les choix faits (4500 par défaut) }
  // Renvoie une promesse, résolue quand le panneau se ferme.
  async function montrer(o) {
    const cols = COLONNES[o.sortie];
    Plateau.activerAiguillage(o.sortie, true);   // (le choix des idées n'a pas de repère sur l'orbite)

    const fond = h("div", "couche-fond aig-fond aig-fond-" + o.sortie);
    couche.insertBefore(fond, couche.firstChild);
    const panneau = h("div", "aiguillage aig-" + o.sortie, undefined, fond);
    // Plus de 4 lignes : le panneau se resserre pour tenir sur l'écran.
    if (o.sortie !== "idees" && o.lignes.length > 4) panneau.classList.add("aig-serre");
    const entete = h("div", "aig-entete", undefined, panneau);
    h("span", "aig-icone", o.sortie === "idees" ? "✓" : "⑂", entete);
    h("span", "aig-titre", t("aig." + o.sortie + ".titre"), entete);
    h("div", "aig-question", t("aig." + o.sortie + ".question"), panneau);

    const grille = h("div", "aig-grille", undefined, panneau);
    h("div", "aig-coin", "", grille);
    cols.forEach((c) => {
      const col = h("div", "aig-col aig-col-" + c, undefined, grille);
      h("strong", "", t("aig.col." + c), col);
      h("small", "", t("aig.col." + c + ".aide"), col);
    });

    const rangs = o.lignes.map((l) => {
      const def = Plateau.def(l.f);
      const ticket = h("div", "aig-ticket" + (def.correctif ? " correctif" : ""), undefined, grille);
      const haut = h("div", "aig-ticket-haut", undefined, ticket);
      h("span", "aig-ticket-id", Plateau.idBase(l.f), haut);
      h("span", "aig-ticket-nom", Plateau.nomF(l.f), haut);
      if (l.detail) h("div", "aig-ticket-detail", t(l.detail), ticket);
      const boutons = {};
      cols.forEach((c) => {
        const cell = h("div", "aig-cellule", undefined, grille);
        const b = h("button", "aig-choix aig-choix-" + c, libelle(c, l.f), cell);
        b.tabIndex = -1;
        const grise = l.grises && l.grises[c];
        if (grise) {
          b.disabled = true;
          b.classList.add("grise");
          h("small", "aig-raison", raison(grise, l.f), cell);
        }
        boutons[c] = b;
      });
      return { l, ticket, boutons };
    });

    // Le bouton « Continuer » : le seul moyen de fermer le panneau plus tôt
    // (un clic ailleurs ne fait rien, pour ne pas le fermer par mégarde).
    const aide = h("button", "couche-bouton aig-aide bouton-continuer", t("pioche.continuer"), fond);
    fond.style.cursor = "default";
    requestAnimationFrame(() => fond.classList.add("visible"));

    // Le choix se fait ligne par ligne : on voit l'équipe décider.
    let presse = false;
    aide.addEventListener("click", () => (presse = true), { once: true });
    await Anim.pause(900);
    for (const r of rangs) {
      // Au choix des idées, celles qu'on garde pour plus tard se décident vite (la liste est longue).
      const vite = presse || (o.sortie === "idees" && r.l.choix === "idees");
      r.ticket.classList.add("en-cours");
      // Si le panneau défile (beaucoup de lignes), la ligne en cours de décision reste visible.
      r.ticket.scrollIntoView({ block: "nearest", behavior: vite ? "auto" : "smooth" });
      await Anim.pause(vite ? 120 : 700);
      if (r.l.choix) r.boutons[r.l.choix].classList.add("choisi");
      else {
        r.ticket.classList.add("attend");
        h("div", "aig-attend", t("aig.attend"), r.ticket);
      }
      await Anim.pause(vite ? 120 : 900);
      r.ticket.classList.remove("en-cours");
    }

    // On laisse le temps de lire, puis le panneau se ferme (un clic le ferme plus tôt).
    if (!(presse && Pioches.estAuto())) await Pioches.attendre(aide, o.lire || 4500);
    fond.classList.remove("visible");
    await Anim.pause(250);
    fond.remove();
    // L'aiguillage reste allumé : il s'éteint quand une station s'allume (la suite du cycle).
  }

  window.Aiguillage = { init, montrer };
})();
