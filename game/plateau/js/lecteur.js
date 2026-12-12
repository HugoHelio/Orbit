// Le lecteur de la démo : il joue les étapes du script (js/script-demo.js) l'une après l'autre,
// avec la barre de lecture (lecture, pause, pas à pas, vitesse ×1 ou ×2, recommencer).
// Il n'invente rien : chaque étape appelle les mêmes actions que le banc d'essai
// (js/banc.js) et les mêmes briques animées (js/animations.js). Le moteur de règles fera pareil.

(function () {
  let S, t, etat, etapes = [], i = 0;
  let enLecture = false, enCours = null, unPas = false;

  function pause(ms) { return Anim.pause(ms); }

  // Le temps de lire un message de K6, à la vitesse ×1 : une seconde pour le trouver,
  // puis environ 22 caractères par seconde. Un message long reste donc plus longtemps.
  // Le temps de lire un message de K6 (à ×1) : 1,5 seconde, plus 50 ms par caractère (environ 20 caractères par seconde).
  function tempsDeLecture(cle) { return 1500 + 50 * t(cle).length; }

  // Le projecteur : il attire le regard sur une chose à la fois (null l'éteint).
  // cible : "k6", "role:chef", "temps:brief" ou "partie:cycles".
  function projecteur(cible) {
    document.querySelectorAll(".projecteur").forEach((e) => e.classList.remove("projecteur"));
    document.querySelectorAll(".avec-projecteur").forEach((e) => e.classList.remove("avec-projecteur"));
    // Quand un temps du bandeau est éclairé, il apparaît aussi sur le schéma du cycle, au centre du plateau.
    SchemaCycle.montrer(cible && cible.startsWith("temps:") ? cible.slice(6) : null);
    if (!cible) return;
    const [genre, id] = cible.split(":");
    let e = null;
    if (genre === "k6") e = document.querySelector(".guide");
    else if (genre === "role") e = document.querySelector(`.soleil .role[data-role="${id}"]`);
    else if (genre === "temps") e = document.querySelector(`.temps-frise li[data-temps="${id}"]`);
    else if (genre === "partie") e = document.querySelector(`[data-partie="${id}"]:not(line)`);
    if (!e) return;
    e.classList.add("projecteur");
    // Une pioche qui grossit passe au premier plan du plateau (au-dessus des files d'attente).
    if (e.classList.contains("pioche") && e.parentNode && e.parentNode.parentNode) e.parentNode.parentNode.appendChild(e.parentNode);
    // Un rôle éclairé passe devant les autres : son médaillon, qui grossit, déborde sur eux.
    if (genre === "role" && e.parentNode) e.parentNode.appendChild(e);
    // Autour de la cible, le reste s'efface un peu.
    if (e.parentElement) e.parentElement.classList.add("avec-projecteur");
  }

  // K6 change de message : sa bulle s'anime, pour qu'on la regarde, et il le dit à voix haute.
  // Renvoie une promesse qui se résout quand K6 a fini de parler.
  function guide(cle) {
    const e = document.getElementById("guide-texte");
    e.textContent = t(cle);
    Anim.rejouer(e.closest(".guide-bulle"), "nouveau");
    return Voix.dire(t(cle), document.documentElement.lang);
  }

  // Le message reste au moins le temps de le lire, et au moins le temps que K6 finisse de parler.
  function lireEtEcouter(ms, parole) { return Promise.all([pause(ms), parole]); }

  // Un message « sansAttendre » laisse la suite démarrer pendant que K6 parle encore.
  // Le message suivant attend qu'il ait fini (et le temps de lire) : K6 n'est jamais coupé au milieu d'une phrase.
  let paroleEnSuspens = null;
  function laisserParler(cle, parole) { paroleEnSuspens = lireEtEcouter(tempsDeLecture(cle), parole); }
  async function attendreLaParole() {
    if (!paroleEnSuspens) return;
    const p = paroleEnSuspens;
    paroleEnSuspens = null;
    await p;
  }

  // Le signal sonore du projecteur : chaque personnage a le sien ; un nouvel élément, un carillon ;
  // les six temps, une note qui monte.
  const TEMPS = ["brief", "planning", "build", "test", "release", "review"];
  const EQUIPE = ["chef", "designer", "programmeur"];
  function sonDuProjecteur(cible) {
    if (!cible) return;
    const [genre, id] = cible.split(":");
    if (genre === "k6") Sons.jouer("k6");
    else if (genre === "temps" && id === "tout") Sons.jouer("nouveau");
    else if (genre === "temps") Sons.jouer("temps", TEMPS.indexOf(id));
    else if (genre === "role") Sons.jouer("equipe", EQUIPE.indexOf(id));
    else if (id === "pix" || id === "scan" || id === "vera") Sons.jouer(id);
    else Sons.jouer("nouveau");
  }

  // --- Ce que fait chaque étape --------------------------------------------------

  const FAIRE = {
    async temps(e) {
      // Un nouveau temps (ou un nouveau cycle) commence : les bulles de PIX et de SCAN disparaissent,
      // pour qu'une phrase ne reste pas affichée moment après moment.
      if (e.temps || (e.cycle !== undefined && e.cycle !== etat.cycle)) ["pix", "scan"].forEach((a) => Plateau.afficherBulle(a, false));
      if (e.cycle !== undefined) etat.cycle = e.cycle;
      if (e.temps) etat.temps = e.temps;
      TableauDeBord.afficherTemps(document.getElementById("temps"), etat.cycle, etat.temps);
      TableauDeBord.afficherBoucles(etat.bouclesFaites, etat.cycle);
      if (e.guide) await attendreLaParole();
      const parole = e.guide ? guide(e.guide) : null;
      if (e.station === null) Plateau.illuminerStation(null);
      else if (e.station) await Actions.station(e.station);
      // ms : un temps plus long, quand il y a aussi une animation à regarder.
      // sansAttendre : le message s'affiche et l'étape suivante (par exemple une pop-up) s'ouvre aussitôt.
      if (e.sansAttendre) { if (parole) laisserParler(e.guide, parole); await pause(300); return; }
      await lireEtEcouter(e.guide ? Math.max(e.ms || 700, tempsDeLecture(e.guide)) : 700, parole);
    },

    async vera(e) {
      if (e.texte) Sons.jouer("vera");
      Plateau.bulleVera(e.texte);
      if (e.texte) await pause(400);
    },

    attendre(e) { return pause(e.ms); },

    // K6 explique un geste, la première fois qu'il arrive (ms : le temps de lire).
    // sansAttendre : le message s'affiche et l'étape suivante (par exemple un panneau) s'ouvre aussitôt.
    async guide(e) {
      await attendreLaParole();
      const parole = guide(e.texte);
      if (e.sansAttendre) { laisserParler(e.texte, parole); await pause(300); return; }
      await lireEtEcouter(Math.max(e.ms || 0, tempsDeLecture(e.texte)), parole);
    },

    // Faire apparaître des parties du plateau, cachées au départ (voir depart.cache dans le script).
    async montrer(e) {
      Demo.montrer(e.parties);
      await pause(e.ms || 900);
    },

    // Faire disparaître des parties (par exemple la carte d'accueil, quand K6 commence).
    async cacher(e) {
      [].concat(e.parties).forEach((p) => document.querySelectorAll(`[data-partie="${p}"]`).forEach((el) => el.classList.add("partie-cachee")));
      await pause(e.ms || 600);
    },

    async projecteur(e) { projecteur(e.cible); sonDuProjecteur(e.cible); await pause(e.ms || 300); },

    // Le zoom sur les Idées et le Backlog : ouvert au Planning, fermé le reste du temps.
    async zoom(e) { await Plateau.basculerZones(e.backlog, 1000); await pause(200); },

    // Allume une station ; id: null les éteint toutes (pour que le regard aille ailleurs).
    async station(e) {
      if (!e.id) { Plateau.illuminerStation(null); await pause(200); return; }
      await Actions.station(e.id);
    },

    async heure(e) { await Actions.heure(e.role, e.station); },

    async rappel() { await Actions.rappelerHeures(); },

    // Des idées passent dans le Backlog, une par une.
    async auBacklog(e) {
      for (const f of e.f) {
        const rang = etat.backlog.length;
        await Anim.volerTuile(f, "backlog", rang);
        Pioches.deplacer(f, "idees", { zone: "backlog", index: rang });
      }
    },

    // L'aiguillage : le panneau de décision, puis les tickets partent par la voie choisie.
    // Sortie du Backlog : "pix" (arrêt au Prompt) ou "resp" (droit au Build) ; sans choix, le ticket attend au Backlog.
    // La fiche « Lire un ticket » : un ticket agrandi et expliqué.
    async fiche(e) { await FicheTicket.montrer(e); },

    // L'annonce d'un nouveau cycle : une grande carte, reliée au rond du cycle en haut à droite.
    async annonce(e) { Sons.jouer("cycle"); await AnnonceCycle.montrer(e); },
    // La build jouable de Star Squadron : « Votre MVP est en ligne, jouez-y ! » (js/build-jouable.js).
    async build(e) { Sons.jouer("cycle"); await BuildJouable.montrer(e); },
    // fin: true : la carte de fin de la démo.

    // La démo courte : une leçon qu'on ne verra qu'au cycle 2 ; sa case clignote, sans s'allumer.
    async teaser(e) { Lecons.annoncer(e.n); Sons.jouer("nouveau"); await pause(e.ms || 600); },

    // Une leçon (GDD 0.33) : sa carte s'ouvre, puis s'envole vers sa case du schéma du goulot, qui s'allume.
    async lecon(e) { await Lecons.montrer(e); },

    async aiguiller(e) {
      await Aiguillage.montrer(e);
      if (e.sortie !== "backlog") return;
      for (const l of e.lignes) {
        if (!l.choix) continue;
        await Actions.lancer(l.f, l.choix === "pix" ? "pix" : "humain");
      }
      await pause(300);
    },

    // Du Backlog au couloir du cycle (station Prompt), une par une.
    async lancer(e) {
      for (const f of e.f) {
        await Anim.volerTuile(f, "cycle", Plateau.ticketsA("prompt").length);
        Pioches.deplacer(f, "backlog", { zone: "cycle" });
      }
      await pause(300);
    },

    // Plusieurs tickets avancent ensemble, avec un petit décalage au départ.
    async avancer(e) {
      await Promise.all(e.f.map((f, k) => pause(k * 160).then(() => Actions.avancer(f))));
    },

    async effort(e) {
      if (e.qui === "humain") await Actions.effortHumain(e.f);
      else if (e.sansCarte) await Actions.effortPixSansCarte(e.f);
      else await Actions.effortPix(e.f, e.carte);
      await pause(250);
    },

    // Les cartes Qualité glissent une à une sous les efforts que PIX vient de faire (cartes : leurs id, dans l'ordre).
    async cartesTest(e) {
      for (const id of e.cartes) await Pioches.poserCarteTest(id, e.f);
    },

    // La carte Fun d'une fonctionnalité finie (GDD 0.35) : e.f, e.carte.
    async carteFun(e) { await Pioches.poserCarteFun(e.carte, e.f); },

    // À la Release, la carte Fun que personne n'a testée se retourne devant les gamers (GDD 0.35).
    async funParLesGamers(e) { await Actions.funParLesGamers(e.f); },

    async evenement(e) { await Pioches.piocher("evenement", e.id); },

    // La carte événement posée garde son dos et son numéro, sans son texte.
    evenementReduit() { Plateau.reduireEvenement(); },

    async feedback(e) {
      for (const id of [].concat(e.id)) await Pioches.piocher("feedback", id);
    },

    async trier() { await Pioches.trier(); },

    async scanner(e) { await Actions.scanner(e.f, e.carte); await pause(400); },

    async corriger(e) { await Actions.corriger(e.f, e.carte, e.par); },

    async codeReview(e) { await Actions.codeReview(e.f, e.carte); await pause(400); },

    async testVersion(e) { await Actions.testVersion(e.f); await pause(400); },

    // Le panneau des trois vérifications du Test : actif ("scan", "review", "version"), null, ou false pour le cacher.
    async verifs(e) { Plateau.montrerVerifications(e.actif === undefined ? null : e.actif); await pause(e.ms || 300); },

    async reveler(e) { await Pioches.reveler(e.carte); await pause(400); },

    async file(e) { Actions.file(e.id, e.n); await pause(500); },

    // Les tickets publiés partent vers la communauté et rejoignent les fonctionnalités live.
    async publier(e) {
      await Promise.all(e.f.map((f, k) => pause(k * 180).then(() => Anim.publierTicket(f))));
      etat.publiees = etat.publiees.concat(e.f);
      TableauDeBord.afficherPubliees(etat.publiees, etat.signalees);
      await pause(400);
    },

    // Les chiffres du tableau de bord (l'étape 4 les fera défiler et briller).
    async tableau(e) {
      if (e.gamers !== undefined) { etat.gamers = e.gamers; TableauDeBord.afficherGamers(e.gamers); }
      if (e.note !== undefined) { etat.note = e.note; TableauDeBord.afficherNote(e.note); }
      if (e.score !== undefined) { etat.score = e.score; TableauDeBord.afficherScore(e.score); }
      if (e.mvp !== undefined) { etat.mvp = e.mvp; TableauDeBord.afficherMvp(e.mvp); }
      await pause(900);
    },

    async boucle(e) {
      etat.bouclesFaites = e.faites;
      TableauDeBord.afficherBoucles(etat.bouclesFaites, etat.cycle);
      await pause(600);
    }
  };

  // --- La lecture ---------------------------------------------------------------------
  //
  // La démo est découpée en « moments » : un moment commence quand K6 change de message
  // (avec les petits gestes qui le préparent : projecteur, apparition, zoom, station).
  // « Pas à pas » joue le moment suivant puis s'arrête ; « Retour » revient au moment précédent.
  // Le compteur « Moment 12 / 60 » sert à noter un passage précis.

  let debuts = [];          // l'indice de l'étape qui commence chaque moment
  let arret = null;         // le lecteur s'arrête quand il atteint cette étape (pas à pas)
  let saut = false;         // vrai pendant un retour en arrière (la démo se rejoue en silence)

  const PREPARE = ["projecteur", "montrer", "cacher", "zoom", "station"];
  function calculerMoments() {
    debuts = [];
    etapes.forEach((e, k) => {
      if (e.faire !== "guide" && !(e.faire === "temps" && e.guide)) return;
      if (e.memeMoment) return;   // un message qui fait partie du moment suivant (le bonjour de K6)
      let d = k;
      while (d > 0 && (PREPARE.includes(etapes[d - 1].faire) || etapes[d - 1].memeMoment) && !debuts.includes(d - 1)) d--;
      if (!debuts.length || d > debuts[debuts.length - 1]) debuts.push(d);
    });
    if (debuts[0] !== 0) debuts.unshift(0);
  }
  // Le moment en cours : le dernier moment commencé (0 avant le premier).
  function momentCourant() { return debuts.filter((d) => d < i).length; }
  function debutSuivant() { return debuts.find((d) => d > i) ?? etapes.length; }

  async function executer(k) {
    const e = etapes[k];
    const action = FAIRE[e.faire];
    enCours = action ? Promise.resolve(action(e)) : Promise.resolve();
    try { await enCours; } catch (err) { console.error("Étape " + k, e, err); }
    enCours = null;
  }

  async function jouer() {
    while (enLecture && i < etapes.length) {
      await executer(i);
      i++;
      if (arret !== null && i >= arret) { arret = null; enLecture = false; }
      majBarre();
    }
    if (i >= etapes.length) enLecture = false;
    majBarre();
  }

  // Si une étape est encore en cours (une pop-up ouverte pendant la pause), la lecture reprend
  // simplement : la boucle de lecture, qui attend cette étape, continue ensuite toute seule.
  function lire() {
    if (saut || enLecture) return;
    if (enCours) { arret = null; enLecture = true; majBarre(); return; }
    if (i >= etapes.length) return recommencer().then(lire);
    arret = null;
    enLecture = true;
    majBarre();
    jouer();
  }

  function mettreEnPause() {
    Voix.couper(); paroleEnSuspens = null;     // K6 se tait
    enLecture = false; // l'étape en cours se termine, puis le lecteur s'arrête
    arret = null;
    majBarre();
  }

  // Joue le moment suivant, puis s'arrête.
  function pasAPas() {
    if (saut || enLecture || i >= etapes.length) return;
    arret = debutSuivant();
    enLecture = true;
    majBarre();
    if (!enCours) jouer();
  }

  // Arrête net l'étape en cours (avant un retour en arrière ou un « recommencer ») :
  // les animations deviennent instantanées et les pop-up ouvertes se ferment sans attendre de clic.
  async function couper() {
    Voix.couper(); paroleEnSuspens = null;
    enLecture = false;
    arret = null;
    if (!enCours) return;
    Anim.vitesse = 10000;
    document.body.classList.add("saut");
    Pioches.modeAuto(true);
    Pioches.interrompre();
    await enCours;
  }

  // Revient à la fin du moment précédent : la démo se rejoue en silence jusque-là, puis s'arrête.
  // On revoit alors le message de K6 de ce moment ; « Pas à pas » rejoue le moment suivant.
  async function retour() {
    if (saut) return;
    const m = momentCourant();                 // 1 = le premier moment
    await allerA(m > 0 ? debuts[m - 1] : 0);
  }

  async function allerA(j) {
    saut = true;
    const v = vitesseChoisie;
    await couper();
    document.body.classList.add("saut");
    Demo.redessiner();                         // remet i à 0
    Anim.vitesse = 10000;                      // les animations deviennent instantanées
    Pioches.modeAuto(true);                    // les cartes et les panneaux n'attendent pas de clic
    while (i < j) { await executer(i); i++; }
    vitesse(v);
    document.body.classList.remove("saut");
    saut = false;
    majBarre();
  }

  // Aller directement au moment k (le curseur de la barre, ou index.html?moment=k) : la démo se rejoue
  // en silence jusqu'au début de ce moment, puis le joue. Si elle était en pause, elle s'arrête à la fin du moment ;
  // si elle jouait, elle continue.
  let glisse = false;
  async function allerAuMoment(k) {
    if (saut || !debuts.length) return;
    k = Math.max(1, Math.min(debuts.length, Math.round(k)));
    const jouait = enLecture;
    await allerA(debuts[k - 1]);
    if (jouait) lire(); else pasAPas();
  }

  async function recommencer() {
    if (saut) return;
    saut = true;
    const v = vitesseChoisie;
    await couper();
    Demo.redessiner();
    vitesse(v);
    document.body.classList.remove("saut");
    saut = false;
    majBarre();
  }

  let vitesseChoisie = 1;                     // la vitesse de la barre (×1 ou ×2), à retrouver après un saut
  function vitesse(v) {
    Anim.vitesse = v;
    if (v < 100) vitesseChoisie = v;
    document.querySelectorAll(".vitesses .bouton").forEach((b) => b.classList.toggle("actif", +b.dataset.vitesse === v));
  }

  // --- La barre de lecture ------------------------------------------------------------

  function majBarre() {
    const lireB = document.getElementById("lecture-lire");
    if (!lireB) return;
    const joue = enLecture;
    lireB.dataset.etat = joue ? "lecture" : "pause";
    lireB.title = t(joue ? "lecture.pause" : "lecture.lire");
    lireB.setAttribute("aria-label", lireB.title);
    document.getElementById("lecture-pas").disabled = joue;
    const m = document.getElementById("lecture-moment");
    if (m) m.textContent = t("lecture.moment").replace("{k}", momentCourant()).replace("{n}", debuts.length);
    // Le curseur suit le moment en cours (sauf pendant qu'on le fait glisser).
    const c = document.getElementById("lecture-curseur");
    if (c && !glisse) { c.max = debuts.length; c.value = Math.max(1, momentCourant()); c.disabled = saut; }
    const r = document.getElementById("lecture-piste");
    if (r) r.style.width = (etapes.length ? (100 * i) / etapes.length : 0) + "%";
    // Pendant la lecture, le banc d'essai attend : un seul chef d'orchestre à la fois.
    Banc.verrouiller(joue || !!enCours);
    Pioches.modeAuto(joue);
  }

  let branche = false;
  function brancher() {
    if (branche) return;
    branche = true;
    document.getElementById("lecture-lire").addEventListener("click", () => (enLecture ? mettreEnPause() : lire()));
    document.getElementById("lecture-pas").addEventListener("click", pasAPas);
    document.getElementById("lecture-recommencer").addEventListener("click", () => recommencer());
    document.getElementById("lecture-retour").addEventListener("click", retour);
    document.querySelectorAll(".vitesses .bouton").forEach((b) =>
      b.addEventListener("click", () => vitesse(+b.dataset.vitesse)));
    // Le curseur : pendant qu'on le fait glisser, le compteur montre le moment visé ; au lâcher, on y va.
    const curseur = document.getElementById("lecture-curseur");
    curseur.addEventListener("input", () => {
      glisse = true;
      document.getElementById("lecture-moment").textContent =
        t("lecture.moment").replace("{k}", curseur.value).replace("{n}", debuts.length);
    });
    curseur.addEventListener("change", () => { glisse = false; allerAuMoment(+curseur.value); });
    // Raccourcis clavier : la barre d'espace lance ou met en pause ; les flèches reculent ou avancent d'un moment.
    document.addEventListener("keydown", (e) => {
      if (e.target.closest("input")) return;
      // Pendant la lecture du glossaire, les raccourcis de la démo sont coupés.
      if (window.Glossaire && Glossaire.estOuvert()) return;
      // Pendant qu'on joue à la build de Star Squadron aussi.
      if (window.BuildJouable && BuildJouable.estOuvert()) return;
      if (e.key === " " && !e.target.closest("button, [role=button]")) {
        e.preventDefault();
        enLecture ? mettreEnPause() : lire();
      } else if (e.key === "ArrowLeft") { e.preventDefault(); retour(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); if (enLecture) mettreEnPause(); else pasAPas(); }
    });
  }

  // --- Les montages : un seul script, deux démos -----------------------------------------
  //
  // La démo complète (didactique, pour un maître de jeu) joue toutes les étapes, sauf celles marquées
  // « seulement ». La démo courte (index.html?demo=courte, pour donner envie) se monte à partir du même script :
  //   courte: false        l'étape est sautée dans la démo courte ;
  //   courte: { ... }      l'étape est jouée, avec ces champs à la place (par exemple lire, ms, ou guide: null) ;
  //   courte: "fin"        la démo courte s'arrête avant cette étape ;
  //   seulement: "courte"  l'étape n'existe que dans la démo courte.
  // Les phrases de la démo courte : la même clé de texte suivie de « .courte » (js/main.js, fonction t).
  function monter(liste, montage) {
    const sortie = [];
    for (const e of liste) {
      if (e.seulement && e.seulement !== montage) continue;
      const choix = montage ? e[montage] : undefined;
      if (choix === "fin") break;
      if (choix === false) continue;
      const copie = Object.assign({}, e, typeof choix === "object" ? choix : {});
      delete copie.courte;
      delete copie.seulement;
      sortie.push(copie);
    }
    return sortie;
  }

  // Appelé à chaque redessin du plateau (début de la démo, recommencer, changement de langue).
  function init(options) {
    S = options.scenario;
    t = options.traduire;
    etat = options.etat;
    etapes = monter((window.DEMO_SCRIPT && DEMO_SCRIPT.etapes) || [], options.montage);
    i = 0;
    enLecture = false;
    enCours = null;
    unPas = false;
    arret = null;
    calculerMoments();
    brancher();
    vitesse(Anim.vitesse || 1);
    majBarre();
  }

  window.Lecteur = { init, lire, pause: mettreEnPause, pasAPas, retour, allerAuMoment, recommencer, vitesse, enLecture: () => enLecture };
})();
