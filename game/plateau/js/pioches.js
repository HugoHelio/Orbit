// Les pioches de cartes virtuelles : Événements, Feedback et Test.
// On clique sur une pioche : la carte du dessus vole au centre du plateau, se retourne
// (sauf une carte Qualité, qui reste cachée), puis part à sa place.
// On clique sur une carte Qualité cachée sous un ticket : elle se retourne.
// Plus tard, le script de la démo (puis le moteur de règles) appellera les mêmes fonctions :
// Pioches.piocher("feedback", "FB04"), Pioches.reveler("T16")…

(function () {
  const L = 240, H = 336; // taille de la grande carte, en pixels (format 63 × 88 mm)
  const RETOURNER_JEU = 480; // un retournement de carte dans le jeu, en ms (650 dans la démo)
  let S, t, etat, couche, cadre, occupe = false, auto = false, pixExplique = false;
  // La vitesse de la démo (×1, ×2) et le tempo du jeu : les mêmes que ceux des briques animées.
  function d(ms) { return window.Anim ? ms / (Anim.vitesse * (Anim.tempo || 1)) : ms; }
  const piles = {};

  // --- Les paquets ------------------------------------------------------------

  function melanger(liste) {
    const l = liste.slice();
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  }

  function init(options) {
    S = options.scenario;
    t = options.traduire;
    etat = options.etat;
    cadre = options.cadre;
    couche = options.couche;
    couche.innerHTML = "";
    occupe = false;
    pixExplique = false;
    ["evenement", "feedback"].forEach((type) => {
      // Les événements restent dans l'ordre (E1 à E4 pour les premières parties), les autres sont mélangés.
      piles[type] = type === "evenement" ? S.cartes[type].slice() : melanger(S.cartes[type]);
    });
    // Les cartes Qualité : le paquet PIX (pioche « test ») et le paquet Humain (pioche « humain », GDD 0.34) ;
    // les cartes Fun (pioche « fun », GDD 0.35), une sous chaque fonctionnalité finie.
    piles.test = melanger(S.cartes.test.filter((c) => !c.paquet));
    piles.humain = melanger(S.cartes.test.filter((c) => c.paquet === "humain"));
    piles.fun = melanger(S.cartes.test.filter((c) => c.paquet === "fun"));
    majCompteurs();
    brancherClics();
  }

  function majCompteurs() {
    Object.keys(piles).forEach((type) => Plateau.majPioche(type, piles[type].length));
  }

  // Tirer une carte sans animation (pour préparer l'état de départ).
  // filtreType : par exemple "ok" pour tirer une carte Qualité OK.
  function tirerSilencieux(type, filtreType, id) {
    const pile = piles[type];
    const i = id ? pile.findIndex((c) => c.id === id) : filtreType ? pile.findIndex((c) => c.type === filtreType) : 0;
    if (i < 0) return null;
    const carte = pile.splice(i, 1)[0];
    majCompteurs();
    return carte.id;
  }

  function sortir(type, id) {
    const pile = piles[type];
    const i = id ? pile.findIndex((c) => c.id === id) : 0;
    if (i < 0 || !pile.length) return null;
    return pile.splice(i, 1)[0];
  }

  // --- Les animations ---------------------------------------------------------

  function centreDe(element) {
    const r = element.getBoundingClientRect(), c = cadre.getBoundingClientRect();
    return { x: r.left - c.left + r.width / 2, y: r.top - c.top + r.height / 2, l: r.width };
  }

  function voler(carteEl, de, vers, duree, opacite) {
    const a = carteEl.animate([
      { transform: `translate(${de.x}px, ${de.y}px) scale(${de.l / L})`, opacity: 1 },
      { transform: `translate(${vers.x}px, ${vers.y}px) scale(${vers.l / L})`, opacity: opacite === undefined ? 1 : opacite }
    ], { duration: d(duree), easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });
    return a.finished;
  }

  // ms : la durée du retournement (le jeu va plus vite que la démo, retour 96).
  function retourner(carteEl, versLeRecto, ms) {
    Sons.jouer("carte");
    const interieur = carteEl.querySelector(".carte-interieur");
    const a = interieur.animate([
      { transform: `rotateY(${versLeRecto ? 0 : 180}deg)` },
      { transform: `rotateY(${versLeRecto ? 180 : 0}deg)` }
    ], { duration: d(ms || 650), easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
    return a.finished;
  }

  // En mode automatique (la démo qui se joue toute seule), la carte reste un moment, puis repart ;
  // un clic la fait repartir plus tôt.
  // ms : le temps de lecture à ×1 (3,5 s par défaut ; plus long pour un événement, qui a plus de texte).
  function attendreClic(ms) {
    return new Promise((ok) => {
      let fini = false;
      const finir = () => {
        if (fini) return;
        fini = true;
        fond.classList.remove("visible");
        setTimeout(() => fond.remove(), 250);
        ok();
      };
      const fond = document.createElement("div");
      fond.className = "couche-fond";
      // Un bouton « Continuer » : on voit où cliquer (un clic n'importe où marche aussi).
      const aide = document.createElement("button");
      aide.className = "couche-bouton bouton-continuer";
      aide.textContent = t("pioche.continuer");
      fond.appendChild(aide);
      couche.insertBefore(fond, couche.firstChild);
      requestAnimationFrame(() => fond.classList.add("visible"));
      // Seul le bouton ferme la carte plus tôt (un clic ailleurs ne fait rien).
      fond.style.cursor = "default";
      attendre(aide, ms || 3500).then(finir);
    });
  }

  function centreCadre() {
    const c = cadre.getBoundingClientRect();
    return { x: c.width / 2, y: c.height / 2, l: Math.min(L, c.height * 0.62 * L / H) };
  }

  function pause(ms) { return new Promise((ok) => setTimeout(ok, ms)); }

  // Un avis neutre (une règle du jeu, pas un personnage) : il s'affiche en haut du plateau, puis disparaît.
  function avis(texte) {
    couche.querySelectorAll(".avis").forEach((e) => e.remove());
    const a = document.createElement("div");
    a.className = "avis";
    a.textContent = texte;
    couche.appendChild(a);
    // Un avis long reste plus longtemps : le temps de le lire.
    const duree = Math.max(2600, texte.length * 55);
    setTimeout(() => a.classList.add("sortie"), duree);
    setTimeout(() => a.remove(), duree + 500);
  }

  // --- La grande carte (HTML) -----------------------------------------------

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }

  // La pioche d'une carte cachée sous un ticket : « humain » (Contrôle Qualité développeurs), « fun » (carte Fun, GDD 0.35),
  // « test » (Contrôle Qualité PIX).
  function piocheQualite(carte) { return carte && carte.paquet ? carte.paquet : "test"; }

  // f (cartes Qualité et Fun) : le ticket sous lequel la carte est posée ; sa face montre ce ticket (F17), pas l'id de la carte.
  function creerCarte(type, carte, f) {
    const el = h("div", "carte-volante carte-" + type, undefined, couche);
    el.style.width = L + "px";
    el.style.height = H + "px";
    const interieur = h("div", "carte-interieur", undefined, el);

    // Le dos
    const dos = h("div", "carte-face carte-dos", undefined, interieur);
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "-60 -60 120 120");
    svg.setAttribute("class", "carte-dos-motif");
    Plateau.dessinerMotifDos(svg, type, 1.2);
    dos.appendChild(svg);
    h("div", "carte-dos-nom", t("carte.dos." + type), dos);
    h("div", "carte-dos-marque", t("jeu.titre"), dos);

    // Le recto
    const recto = h("div", "carte-face carte-recto", undefined, interieur);
    if (type === "feedback") rectoFeedback(recto, carte);
    else if (type === "evenement") rectoEvenement(recto, carte);
    else rectoTest(recto, carte, f);       // une carte Qualité (Contrôle Qualité PIX ou développeurs) ou une carte Fun
    ajusterTexte(recto);
    return el;
  }

  // Tout le texte doit tenir sur la carte : si la phrase déborde, elle rapetisse (jusqu'à 11 px),
  // puis le schéma d'une carte Feedback se réduit. La carte reste nette, quelle que soit la longueur du texte.
  function ajusterTexte(recto) {
    if (!recto.clientHeight) return;   // pas encore mise en page : rien à mesurer
    const deborde = () => recto.scrollHeight > recto.clientHeight + 1;
    const phrase = recto.querySelector(".carte-citation");
    const schema = recto.querySelector(".schema-feedback");
    let taille = phrase ? parseFloat(getComputedStyle(phrase).fontSize) : 0, largeur = 100;
    // Tour à tour : la phrase perd un demi-pixel (pas sous 12 px), le schéma 5 % (pas sous 65 %).
    while (deborde() && ((phrase && taille > 12) || (schema && largeur > 65))) {
      if (phrase && taille > 12) { taille -= 0.5; phrase.style.fontSize = taille + "px"; }
      if (schema && largeur > 65 && deborde()) { largeur -= 5; schema.style.width = largeur + "%"; schema.style.margin = "0 auto"; }
    }
    while (phrase && deborde() && taille > 10) { taille -= 0.5; phrase.style.fontSize = taille + "px"; }
  }


  function bande(parent, gauche, droite, classe) {
    const b = h("div", "carte-bande " + (classe || ""), undefined, parent);
    h("span", "", gauche, b);
    h("span", "", droite, b);
  }

  function rectoFeedback(recto, c) {
    recto.classList.add("recto-feedback");
    bande(recto, t("carte.dos.feedback"), c.id);
    const corps = h("div", "carte-corps", undefined, recto);
    const haut = h("div", "carte-haut", undefined, corps);
    h("span", "carte-auteur", t("carte.fb.auteur"), haut);
    h("span", "carte-pastille fb-" + c.type, t("carte.fb." + c.type), haut);
    // Le petit schéma : ce que le gamer essaie de dire, en image.
    if (window.SchemasFeedback) corps.appendChild(SchemasFeedback.dessiner(c.id));
    h("div", "carte-citation", "« " + t("carte." + c.id) + " »", corps);
    const bas = h("div", "carte-bas", undefined, corps);
    h("div", "carte-etiquette", t("carte.fb.cible"), bas);
    const cible = c.cible.startsWith("F") ? `${c.cible} · ${t("f." + c.cible)}` : t("carte.fb." + c.cible);
    h("div", "carte-cible", cible, bas);
  }

  function rectoEvenement(recto, c) {
    recto.classList.add("recto-evenement");
    bande(recto, t("carte.ev." + c.type), c.id, "bande-encre");
    const corps = h("div", "carte-corps", undefined, recto);
    h("div", "carte-etiquette", c.cycle ? t("carte.ev.cycle").replace("{n}", c.cycle) : t("carte.ev.rechange"), corps);
    h("div", "carte-titre", t("carte." + c.id + ".titre"), corps);
    const bas = h("div", "carte-bas", undefined, corps);
    h("div", "carte-etiquette", t("carte.ev.effet"), bas);
    h("div", "carte-effet", t("carte." + c.id + ".effet"), bas);
  }

  // La phrase d'une carte Qualité ou Fun. Un problème (bug bloquant, bug mineur, Pas fun) parle toujours
  // de la fonctionnalité sous laquelle il tombe : chacune a sa phrase ; sinon, une phrase de secours.
  // OK et Fun gardent leurs phrases d'ambiance, qui vont à toutes les fonctionnalités.
  function phraseCarte(c, f) {
    if (c.type === "ok" || c.type === "fun") return t("carte.phrase." + c.type + "." + c.phrase);
    const k = "carte.phrase." + (c.gravite || c.type);
    const cle = f ? k + "." + String(f).replace(/^(F\d+).*$/, "$1") : null;
    const propre = cle ? t(cle) : cle;
    return propre && propre !== cle ? propre : t(k);
  }

  function rectoTest(recto, c, f) {
    recto.classList.add("recto-test", "test-" + c.type);
    bande(recto, t("pioche." + piocheQualite(c)), f || "", "bande-" + c.type);
    const corps = h("div", "carte-corps", undefined, recto);
    // Un bug est bloquant ou mineur (GDD 0.21) : son titre et son effet le disent.
    const k = c.gravite ? c.type + "." + c.gravite : c.type;
    h("div", "carte-verdict", t("carte.type." + k), corps);
    h("div", "carte-citation", phraseCarte(c, f), corps);
    const bas = h("div", "carte-bas", undefined, corps);
    h("div", "carte-effet", t("carte.test.effet." + k), bas);
  }

  // --- Piocher ---------------------------------------------------------------

  // type : "evenement", "feedback" ou "test". id (facultatif) : une carte précise (pour le script).
  // f (carte Qualité seulement) : la fonctionnalité sur laquelle PIX travaille.
  async function piocher(type, id, f) {
    if (occupe) return;
    if (type === "test") return piocherTest(id, f);
    if (type === "humain" || type === "fun") return;   // ces cartes se tirent seulement sous un ticket (poserCarteTest, poserCarteFun)
    const carte = sortir(type, id);
    if (!carte) return;
    occupe = true;
    majCompteurs();

    const el = creerCarte(type, carte);
    const depart = centreDe(Plateau.elementPioche(type));
    await voler(el, depart, centreCadre(), 600);
    await retourner(el, true);
    await attendreClic(type === "evenement" ? 7000 : 3500);

    if (type === "feedback") {
      // La carte rejoint la file Feedback → Backlog, qui grossit.
      const file = S.files.find((f) => f.id === "feedback-backlog");
      await voler(el, centreCadre(), Object.assign(centreDe(Plateau.elementFile(file.id)), { l: 40 }), 650, 0.2);
      etat.fileFeedback.push(carte.id);
      // Au-delà de ses places, la file déborde : elle tremble (le goulot se voit).
      etat.files[file.id] = etat.fileFeedback.length;
      Plateau.remplirFile(file.id, etat.files[file.id]);
    } else {
      // L'événement va se poser à côté de Vera.
      await voler(el, centreCadre(), Object.assign(centreDe(Plateau.elementPlanete("nebulous")), { l: 34 }), 650, 0.2);
      Plateau.poserEvenement(carte.id);
    }
    el.remove();
    occupe = false;
  }

  // Une carte Qualité se pioche quand PIX fait un effort : elle reste face cachée sous le ticket.
  // PIX travaille sur la fonctionnalité donnée, sinon sur celle qu'on a choisie (si elle est en Build),
  // sinon sur la première de Build qui a encore un effort à faire.
  async function piocherTest(id, f) {
    const libre = (v) => v && v.station === "build" && (v.efforts || []).filter(Boolean).length < Plateau.def(v.f).efforts;
    const choisie = Plateau.ticket(f || Plateau.choisi());
    const cible = libre(choisie) ? choisie : f ? null : Plateau.ticketsA("build").find(libre);
    if (!cible) {
      avis(t("avis.build.plein"));
      return;
    }
    const carte = sortir("test", id);
    if (!carte) return;
    occupe = true;
    majCompteurs();
    Plateau.activerAgent("pix", true);
    Plateau.afficherBulle("pix", false);
    // PIX se met au travail : un rayon vers le ticket, des petits </> qui volent.
    const arreter = window.Anim ? Anim.travailler("pix", cible.f) : () => {};

    const el = creerCarte("test", carte, f);
    const depart = centreDe(Plateau.elementPioche("test"));
    await voler(el, depart, Object.assign({}, depart, { y: depart.y - 120, l: depart.l * 1.6 }), 380);
    await voler(el, Object.assign({}, depart, { y: depart.y - 120, l: depart.l * 1.6 }),
      Object.assign(centreDe(Plateau.elementTicket(cible.f)), { l: 26 }), 600, 0.3);
    el.remove();

    // PIX fait l'effort (1 token) et la carte Qualité se glisse dessous, face cachée.
    Plateau.majTicket(cible.f, (v) => {
      v.efforts = (v.efforts || []).concat("pix");
      v.cartesTest = (v.cartesTest || []).concat({ id: carte.id, revelee: false });
    });
    Plateau.animerCase(cible.f, cible.efforts.length - 1);
    arreter();
    etat.tokensRestants = Math.max(0, etat.tokensRestants - 1);
    TableauDeBord.afficherTokens(etat.tokensRestants);
    Plateau.afficherBulle("pix", true);
    // Dire ce qui vient de se passer (une fois suffit) : la carte tirée, c'est le risque caché du travail de PIX.
    if (!pixExplique) avis(t("avis.pix.carte").replace("{f}", cible.f));
    pixExplique = true;
    occupe = false;
  }

  // Au cycle 2 de la démo, en deux temps pour qu'on comprenne : l'équipe a d'abord codé ses efforts (les cases
  // se remplissent), puis chaque carte Qualité vole de sa pioche vers sa place, sous son effort, et clignote.
  // Une carte du paquet PIX va sous un effort de PIX, une carte du paquet Humain sous un effort humain (GDD 0.34).
  async function poserCarteTest(id, f) {
    const v = Plateau.ticket(f);
    if (!v) return;
    const def = S.cartes.test.find((c) => c.id === id);
    const pioche = piocheQualite(def);
    const genre = pioche === "humain" ? "humain" : "pix";
    const nEfforts = (v.efforts || []).filter((q) => q === genre).length;
    const nCartes = (v.cartesTest || []).filter((c) => piocheQualite(S.cartes.test.find((d) => d.id === c.id)) === pioche).length;
    if (nCartes >= nEfforts) return;      // chaque effort a déjà sa carte
    const carte = sortir(pioche, id);
    if (!carte) return;
    occupe = true;
    majCompteurs();
    // La place de la carte apparaît (invisible) sous l'effort, pour savoir où viser.
    Plateau.majTicket(f, (x) => { x.cartesTest = (x.cartesTest || []).concat({ id: carte.id, revelee: false, arrivant: true }); });
    const el = creerCarte(pioche, carte, f);
    const depart = centreDe(Plateau.elementPioche(pioche));
    const haut = Object.assign({}, depart, { y: depart.y - 120, l: depart.l * 1.6 });
    Sons.jouer("carte");
    await voler(el, depart, haut, 380);
    await voler(el, haut, Object.assign(centreDe(Plateau.elementCarteTest(carte.id)), { l: 20 }), 650, 0.6);
    el.remove();
    Plateau.majTicket(f, (x) => { x.cartesTest = x.cartesTest.map((c) => (c.id === carte.id ? { id: c.id, revelee: false } : c)); });
    const mini = Plateau.elementCarteTest(carte.id);
    if (mini && window.Anim) Anim.rejouer(mini, "flash");
    await (window.Anim ? Anim.pause(1300) : Promise.resolve());   // le temps de voir la carte clignoter
    occupe = false;
  }

  // La carte Fun (GDD 0.35) : quand une fonctionnalité est finie, une carte du paquet Fun vole sous son ticket,
  // face cachée, et clignote. Elle répond à « c'est fun ? » : le designer la teste, sinon les gamers.
  async function poserCarteFun(id, f) {
    const v = Plateau.ticket(f);
    if (!v || v.carteFun) return;
    const carte = sortir("fun", id);
    if (!carte) return;
    occupe = true;
    majCompteurs();
    Plateau.majTicket(f, (x) => { x.carteFun = { id: carte.id, revelee: false, arrivant: true }; });
    const el = creerCarte("fun", carte, f);
    const depart = centreDe(Plateau.elementPioche("fun"));
    const haut = Object.assign({}, depart, { y: depart.y - 120, l: depart.l * 1.6 });
    Sons.jouer("carte");
    await voler(el, depart, haut, 380);
    await voler(el, haut, Object.assign(centreDe(Plateau.elementCarteTest(carte.id)), { l: 20 }), 650, 0.6);
    el.remove();
    Plateau.majTicket(f, (x) => { x.carteFun = { id: carte.id, revelee: false }; });
    const mini = Plateau.elementCarteTest(carte.id);
    if (mini && window.Anim) Anim.rejouer(mini, "flash");
    await (window.Anim ? Anim.pause(1300) : Promise.resolve());
    occupe = false;
  }

  // --- Révéler une carte cachée sous un ticket (Qualité ou Fun) --------------------

  async function reveler(id) {
    if (occupe) return;
    const mini = Plateau.elementCarteTest(id);
    const carte = S.cartes.test.find((c) => c.id === id);
    if (!mini || !carte) return;
    occupe = true;
    const f = mini.dataset.f;

    const el = creerCarte(piocheQualite(carte), carte, f);
    const depart = centreDe(mini);
    depart.l = Math.max(depart.l, 20);
    await voler(el, depart, centreCadre(), 550);
    await retourner(el, true);
    // PIX ne se défend que pour son propre code (une carte du paquet PIX).
    if (carte.type === "bug" && (carte.paquet || "pix") === "pix") Plateau.afficherBulle("pix", true, "agent.pix.bug");
    await attendreClic();
    await voler(el, centreCadre(), Object.assign(centreDe(Plateau.elementCarteTest(id)), { l: 20 }), 550, 0.3);
    el.remove();

    Plateau.majTicket(f, (v) => {
      v.cartesTest = (v.cartesTest || []).map((c) => (c.id === id ? Object.assign({}, c, { revelee: true }) : c));
      if (v.carteFun && v.carteFun.id === id) v.carteFun = Object.assign({}, v.carteFun, { revelee: true });
    });
    occupe = false;
  }

  // --- Le flux des fonctionnalités : Idées → Backlog → cycle -----------------

  function petitVol(depart, arrivee) {
    // Une tuile fantôme glisse d'une zone à l'autre.
    const el = h("div", "tuile-volante", undefined, couche);
    const a = el.animate([
      { transform: `translate(${depart.x}px, ${depart.y}px)`, opacity: 1 },
      { transform: `translate(${arrivee.x}px, ${arrivee.y}px)`, opacity: 0.4 }
    ], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });
    return a.finished.then(() => el.remove());
  }

  // Glisser-déposer : Idées ↔ Backlog (on peut changer d'avis, et réordonner le Backlog),
  // puis Backlog → cycle (là, on ne revient plus en arrière).
  function deplacer(f, depuis, cible) {
    if (!cible) return false;
    if (cible.zone === "backlog") {
      const reste = etat.backlog.filter((x) => x !== f);
      if (depuis === "idees" && !Plateau.placeBacklogLibre(reste.length)) {
        avis(t("avis.backlog.plein"));
        return false;
      }
      reste.splice(Math.min(cible.index, reste.length), 0, f);
      etat.backlog = reste;
      etat.idees = etat.idees.filter((x) => x !== f);
    } else if (cible.zone === "idees" && depuis === "backlog") {
      etat.backlog = etat.backlog.filter((x) => x !== f);
      etat.idees.push(f);
    } else if (cible.zone === "cycle" && depuis === "backlog") {
      etat.backlog = etat.backlog.filter((x) => x !== f);
      // par : qui le produit (l'aiguillage) : "pix" ou "humain".
      const v = { f, station: "prompt", efforts: [] };
      if (cible.par) v.par = cible.par;
      etat.tickets.push(v);
      Plateau.poserTicket(v, Plateau.ticketsA("prompt").length).classList.add("nouveau");
    } else {
      return false;
    }
    Plateau.poserIdees(etat.idees, etat.ideesCachees.length);
    Plateau.poserBacklog(etat.backlog);
    return true;
  }

  let glisse = null;
  function brancherGlisser(svg) {
    svg.addEventListener("pointerdown", (e) => {
      const tuile = e.target.closest(".tuile");
      if (!tuile || occupe) return;
      const p = Plateau.pointPlateau(e);
      const m = tuile.transform.baseVal.consolidate().matrix;
      glisse = { tuile, f: tuile.dataset.f, depuis: tuile.classList.contains("tuile-backlog") ? "backlog" : "idees",
        dx: p.x - m.e, dy: p.y - m.f, x0: p.x, y0: p.y, fantome: null };
      svg.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    svg.addEventListener("pointermove", (e) => {
      if (!glisse) return;
      const p = Plateau.pointPlateau(e);
      if (!glisse.fantome) {
        if (Math.hypot(p.x - glisse.x0, p.y - glisse.y0) < 5) return;
        glisse.fantome = Plateau.creerFantome(glisse.tuile);
        glisse.tuile.classList.add("en-deplacement");
        Plateau.montrerCibles(glisse.depuis, true);
      }
      glisse.fantome.setAttribute("transform", `translate(${p.x - glisse.dx},${p.y - glisse.dy})`);
    });
    const finir = (e) => {
      if (!glisse) return;
      const g = glisse;
      glisse = null;
      Plateau.montrerCibles(g.depuis, false);
      Plateau.viderFantome();
      g.tuile.classList.remove("en-deplacement");
      if (!g.fantome || e.type === "pointercancel") return;
      const p = Plateau.pointPlateau(e);
      deplacer(g.f, g.depuis, Plateau.zoneSous(p.x, p.y));
    };
    svg.addEventListener("pointerup", finir);
    svg.addEventListener("pointercancel", finir);
  }

  // Le chef de projet trie la plus ancienne carte Feedback de la file.
  async function trier() {
    if (occupe || !etat.fileFeedback.length) return;
    occupe = true;
    const id = etat.fileFeedback.shift();
    const carte = S.cartes.feedback.find((c) => c.id === id);
    const fileId = "feedback-backlog";
    etat.files[fileId] = etat.fileFeedback.length;
    Plateau.remplirFile(fileId, etat.files[fileId]);

    const el = creerCarte("feedback", carte);
    await voler(el, Object.assign(centreDe(Plateau.elementFile(fileId)), { l: 40 }), centreCadre(), 550);
    await retourner(el, true);
    await attendreClic();

    const cible = carte.cible;
    if (carte.type === "bug" && etat.publiees.includes(cible)) {
      // La grande boucle (GDD 0.21) : un bug sur une fonctionnalité live. Elle reste live, marquée
      // « bug signalé », et un ticket correctif part de la Communauté vers le Backlog.
      await voler(el, centreCadre(), Object.assign(centreDe(Plateau.elementPlanete("communaute")), { l: 40 }), 650, 0.2);
      el.remove();
      etat.signalees = Object.assign({}, etat.signalees, { [cible]: "bug" });
      TableauDeBord.afficherPubliees(etat.publiees, etat.signalees);
      const ticketCorrectif = cible + "-c";
      etat.backlog = etat.backlog.concat(ticketCorrectif);
      Plateau.poserBacklog(etat.backlog);
      if (window.Anim) await Anim.arriverTuile(ticketCorrectif, { x: 150, y: 860 });
      occupe = false;
      return;
    }
    if (cible.startsWith("F") && etat.ideesCachees.includes(cible)) {
      // Une idée de gamer : elle sort de la pile cachée et rejoint les Idées.
      await voler(el, centreCadre(), Object.assign(centreDe(Plateau.elementPileCachees()), { l: 40 }), 600, 0.2);
      etat.ideesCachees = etat.ideesCachees.filter((x) => x !== cible);
      etat.idees.push(cible);
      Plateau.poserIdees(etat.idees, etat.ideesCachees.length, cible);
    } else if (cible.startsWith("F") && Plateau.elementTuile(cible)) {
      // La carte se pose sur la fonctionnalité citée (Idées ou Backlog).
      await voler(el, centreCadre(), Object.assign(centreDe(Plateau.elementTuile(cible)), { l: 40 }), 600, 0.2);
    } else if (cible.startsWith("F") && Plateau.elementTicket(cible)) {
      await voler(el, centreCadre(), Object.assign(centreDe(Plateau.elementTicket(cible)), { l: 40 }), 600, 0.2);
    } else {
      // Hors liste, compliment, ou fonctionnalité déjà publiée : la carte s'écarte.
      await voler(el, centreCadre(), Object.assign(centreCadre(), { y: centreCadre().y + 260, l: 60 }), 500, 0);
    }
    el.remove();
    occupe = false;
  }

  // --- Les clics sur le plateau ---------------------------------------------

  let branche = false;
  function brancherClics() {
    if (branche) return;
    branche = true;
    const svg = Plateau.elementSvg();
    const agir = (e) => {
      const pioche = e.target.closest(".pioche");
      if (pioche) return piocher(pioche.dataset.pioche);
      const carte = e.target.closest(".carte-test.cliquable");
      if (carte && carte.dataset.carte) return reveler(carte.dataset.carte);
      // Un clic sur un ticket du couloir choisit cette fonctionnalité (un autre clic la libère).
      const tk = e.target.closest(".ticket.compact");
      if (tk) return Plateau.choisir(tk.dataset.f);
      // Trier en cliquant sur la file : seulement dans le banc d'essai (dans la démo, rien ne se passe).
      if (document.body.classList.contains("mode-banc") && e.target.closest('.file[data-file="feedback-backlog"]')) return trier();
      if (e.target.closest('.station[data-station="backlog"]')) return Plateau.basculerZones();
    };
    svg.addEventListener("click", agir);
    brancherGlisser(svg);
    // La loupe : le ticket complet au survol d'un ticket compact.
    svg.addEventListener("mouseover", (e) => {
      const tk = e.target.closest(".ticket.compact");
      if (tk) Plateau.montrerLoupe(tk.dataset.f);
    });
    svg.addEventListener("mouseout", (e) => {
      const tk = e.target.closest(".ticket.compact");
      if (tk && !tk.contains(e.relatedTarget)) Plateau.cacherLoupe();
    });
    svg.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); agir(e); }
    });
  }

  // Les pop-up (cartes, panneau d'aiguillage, fiche d'un ticket) attendent toutes de la même façon :
  // un clic sur « Continuer », ou, quand la démo se joue toute seule, la fin d'un temps de lecture (ms, à ×1).
  // Si la démo est en pause, la pop-up attend ; quand la lecture reprend, le temps de lecture démarre.
  // Un retour en arrière ou un « recommencer » ferme aussitôt toutes les pop-up ouvertes (interrompre).
  const attentes = new Set();
  function attendre(bouton, ms) {
    return new Promise((ok) => {
      let fini = false, minuterie = false;
      const a = {
        finir() { if (fini) return; fini = true; attentes.delete(a); ok(); },
        lancer() { if (minuterie || fini) return; minuterie = true; Anim.pause(ms).then(a.finir); }
      };
      attentes.add(a);
      if (bouton) bouton.addEventListener("click", a.finir, { once: true });
      if (auto) a.lancer();
    });
  }
  function interrompre() { [...attentes].forEach((a) => a.finir()); }

  // Le mode automatique : la démo se joue toute seule, les cartes n'attendent pas de clic.
  function modeAuto(oui) {
    auto = oui;
    if (oui) attentes.forEach((a) => a.lancer());
  }


  // --- Pour le jeu (js/jeu.js) : les mêmes cartes, sans les pioches ni les clics de la démo ----------

  // Le jeu n'a besoin que de l'affichage : le scénario, les textes, le cadre et la couche des cartes.
  function initVue(options) {
    S = options.scenario;
    t = options.traduire;
    cadre = options.cadre;
    couche = options.couche;
    occupe = false;
  }

  // Le centre de la partie visible du plateau (dans le jeu, le panneau d'actions en couvre la droite).
  function centrePlateau(decalage) {
    const svg = Plateau.elementSvg().getBoundingClientRect(), c = cadre.getBoundingClientRect();
    const panneau = document.getElementById("jeu-panneau");
    const droite = panneau && !panneau.classList.contains("reduit") ? Math.min(svg.right, panneau.getBoundingClientRect().left) : svg.right;
    const l = Math.min(L, (svg.height - 90) * L / H);
    return { x: (svg.left + droite) / 2 - c.left - (decalage || 0), y: svg.top - c.top + svg.height / 2 - 20, l };
  }

  // Une carte (Qualité, Fun ou Feedback) montrée en grand, avec une légende à sa droite.
  // o : { id, f (le ticket écrit sur sa face), depuis (l'élément d'où elle part), retourner (true : on la retourne),
  //       titre, texte, suite (la légende), genre ("ok", "probleme" : la couleur de la légende),
  //       fermer (true : une carte qu'on relit ; « Fermer », un clic n'importe où sur le plateau ou Échap la ferme),
  //       duree (ms : elle se ferme seule ; sinon on attend « Continuer »), vers (l'élément où elle repart ; sinon d'où elle vient),
  //       fondContinue (true : une carte qui ne demande aucune décision ; un clic sur le plateau assombri continue aussi) }
  // « Continuer » a le focus : Entrée ou Espace continuent (rythme, retour 96).
  async function montrerCarte(o) {
    const carte = S.cartes.test.find((c) => c.id === o.id) || S.cartes.feedback.find((c) => c.id === o.id)
      || S.cartes.evenement.find((c) => c.id === o.id);
    if (!carte) return;
    const type = o.type || (S.cartes.feedback.includes(carte) ? "feedback" : S.cartes.evenement.includes(carte) ? "evenement" : piocheQualite(carte));
    const fond = h("div", "couche-fond carte-jeu-fond");
    fond.style.cursor = "default";
    couche.insertBefore(fond, couche.firstChild);
    requestAnimationFrame(() => fond.classList.add("visible"));
    const el = creerCarte(type, carte, o.f);
    const centre = centrePlateau(o.titre ? 170 : 0);
    const depart = o.depuis ? centreDe(o.depuis) : Object.assign({}, centre, { y: centre.y + 40, l: 30 });
    depart.l = Math.max(depart.l || 0, 20);
    await voler(el, depart, centre, 450);
    if (o.retourner) await retourner(el, true, RETOURNER_JEU);
    let legende = null;
    if (o.titre) {
      legende = h("div", "carte-legende" + (o.genre ? " legende-" + o.genre : ""), undefined, fond);
      legende.style.left = centre.x + centre.l / 2 + 26 + "px";
      legende.style.top = centre.y + "px";
      h("div", "carte-legende-titre", o.titre, legende);
      (Array.isArray(o.texte) ? o.texte : [o.texte]).filter(Boolean).forEach((x) => h("p", "carte-legende-texte", x, legende));
      if (o.suite) h("p", "carte-legende-suite", o.suite, legende);
    }
    // GDD 0.86 : un choix (choix : [{ texte, valeur, genre, vers }]) à la place de « Continuer » ; montrerCarte renvoie
    // alors la valeur choisie, et la carte part là où le choix l'envoie.
    let choisi = null;
    if (o.choix) {
      const boutons = h("div", "carte-choix", undefined, legende || fond);
      await new Promise((ok) => o.choix.forEach((c) => {
        const b = h("button", "couche-bouton choix-" + (c.genre || "neutre"), c.texte, boutons);
        b.addEventListener("click", () => { choisi = c; ok(); }, { once: true });
      }));
    } else {
    const bouton = h("button", "couche-bouton bouton-continuer", t(o.fermer ? "pioche.fermer" : "pioche.continuer"), legende || fond);
    bouton.focus({ preventScroll: true });
    await new Promise((ok) => {
      bouton.addEventListener("click", ok, { once: true });
      if (o.duree) setTimeout(ok, o.duree);
      if (o.fondContinue) { fond.style.cursor = "pointer"; fond.addEventListener("click", (e) => { if (e.target === fond) ok(); }); }
      if (!o.fermer) return;
      const echap = (e) => { if (e.key === "Escape") { e.stopPropagation(); fin(); } };
      const fin = () => { document.removeEventListener("keydown", echap, true); ok(); };
      [bouton, fond].forEach((x) => x.addEventListener("click", fin, { once: true }));
      document.addEventListener("keydown", echap, true);
      fond.style.cursor = "pointer";
      bouton.focus({ preventScroll: true });
    });
    }
    fond.classList.remove("visible");
    const cible = (choisi && choisi.vers) || o.vers || o.depuis;
    const retour = cible && cible.isConnected ? Object.assign(centreDe(cible), { l: 20 }) : Object.assign({}, centre, { l: 30 });
    await voler(el, centre, retour, 380, 0.2);
    el.remove();
    fond.remove();
    return choisi ? choisi.valeur : null;
  }

  // Plusieurs cartes à la fois (le test de la version, GDD 0.60 ; le tri du feedback et les cartes des gamers, retour 96) :
  // elles volent ensemble au centre du plateau, se retournent en cascade, chacune avec sa petite légende dessous si
  // elle en a une ; une seule légende commune, en bas, et un seul « Continuer ». Puis chacune repart là où elle va.
  // liste : [{ id, f, depuis, vers (où elle repart ; sinon d'où elle vient), etiquette: { titre, texte, genre } }]
  // o : { titre, texte, suite, genre, fondContinue (un clic sur le plateau assombri continue aussi) }
  async function montrerCartes(liste, o) {
    const trouver = (id) => S.cartes.test.find((c) => c.id === id) || S.cartes.feedback.find((c) => c.id === id)
      || S.cartes.evenement.find((c) => c.id === id);
    const cartes = liste.map((x) => Object.assign({ carte: trouver(x.id) }, x)).filter((x) => x.carte);
    if (!cartes.length) return;
    const typeDe = (c) => (S.cartes.feedback.includes(c) ? "feedback" : S.cartes.evenement.includes(c) ? "evenement" : piocheQualite(c));
    const fond = h("div", "couche-fond carte-jeu-fond");
    fond.style.cursor = "default";
    couche.insertBefore(fond, couche.firstChild);
    requestAnimationFrame(() => fond.classList.add("visible"));
    const svg = Plateau.elementSvg().getBoundingClientRect(), c = cadre.getBoundingClientRect();
    const panneau = document.getElementById("jeu-panneau");
    const droite = panneau && !panneau.classList.contains("reduit") ? Math.min(svg.right, panneau.getBoundingClientRect().left) : svg.right;
    const commune = !!(o.titre || o.texte || o.suite);
    const etiquettes = cartes.some((x) => x.etiquette);
    const ecart = etiquettes ? 22 : 12, sousCarte = etiquettes ? 92 : 0;   // la place d'une petite légende sous chaque carte
    const largeur = droite - svg.left - 32, hauteur = svg.height - (commune ? 150 : 90) - 20;
    // Le nombre de rangs qui donne les plus grandes cartes (une phrase de gamer doit rester lisible).
    let rangs = 1, l = 0;
    for (let r = 1; r <= Math.min(3, cartes.length); r++) {
      const parR = Math.ceil(cartes.length / r);
      const lr = Math.min(L, largeur / parR - ecart, ((hauteur - r * sousCarte) / r - ecart) * L / H);
      if (lr > l + 1) { l = lr; rangs = r; }
    }
    const parRang = Math.ceil(cartes.length / rangs), ht = l * H / L;
    const milieu = (svg.left + droite) / 2 - c.left;
    const bloc = rangs * (ht + sousCarte + ecart);
    const haut = svg.top - c.top + Math.max(10, (svg.height - bloc - (commune ? 150 : 90)) / 2);
    cartes.forEach((x, i) => {
      const rang = Math.floor(i / parRang), dansRang = Math.min(parRang, cartes.length - rang * parRang);
      x.place = { x: milieu + (i % parRang - (dansRang - 1) / 2) * (l + ecart), y: haut + ht / 2 + rang * (ht + sousCarte + ecart), l };
      x.el = creerCarte(typeDe(x.carte), x.carte, x.f);
    });
    const depart = (x) => (x.depuis && x.depuis.isConnected ? Object.assign(centreDe(x.depuis), { l: 20 }) : Object.assign({}, x.place, { l: 30 }));
    await Promise.all(cartes.map((x, i) => pause(d(i * 90)).then(() => voler(x.el, depart(x), x.place, 480))));
    // En cascade : chaque carte commence à se retourner un peu après la précédente ; sa légende arrive avec elle.
    await Promise.all(cartes.map((x, i) => pause(d(i * 260)).then(async () => {
      await retourner(x.el, true, RETOURNER_JEU);
      if (!x.etiquette) return;
      const e = h("div", "carte-etiquette-jeu" + (x.etiquette.genre ? " legende-" + x.etiquette.genre : ""), undefined, fond);
      e.style.left = x.place.x + "px";
      e.style.top = x.place.y + ht / 2 + 8 + "px";
      e.style.width = Math.max(150, l + ecart - 6) + "px";
      h("div", "carte-etiquette-titre", x.etiquette.titre, e);
      if (x.etiquette.texte) h("div", "carte-etiquette-texte", x.etiquette.texte, e);
    })));
    const sous = haut + bloc + 2;
    let bouton;
    if (commune) {
      const legende = h("div", "carte-legende legende-dessous" + (o.genre ? " legende-" + o.genre : ""), undefined, fond);
      legende.style.left = milieu + "px";
      legende.style.top = sous + "px";
      const textes = h("div", "", undefined, legende);
      if (o.titre) h("div", "carte-legende-titre", o.titre, textes);
      (Array.isArray(o.texte) ? o.texte : [o.texte]).filter(Boolean).forEach((x) => h("p", "carte-legende-texte", x, textes));
      if (o.suite) h("p", "carte-legende-suite", o.suite, textes);
      bouton = h("button", "couche-bouton bouton-continuer", t("pioche.continuer"), legende);
    } else {
      const place = h("div", "cartes-continuer", undefined, fond);   // le bouton bat (scale) : sa place le centre
      place.style.left = milieu + "px";
      place.style.top = sous + 8 + "px";
      bouton = h("button", "couche-bouton bouton-continuer", t("pioche.continuer"), place);
    }
    bouton.focus({ preventScroll: true });
    await new Promise((ok) => {
      bouton.addEventListener("click", ok, { once: true });
      if (o.fondContinue) { fond.style.cursor = "pointer"; fond.addEventListener("click", (e) => { if (e.target === fond) ok(); }); }
    });
    fond.classList.remove("visible");
    fond.querySelectorAll(".carte-etiquette-jeu, .carte-legende, .cartes-continuer").forEach((e) => e.remove());
    const arrivee = (x) => (x.vers && x.vers.isConnected ? Object.assign(centreDe(x.vers), { l: 20 }) : depart(x));
    await Promise.all(cartes.map((x, i) => pause(d(i * 70)).then(() => voler(x.el, x.place, arrivee(x), 420, 0.2))));
    cartes.forEach((x) => x.el.remove());
    fond.remove();
  }

  // Une carte qui se retourne sur place, sans arrêter le jeu (une vérification OK au Test, retour 96) : elle sort de sa
  // petite place sous le ticket, grandit juste assez pour qu'on lise son verdict, se retourne, puis y retourne.
  // o : { id, f, depuis (l'élément du plateau), tenir (ms : le temps de la voir) }
  async function retournerPres(o) {
    const carte = S.cartes.test.find((c) => c.id === o.id);
    if (!carte || !o.depuis || !o.depuis.isConnected) return;
    const el = creerCarte(piocheQualite(carte), carte, o.f);
    el.classList.add("carte-pres");
    const a = Object.assign(centreDe(o.depuis), { l: 16 });
    const cl = cadre.getBoundingClientRect(), l = 118, ht = l * H / L;
    // Au-dessus du ticket, sans sortir du plateau.
    const b = { x: Math.min(Math.max(a.x, l / 2 + 8), cl.width - l / 2 - 8), y: Math.max(a.y - ht / 2 - 24, ht / 2 + 8), l };
    await voler(el, a, b, 300);
    await retourner(el, true, RETOURNER_JEU);
    await pause(d(o.tenir || 900));
    await voler(el, b, a, 300, 0.3);
    el.remove();
  }

  // Une carte face cachée qui vole d'un élément du plateau à un autre (une carte Qualité vers son ticket,
  // une carte Feedback de la Communauté vers sa file). type : "test", "humain", "fun" ou "feedback".
  async function volerDos(type, de, vers) {
    if (!de || !vers) return;
    const el = creerCarte(type, type === "feedback" ? S.cartes.feedback[0] : S.cartes.test[0]);
    const a = centreDe(de), b = Object.assign(centreDe(vers), { l: 22 });
    const haut = Object.assign({}, a, { y: a.y - 90, l: Math.max(a.l, 20) * 1.8 });
    Sons.jouer("carte");
    await voler(el, a, haut, 240);
    await voler(el, haut, b, 400, 0.4);
    el.remove();
  }

  window.Pioches = { phrase: (id, f) => { const c = S.cartes.test.find((x) => x.id === id); return c ? phraseCarte(c, f) : ""; }, avis, init, initVue, montrerCarte, montrerCartes, retournerPres, volerDos, modeAuto, estAuto: () => auto, attendre, interrompre, tirerSilencieux, piocher, poserCarteTest, poserCarteFun, reveler, deplacer, trier };
})();
