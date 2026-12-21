// Le débrief (GDD 0.78), après la soirée du festival : trois écrans simples, que chaque équipe fait sur son ordinateur.
// 1. la partie en chiffres ; 2. les deux moments de l'équipe ; 3. ce qu'elle a appris et son prochain projet avec l'IA.
// Le jeu rappelle des faits (Moteur.debrief, tirés du journal de partie) ; c'est l'équipe qui choisit ses moments.
// Aucune case n'est obligatoire. Les réponses restent avec la partie, sur cet ordinateur (etat.ecran.debrief) ;
// l'équipe peut les emporter sur une page (Souvenirs.telechargerDebrief).

(function () {
  let S, t, langue;
  let ouvert = null;       // { fond, corps, etat, bilan, reponses, o }
  const ECRANS = [chiffres, moments, demain];
  const LONGUEUR = 200;    // une phrase ou deux : la page à emporter a de la place pour cela

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }
  function t2(cle, valeurs) {
    let s = t(cle);
    for (const k in valeurs) s = s.split("{" + k + "}").join(valeurs[k]);
    return s;
  }
  const nombre = (n) => n.toLocaleString(langue() === "fr" ? "fr-FR" : "en-US", { maximumFractionDigits: 2 });

  function init(o) {
    S = o.scenario; t = o.traduire; langue = o.langue;
    window.addEventListener("resize", placer);
  }
  // Sous l'en-tête, jusqu'en bas de la page (comme la soirée du festival).
  function placer() {
    if (ouvert) ouvert.fond.style.top = Math.round(document.querySelector(".barre-haut").getBoundingClientRect().bottom + 8) + "px";
  }

  // o : { etat, sauver, jouer (absent sans MVP), souvenirs (les diplômes et l'affiche), terminer (le merci de la fin) }.
  function ouvrir(o) {
    fermer();
    const fond = h("div", "debrief-fond", undefined, document.body);
    fond.setAttribute("role", "dialog");
    fond.setAttribute("aria-modal", "true");
    fond.setAttribute("aria-label", t("jeu.debrief.nom"));
    const reponses = o.etat.ecran.debrief || (o.etat.ecran.debrief = { ecran: 0, meilleur: "", difficile: "", appris: "", demain: "" });
    ouvert = { fond, corps: h("div", "debrief-corps", undefined, fond), bilan: Moteur.debrief(o.etat), reponses, o };
    placer();
    montrer(reponses.ecran);
  }
  function fermer() {
    if (!ouvert) return;
    ouvert.fond.remove();
    ouvert = null;
  }
  // Fermer, puis passer à la suite.
  function quitter(action) { fermer(); action(); }

  function montrer(n) {
    const { corps, reponses, o, fond } = ouvert;
    reponses.ecran = n;
    o.sauver();
    corps.replaceChildren();
    h("div", "accueil-etiquette", t2("jeu.debrief.etiquette", { n: n + 1, total: ECRANS.length }), corps);
    const titre = h("h2", "accueil-titre titre-police debrief-titre", t("jeu.debrief.titre." + (n + 1)), corps);
    titre.tabIndex = -1;
    const pied = h("div", "debrief-pied");
    if (n) bouton(pied, "jeu.debrief.retour", () => montrer(n - 1));
    ECRANS[n](corps, pied);
    if (n < ECRANS.length - 1) bouton(pied, "jeu.debrief.suite", () => montrer(n + 1), "bouton-continuer");
    corps.appendChild(pied);
    fond.scrollTop = 0;
    titre.focus({ preventScroll: true });
  }
  function rafraichir() { if (ouvert) montrer(ouvert.reponses.ecran); }
  function bouton(parent, cle, action, classe) {
    const b = h("button", "couche-bouton " + (classe || "depart-retour"), t(cle), parent);
    b.addEventListener("click", action);
    return b;
  }

  // Une question et sa case : la réponse est gardée à chaque lettre.
  function question(parent, cle) {
    const { reponses, o } = ouvert;
    const l = h("label", "debrief-question", undefined, parent);
    h("span", "debrief-question-texte", t("jeu.debrief.question." + cle), l);
    const saisie = h("textarea", "", undefined, l);
    saisie.rows = 3; saisie.maxLength = LONGUEUR; saisie.value = reponses[cle];
    saisie.placeholder = t("jeu.debrief.case");
    saisie.addEventListener("input", () => { reponses[cle] = saisie.value; o.sauver(); });
    return saisie;
  }

  // --- 1. La partie en chiffres --------------------------------------------------------------------

  function chiffres(corps, pied) {
    const c = ouvert.bilan.chiffres;
    const grands = h("div", "debrief-chiffres", undefined, corps);
    [["gamers", nombre(c.gamers)], ["note", nombre(c.note) + " / 5"], ["score", nombre(c.score)], ["live", nombre(c.fonctionnalites)]].forEach(([cle, valeur]) => {
      const d = h("div", "debrief-chiffre", undefined, grands);
      h("strong", "", valeur, d);
      h("span", "", t("jeu.fin.chiffre." + cle), d);
    });
    heures(corps, c);
    const blocs = h("div", "debrief-blocs", undefined, corps);
    [["code", [["equipe", c.codeEquipe], ["pix", c.codePix]]],
     ["problemes", [["equipe", c.problemesEquipe], ["gamers", c.problemesGamers]]],
     // GDD 0.86 : les idées mises au panier, pour Star Squadron 2 (savoir dire non).
     ["demandes", [["livrees", c.demandes]].concat(c.panier ? [["panier", c.panier]] : [])]].forEach(([bloc, lignes]) => {
      const b = h("section", "debrief-bloc", undefined, blocs);
      h("h3", "", t("jeu.debrief." + bloc), b);
      lignes.forEach(([cle, n]) => {
        const l = h("p", "", undefined, b);
        h("strong", "", nombre(n), l);
        h("span", "", t("jeu.debrief." + bloc + "." + cle), l);
      });
    });
    if (ouvert.o.jouer) bouton(pied, "jeu.fin.jouer", ouvert.o.jouer);
  }

  // GDD 0.89 : la grande leçon, sans la dire en grand. Les heures de l'équipe, en trois cases comme le schéma du goulot
  // de la démo (js/lecons.js) : avant le code, le code, après le code. Une phrase dit ce que l'IA a changé.
  function heures(corps, c) {
    const s = h("section", "debrief-heures", undefined, corps);
    h("h3", "", t("jeu.debrief.heures"), s);
    const tuyau = h("div", "debrief-tuyau", undefined, s);
    [["specs", c.heuresSpecs, "humain"], ["code", c.heuresCode, "agent"], ["verif", c.heuresVerif, "humain"]].forEach(([cle, n, qui], k) => {
      if (k) h("span", "debrief-fleche", "›", tuyau);
      const d = h("div", "debrief-etape " + qui, undefined, tuyau);
      h("strong", "", t2("jeu.debrief.heures.n", { n: nombre(n) }), d);
      h("span", "", t("jeu.debrief.heures." + cle), d);
      // Retour 124 : sous chaque étape, les cycles où les faits ont montré que ça coinçait là (Moteur.point). Une partie
      // commencée avant n'a pas ces faits : on rappelle alors ce que l'équipe avait répondu (GDD 0.99).
      const etat = ouvert.o.etat, points = etat.historique.map((x) => Moteur.point(etat, x.cycle)).filter(Boolean);
      const bloques = points.length ? points.filter((x) => x.coince === cle).map((x) => x.c)
        : Object.keys(etat.ecran.blocages || {}).filter((x) => etat.ecran.blocages[x] === cle);
      if (bloques.length) h("span", "debrief-blocage", t2("jeu.debrief.blocage" + (bloques.length > 1 ? "s" : ""), { n: bloques.join(", ") }), d);
      if (cle === "code" && c.codePix) h("em", "", t2("jeu.debrief.heures.pix", { n: nombre(c.codePix) }), d);
    });
    // GDD 0.98 : la phrase suit les heures affichées juste au-dessus, jamais le nombre d'efforts (Moteur.debrief).
    const { bilanHeures } = ouvert.bilan;
    if (bilanHeures) h("p", "debrief-lecon", t("jeu.debrief.heures." + bilanHeures), s);
  }

  // --- 2. Les deux moments -----------------------------------------------------------------------------

  function texteFait(f) {
    if (f.cle === "festival") return t2("jeu.debrief.fait.festival", { resultat: t("jeu.festival.resultat." + f.resultat + ".titre") });
    return t2("jeu.debrief.fait." + f.cle, { n: nombre(f.n || 0), gamers: nombre(f.gamers || 0), nom: f.f ? Plateau.nomF(f.f) : "" });
  }

  function moments(corps) {
    h("p", "debrief-aide", t("jeu.debrief.moments.aide"), corps);
    const film = h("ol", "debrief-film", undefined, corps), faits = [];
    const cases = h("div", "debrief-cases", undefined, corps);
    const saisies = ["meilleur", "difficile"].map((cle) => question(cases, cle));
    // Un fait cliqué va dans la case choisie ; au départ, la première case vide.
    let cible = saisies.find((s) => !s.value.trim()) || saisies[0];
    const maj = () => {
      saisies.forEach((s) => s.parentNode.classList.toggle("cible", s === cible));
      faits.forEach((b) => b.setAttribute("aria-pressed", String(saisies.some((s) => s.value.includes(b.dataset.texte)))));
    };
    saisies.forEach((s) => { s.addEventListener("focus", () => { cible = s; maj(); }); s.addEventListener("input", maj); });
    ouvert.bilan.film.forEach((ligne) => {
      const li = h("li", "", undefined, film);
      h("strong", "", t2("jeu.fin.cycle", { n: ligne.cycle }), li);
      ligne.faits.forEach((f) => {
        const b = h("button", "debrief-fait", texteFait(f), li);
        b.type = "button";
        b.dataset.texte = t2("jeu.debrief.moment", { n: ligne.cycle, fait: texteFait(f) });
        b.addEventListener("click", () => {
          const deja = saisies.find((s) => s.value.includes(b.dataset.texte));
          if (deja) {       // un deuxième clic le retire, sans toucher à ce que l'équipe a écrit
            deja.value = deja.value.replace(b.dataset.texte, "").trim();
            cible = deja;
          } else {
            // La case garde la phrase de l'équipe ; seul un autre fait, posé tel quel, est remplacé.
            const seul = faits.some((x) => x.dataset.texte === cible.value.trim());
            const avant = seul ? "" : cible.value.trim();
            cible.value = ((avant ? avant + " " : "") + b.dataset.texte).slice(0, LONGUEUR);
            const autre = saisies.find((s) => s !== cible && !s.value.trim());
            cible.dispatchEvent(new Event("input"));
            if (autre) cible = autre;
            return maj();
          }
          cible.dispatchEvent(new Event("input"));
        });
        faits.push(b);
      });
    });
    maj();
  }

  // --- 3. Et demain ? ----------------------------------------------------------------------------------

  function demain(corps, pied) {
    const { o } = ouvert;
    const cases = h("div", "debrief-cases debrief-demain", undefined, corps);
    ["appris", "demain"].forEach((cle) => question(cases, cle));
    h("p", "debrief-aide", t("jeu.debrief.partage"), corps);
    bouton(pied, "jeu.fin.souvenirs", () => quitter(o.souvenirs));
    const b = bouton(pied, "jeu.debrief.telecharger", async () => {
      const { bilan, reponses } = ouvert;
      b.disabled = true;
      try { await Souvenirs.telechargerDebrief(bilan.chiffres, reponses, Festival.noms()); } finally { b.disabled = false; }
    });
    // Retour 133 : un dernier écran ferme la partie (js/intro.js, la même table que l'écran-titre).
    bouton(pied, "jeu.debrief.terminer", () => quitter(o.terminer), "bouton-continuer");
  }

  window.Debrief = { init, ouvrir, fermer, rafraichir, estOuvert: () => !!ouvert };
})();
