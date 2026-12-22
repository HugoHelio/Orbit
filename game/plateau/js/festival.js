// La soirée du Nebulous Festival (GDD 0.77), après la Beta du cycle 5 : une fin à vivre, avant le débrief.
// Quatre écrans : 1. le public et la streameuse jouent à la Beta de l'équipe ; 2. la lettre de Vera, que l'équipe ouvre
// elle-même ; 3. les prix de la soirée ; 4. les souvenirs, un diplôme par joueur et l'affiche du jeu (js/souvenirs.js).
// Le verdict et les prix viennent du moteur (Moteur.festival) ; les seuils sont dans le scénario (regles.festival).
// La soirée couvre la page sous l'en-tête : l'étoile du festival (★), en haut, reste visible et s'allume.

(function () {
  let S, t, langue;
  let ouvert = null;       // { fond, corps, etat, verdict, ecran, lettreOuverte, finir }
  let tour = 0;            // change à chaque écran : les animations de l'écran d'avant s'arrêtent
  const noms = {};         // le nom de chaque joueur, par rôle : en mémoire seulement, jamais sauvegardé ni envoyé

  const calme = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));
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
  const formater = (n) => Math.round(n).toLocaleString(langue() === "fr" ? "fr-FR" : "en-US");

  function init(o) {
    S = o.scenario; t = o.traduire; langue = o.langue;
    Souvenirs.init(o);
    window.addEventListener("resize", placer);
  }

  // Sous l'en-tête, jusqu'en bas de la page.
  function placer() {
    if (ouvert) ouvert.fond.style.top = Math.round(document.querySelector(".barre-haut").getBoundingClientRect().bottom + 8) + "px";
  }

  // o : { etat, ecran (« scene » par défaut), finir (appelée quand l'équipe passe au débrief),
  //       build (la page de la version de l'équipe, celle de « Jouer à votre version » : la streameuse y joue en direct) }.
  function ouvrir(o) {
    if (ouvert) fermer();
    const fond = h("div", "festival-fond", undefined, document.body);
    fond.dataset.theme = "sombre";           // c'est la nuit, dans les deux thèmes
    fond.setAttribute("role", "dialog");
    fond.setAttribute("aria-modal", "true");
    fond.setAttribute("aria-label", t("tableau.festival"));
    for (let k = 0; k < 40; k++) {
      const e = h("i", "festival-etoile", undefined, fond);
      e.style.left = (k * 61.8) % 100 + "%";
      e.style.top = (k * 37.3) % 72 + "%";
      e.style.animationDelay = -(k % 7) * 0.6 + "s";
    }
    const corps = h("div", "festival-corps", undefined, fond);
    ouvert = { fond, corps, etat: o.etat, verdict: Moteur.festival(o.etat), finir: o.finir, build: o.build, lettreOuverte: false };
    document.body.classList.add("festival-ouvert");
    placer();
    montrer(o.ecran || "scene");
    requestAnimationFrame(() => fond.classList.add("visible"));
  }

  function fermer() {
    if (!ouvert) return;
    tour++;
    ouvert.fond.remove();
    ouvert = null;
    document.body.classList.remove("festival-ouvert");
  }

  function montrer(ecran) {
    tour++;
    ouvert.ecran = ecran;
    ouvert.corps.className = "festival-corps festival-" + ecran;
    ouvert.corps.replaceChildren();
    ({ scene, lettre, prix, souvenirs })[ecran](ouvert.corps);
    ouvert.fond.scrollTop = 0;
  }
  // La langue a changé : l'écran en cours se redessine.
  function rafraichir() { if (ouvert) montrer(ouvert.ecran); }

  function entete(corps, cle, valeurs) {
    h("div", "accueil-etiquette", t("jeu.festival." + cle + ".etiquette"), corps);
    return h("h2", "accueil-titre titre-police festival-titre", t2("jeu.festival." + cle + ".titre", valeurs), corps);
  }
  function boutonSuite(parent, texte, action) {
    const b = h("button", "couche-bouton annonce-appel bouton-continuer festival-suite", texte, parent);
    b.addEventListener("click", action);
    return b;
  }

  // --- 1. Le public joue, la streameuse commente --------------------------------------------------

  // Ce que dit la streameuse : ce qu'elle voit dans le jeu de l'équipe, une phrase à la fois.
  function commentaires() {
    const { etat, verdict } = ouvert, d = Souvenirs.dessins(etat);
    if (verdict.resultat === "essai") return ["essai", "essai.fin"];
    const live = Moteur.enLigne(etat);
    const un = (champ) => live.some((f) => etat.fonct[f].live[champ]);
    const finies = S.regles.peaufiner.finitions.filter((f) => etat.fonct[f].live && etat.fonct[f].live.peaufinee);
    const forts = [
      [un("visuel"), "visuels"],
      [finies.length > 1, "finitions"], [finies.length === 1, "finition." + finies[0]],
      [d.spacetron, "spacetron"], [d.vagues, "vagues"], [d.explosions, "explosions"], [d.etoiles, "etoiles"], [true, "simple"]
    ].filter(([oui]) => oui).slice(0, 2).map(([, cle]) => cle);
    // GDD 0.95 : un dessin raté d'ARTY se voit au premier coup d'œil ; la streameuse en parle avant le reste.
    const rates = Object.entries(S.regles.arty.visuels).filter(([, f]) => live.includes(f) && (etat.fonct[f].live.visuel || {}).rate).map(([quoi]) => "rate." + quoi);
    if (rates.length) forts.splice(0, forts.length, ...forts.filter((c) => c !== "visuels").slice(0, 1), rates[0]);
    const defaut = un("bloquant") ? "crash" : un("mineur") ? "mineur" : un("pasfun") ? "pasfun" : "zero";
    // Les mêmes paliers de note que le jury.
    const paliers = S.regles.festival.resultats.filter((r) => r.note).map((r) => r.note);
    const fin = etat.note >= paliers[0] ? "haute" : etat.note >= paliers[1] ? "moyenne" : "basse";
    // GDD 1.18 : sans les vagues, la partie est vite finie : la streameuse le dit avant les bugs.
    return ["bonsoir", ...forts, ...(Moteur.jeuCourt(etat) ? ["courte"] : []), defaut, "fin." + fin];
  }

  function scene(corps) {
    const { etat, verdict } = ouvert, ceTour = tour, vide = verdict.resultat === "essai";
    entete(corps, vide ? "essai" : "scene");
    const plateau = h("div", "festival-direct", undefined, corps);
    const ecran = h("div", "festival-ecran", undefined, plateau);
    const bandeau = h("div", "festival-bandeau", undefined, ecran);
    h("span", "festival-live", t("jeu.festival.direct"), bandeau);
    const compteur = h("span", "festival-compteur", "", bandeau);
    // GDD 0.88 : la streameuse joue à la vraie version de l'équipe (ses fonctionnalités, ses Pas fun, ses crashs),
    // la build de « Jouer à votre version » en pilote automatique (?auto=1). Sans build (un raccourci d'essai),
    // l'image animée d'avant.
    const toile = vide || !ouvert.build ? h("canvas", "festival-jeu", undefined, ecran) : null;
    if (toile) {
      toile.width = 640; toile.height = 400;
      toile.setAttribute("role", "img");
      toile.setAttribute("aria-label", t("studio.projet"));
    } else {
      const cadre = h("iframe", "festival-jeu festival-build", undefined, ecran);
      cadre.title = t("studio.projet");
      cadre.tabIndex = -1;
      cadre.src = ouvert.build + (ouvert.build.includes("?") ? "&" : "?") + "auto=1&lang=" + langue();
    }
    const bulles = h("div", "festival-bulles", undefined, plateau);
    h("div", "festival-streameuse", t("jeu.festival.streameuse"), bulles);
    const liste = h("div", "festival-liste", undefined, bulles);
    liste.setAttribute("aria-live", "polite");
    const pied = h("div", "festival-pied", undefined, corps);
    foule(corps);
    const phrases = commentaires();
    if (vide) { compteur.textContent = t("jeu.festival.compteur.essai"); ecranVide(toile); }
    else { if (toile) jouerTout(toile, Souvenirs.dessins(etat), () => ceTour === tour); compter(compteur, etat.gamers, ceTour); }
    const suite = () => boutonSuite(pied, t("jeu.festival.scene.suite"), () => montrer("lettre"));
    if (calme()) { phrases.forEach((p) => h("p", "festival-bulle", t("jeu.festival.dit." + p), liste)); suite(); return; }
    Sons.jouer("foule");
    (async () => {
      for (const p of phrases) {
        await attendre(p === phrases[0] ? 900 : 2100);
        if (ceTour !== tour) return;
        h("p", "festival-bulle", t("jeu.festival.dit." + p), liste);
        Sons.jouer("equipe", liste.childElementCount % 3);
      }
      await attendre(1300);
      if (ceTour === tour) suite();
    })();
  }

  // Le compteur monte jusqu'aux gamers de l'équipe, au fil du direct.
  function compter(e, total, ceTour) {
    const debut = performance.now(), duree = calme() ? 0 : 8000;
    (function pas(maintenant) {
      if (ceTour !== tour) return;
      const x = duree ? Math.max(0, Math.min(1, (maintenant - debut) / duree)) : 1;
      e.textContent = t2("jeu.festival.compteur", { n: formater(total * (1 - Math.pow(1 - x, 2))) });
      if (x < 1) requestAnimationFrame(pas);
    })(debut);
  }

  // Le public, en bas de la scène : des têtes, et quelques bras levés.
  function foule(corps) {
    const f = h("div", "festival-foule", undefined, corps);
    f.setAttribute("aria-hidden", "true");
    for (let k = 0; k < 34; k++) {
      const p = h("i", "festival-tete" + (k % 4 === 1 ? " bras" : ""), undefined, f);
      p.style.animationDelay = -((k * 7) % 11) * 0.13 + "s";
      p.style.scale = 0.85 + ((k * 5) % 7) * 0.06;
    }
  }

  function ecranVide(toile) {
    const c = toile.getContext("2d");
    c.fillStyle = "#000"; c.fillRect(0, 0, toile.width, toile.height);
    c.fillStyle = "#e8edf2"; c.textAlign = "center"; c.font = "700 30px monospace";
    c.fillText(t("studio.projet").toUpperCase(), 320, 190);
    c.font = "400 20px monospace";
    c.fillText(t("jeu.festival.bientot"), 320, 230);
  }

  // Le jeu de l'équipe se joue tout seul : ses dessins, et ce qu'elle a publié (étoiles, explosions, score, vagues).
  // Ce n'est pas la vraie build, seulement une image animée : la build se joue avec « Jouer à votre version ».
  // d : les dessins (Souvenirs.dessins) ; actif : rend faux quand l'écran est fermé. Sert aussi à l'intro (js/intro.js).
  function jouerTout(toile, d, actif) {
    const c = toile.getContext("2d"), L = toile.width, H = toile.height;
    const charger = (nom) => { if (!nom) return null; const i = new Image(); i.src = S.visuels.dossier + nom; return i; };
    const pret = (i) => (i && i.complete && i.naturalWidth ? i : null);
    const vaisseau = charger(d.vaisseaux[d.vaisseaux.length > 1 ? 1 : 0]), dessinsAliens = d.aliens.map(charger), decor = charger(d.decor);
    const ciel = Array.from({ length: 60 }, (_, k) => ({ x: (k * 97) % L, y: (k * 53) % H, v: 0.4 + (k % 3) * 0.4 }));
    let aliens = [], eclats = [], tirs = [], gx = 0, sens = 1, x = L / 2, score = 0, images = 0, vague = 0, avant = 0;
    const grille = () => {
      aliens = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) aliens.push({ x: 90 + k * 92, y: 62 + r * 52, type: (r + vague) % dessinsAliens.length });
    };
    grille();
    function dessiner() {
      c.fillStyle = "#000"; c.fillRect(0, 0, L, H);
      if (pret(decor)) { c.imageSmoothingEnabled = false; c.drawImage(decor, 0, 0, L, H); }   // GDD 0.96 : le décor d'ARTY
      if (d.etoiles) { c.fillStyle = "#fff"; ciel.forEach((e) => c.fillRect(e.x, e.y, 2, 2)); }
      aliens.forEach((a) => Souvenirs.poserAlien(c, pret(dessinsAliens[a.type]), a.x + gx, a.y, 48));
      c.fillStyle = "orange";
      tirs.forEach((p) => { c.beginPath(); c.arc(p.x, p.y, 4, 0, 2 * Math.PI); c.fill(); });
      c.fillStyle = "#ffd84d";
      eclats.forEach((e) => { c.globalAlpha = e.vie / 26; c.fillRect(e.x - 2, e.y - 2, 5, 5); });
      c.globalAlpha = 1;
      Souvenirs.poserVaisseau(c, pret(vaisseau), x, H - 42, 52);
      if (d.score) { c.fillStyle = "#ffd84d"; c.font = "700 18px monospace"; c.textAlign = "left"; c.fillText(String(score), 14, 26); }
    }
    function avancer() {
      images++;
      gx += sens * 0.6;
      if (Math.abs(gx) > 40) sens = -sens;
      ciel.forEach((e) => { e.y = (e.y + e.v) % H; });
      // Le vaisseau suit l'alien le plus bas et le plus proche, et tire.
      const cible = aliens.reduce((a, b) => (b.y > a.y || (b.y === a.y && Math.abs(b.x + gx - x) < Math.abs(a.x + gx - x)) ? b : a));
      x += Math.max(-3.4, Math.min(3.4, cible.x + gx - x));
      if (images % 34 === 0) tirs.push({ x, y: H - 70 });
      tirs.forEach((p) => {
        p.y -= 7;
        const touche = aliens.find((a) => Math.abs(a.x + gx - p.x) < 26 && Math.abs(a.y - p.y) < 20);
        if (!touche) return;
        aliens.splice(aliens.indexOf(touche), 1);
        score += 10;
        if (d.explosions) for (let k = 0; k < 12; k++) eclats.push({ x: touche.x + gx, y: p.y, vx: 3 * Math.cos(k * 0.52), vy: 3 * Math.sin(k * 0.52), vie: 26 });
        p.y = -99;
      });
      tirs = tirs.filter((p) => p.y > -20);
      eclats.forEach((e) => { e.x += e.vx; e.y += e.vy; e.vie--; });
      eclats = eclats.filter((e) => e.vie > 0);
      if (!aliens.length) { vague++; grille(); }
    }
    if (calme()) { setTimeout(() => actif() && dessiner(), 400); return; }
    requestAnimationFrame(function pas(maintenant) {
      if (!actif()) return;
      requestAnimationFrame(pas);
      if (maintenant - avant < 15) return;       // la même vitesse sur un écran à 120 images par seconde
      avant = maintenant;
      avancer();
      dessiner();
    });
  }

  // --- 2. La lettre de Vera ----------------------------------------------------------------------

  function lettre(corps) {
    if (ouvert.lettreOuverte) return lettreLue(corps);
    entete(corps, "lettre");
    const env = h("button", "festival-enveloppe", undefined, corps);
    h("span", "festival-rabat", undefined, env);
    h("span", "festival-sceau", "★", env);
    h("span", "festival-adresse", t2("jeu.festival.lettre.adresse", { studio: t("studio.nom") }), env);
    h("p", "festival-aide", t("jeu.festival.lettre.ouvrir"), corps);
    Sons.jouer("vera");
    env.addEventListener("click", async () => {
      const ceTour = tour;
      if (!calme()) { Sons.jouer("roulement"); env.classList.add("ouverte"); await attendre(1750); }
      if (ceTour !== tour) return;
      ouvert.lettreOuverte = true;
      montrer("lettre");
      const fete = ["selection", "coeur"].includes(ouvert.verdict.resultat);
      Sons.jouer(fete ? "fanfare" : "cycle");
      if (fete) { Sons.jouer("foule"); confettis(); }
    }, { once: true });
  }

  function lettreLue(corps) {
    const { etat, verdict } = ouvert, cle = "jeu.festival.resultat." + verdict.resultat;
    const papier = h("div", "festival-papier", undefined, corps);
    papier.dataset.theme = "clair";           // le papier est clair, même la nuit
    const vera = h("img", "festival-vera pixel", undefined, papier);
    vera.src = "../../assets/personnages/" + S.personnages.vera;
    vera.alt = "";
    h("div", "accueil-etiquette", t("jeu.festival.lettre.etiquette"), papier);
    h("h2", "accueil-titre titre-police festival-titre", t(cle + ".titre"), papier);
    h("p", "festival-message", t2(cle + ".texte", { jeu: t("studio.projet") }), papier);
    // Un conseil pour la suite, tiré de ce qui a manqué (aucun pour une sélection officielle).
    if (verdict.resultat !== "selection") {
      const seuil = S.regles.festival.resultats[0];
      h("p", "festival-conseil", t("jeu.festival.conseil." + (verdict.resultat === "essai" ? "mvp" : etat.gamers < seuil.gamers ? "gamers" : "note")), papier);
    }
    // GDD 0.86 : Vera cite les idées que l'équipe a mises au panier : de bonnes idées pour Star Squadron 2.
    const panier = (etat.panier || []).map((id) => { const c = S.cartes.feedback.find((x) => x.id === id); return c && c.idee ? t("f." + c.idee) : t("panier." + id); });
    if (panier.length) h("p", "festival-conseil", t("jeu.festival.panier").replace("{liste}", panier.join(", ")), papier);
    h("p", "festival-signature", t("jeu.festival.lettre.signature"), papier);
    boutonSuite(h("div", "festival-pied", undefined, corps), t("jeu.festival.lettre.suite"), () => montrer("prix"));
  }

  function confettis() {
    if (calme()) return;
    const pluie = h("div", "festival-confettis", undefined, ouvert.fond);
    for (let k = 0; k < 90; k++) {
      const c = h("i", "festival-confetti c" + (k % 5), undefined, pluie);
      c.style.left = Math.random() * 100 + "%";
      c.style.animationDelay = Math.random() * 1.4 + "s";
      c.style.animationDuration = 2.6 + Math.random() * 2 + "s";
    }
    setTimeout(() => pluie.remove(), 6500);
  }

  // --- 3. Les prix -----------------------------------------------------------------------------------

  const COUPE = '<svg class="festival-coupe" viewBox="0 0 64 64" aria-hidden="true">'
    + '<path class="anse" d="M18 14H8c0 12 5 18 13 19M46 14h10c0 12-5 18-13 19"/>'
    + '<path class="corps" d="M17 8h30v14c0 12-6 19-15 19s-15-7-15-19zM29 40h6v9h-6zM20 49h24v7H20z"/>'
    + '<path class="etoile" d="M32 13l3 6.2 6.8.9-5 4.7 1.2 6.8-6-3.3-6 3.3 1.2-6.8-5-4.7 6.8-.9z"/></svg>';

  function prix(corps) {
    const { verdict } = ouvert, ceTour = tour;
    entete(corps, verdict.prix.length > 1 ? "prix" : "prix.un", { n: verdict.prix.length });
    const rangee = h("div", "festival-trophees", undefined, corps);
    verdict.prix.forEach((p, k) => {
      const carte = h("div", "festival-trophee", undefined, rangee);
      carte.style.animationDelay = 0.3 + k * 0.7 + "s";
      carte.innerHTML = COUPE;
      h("strong", "festival-prix-nom", t("jeu.festival.prix." + p + ".titre"), carte);
      h("span", "festival-prix-texte", t2("jeu.festival.prix." + p + ".texte", verdict.mesures), carte);
      setTimeout(() => ceTour === tour && Sons.jouer("nouveau"), 300 + k * 700);
    });
    h("p", "festival-aide", t("jeu.festival.grandPrix"), corps);
    boutonSuite(h("div", "festival-pied", undefined, corps), t("jeu.festival.prix.suite"), () => montrer("souvenirs"));
  }

  // --- 4. Les souvenirs : les diplômes et l'affiche ---------------------------------------------------

  function souvenirs(corps) {
    const { etat, verdict } = ouvert, ceTour = tour;
    entete(corps, "souvenirs");
    const deux = h("div", "festival-souvenirs-colonnes", undefined, corps);

    // L'aperçu de l'affiche suit les noms : ils sont à son générique.
    const listeNoms = () => S.roles.map((r) => noms[r]);
    let minuterie = null, demande = 0;
    const apercu = async () => {
      const n = ++demande, dessin = await Souvenirs.affiche(etat, verdict, listeNoms());
      if (ceTour === tour && n === demande) cadre.replaceChildren(dessin);
    };

    const diplomes = h("section", "festival-diplomes", undefined, deux);
    h("h3", "festival-sous", t("jeu.souvenirs.diplome.section"), diplomes);
    S.roles.forEach((role) => {
      const l = h("form", "festival-joueur", undefined, diplomes);
      // La pastille du rôle (CP, D, P), comme dans le dashboard : pas de portrait, le joueur n'est pas le personnage.
      h("span", "badge-role-html festival-role", t("role." + role + ".court"), l).setAttribute("aria-hidden", "true");
      const champ = h("label", "festival-champ", undefined, l);
      h("span", "", t("role." + role), champ);
      const saisie = h("input", "", undefined, champ);
      saisie.type = "text"; saisie.maxLength = 60; saisie.autocomplete = "off"; saisie.spellcheck = false;
      saisie.placeholder = t("jeu.souvenirs.nom");
      saisie.value = noms[role] || "";
      const b = h("button", "couche-bouton festival-telecharger", t("jeu.souvenirs.diplome.bouton"), l);
      const maj = () => { b.disabled = !saisie.value.trim(); };
      maj();
      saisie.addEventListener("input", () => {
        noms[role] = saisie.value.trim();
        maj();
        clearTimeout(minuterie);
        minuterie = setTimeout(apercu, 400);
      });
      l.addEventListener("submit", async (evt) => {
        evt.preventDefault();
        if (b.disabled) return;
        b.disabled = true;
        try { await Souvenirs.telechargerDiplome(etat, verdict, role, saisie.value.trim()); } finally { maj(); }
      });
    });
    h("p", "festival-note", t("jeu.souvenirs.diplome.aide"), diplomes);

    const cote = h("section", "festival-affiche", undefined, deux);
    const cadre = h("div", "festival-apercu", undefined, cote);
    cadre.setAttribute("role", "img");
    cadre.setAttribute("aria-label", t("jeu.souvenirs.affiche.section"));
    const ba = h("button", "couche-bouton festival-telecharger", t("jeu.souvenirs.affiche.bouton"), cote);
    ba.addEventListener("click", async () => {
      ba.disabled = true;
      try { await Souvenirs.telechargerAffiche(etat, verdict, listeNoms()); } finally { ba.disabled = false; }
    });
    apercu();

    const pied = h("div", "festival-pied", undefined, corps);
    h("button", "couche-bouton depart-retour", t("jeu.festival.revoir"), pied)
      .addEventListener("click", () => { ouvert.lettreOuverte = false; montrer("scene"); });
    boutonSuite(pied, t("jeu.festival.bilan"), () => { const finir = ouvert.finir; fermer(); if (finir) finir(); });
  }

  // noms : ceux que les joueurs viennent d'écrire, pour la page du débrief (en mémoire seulement).
  window.Festival = { init, ouvrir, fermer, rafraichir, jouerTout, noms: () => S.roles.map((r) => noms[r]).filter(Boolean), estOuvert: () => !!ouvert };
})();
