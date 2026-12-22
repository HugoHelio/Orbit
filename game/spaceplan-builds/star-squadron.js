// Star Squadron, le moteur des builds jouables : le jeu tel que l'équipe le publie à chaque fin de cycle.
// Repris du prototype de SpacePlan (SP-C14-Proto-SpacePlan-Playtest, sous licence Helioso) :
// le gameplay est le même ; on a seulement retiré la plateforme SpacePlan autour (menus, résultats du playtest).
// Le fichier d'origine reste dans l'historique git (game/spaceplan-builds/1-mvp/game.js, commit 51b04bc).
//
// Chaque build (son index.html) dit quelles fonctionnalités publiées elle ajoute au MVP, et lesquelles
// sont parties avec leur Pas fun (la carte Fun « Pas fun » sous le ticket, GDD 0.35) :
//   window.BUILD = { f: ["F17", "F18"], pasfun: ["F17"] }   (sans BUILD, ou f vide : le MVP seul)
// On peut aussi les passer dans l'adresse : index.html?f=F03,F12&pasfun=F12
// Le jeu (game/plateau/js/jeu.js) ouvre la page du MVP avec les fonctionnalités que l'équipe a publiées.
// Dès qu'il y a une fonctionnalité en plus du MVP, un panneau à gauche les liste : les nouvelles du cycle ont un
// interrupteur (On / Off), pour sentir ce que chacune apporte ; les autres sont « Déjà en ligne », sans interrupteur.
// « neuf » dit lesquelles sont nouvelles (index.html?f=F03,F12&neuf=F12) ; sans lui, elles le sont toutes.
//
// --- 1-mvp : le MVP, fin du cycle 1 ---
// Les 5 Must : F02 Affichage du vaisseau · F07 Contrôles du vaisseau · F09 Grille d'aliens
//   F06 Collision missile / alien ou vaisseau · F13 Game over : on peut perdre, on peut gagner (la grille vidée)
// Ses défauts sont voulus : ce sont ceux que les gamers signalent au Brief du cycle 2.
//   FB02 (bug de F06) : la boîte de collision des aliens est plus petite que l'alien : un tir sur son bord le traverse.
//   FB18 (idée F17)  : pas d'explosions. Quand on touche un alien ou qu'on est touché, il disparaît, c'est tout.
//   FB19 (idée F18)  : l'espace est statique, un fond noir sans étoiles.
//   Et d'autres, que le joueur sentira :
//   on tire sans arrêt en gardant Espace enfoncé (chaque répétition de la touche tire un missile) ;
//   les missiles des aliens et les nôtres ont la même couleur (FB12, F15) ;
//   la grille ne va pas jusqu'aux bords quand on tue les aliens d'un côté (FB05, un correctif de F09) ;
//   la boîte de collision du vaisseau est trop large (FB01) ;
//   pas de score (F14), pas de récompense quand on gagne (F16), une seule grille : vidée, c'est fini (F12, FB04).
//
// --- 2-update : la première mise à jour de la démo, fin du cycle 2 ---
// Le MVP + F17 Explosions, publiée avec son Pas fun FN17 (on prend ses éclats pour des tirs), et F18 Fond étoilé défilant.
//
// --- Les fonctionnalités du cycle 2 (11 déc. 2026) ---
// Ce qu'une équipe peut publier au cycle 2 : les idées de l'équipe qui restent après le MVP (F01, F03, F04, F05,
// F10, F12, F19) et les idées de gamers que les cartes Feedback révèlent (F08, F14, F15, F16, F17, F18).
// Chacune a sa version « Pas fun », qui joue la phrase de sa carte (carte.phrase.pasfun.Fxx du scénario).
// F20 (le combat de boss, GDD 1.12) : SpaceTron arrive seul à la vague 7, puis à la 14, la 21… (voir « F20 », plus bas).
// Les bugs mineurs publiés se jouent aussi (retour 140, ?mineur=) ; le bug de F06 du MVP reste, tant que FB02 n'est pas réglé.
//
// --- Les idées pas prévues (GDD 0.86, le panier) ---
// F22 Bouton pause (P ; Pas fun : l'image se fige sans un mot), F23 Effets sonores (sons synthétisés, muets si le son
// d'Orbit est coupé ; Pas fun : le même bip strident pour tout), F24 Missiles contre missiles (Pas fun : il faut viser
// au pixel près). Elles n'existent que si l'équipe les a gardées au tri au lieu de les mettre au panier.
//
// --- Les bugs bloquants publiés (retour 100, 17 déc. 2026 : index.html?crash=F17) ---
// Une fonctionnalité publiée avec un bug bloquant plante dans la build, exactement comme le dit la phrase de sa carte
// (carte.phrase.bloquant.Fxx du scénario) : l'image se fige, puis un écran « Le jeu a planté ! » redit la phrase.
// Un Must aussi (le MVP est alors perdu). Chaque cas est codé là où la fonctionnalité agit (cherchez « planter(" ») :
//   F01 au choix du 3e vaisseau · F02 écran vide (ni vaisseau ni aliens), 3 s · F03 au premier bouclier perdu ·
//   F04 à l'alien doré touché · F05 quand un alien touche le vaisseau · F06 au premier alien touché ·
//   F07 les commandes meurent après 5 s, l'écran du crash 4 s plus tard (ou quand le vaisseau est détruit) ·
//   F08 quand la difficulté monte d'un cran (25 s, ou la vague 2) · F09 aucun alien, 5 s · F10 quand la grille arrive
//   en bas · F12 au début de la vague 2 · F13 quand le vaisseau est détruit · F14 quand le score dépasse 200 ·
//   F15 au 4e tir en moins d'une seconde · F16 à la victoire · F17 quand deux aliens explosent en même temps ·
//   F18 ralentit après 30 s, se fige vers une minute · F19 à la fin de l'intro · F20 quand SpaceTron apparaît · F21 quand un nouveau type d'alien
//   apparaît (sans vagues : dès la grille, qui en a trois) · F22 en reprenant après une pause · F23 au premier son
//   (même son coupé) · F24 quand deux missiles se croisent. Une fonctionnalité éteinte (interrupteur Off) ne plante pas.

(function () {
  // --- Les textes : ceux du fichier du scénario (clés « build. » et « f. »), dans la langue de l'adresse (?lang=en) ---
  const S = window.SCENARIO;
  const adresse = new URLSearchParams(location.search);
  const langue = adresse.get("lang") === "en" ? "en" : "fr";
  const t = (cle) => (S.textes[langue] || {})[cle] || S.textes.fr[cle] || "";
  const t2 = (cle, v) => Object.entries(v).reduce((x, [k, val]) => x.split("{" + k + "}").join(val), t(cle));
  document.documentElement.lang = langue;
  document.querySelectorAll("[data-texte]").forEach((e) => (e.textContent = t(e.dataset.texte)));

  // --- Les fonctionnalités publiées en plus du MVP (et les interrupteurs) ---
  // Celles que ce moteur sait jouer ; une autre, publiée, apparaît dans le panneau comme « pas encore dans la build ».
  const SAIT = ["F01", "F03", "F04", "F05", "F08", "F10", "F12", "F14", "F15", "F16", "F17", "F18", "F19", "F20", "F21", "F22", "F23", "F24"];
  const liste = (nom) => {
    const v = adresse.get(nom);
    return v !== null ? v.split(",").filter(Boolean) : ((window.BUILD || {})[nom] || []);
  };
  const publiees = liste("f");
  const pasFun = new Set(liste("pasfun"));
  const neuves = adresse.get("neuf") === null ? publiees : publiees.filter((f) => liste("neuf").includes(f));
  // FB03 : le correctif du tir continu est publié (index.html?regle=FB03) : un missile par appui,
  // il faut relâcher Espace pour tirer à nouveau, comme dans les builds suivantes de SpacePlan.
  const tirRegle = liste("regle").includes("FB03");
  // FB05 : le correctif de la grille est publié : elle va jusqu'aux bords quand un côté est vidé (GDD 0.76, F11 avant).
  const bordsRegles = liste("regle").includes("FB05");
  // FB01 et FB02 : les zones de collision (GDD 1.0), réglées par la fiche de specs de F06 ou par un correctif. Le doute
  // profite au joueur : la zone est plus large que l'alien (FB02), et à l'intérieur du vaisseau (FB01).
  const zoneVaisseau = liste("regle").includes("FB01"), zoneAlien = liste("regle").includes("FB02");
  // Les visuels finals dessinés par ARTY au cycle 5 (index.html?art=vaisseaux,aliens) : voir « Les dessins ».
  // « vaisseaux:1:r » : la palette choisie (0, 1 ou 2 : a, b ou c dans S.visuels), et « r » si le designer l'a retouchée, « 2 » si c'est le deuxième choix d'ARTY (GDD 1.4).
  const visuels = new Map(liste("art").map((x) => x.split(":")).map(([quoi, choix]) => [quoi, S.visuels.propositions[+choix || 0] || "a"]));
  const actives = new Set(publiees.filter((f) => SAIT.includes(f)));
  const jetOuRetouche = new Map(liste("art").map((x) => x.split(":")).map(([quoi, , r]) => [quoi, r === "r" ? "retouche" : r === "2" ? "choix2" : "jet"]));
  const avec = (f) => actives.has(f);
  // Les finitions du cycle 5 (GDD 0.74, index.html?fin=F07,F06) : F07, le vaisseau s'incline dans les virages ;
  // F06, les tirs laissent une traînée lumineuse et font un impact. Elles se voient aussi avec les formes du MVP.
  const finitions = liste("fin").filter((f) => ["F07", "F06"].includes(f));
  const finies = new Set(finitions);
  const fun = (f) => avec(f) && !pasFun.has(f);      // la fonctionnalité est là, et elle est fun
  // GDD 0.97 (retour 113) : les Must aussi jouent leur Pas fun, s'il est parti avec eux (?pasfun=F07).
  //   F02 : le vaisseau est minuscule · F06 : les tirs des aliens filent, impossibles à éviter · F07 : le vaisseau est
  //   lent et lourd · F09 : la grille bouge à peine et tire rarement · F13 : le game over tombe d'un coup, sans explosion.
  const mustPasFun = (f) => MUSTS.includes(f) && pasFun.has(f);
  // Les bugs bloquants publiés (voir plus haut). Les Must sont toujours là ; les autres, si leur interrupteur est sur On.
  const MUSTS = ["F02", "F06", "F07", "F09", "F13"];
  const crashs = new Set(liste("crash"));
  const plante = (f) => crashs.has(f) && (MUSTS.includes(f) || avec(f));
  // Les bugs mineurs publiés (retour 140, index.html?mineur=F07,F14) : chaque fonctionnalité publiée avec un bug mineur
  // le joue, comme le dit la phrase de sa carte (carte.phrase.mineur.Fxx). Il se voit en moins d'une minute, sans
  // gâcher la partie. Un crash de la même fonctionnalité passe avant. Cherchez « mineur(" » pour les 23 cas.
  // ?mineurConnu= : ceux que l'équipe connaissait ; le panneau ne nomme qu'eux (les autres, on les découvre en jouant).
  const mineursPublies = new Set(liste("mineur")), mineursNommes = new Set(liste("mineurConnu"));
  const vusMineurs = new Set();         // le banc d'essai : les bugs mineurs qui se sont montrés
  // Le bug mineur de f se montre-t-il maintenant ? p : sa chance, pour un bug qui n'arrive que « parfois ».
  function mineur(f, p) {
    if (!mineursPublies.has(f) || plante(f) || !(MUSTS.includes(f) || avec(f))) return false;
    if (p !== undefined && Math.random() >= p) return false;
    vusMineurs.add(f);
    return true;
  }
  // Le direct du Nebulous Festival (GDD 0.88, index.html?auto=1) : la streameuse joue toute seule à la version de
  // l'équipe, avec ses Pas fun et ses bugs bloquants (voir « Le pilote automatique », plus bas). Pas de panneau
  // d'interrupteurs, pas de clavier, pas de son (la soirée a déjà les siens).
  const auto = adresse.get("auto") === "1";
  // Le banc d'essai de la difficulté (?auto=1&banc=moyen ou bon, tests/banc-difficulte.html) : le jeu va 40 fois plus
  // vite, et chaque partie finie envoie la vague atteinte à la page qui l'a ouverte. « bon » esquive aussi les tirs.
  const banc = auto ? adresse.get("banc") : null;

  // --- F23 : les effets sonores (GDD 0.86), synthétisés : aucun fichier, ça marche hors ligne ---
  // Fun : un son par événement (le tir, l'alien détruit, le vaisseau touché, la fin, la pause).
  // Pas fun : le même bip aigu pour tout, et trop fort. Le son coupé dans Orbit (le bouton de l'en-tête) la coupe aussi.
  const SONS = {
    tir: [880, 440, 0.08, "square", 0.04], alien: [320, 50, 0.28, "sawtooth", 0.07], missiles: [1400, 700, 0.07, "square", 0.04],
    touche: [200, 40, 0.45, "triangle", 0.14], fin: [440, 90, 0.9, "triangle", 0.12], gagne: [440, 990, 0.5, "triangle", 0.1],
    pause: [660, 660, 0.1, "sine", 0.07],
    bossTouche: [180, 120, 0.06, "square", 0.05], boss: [140, 30, 1.4, "sawtooth", 0.16], bossArrive: [60, 120, 1.2, "sawtooth", 0.12]
  };
  let audio = null;
  function sonCoupe() {
    if (auto) return true;
    try { return JSON.parse(localStorage.getItem("helioso-orbit-plateau") || "{}").audio === false; } catch (e) { return false; }
  }
  function bruiter(quoi) {
    // F23 en bug bloquant : le jeu plante au premier son (le code plante, que le son soit coupé ou non).
    if (plante("F23")) { planter("F23"); return; }
    // F23 en bug mineur : le son de l'explosion arrive une seconde trop tard.
    if (quoi === "alien" && !bruiter.enRetard && mineur("F23")) {
      setTimeout(() => { bruiter.enRetard = true; bruiter(quoi); bruiter.enRetard = false; }, 1000);
      return;
    }
    if (!avec("F23") || sonCoupe()) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      const [f1, f2, d, forme, vol] = fun("F23") ? SONS[quoi] : [1800, 1800, 0.12, "square", 0.22];
      const t0 = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
      o.type = forme;
      o.frequency.setValueAtTime(f1, t0);
      o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + d);
      o.connect(g).connect(audio.destination);
      o.start(t0);
      o.stop(t0 + d + 0.02);
    } catch (e) { /* pas de son : le jeu continue */ }
  }

  // --- Les couleurs du jeu (son dessin, pas l'interface d'Orbit) ---
  const ART = {
    fond: "black",
    vaisseau: "red",
    vaisseaux: { eclaireur: "#ff5c5c", chasseur: "red", croiseur: "#b80000" },   // F01
    alien: "rgb(4, 236, 62)",
    alienDore: "#ffc21a",       // F04 : l'alien bonus
    alienDoreBord: "#fff3c4",
    etoile: "white",
    missile: "orange",          // le missile du vaisseau (et, sans F15, celui des aliens aussi)
    missileAlien: "#b6ff3b",    // F15 : le trait vert des aliens
    missileAlienTerne: "#ff9a1f",   // F15 Pas fun : presque la même couleur que les nôtres
    hud: "#e8edf2",
    hudDoux: "#8a96a3",
    bouclier: "#3fd8ff",        // F03
    points: "#ffd84d",          // F14
    boss: "#ff22b8",            // F20 : SpaceTron, son rose (celui de son portrait), ses missiles et sa barre de vie
    bossCoeur: "#ffe3f6",
    trainee: "255, 170, 40",    // la finition des tirs : la traînée et l'onde de l'impact (rouge, vert, bleu)
    coeur: "#fffbe6",           // … et leur cœur presque blanc
    confettis: ["#ffd84d", "#3fd8ff", "#ff5c5c", "#b6ff3b", "#ffffff"],  // F16
    confettisGris: ["#5c5c5c", "#7a7a7a", "#969696"]                     // F16 Pas fun
  };

  // --- Les dessins : trois étapes (13 déc. 2026) ---
  //   1. la forme : le triangle et les ronds du MVP ;
  //   2. le design, dessiné par Sam : les vaisseaux avec F01, les aliens avec F21 ;
  //   3. le visuel final, par ARTY au cycle 5 (?art=vaisseaux et ?art=aliens) : son premier jet, ou le même retouché.
  // Tous viennent des builds de SpacePlan. Les aliens : le classique, les Impériaux, les Golgoths, en vert, orange, rose.
  const IMG = "../assets/img/";
  // GDD 0.96 : le décor d'ARTY (?art=decor), un fond d'étoiles et de nébuleuse ; fixe, sauf si F18 le fait défiler.
  const decorArty = visuels.has("decor") ? (() => { const i = new Image(); i.onload = () => { try { if (!game.active) tickImmobile(); } catch (e) { /* pas encore prêt */ } }; i.src = IMG + `arty/${jetOuRetouche.get("decor")}/decor-${visuels.get("decor")}.png`; return i; })() : null;
  let decorY = 0;
  function dessinerDecor(bouge) {
    if (!decorArty || !(decorArty.naturalWidth > 0)) return;
    if (bouge && avec("F18")) decorY = (decorY + (fun("F18") ? 0.25 : 4)) % canvas.height;
    c.drawImage(decorArty, 0, decorY, canvas.width, canvas.height);
    c.drawImage(decorArty, 0, decorY - canvas.height, canvas.width, canvas.height);
  }
  const DESSINS_VAISSEAUX = {
    eclaireur: "spaceship002",        // le design de Sam ; les finals d'ARTY : assets/img/arty/
    chasseur: "spaceship000",
    croiseur: "spaceship001"
  };
  const TYPES_ALIENS = ["classique", "imperiaux", "golgoths"];      // shape00, shape01, shape02
  const COULEURS_ALIENS = ["rgb(4, 236, 62)", "#ff6a1f", "#ff22b8"]; // SP00, SP01, SP02 (pour les éclats des explosions)
  const dessins = {};
  function dessin(chemin) {
    if (!dessins[chemin]) { dessins[chemin] = new Image(); dessins[chemin].src = IMG + chemin; }
    return dessins[chemin];
  }
  const prete = (img) => img && (img.naturalWidth || img.width) > 0;
  function dessinVaisseau(m) {
    if (visuels.has("vaisseaux")) return dessin(`arty/${jetOuRetouche.get("vaisseaux")}/vaisseau-${visuels.get("vaisseaux")}-${m}.png`);
    return avec("F01") ? dessin("spaceships/" + DESSINS_VAISSEAUX[m] + ".png") : null;
  }
  function dessinAlien(type, couleur) {
    if (visuels.has("aliens")) return dessin(`arty/${jetOuRetouche.get("aliens")}/alien-${visuels.get("aliens")}-${type}-${couleur}.png`);
    return avec("F21") ? dessin("invaders/invaderdesign-SP0" + couleur + "-shape0" + type + ".png") : null;
  }
  // F04 : l'alien bonus est le même dessin, en doré (on garde ses ombres et sa transparence).
  const dores = new Map();
  function enDore(img) {
    if (!dores.has(img)) {
      const o = document.createElement("canvas");
      o.width = img.naturalWidth; o.height = img.naturalHeight;
      const x = o.getContext("2d");
      x.drawImage(img, 0, 0);
      x.globalCompositeOperation = "color";
      x.fillStyle = ART.alienDore;
      x.fillRect(0, 0, o.width, o.height);
      x.globalCompositeOperation = "destination-in";
      x.drawImage(img, 0, 0);
      dores.set(img, o);
    }
    return dores.get(img);
  }
  // On charge les dessins dès l'ouverture : ils sont prêts quand la partie commence.
  Object.keys(DESSINS_VAISSEAUX).forEach((m) => dessinVaisseau(m));
  TYPES_ALIENS.forEach((_, type) => COULEURS_ALIENS.forEach((_, couleur) => dessinAlien(type, couleur)));

  const canvas = document.getElementById("jeu");
  const c = canvas.getContext("2d");
  canvas.width = 680;
  canvas.height = 600;
  c.imageSmoothingQuality = "high";

  // --- Les tailles (en pixels, sur un écran de 680 × 600) ---
  // 12 déc. 2026 : 25 % de moins que le premier prototype de SpacePlan (vaisseau 64 × 60, aliens de 72), et une grille
  // de 5 × 3 au lieu de 4 × 2 : dans Orbit, il n'y a pas d'étape entre le MVP et les builds suivantes.
  // Le dessin définitif du vaisseau et des aliens pourra garder ces dimensions.
  const VAISSEAU_HAUT = 45;
  // Les aliens : leur rayon, le pas d'un alien au suivant, et la grille, au départ et au plus avec les vagues (F12).
  const ALIENS = { rayon: 27, pas: 69, colonnes: 5, rangs: 3, colonnesMax: 7, rangsMax: 5 };
  // F08 (GDD 0.68) : ce que demande la carte FB10, des aliens plus petits (15 %) et plus nombreux (un rang de plus),
  // dès la première grille. En Pas fun (« on gagne trop rapidement »), la grille reste celle du MVP.
  const ALIENS_F08 = { rayon: 23, pas: 59, colonnes: 5, rangs: 4, colonnesMax: 7, rangsMax: 6 };
  // La vitesse de la grille, en pixels par image : 3 au départ, 10 % de moins depuis le 13 déc. 2026 (elle allait trop vite).
  const ALIEN_VITESSE = 2.7;
  const lesAliens = () => (fun("F08") ? ALIENS_F08 : ALIENS);
  // F08 : ce que chaque niveau de difficulté ajoute (voir niveau()). Les vagues sont infinies : la montée est douce,
  // pour que la 7e vague reste à portée, mais elle ne s'arrête pas, pour qu'on finisse par perdre. La vitesse de la
  // grille est plafonnée : au-delà, elle tremble sur place au lieu de traverser l'écran, et devient facile à viser.
  // Réglé avec un robot joueur (13 déc. 2026).
  const MONTEE = { grille: 0.2, grilleMax: 6, tir: 0.15, tirMax: 9, cadence: 5, cadenceMin: 12 };
  // F08 sans la grille qui descend (GDD 0.90) : sans F10 et F05 (ou F10 en Pas fun), rien ne menace le
  // vaisseau que les tirs des aliens, et le jeu restait trop facile. F08 règle la difficulté sur ce qui est en ligne :
  // les tirs montent plus vite et, à partir du niveau « salve », deux aliens tirent à la fois. Réglé avec le banc
  // d'essai (tests/banc-difficulte.html) : la même vague médiane qu'avec la descente.
  const MONTEE_TIRS = { ...MONTEE, tir: 0.25, tirMax: 10, cadence: 8, cadenceMin: 10, salve: 3 };
  const sansDescente = () => !(fun("F10") && avec("F05"));
  const montee = () => (sansDescente() ? MONTEE_TIRS : MONTEE);
  // F16 : la victoire d'étape. Avec F12, elle arrive quand cette vague est vidée, puis les vagues continuent.
  const VAGUE_VICTOIRE = 7;

  // --- F01 : les trois vaisseaux (en Pas fun, ils se pilotent exactement pareil) ---
  // GDD 0.65 : plus un vaisseau est facile à toucher, plus il est solide. Tous ont un seul canon.
  // Les boucliers ne comptent que si F03 est là ; sans F01, le vaisseau de départ est le Chasseur.
  const VAISSEAUX = {
    eclaireur: { largeur: 35, vitesse: 10, boucliers: 1 },
    chasseur: { largeur: 48, vitesse: 7, boucliers: 2 },
    croiseur: { largeur: 65, vitesse: 4.5, boucliers: 3 }
  };
  let modele = "chasseur";
  const leModele = () => (fun("F01") ? VAISSEAUX[modele] : VAISSEAUX.chasseur);

  // --- F04, l'alien bonus : un alien doré au milieu de la grille ; touché, il donne 2 canons pendant 8 secondes ---
  // Pas fun (GDD 1.3) : il est minuscule, on le rate presque à chaque fois. La durée en images, à 60 par seconde.
  const TAILLE_DORE = 0.45;
  const dureeBonus = () => 8 * 60;
  // Retour 126 : les canons au bout des ailes, en pixel art (canons.js), sur tous les vaisseaux.
  const ECART_CANONS = 0.42;    // en largeur du vaisseau : au bout des ailes
  let eclair = 0;               // les images qui restent à l'éclair du tir

  // --- Les objets du jeu ---

  // F02 : le vaisseau, un triangle rouge (sa largeur et sa vitesse dépendent du modèle choisi, F01).
  class Player {
    constructor() {
      const m = leModele();
      this.width = m.largeur * (mustPasFun("F02") ? 0.45 : 1);       // F02 Pas fun : minuscule, on le perd de vue
      this.vitesse = m.vitesse * (mustPasFun("F07") ? 0.4 : 1);      // F07 Pas fun : lent et lourd à piloter
      this.couleur = avec("F01") ? ART.vaisseaux[modele] : ART.vaisseau;
      this.image = dessinVaisseau(avec("F01") ? modele : "chasseur");
      this.height = (this.image ? m.largeur : VAISSEAU_HAUT) * (mustPasFun("F02") ? 0.45 : 1);      // les dessins sont carrés
      this.position = { x: canvas.width / 2, y: canvas.height - 20 - this.height / 2 };
      this.velocity = { x: 0, y: 0 };
      this.opacity = 1;
      this.penche = 0;                      // la finition F07 : −1 (à gauche) à 1 (à droite)
    }
    draw() {
      c.save();
      c.globalAlpha = this.opacity;
      // La finition F07 : le vaisseau s'incline et se resserre un peu, comme s'il roulait sur l'aile.
      // Seul le dessin bouge : la boîte de collision et le départ des tirs ne changent pas.
      if (finies.has("F07")) {
        const { x, y } = this.position;
        c.translate(x, y);
        c.rotate(this.penche * 0.3);
        c.scale(1 - Math.abs(this.penche) * 0.2, 1);
        c.translate(-x, -y);
      }
      // F03 : touché, le vaisseau clignote le temps de son invulnérabilité.
      if (invulnerable > 0 && Math.floor(invulnerable / 6) % 2) c.globalAlpha = 0.25;
      // F02 en bug mineur : le vaisseau clignote de temps en temps (toutes les 5 secondes, un instant).
      if (images % 300 < 24 && Math.floor(images / 3) % 2 && mineur("F02")) c.globalAlpha = 0.1;
      const d = this.width / 2;
      if (prete(this.image)) {
        // Un vaisseau retouché a ses réacteurs allumés : la flamme dépasse sous la coque (le bas de l'image) et vacille.
        const l = this.image.naturalWidth, plus = this.image.naturalHeight - l, haut = this.position.y - this.height / 2;
        c.drawImage(this.image, 0, 0, l, l, this.position.x - d, haut, this.width, this.height);
        if (plus > 0) {
          const vacille = [1, 1.35, 0.8, 1.15][Math.floor(Date.now() / 70) % 4];
          c.drawImage(this.image, 0, l, l, plus, this.position.x - d, haut + this.height, this.width, this.height * plus / l * vacille);
        }
      } else {
        c.fillStyle = this.couleur;
        c.beginPath();
        c.moveTo(this.position.x - d, this.position.y + this.height / 2);
        c.lineTo(this.position.x + d, this.position.y + this.height / 2);
        c.lineTo(this.position.x, this.position.y - this.height / 2);
        c.closePath();
        c.fill();
      }
      // F04 : pendant le bonus, les deux canons se voient (canons.js).
      if (bonus > 0 && window.Canons) {
        this.bouches().forEach((b) => Canons.dessiner(c, { x: b.x, haut: b.haut, px: b.px, t: Math.floor(Date.now() / 16),
          age: dureeBonus() - bonus, reste: bonus / dureeBonus(), eclair }));
        if (eclair > 0) eclair--;
      }
      c.restore();
    }
    // D'où partent les missiles : du nez ou, pendant le bonus (F04), des deux canons, au bout des ailes.
    bouches() {
      const { x, y } = this.position, haut = y - this.height / 2;
      if (bonus <= 0) return [{ x, y: haut }];
      const px = window.Canons ? Canons.pixel(this.width) : 2;
      const hautCanon = window.Canons ? Canons.hautSur(haut, this.height, px) : haut + 8;
      return [-1, 1].map((cote) => ({ x: x + cote * this.width * ECART_CANONS, y: hautCanon - px, haut: hautCanon, px }));
    }
    update() {
      this.penche += (Math.sign(this.velocity.x) - this.penche) * 0.16;      // il penche vite, et se redresse en douceur
      this.draw();
      this.position.x += this.velocity.x;
    }
  }

  // Un missile : un rond orange. F15 : ceux des aliens deviennent un trait vert (Pas fun : un rond presque orange).
  class Projectile {
    constructor({ position, velocity, alien, boss }) {
      this.position = position;
      this.velocity = velocity;
      this.radius = boss ? 6 : 5;
      this.alien = !!alien;
      this.boss = !!boss;         // F20 : un missile de SpaceTron, une boule rose qui brille
      this.terne = false;         // F15 en bug mineur : un missile d'alien qui a encore la couleur des nôtres
      this.invisible = false;     // F24 en bug mineur : détruit, il a disparu… mais il touche encore
    }
    draw() {
      if (this.invisible) return;
      if (this.boss) {
        c.save();
        c.shadowColor = ART.boss;
        c.shadowBlur = 12;
        c.fillStyle = ART.boss;
        c.beginPath();
        c.arc(this.position.x, this.position.y, this.radius + 1, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = ART.bossCoeur;
        c.beginPath();
        c.arc(this.position.x, this.position.y, this.radius - 3, 0, Math.PI * 2);
        c.fill();
        c.restore();
        return;
      }
      if (this.alien && fun("F15") && !this.terne) {
        c.fillStyle = ART.missileAlien;
        c.fillRect(this.position.x - 2, this.position.y - 9, 4, 18);
        return;
      }
      // La finition F06 : nos tirs sont des traits de lumière, avec une traînée qui s'éteint.
      if (!this.alien && finies.has("F06")) {
        const { x, y } = this.position, longueur = Math.min(58, this.parcouru || 0);
        const lueur = c.createLinearGradient(0, y - 6, 0, y + longueur);
        lueur.addColorStop(0, `rgba(${ART.trainee}, 0.95)`);
        lueur.addColorStop(1, `rgba(${ART.trainee}, 0)`);
        c.fillStyle = lueur;
        c.beginPath();
        c.moveTo(x - 6, y);
        c.lineTo(x + 6, y);
        c.lineTo(x, y + longueur);
        c.closePath();
        c.fill();
        c.save();
        c.shadowColor = `rgb(${ART.trainee})`;
        c.shadowBlur = 14;
        c.fillStyle = ART.coeur;
        c.fillRect(x - 2.5, y - 9, 5, 18);
        c.restore();
        return;
      }
      c.beginPath();
      c.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
      c.fillStyle = this.alien && avec("F15") && !this.terne ? ART.missileAlienTerne : ART.missile;
      c.fill();
    }
    update() {
      this.draw();
      this.position.x += this.velocity.x;
      this.position.y += this.velocity.y;
      this.parcouru = (this.parcouru || 0) + Math.abs(this.velocity.y);
    }
  }

  // F09 : un alien, un rond vert. F14 : il rapporte des points (plus haut dans la grille, plus de points).
  class Invader {
    constructor({ position, points, dore, rayon, type, teinte }) {
      this.position = { x: position.x, y: position.y };
      this.dore = dore;                     // F04 : l'alien bonus
      this.type = type; this.teinte = teinte;   // F21 (son bug mineur change le type en plein vol)
      this.radius = rayon;
      this.points = points;
      this.image = dessinAlien(type, dore ? 0 : teinte);      // le doré se peint sur la première couleur, la plus claire
      const couleurs = S.visuels.couleursAliens[visuels.get("aliens")] || COULEURS_ALIENS;
      this.couleur = dore ? ART.alienDore : couleurs[teinte];     // ses éclats quand il explose (F17)
    }
    draw() {
      if (prete(this.image)) {
        // Aussi large que le rond du MVP : la boîte de collision ne change pas.
        const l = this.radius * 2, ht = l * this.image.naturalHeight / this.image.naturalWidth;
        c.drawImage(this.dore ? enDore(this.image) : this.image, this.position.x - l / 2, this.position.y - ht / 2, l, ht);
        return;
      }
      c.fillStyle = this.dore ? ART.alienDore : ART.alien;
      c.beginPath();
      c.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
      c.fill();
      if (this.dore) {
        c.beginPath();
        c.arc(this.position.x, this.position.y, this.radius - 5, 0, Math.PI * 2);
        c.strokeStyle = ART.alienDoreBord;
        c.lineWidth = 3;
        c.stroke();
      }
    }
    update({ velocity }) {
      this.draw();
      this.position.x += velocity.x;
      this.position.y += velocity.y;
    }
    shoot(invaderProjectiles) {
      const p = new Projectile({
        position: { x: this.position.x, y: this.position.y + this.radius },
        // F06 Pas fun : les tirs des aliens filent si vite qu'on ne peut pas les éviter.
        velocity: { x: 0, y: (fun("F08") ? Math.min(montee().tirMax, 3 + niveau() * montee().tir) : 3) * (mustPasFun("F06") ? 2.6 : 1) },
        alien: true
      });
      // F15 en bug mineur : certains missiles des aliens ont encore la couleur des nôtres.
      if (fun("F15") || avec("F15")) p.terne = mineur("F15", 0.3);
      invaderProjectiles.push(p);
    }
  }

  // F21 : plusieurs types d'aliens. À chaque vague (F12), un autre type ; après trois vagues, ils changent de couleur.
  // Sans vagues, un type par rangée.
  // Pas fun : ils ont tous la même couleur, on voit à peine la différence.
  function typeAlien(numero, rangee) {
    if (!avec("F21")) return { type: 0, teinte: 0 };
    const n = avec("F12") ? numero - 1 : rangee;
    return { type: n % 3, teinte: fun("F21") ? (n + Math.floor(n / 3)) % 3 : 0 };
  }

  // F09 : la grille, 5 aliens sur 3 rangs (15 aliens), qui va et vient de gauche à droite.
  // F08 : 5 sur 4 rangs (20 aliens), plus petits.
  // F12 : chaque vague est plus grande. F10 : elle descend à chaque bord.
  // Le correctif de FB05 : elle va jusqu'aux bords quand des aliens meurent sur un côté.
  class Grid {
    constructor(numero) {
      this.position = { x: 0, y: 0 };
      // F09 Pas fun : la grille bouge à peine (et tire rarement, voir la cadence). F10 Pas fun (GDD 1.2) : elle met
      // trois fois plus de temps à traverser l'écran, et ne descend donc presque jamais.
      this.velocity = { x: (fun("F08") ? Math.min(MONTEE.grilleMax, ALIEN_VITESSE + niveau() * MONTEE.grille) : ALIEN_VITESSE) * (mustPasFun("F09") ? 0.3 : avec("F10") && !fun("F10") ? 0.35 : 1), y: 0 };
      this.pas = { x: 0, y: 0 };            // le déplacement de cette image (les aliens le suivent)
      this.invaders = [];
      const taille = this.taille = lesAliens();
      const grandir = avec("F12") ? numero - 1 : 0;
      const columns = Math.min(taille.colonnes + Math.ceil(grandir / 2), taille.colonnesMax);
      const rows = Math.min(taille.rangs + Math.floor(grandir / 2), taille.rangsMax);
      this.width = columns * taille.pas;
      for (let x = 0; x < columns; x++) {
        for (let y = 0; y < rows; y++) {
          // F04 : l'alien doré, un par grille, au milieu : il faut d'abord dégager ceux de devant.
          const dore = avec("F04") && x === Math.floor(columns / 2) && y === Math.floor(rows / 2);
          const points = (rows - y) * 10;
          // Avec un tableau de bord en haut (boucliers, vague, score), la grille commence un peu plus bas.
          const haut = avec("F03") || avec("F12") || avec("F14") ? 34 : 0;
          const position = { x: x * taille.pas + taille.rayon, y: y * taille.pas + taille.rayon + 10 + haut };
          this.invaders.push(new Invader({ position, points, dore, rayon: taille.rayon * (dore && !fun("F04") ? TAILLE_DORE : 1), ...typeAlien(numero, y) }));
        }
      }
      // F21 en bug bloquant : le jeu plante quand un nouveau type d'alien apparaît. Avec les vagues (F12), à la 2e,
      // qui change de type ; sans elles, dès la première grille, qui en a un par rangée.
      // (Le jeu plante quand la grille s'affiche : voir tick.)
      this.nouveauType = avec("F21") && (!avec("F12") || numero >= 2);
      // F09 en bug mineur : un alien de la grille reste décalé des autres.
      if (this.invaders.length > 1 && mineur("F09")) {
        const a = this.invaders[1 + Math.floor(Math.random() * (this.invaders.length - 1))];
        a.position.x -= 12;
        a.position.y += 11;
      }
    }
    // Les bords de la grille : ceux de ses aliens vivants (le correctif de FB05), ou sa largeur de départ (le MVP).
    bords() {
      if (bordsRegles && this.invaders.length) {
        const xs = this.invaders.map((i) => i.position.x);
        return { gauche: Math.min(...xs) - this.taille.rayon, droite: Math.max(...xs) + this.taille.rayon };
      }
      return { gauche: this.position.x - 2, droite: this.position.x + this.width - (this.taille.pas - 2 * this.taille.rayon) };
    }
    update() {
      let dx = this.velocity.x, dy = 0;
      const b = this.bords();
      if (b.droite + dx >= canvas.width || b.gauche + dx <= 0) {
        this.velocity.x = -this.velocity.x;
        dx = -dx;
        // F10 : la grille descend d'un cran à chaque bord.
        if (avec("F10")) dy = mineur("F10", 0.3) ? 52 : 26;      // F10 en bug mineur : parfois deux rangs d'un coup
        // Elle s'arrête au-dessus du vaisseau (sans F05, les aliens ne peuvent pas le toucher).
        const bas = Math.max(...this.invaders.map((i) => i.position.y + i.radius), 0);
        // F10 en bug bloquant : le jeu plante quand la grille arrive en bas, au niveau du vaisseau.
        if (plante("F10") && dy && bas + dy > player.position.y - player.height / 2 - 10) planter("F10");
        if (!avec("F05") && bas + dy > player.position.y - player.height / 2 - 10) dy = 0;
      }
      this.pas = { x: dx, y: dy };
      this.position.x += dx;
      this.position.y += dy;
    }
  }

  // --- F20 : le combat de boss contre SpaceTron (GDD 1.12, 21 déc. 2026) ---
  // SpaceTron, le gros alien rose de l'intro (F19), arrive seul : avec les vagues (F12), il est la vague 7, puis la 14,
  // la 21… ; sans elles, il vient quand la grille est vidée. Il descend du haut de l'écran (« SpaceTron arrive ! »),
  // va et vient en flottant, et tire ses missiles deux par deux, tout droit, de ses deux côtés (retour 135 : deux
  // menaces au lieu d'une ; comme il bouge, ses colonnes de missiles barrent le chemin de qui le suit). Il faut le
  // toucher 32 fois (retour 137). Une barre de vie fine, tout en haut ;
  // à mi-vie, il enrage (il rougeoie, va plus vite, tire plus souvent) ; au dernier quart, trois missiles à la fois
  // (retours 137 et 138). Vaincu, il explose en plusieurs fois, et la
  // Terre est sauvée (F16) ; sans F16, la vague suivante arrive (ou, sans vagues, « Gagné ! Game over. »).
  // Pas fun (« SpaceTron se bat comme un alien ordinaire : aucun frisson. ») : il est là d'un coup, sans annonce ni
  // barre de vie ni rage ; il tire un seul missile tout droit, comme un alien, et disparaît sans un éclat.
  // F08 : ses missiles vont un peu plus vite à chaque niveau (la moitié de plus, au plus).
  // Réglé avec le banc d'essai (tests/banc-boss.html). Pour essayer d'autres réglages : ?boss=largeur,vie,cadence,tir,ecart
  const BOSS = { largeur: 220, vie: 32, cadence: 90, tir: 4, vitesse: 1.6, rage: 0.5, triple: 0.25, repit: 4, motif: "vertical", ecart: 0.45 };
  (adresse.get("boss") || "").split(",").map(Number).forEach((v, k) => { if (v > 0) BOSS[["largeur", "vie", "cadence", "tir", "ecart"][k]] = v; });
  // Ses tirs (?bossTir=…) : « vertical », deux missiles tout droit ; « alterne », la même paire, puis un missile au
  // milieu ; « oblique », deux missiles qui se referment sur le vaisseau (le premier réglage, GDD 1.12).
  BOSS.motif = ["vertical", "alterne", "oblique"].includes(adresse.get("bossTir")) ? adresse.get("bossTir") : BOSS.motif;
  const VAGUE_BOSS = 7;
  const SPACETRON = { x: 34, y: 126, l: 560, h: 362 };       // le dessin dans son image (le reste est transparent)
  const imageBoss = dessin("brand/SpaceTron-v3-pink.png");
  // Touché, il devient blanc un instant (le même dessin, peint en blanc).
  let bossBlanc = null;
  function enBlanc(img) {
    if (!bossBlanc) {
      bossBlanc = document.createElement("canvas");
      bossBlanc.width = img.naturalWidth; bossBlanc.height = img.naturalHeight;
      const x = bossBlanc.getContext("2d");
      x.drawImage(img, 0, 0);
      x.globalCompositeOperation = "source-in";
      x.fillStyle = "white";
      x.fillRect(0, 0, bossBlanc.width, bossBlanc.height);
    }
    return bossBlanc;
  }
  class Boss {
    constructor() {
      this.width = BOSS.largeur;
      this.height = this.width * SPACETRON.h / SPACETRON.l;
      this.cibleY = 66 + this.height / 2;            // sous la barre de vie
      this.position = { x: canvas.width / 2, y: fun("F20") ? -this.height / 2 : this.cibleY };
      this.vx = BOSS.vitesse;
      this.vie = this.vieMax = BOSS.vie;
      this.age = 0;           // en images, depuis son apparition
      this.flash = 0;         // touché : blanc quelques images
      this.repit = 0;         // touché : il encaisse, le missile suivant ne compte qu'après ce répit (le tir continu)
      this.prochainTir = 60;
      this.salves = 0;
      this.mort = 0;          // les images depuis sa défaite (0 : vivant)
      this.fini = false;      // son explosion est finie : la suite peut venir
    }
    get entre() { return this.position.y >= this.cibleY - 9; }
    get vivant() { return !this.mort; }
    enRage() { return fun("F20") && this.vie <= this.vieMax * BOSS.rage; }
    enTriple() { return fun("F20") && this.vie <= this.vieMax * BOSS.triple; }
    update() {
      this.age++;
      if (this.mort) {
        this.mort++;
        // Fun : des explosions éclatent sur tout son corps pendant une seconde, puis la grande.
        if (fun("F20") && this.mort < 60 && this.mort % 6 === 0) {
          const x = this.position.x + (Math.random() - 0.5) * this.width * 0.8, y = this.position.y + (Math.random() - 0.5) * this.height * 0.6;
          eclater(x, y, 14, [ART.boss, ART.bossCoeur, ART.alienDore], 4);
          bruiter("bossTouche");
        }
        if (fun("F20") && this.mort === 60) { eclater(this.position.x, this.position.y, 90, [ART.boss, ART.bossCoeur, ART.alienDore, "white"], 9); bruiter("boss"); }
        if (this.mort < 60 && fun("F20")) this.draw();
        if (this.mort > (fun("F20") ? 130 : 20)) this.fini = true;
        return;
      }
      if (!this.entre) {
        this.position.y = Math.min(this.cibleY, this.position.y + 1.6);
        this.draw();
        return;
      }
      const v = BOSS.vitesse * (this.enRage() ? 1.7 : 1);
      this.vx = Math.sign(this.vx) * v;
      const marge = this.width / 2 + 4;
      if (this.coince > 0) {
        // F20 en bug mineur : il reste coincé dans un coin, à trembler, trois secondes.
        this.coince--;
        this.position.x = this.coinX + (Math.random() - 0.5) * 3;
      } else {
        if (this.position.x + this.vx > canvas.width - marge || this.position.x + this.vx < marge) {
          this.vx = -this.vx;
          if (mineur("F20", 0.4)) { this.coince = 180; this.coinX = this.position.x; }
        }
        this.position.x += this.vx;
      }
      if (fun("F20")) this.position.y = this.cibleY + Math.sin(this.age / 30) * 9;
      if (this.flash > 0) this.flash--;
      if (this.repit > 0) this.repit--;
      this.draw();
    }
    draw() {
      const { x, y } = this.position, l = this.width, ht = this.height;
      c.save();
      if (this.mort && Math.floor(this.mort / 4) % 2) c.globalAlpha = 0.4;          // il clignote en explosant
      if (this.enRage()) { c.shadowColor = "#ff2a2a"; c.shadowBlur = 18 + Math.sin(this.age / 5) * 8; }
      if (prete(imageBoss)) {
        const img = this.flash > 0 ? enBlanc(imageBoss) : imageBoss;
        c.drawImage(img, SPACETRON.x, SPACETRON.y, SPACETRON.l, SPACETRON.h, x - l / 2, y - ht / 2, l, ht);
      } else {
        c.fillStyle = this.flash > 0 ? "white" : ART.boss;
        c.beginPath();
        c.ellipse(x, y, l / 2, ht / 2, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
    // Un missile qui entre dans son corps (une ellipse un peu plus petite que le dessin, qui a des pattes et des ailes).
    touchePar(p) {
      const dx = (p.position.x - this.position.x) / (this.width * 0.44), dy = (p.position.y - this.position.y) / (this.height * 0.42);
      return dx * dx + dy * dy <= 1;
    }
    tirer() {
      const v = BOSS.tir * (fun("F08") ? 1 + Math.min(0.5, niveau() * 0.04) : 1) * (mustPasFun("F06") ? 2.6 : 1);
      const depart = this.position.y + this.height * 0.32;
      if (!fun("F20")) {
        invaderProjectiles.push(new Projectile({ position: { x: this.position.x, y: depart }, velocity: { x: 0, y: 3 }, alien: true }));
        return;
      }
      this.salves++;
      const missile = (x, vx) => invaderProjectiles.push(new Projectile({ position: { x, y: depart }, velocity: { x: vx, y: v }, alien: true, boss: true }));
      // « alterne » : une salve sur deux, un seul missile, de sa bouche, au milieu.
      if (BOSS.motif === "alterne" && this.salves % 2 === 0) { missile(this.position.x, 0); return; }
      // Retour 137 : au dernier quart de sa vie (retour 138), un troisième missile, tout droit, de sa bouche, au milieu.
      const triple = this.enTriple() && BOSS.motif !== "oblique";
      if (triple) missile(this.position.x, 0);
      // Deux missiles, de ses deux côtés : tout droit (« vertical », « alterne »), ou qui se referment là où est le
      // vaisseau (« oblique »).
      const temps = Math.max(30, (player.position.y - depart) / v);
      [-1, 1].forEach((cote) => {
        // Avec trois missiles, ceux des côtés partent du bout de ses ailes : entre deux colonnes, un vaisseau passe encore.
        const x = this.position.x + cote * this.width * (triple ? BOSS.ecart : 0.3);
        missile(x, BOSS.motif === "oblique" ? Math.max(-2.5, Math.min(2.5, (player.position.x - x) / temps)) : 0);
      });
    }
    // Un de nos missiles l'a touché.
    blesser(p) {
      this.vie--;
      this.flash = 5;
      this.repit = BOSS.repit;
      eclater(p.position.x, p.position.y - 4, fun("F20") ? 6 : 0, [ART.boss, ART.bossCoeur], 3);
      if (avec("F14")) {
        score += 10;
        if (plante("F14") && score > 200) { planter("F14"); return; }
      }
      if (this.vie > 0) { bruiter("bossTouche"); return; }
      // Vaincu.
      this.mort = 1;
      invaderProjectiles = invaderProjectiles.filter((q) => !q.boss);
      if (!fun("F20")) { exploser(this, ART.boss); bruiter("alien"); }
      if (avec("F14")) {
        score += 500;
        if (fun("F14")) gains.push({ x: this.position.x, y: this.position.y, points: 500, vie: 90 });
      }
      if (banc) resultatBoss = resultatBoss || { gagne: true, secondes: Math.round(this.age / 60), boucliersPerdus: boucliersMax - boucliers };
    }
  }
  // Des éclats (le combat de SpaceTron a les siens, même sans F17).
  function eclater(x, y, n, couleurs, force) {
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2, v = Math.random() * force;
      eclats.push(new Particle({
        position: { x, y }, velocity: { x: Math.cos(angle) * v, y: Math.sin(angle) * v },
        radius: 1.5 + Math.random() * 3, color: couleurs[i % couleurs.length], fades: true, fondu: 0.015 + Math.random() * 0.02
      }));
    }
  }
  // SpaceTron arrive (et, s'il est publié avec un bug bloquant, le jeu plantera dès qu'on le voit : voir tick).
  function appelerBoss() {
    boss = new Boss();
    if (fun("F20")) { annonceBoss = 150; bruiter("bossArrive"); }
  }
  // Avec les vagues (F12), SpaceTron est la vague 7, puis la 14, la 21…
  const vagueDuBoss = (n) => avec("F20") && avec("F12") && n % VAGUE_BOSS === 0;

  // F17 et F18 : une particule (un éclat d'explosion, une étoile du fond, un confetti de la victoire).
  class Particle {
    constructor({ position, velocity, radius, color, fades, fondu }) {
      this.position = position;
      this.velocity = velocity;
      this.radius = radius;
      this.color = color;
      this.opacity = 1;
      this.fades = fades;
      this.fondu = fondu || 0.01;
    }
    draw() {
      c.save();
      c.globalAlpha = Math.max(0, this.opacity);
      if (this.forme) { this.forme.draw(); c.restore(); return; }      // F17 Pas fun : le dessin d'un tir
      c.beginPath();
      c.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
      c.fillStyle = this.color;
      c.fill();
      c.restore();
    }
    update() {
      this.draw();
      this.position.x += this.velocity.x;
      this.position.y += this.velocity.y;
      if (this.fades) this.opacity -= this.fondu;
    }
  }

  // F18 : 85 étoiles qui descendent lentement ; arrivées en bas, elles repartent d'en haut.
  // Pas fun : elles filent à toute vitesse et scintillent (« on en a mal aux yeux »).
  function creerEtoiles() {
    const etoiles = [];
    const vite = !fun("F18");
    for (let i = 0; i < 85; i++) {
      etoiles.push(new Particle({
        position: { x: Math.random() * canvas.width, y: Math.random() * canvas.height },
        velocity: { x: 0, y: vite ? 6 + Math.random() * 6 : 0.3 },
        radius: Math.random() * 2,
        color: ART.etoile
      }));
    }
    return etoiles;
  }

  // F17 : les explosions. Fun : 16 éclats qui jaillissent et s'éteignent vite.
  // Pas fun (GDD 1.3) : 10 éclats tout pareils aux tirs des aliens, qui tombent comme eux avant de s'éteindre.
  function exploser(objet, couleur) {
    if (!avec("F17")) return;      // dans le MVP : rien ne se passe (FB18)
    const belle = fun("F17");
    for (let i = 0; i < (belle ? 16 : 10); i++) {
      const eclat = new Particle({
        position: { x: objet.position.x, y: objet.position.y },
        velocity: belle
          ? { x: (Math.random() - 0.5) * 6, y: (Math.random() - 0.5) * 6 }
          : { x: (Math.random() - 0.5) * 4, y: 1 + Math.random() * 3.5 },
        radius: Math.random() * 3 + 1.5,
        color: couleur,
        fades: true,
        fondu: belle ? 0.025 : 0.02
      });
      if (!belle) eclat.forme = new Projectile({ position: eclat.position, velocity: eclat.velocity, alien: true });
      eclats.push(eclat);
    }
  }

  // La finition F06 : l'impact d'un tir sur un alien, un éclair et une onde (même sans les explosions de F17),
  // avec une gerbe d'étincelles. L'écran tremble à peine, un instant.
  function impacter(x, y) {
    if (!finies.has("F06")) return;
    impacts.push({ x, y, vie: IMPACT });
    for (let i = 0; i < 10; i++) {
      const angle = Math.random() * Math.PI * 2, v = 2 + Math.random() * 4;
      eclats.push(new Particle({
        position: { x, y }, velocity: { x: Math.cos(angle) * v, y: Math.sin(angle) * v },
        radius: 1 + Math.random() * 1.8, color: i % 2 ? ART.coeur : `rgb(${ART.trainee})`, fades: true, fondu: 0.05
      }));
    }
  }
  function dessinerImpacts() {
    impacts.forEach((i) => {
      const p = 1 - i.vie / IMPACT;                       // de 0 (le choc) à 1 (éteint)
      c.save();
      c.globalAlpha = 1 - p;
      if (p < 0.4) {
        c.fillStyle = ART.coeur;
        c.beginPath();
        c.arc(i.x, i.y, 16 * (1 - p), 0, Math.PI * 2);
        c.fill();
      }
      c.strokeStyle = `rgb(${ART.trainee})`;
      c.lineWidth = 5 * (1 - p) + 1;
      c.beginPath();
      c.arc(i.x, i.y, 10 + p * 34, 0, Math.PI * 2);
      c.stroke();
      c.restore();
      i.vie--;
    });
    impacts = impacts.filter((i) => i.vie > 0);
  }

  // --- L'état d'une partie ---
  const IMPACT = 20;           // la durée d'un impact, en images
  let impacts = [];            // la finition F06
  let player, projectiles, invaderProjectiles, grids, frames, randomInterval, game, gameStarted;
  let eclats = [];             // F17 : les éclats des explosions
  let etoiles = [];            // F18 : le fond étoilé
  let boucliers = 0, boucliersMax = 0, invulnerable = 0;   // F03
  let boucliersVus = 0;                    // F03 : ceux que montre le tableau de bord (son bug mineur ne les baisse pas toujours)
  let fantomes = [];                       // F17 en bug mineur : les aliens touchés qui tardent à disparaître
  let derive = 0;                          // F22 en bug mineur : après une pause, le vaisseau part à gauche
  let scoreFige = null, scoreDecale = 0;   // F14 en bug mineur : le score affiché se fige, puis repart faux
  let bonus = 0;                           // F04 : les images qui restent au bonus (2 canons)
  let score = 0, gains = [];               // F14 : le score, et les « +30 » qui s'envolent
  let vague = 1, pause = 0, banniere = 0;  // F12 : la vague en cours, l'attente avant la suivante, son annonce
  let images = 0;                          // F08 : le temps de jeu (en images)
  let boss = null, annonceBoss = 0;        // F20 : SpaceTron, et son annonce
  let resultatBoss = null;                 // le banc d'essai du boss : l'issue du combat
  // Les bugs bloquants : la fonctionnalité qui a fait planter la partie, et ce qu'il faut pour savoir quand planter.
  let plantee = null, derniereExplosion = -999, tirs = [], commandesMortes = false, lent = 0;
  const keys = { gauche: false, droite: false };

  // F08 : le niveau de difficulté monte avec les vagues (F12) et avec le temps (toutes les 25 secondes).
  // F08 en bug mineur : parfois, la difficulté ne monte pas (une montée sur deux, avec le temps, est perdue).
  function niveau() {
    const temps = Math.floor(images / (60 * 25));
    return (avec("F12") ? vague - 1 : 0) + (temps && mineur("F08") ? Math.ceil(temps / 2) : temps);
  }

  function retirer(liste, objet) {
    const k = liste.indexOf(objet);
    if (k >= 0) liste.splice(k, 1);
  }

  // F06 (avec son bug) : le missile ne touche l'alien que dans un carré inscrit dans le rond,
  // réduit encore de 2 pixels : un tir sur le bord de l'alien passe au travers (FB02).
  function toucheAlien(p, invader) {
    if (zoneAlien) return Math.hypot(p.position.x - invader.position.x, p.position.y - invader.position.y) <= invader.radius + 5;
    const demi = Math.sqrt((invader.radius * invader.radius) / 2);
    return p.position.y <= invader.position.y + demi - 2 &&
           p.position.y >= invader.position.y - demi + 2 &&
           p.position.x >= invader.position.x - demi + 2 &&
           p.position.x <= invader.position.x + demi - 2;
  }

  // F06 : un missile alien touche le vaisseau dans tout le rectangle autour du triangle (trop large : FB01).
  function toucheVaisseau(p) {
    // La bonne zone : le cœur du triangle (la moitié de sa largeur, les deux tiers du bas). Un tir qui frôle passe.
    if (zoneVaisseau) return Math.abs(p.position.x - player.position.x) <= player.width / 4 &&
           p.position.y >= player.position.y - player.height / 6 && p.position.y <= player.position.y + player.height / 2;
    return p.position.y + p.radius >= player.position.y - player.height / 2 &&
           p.position.y - p.radius <= player.position.y + player.height / 2 &&
           p.position.x + p.radius >= player.position.x - player.width / 2 &&
           p.position.x <= player.position.x + player.width / 2;
  }

  // F05 en bug mineur : un alien sur deux traverse le vaisseau sans rien lui faire, comme un fantôme.
  const fantome = (i) => (i.fantome === undefined ? (i.fantome = mineur("F05", 0.5)) : i.fantome);

  // F05 : un alien touche le vaisseau (le rond de l'alien entre dans le rectangle du vaisseau).
  function alienTouche(invader) {
    const x = Math.max(player.position.x - player.width / 2, Math.min(invader.position.x, player.position.x + player.width / 2));
    const y = Math.max(player.position.y - player.height / 2, Math.min(invader.position.y, player.position.y + player.height / 2));
    return Math.hypot(invader.position.x - x, invader.position.y - y) < invader.radius;
  }

  // Le vaisseau est touché. F03 : il perd un bouclier et clignote ; sans bouclier, c'est la défaite (F13).
  function touche() {
    if (game.over || invulnerable > 0) return;
    if (boucliers > 0) {
      if (plante("F03")) { planter("F03"); return; }
      boucliers--;
      if (!mineur("F03", 0.5)) boucliersVus = boucliers;      // F03 en bug mineur : le compteur ne baisse pas toujours
      invulnerable = 90;
      bruiter("touche");
      exploser(player, ART.bouclier);
      return;
    }
    if (commandesMortes) { planter("F07"); return; }
    if (plante("F13")) { planter("F13"); return; }
    const partie = game;
    partie.over = true;
    if (banc && boss && boss.vivant) resultatBoss = resultatBoss || { gagne: false, secondes: Math.round(boss.age / 60), vieRestante: boss.vie };
    // F13 Pas fun : le game over tombe d'un coup, sans explosion ni son : on ne voit pas ce qui nous a eus.
    if (mustPasFun("F13")) {
      game.active = false;
      bilan();
      document.getElementById("build-perdu").hidden = false;
      document.getElementById("build-rejouer").focus();
      return;
    }
    bruiter("fin");
    exploser(player, player.couleur);
    player.opacity = 0;
    setTimeout(() => {
      if (game !== partie || plantee) return;         // « Rejouer » a déjà relancé une partie, ou le jeu a planté
      game.active = false;
      bilan();
      const boite = document.getElementById("build-perdu");
      boite.hidden = false;
      document.getElementById("build-rejouer").focus();
      // F13 en bug mineur : le message de game over s'affiche deux fois (il disparaît, puis revient).
      if (mineur("F13")) {
        setTimeout(() => { if (game === partie) boite.hidden = true; }, 500);
        setTimeout(() => { if (game === partie) boite.hidden = false; }, 850);
      }
    }, 700);
  }

  // F16 : le bilan quand on perd (sans F16, juste « Pas de chance, réessayez ! »).
  // Le score (F14), la vague atteinte (F12), et le record à battre : le meilleur score ou, sans score, la vague.
  // Le record se garde d'une version à l'autre ; une nouvelle partie d'Orbit l'efface (js/jeu.js).
  function bilan() {
    const boite = document.getElementById("build-perdu");
    boite.querySelectorAll(".build-bilan, .build-terre").forEach((e) => e.remove());
    const sauvee = avec("F16") && avec("F12") && vague > VAGUE_VICTOIRE;
    boite.querySelector("p").textContent = t(sauvee ? "build.perdu.sauvee" : "build.perdu");
    if (sauvee) { boite.prepend(laTerre()); boite.querySelector(".build-terre").classList.toggle("grise", !fun("F16")); }
    if (!avec("F16") || !(avec("F14") || avec("F12"))) return;
    const bouton = document.getElementById("build-rejouer");
    const ligne = (classe, texte) => boite.insertBefore(h("p", "build-bilan " + classe, texte), bouton);
    const parties = [];
    if (avec("F14")) parties.push(t2("build.hud.score", { score }));
    if (avec("F12")) parties.push(t2("build.hud.vague", { n: vague }));
    ligne("resultat", parties.join(" · "));
    const type = avec("F14") ? "score" : "vague", valeur = avec("F14") ? score : vague;
    let records = {};
    try { records = JSON.parse(localStorage.getItem("orbit.build.records")) || {}; } catch (e) { /* pas de mémoire : pas de record */ }
    const ancien = records[type] || 0;
    if (valeur > ancien) {
      records[type] = valeur;
      try { localStorage.setItem("orbit.build.records", JSON.stringify(records)); } catch (e) { /* tant pis */ }
    }
    if (ancien && valeur > ancien) ligne("record", t("build.record.nouveau"));
    else if (ancien) ligne("", t2(type === "score" ? "build.record.score" : "build.record.vague", { n: ancien }));
  }

  function lancerConfettis() {
    const couleurs = fun("F16") ? ART.confettis : ART.confettisGris;
    for (let i = 0; i < 120; i++) {
      eclats.push(new Particle({
        position: { x: canvas.width / 2, y: canvas.height / 2 },
        velocity: { x: (Math.random() - 0.5) * 12, y: (Math.random() - 0.8) * 10 },
        radius: Math.random() * 3 + 2,
        color: couleurs[i % couleurs.length], fades: true, fondu: 0.008
      }));
    }
  }

  // F16 avec F12 : la victoire d'étape, après la 7e vague. On fête la Terre sauvée quelques secondes, sans danger
  // ni bouton, puis la vague suivante arrive. Pas fun (GDD 1.3) : la même fête, toute grise.
  function victoireEtape() {
    if (plante("F16")) { planter("F16"); return; }
    invaderProjectiles = [];
    lancerConfettis();
    afficherVictoire(t("build.victoire.suite"));
    ecranVictoire.classList.add("etape");
    pause = 300;
  }

  function afficherVictoire(message) {
    const v = ecranVictoire;
    v.classList.remove("etape");
    v.classList.toggle("grise", !fun("F16"));
    v.querySelector(".build-victoire-titre").textContent = t("build.victoire.titre");
    v.querySelector(".build-victoire-texte").textContent = message;
    v.hidden = false;
    // F16 en bug mineur : l'écran de victoire s'affiche deux fois de suite.
    if (mineur("F16")) {
      const partie = game;
      setTimeout(() => { if (game === partie) v.hidden = true; }, 600);
      setTimeout(() => { if (game === partie && !plantee) v.hidden = false; }, 950);
    }
  }

  // F13 sans F12 ni F16 (GDD 0.84) : on a vidé la grille, on a gagné, la partie s'arrête. La même boîte que la défaite,
  // sans récompense (c'est le rôle de F16) : « Gagné ! Game over. » et « Rejouer ».
  function finGagnee() {
    const partie = game;
    partie.over = true;
    bruiter("gagne");
    setTimeout(() => {
      if (game !== partie || plantee) return;         // « Rejouer » a déjà relancé une partie, ou le jeu a planté
      game.active = false;
      const boite = document.getElementById("build-perdu");
      boite.querySelectorAll(".build-bilan, .build-terre").forEach((e) => e.remove());
      boite.querySelector("p").textContent = t("build.gagne");
      boite.hidden = false;
      document.getElementById("build-rejouer").focus();
    }, 500);
  }

  // F16 sans F12 : pas d'autre vague à attendre, la partie se termine sur la victoire.
  // Fun : un écran de victoire, des étoiles, le score, des confettis. Pas fun : tout est gris.
  function gagner() {
    if (plante("F16")) { planter("F16"); return; }
    const partie = game;
    partie.over = true;
    bruiter("gagne");
    lancerConfettis();
    setTimeout(() => {
      if (game !== partie || plantee) return;
      game.active = true;       // les confettis continuent de tomber derrière l'écran de victoire
      afficherVictoire(avec("F14") ? t2("build.victoire.score", { score }) : t("build.victoire.texte"));
      ecranVictoire.querySelector("button").focus();
    }, 400);
  }

  // --- Le pilote automatique du direct (?auto=1) ---
  // La streameuse vise l'alien le plus bas (à hauteur égale, le plus proche) et tire dès qu'il est en face, aussi vite
  // qu'un joueur qui martèle la touche (4 tirs par seconde : un bug bloquant de F15 se déclenche comme pour un joueur).
  function piloter() {
    if (!auto || !game || game.over || commandesMortes || !player) return;
    const cibles = grids.flatMap((g) => g.invaders);
    if (boss && boss.vivant && boss.entre) cibles.push(boss);         // F20 : SpaceTron
    if (!cibles.length) { keys.gauche = keys.droite = false; return; }
    const x = player.position.x;
    const cible = cibles.reduce((a, b) => (b.position.y > a.position.y + 4
      || (Math.abs(b.position.y - a.position.y) <= 4 && Math.abs(b.position.x - x) < Math.abs(a.position.x - x)) ? b : a));
    const dx = cible.position.x - x;
    keys.gauche = dx < -6;
    keys.droite = dx > 6;
    // Le banc d'essai, « bon » joueur : parmi les positions où aucun tir alien ne l'attend (ni en chemin), il va à
    // celle qui est la plus proche de sa cible.
    if (banc === "bon") {
      const haut = player.position.y - player.height / 2, marge = player.width / 2 + 10, v = player.vitesse;
      // (Un tir en biais, ceux de SpaceTron : on regarde où il sera quand il arrivera à hauteur du vaisseau.)
      const tirsProches = invaderProjectiles.map((p) => {
        const t = (haut - p.position.y - p.radius) / p.velocity.y;
        return { x: p.position.x + p.velocity.x * Math.max(0, t), t, fin: -(player.height + 2 * p.radius) / p.velocity.y };
      }).filter((p) => p.t > p.fin && p.t < 110);
      const sure = (xc) => tirsProches.every((p) => {
        if (Math.abs(p.x - xc) < marge) return false;
        const entre = p.x > Math.min(x, xc) - marge && p.x < Math.max(x, xc) + marge;
        return !entre || p.t > (Math.abs(p.x - x) + marge) / v + 3;
      });
      let but = null;
      for (let xc = marge; xc <= canvas.width - marge; xc += 6) {
        if (sure(xc) && (but === null || Math.abs(xc - cible.position.x) < Math.abs(but - cible.position.x))) but = xc;
      }
      if (but !== null) {
        keys.gauche = but - x < -4;
        keys.droite = but - x > 4;
      }
    }
    if (gameStarted && frames % 15 === 0 && Math.abs(dx) < 30) tirer();
  }

  // Le vaisseau tire : un missile, ou deux pendant le bonus (F04).
  function tirer() {
    // F15 en bug bloquant : le jeu se fige quand on tire trop vite (4 tirs en moins d'une seconde).
    if (plante("F15")) {
      const maintenant = performance.now();
      tirs = tirs.filter((x) => maintenant - x < 1000).concat(maintenant);
      if (tirs.length >= 4) { planter("F15"); return; }
    }
    if (bonus > 0) eclair = 4;
    // F04 en bug mineur : pendant le bonus, le deuxième canon ne tire pas toujours.
    player.bouches().filter((b, i) => !(i === 1 && mineur("F04", 0.5))).forEach((b) => projectiles.push(new Projectile({
      position: { x: b.x, y: b.y - 7 },
      velocity: { x: 0, y: -4 }
    })));
    bruiter("tir");
  }

  // F24 : nos missiles détruisent ceux des aliens (GDD 0.86) : les deux disparaissent dans une petite gerbe.
  // Pas fun : il faut les toucher presque au pixel près ; la plupart du temps, ils se traversent.
  function missilesContreMissiles() {
    if (!avec("F24")) return;
    const portee = fun("F24") ? 12 : 3;
    [...projectiles].forEach((p) => {
      const q = invaderProjectiles.find((a) => !a.invisible && Math.hypot(a.position.x - p.position.x, a.position.y - p.position.y) < portee);
      if (!q) return;
      if (plante("F24")) { planter("F24"); return; }
      retirer(projectiles, p);
      // F24 en bug mineur : parfois, le missile détruit disparaît… mais il continue sa route, et il touche.
      if (mineur("F24", 0.4)) q.invisible = true;
      else retirer(invaderProjectiles, q);
      for (let i = 0; i < 8; i++) {
        const angle = Math.random() * Math.PI * 2, v = 1 + Math.random() * 2.5;
        eclats.push(new Particle({
          position: { x: q.position.x, y: q.position.y }, velocity: { x: Math.cos(angle) * v, y: Math.sin(angle) * v },
          radius: 1 + Math.random() * 1.5, color: i % 2 ? ART.coeur : ART.missile, fades: true, fondu: 0.05
        }));
      }
      bruiter("missiles");
    });
  }

  // F22 : la pause (GDD 0.86). P met le jeu en pause et le reprend. Fun : un grand « PAUSE » sur l'écran.
  // Pas fun : l'image se fige, sans rien dire : on croit que le jeu a planté.
  let enPause = false;
  function dessinerPause() {
    if (!fun("F22")) return;
    c.save();
    c.fillStyle = "rgba(0, 0, 0, 0.55)";
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.textAlign = "center";
    c.fillStyle = ART.hud;
    c.font = "bold 54px sans-serif";
    c.fillText(t("build.pause"), canvas.width / 2, canvas.height / 2);
    c.fillStyle = ART.hudDoux;
    c.font = "18px sans-serif";
    c.fillText(t("build.pause.reprendre"), canvas.width / 2, canvas.height / 2 + 40);
    c.restore();
  }

  // F03 : un bouclier du tableau de bord. GDD 0.96 : en Pas fun, un écu marqué d'un S en pixels, anguleux, qu'on
  // prend pour un 5 (la carte FB14 : « L'icône "Shield S", j'ai cru que c'était un 5. ») ; corrigé, un écu sans
  // lettre, avec un reflet. GDD 1.2 : en Pas fun aussi, le bon nombre de boucliers. Un bouclier perdu reste en filigrane.
  const S_COMME_5 = ["#####", "#....", "####.", "....#", "....#", "#...#", "####."];   // un S qu'on lit 5
  function dessinerBouclier(x, y, perdu) {
    c.save();
    if (perdu) c.globalAlpha = 0.25;
    c.translate(x, y);
    c.scale(0.48, 0.48);
    c.beginPath();
    c.moveTo(0, -32); c.lineTo(24, -24); c.lineTo(24, 0);
    c.quadraticCurveTo(24, 22, 0, 32); c.quadraticCurveTo(-24, 22, -24, 0);
    c.lineTo(-24, -24); c.closePath();
    c.strokeStyle = ART.bouclier;
    c.lineWidth = 4.5;
    c.lineJoin = "round";
    c.stroke();
    if (!fun("F03")) {
      c.fillStyle = ART.hud;
      S_COMME_5.forEach((ligne, j) => [...ligne].forEach((p, i) => { if (p === "#") c.fillRect(-15 + i * 6, -21 + j * 6, 6, 6); }));
    } else {
      c.fillStyle = ART.bouclier;
      c.globalAlpha *= 0.35;
      c.fill();
      c.globalAlpha /= 0.35;
      c.strokeStyle = ART.hud;
      c.lineWidth = 4;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-12, -14); c.quadraticCurveTo(-12, -20, -4, -22);   // le reflet
      c.stroke();
    }
    c.restore();
  }

  // F14 en bug mineur : toutes les 20 secondes, le score affiché se fige 4 secondes, puis repart n'importe comment
  // (un écart qui reste). Le vrai score, lui, est juste (le bilan le dit).
  function scoreAffiche() {
    if (!mineur("F14")) return score;
    const moment = images % 1200;
    if (moment >= 600 && moment < 840) { if (scoreFige === null) scoreFige = score; return scoreFige; }
    if (scoreFige !== null) { scoreFige = null; scoreDecale = Math.floor(Math.random() * 90) - 30 || 17; }
    return Math.max(0, score + scoreDecale);
  }

  // Le tableau de bord du jeu, dans le canvas : boucliers (F03), score (F14), vague (F12), bonus (F04).
  function hud() {
    c.save();
    c.font = "700 17px Inter, system-ui, sans-serif";
    c.textBaseline = "top";
    if (avec("F03")) {
      for (let i = 0; i < boucliersMax; i++) dessinerBouclier(22 + i * 29, 22, i >= boucliersVus);
    }
    if (avec("F14")) {
      // Pas fun (GDD 1.2) : minuscule et gris, on oublie de le regarder (et les points ne s'envolent pas).
      c.save();
      c.fillStyle = fun("F14") ? ART.hud : ART.hudDoux;
      if (!fun("F14")) { c.globalAlpha = 0.6; c.font = "500 8px Inter, system-ui, sans-serif"; }
      c.textAlign = "right";
      c.fillText(t2("build.hud.score", { score: scoreAffiche() }), canvas.width - 14, 12);
      c.restore();
    }
    if (avec("F12")) {
      c.fillStyle = ART.hudDoux;
      c.textAlign = "center";
      c.fillText(t2("build.hud.vague", { n: vague }), canvas.width / 2, 12);
    }
    // F04 : le temps qui reste au bonus, une jauge fine qui se consume, en bas à gauche, et son nom en petit au-dessus
    // (retour 139 : discret, sans point d'exclamation). La jauge luit un peu ; elle s'éteint en douceur à la fin.
    if (bonus > 0) {
      const l = 96, x = 14, y = canvas.height - 14, reste = bonus / dureeBonus();
      c.save();
      c.globalAlpha = Math.min(1, bonus / 30);
      c.fillStyle = ART.alienDore;
      c.textAlign = "left";
      c.font = "700 10px Inter, system-ui, sans-serif";
      if ("letterSpacing" in c) c.letterSpacing = "1.5px";
      c.globalAlpha *= 0.85;
      c.fillText(t("build.hud.bonus").toUpperCase(), x, y - 16);
      c.lineCap = "round";
      c.lineWidth = 3;
      c.strokeStyle = ART.alienDore;
      c.globalAlpha *= 0.25;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke();
      c.globalAlpha /= 0.25;
      c.shadowColor = ART.alienDore;
      c.shadowBlur = 6;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.max(0.5, l * reste), y); c.stroke();
      c.restore();
    }
    // F20 : la barre de vie de SpaceTron, sous la vague (Pas fun : pas de barre).
    if (boss && boss.vivant && fun("F20")) {
      const l = 260, x = (canvas.width - l) / 2, y = 44;      // retour 135 : plus haute et plus fine
      c.fillStyle = ART.boss;
      c.textAlign = "center";
      c.font = "800 11px Inter, system-ui, sans-serif";
      c.fillText(t("build.boss.nom").toUpperCase(), canvas.width / 2, 30);
      c.globalAlpha = 0.25;
      c.fillRect(x, y, l, 4);
      c.globalAlpha = 1;
      c.fillStyle = boss.enRage() ? "#ff2a2a" : ART.boss;
      c.fillRect(x, y, l * boss.vie / boss.vieMax, 4);
      c.strokeStyle = ART.bossCoeur;
      c.lineWidth = 1;
      c.strokeRect(x - 0.5, y - 0.5, l + 1, 5);
    }
    // F20 : « SpaceTron arrive ! », puis « SpaceTron est vaincu ! ».
    const vaincu = boss && fun("F20") && boss.mort > 60 && !boss.fini;
    if (annonceBoss > 0 || vaincu) {
      c.save();
      c.globalAlpha = vaincu ? Math.min(1, (boss.mort - 60) / 15) : Math.min(1, annonceBoss / 30);
      c.fillStyle = ART.boss;
      c.shadowColor = ART.boss;
      c.shadowBlur = 16;
      c.textAlign = "center";
      c.font = "900 40px Inter, system-ui, sans-serif";
      c.fillText(t(vaincu ? "build.boss.vaincu" : "build.boss.arrive"), canvas.width / 2, canvas.height / 2 + 20);
      c.restore();
    }
    // F12 : l'annonce d'une nouvelle vague (pas celle de la vague de SpaceTron : il s'annonce lui-même).
    if (banniere > 0 && !(boss && fun("F20"))) {
      c.globalAlpha = Math.min(1, banniere / 30);
      c.fillStyle = ART.hud;
      c.textAlign = "center";
      c.font = "900 40px Inter, system-ui, sans-serif";
      c.fillText(t2("build.hud.vague", { n: vague }), canvas.width / 2, canvas.height / 2 - 40);
    }
    // F14 : les points gagnés s'envolent au-dessus de l'alien.
    c.font = "800 18px Inter, system-ui, sans-serif";
    c.textAlign = "center";
    gains.forEach((g) => {
      c.globalAlpha = Math.max(0, g.vie / 50);
      c.fillStyle = ART.points;
      c.fillText("+" + g.points, g.x, g.y);
    });
    c.restore();
  }

  // Un pas de jeu (1/60 de seconde).
  function tick() {
    // F02 en bug bloquant : le vaisseau n'apparaît pas, l'écran reste vide (ni vaisseau ni aliens) ; 3 s après le 3, 2, 1.
    if (plante("F02")) {
      tickImmobile();
      if (gameStarted && ++images >= 180) planter("F02");
      return;
    }
    if (gameStarted && !game.over) {
      // F09 : aucun alien, rien à abattre (5 s). F08 : la difficulté monte d'un cran (le niveau 1).
      if (plante("F09") && images >= 300) planter("F09");
      if (plante("F08") && niveau() >= 1) planter("F08");
      // F07 : après 5 s, le vaisseau ne répond plus ; 4 s plus tard, le jeu est planté.
      if (plante("F07") && images >= 300) { commandesMortes = true; keys.gauche = keys.droite = false; }
      if (plante("F07") && images >= 540) planter("F07");
      // F18 : le jeu ralentit après 30 s (voir boucle()), et se fige vers une minute.
      if (plante("F18") && images >= 2400) planter("F18");
      if (!game.active) return;
    }
    c.fillStyle = ART.fond;
    c.fillRect(0, 0, canvas.width, canvas.height);
    dessinerDecor(true);
    c.save();
    // La finition F06 : un choc tout neuf secoue un peu l'image (le tableau de bord, lui, ne bouge pas).
    // F20 : SpaceTron qui explose secoue l'écran.
    if (impacts.some((i) => i.vie > IMPACT - 5) || (boss && fun("F20") && boss.mort && boss.mort < 75)) c.translate((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5);

    // F18 en bug mineur : le fond étoilé saute d'un coup, toutes les 8 secondes.
    if (avec("F18") && images % 480 === 479 && mineur("F18")) {
      etoiles.forEach((e) => (e.position.y = (e.position.y + 80) % canvas.height));
      decorY = (decorY + 80) % canvas.height;
    }
    // F18 : les étoiles défilent (Pas fun : elles scintillent aussi).
    etoiles.forEach((e) => {
      if (e.position.y - e.radius >= canvas.height) {
        e.position.x = Math.random() * canvas.width;
        e.position.y = -e.radius;
      }
      if (!fun("F18")) e.opacity = Math.random() < 0.5 ? 1 : 0.2;
      e.update();
    });
    // F17 : les éclats des explosions (et les confettis de F16), jusqu'à ce qu'ils s'éteignent.
    eclats = eclats.filter((e) => e.opacity > 0);
    eclats.forEach((e) => e.update());

    player.update();
    if (invulnerable > 0) invulnerable--;
    if (gameStarted && !game.over) images++;
    if (bonus > 0) bonus--;

    // Les missiles des aliens.
    [...invaderProjectiles].forEach((p) => {
      if (p.position.y - p.radius >= canvas.height) retirer(invaderProjectiles, p);
      else p.update();
      if (!game.over && toucheVaisseau(p)) {
        retirer(invaderProjectiles, p);
        touche();
      }
    });

    // Les missiles du vaisseau.
    [...projectiles].forEach((p) => {
      if (p.position.y + p.radius <= 0 || p.position.x < 0 || p.position.x > canvas.width) retirer(projectiles, p);
      else p.update();
    });
    missilesContreMissiles();

    // Les aliens tirent : un au hasard, toutes les 100 images (F08 : plus souvent à chaque niveau ;
    // Pas fun : on gagne trop facilement, ils tirent moins et la difficulté ne monte pas).
    // F08 sans la descente : plus souvent encore, et deux aliens à la fois à partir du niveau « salve ».
    const cadence = (!avec("F08") ? 100 : fun("F08") ? Math.max(montee().cadenceMin, 100 - niveau() * montee().cadence) : 160) * (mustPasFun("F09") ? 3 : 1);
    const salve = fun("F08") && sansDescente() && niveau() >= MONTEE_TIRS.salve ? 2 : 1;
    // F09 en bug bloquant : aucune grille.
    if (plante("F09")) grids = [];
    else grids.forEach((grid) => {
      grid.update();
      if (frames % cadence === 0 && grid.invaders.length >= 1 && gameStarted && !game.over) {
        const tireurs = [...grid.invaders].sort(() => Math.random() - 0.5).slice(0, salve);
        tireurs.forEach((alien) => alien.shoot(invaderProjectiles));
      }
      // F21 en bug mineur : toutes les 5 secondes, un alien change de forme en plein vol.
      if (images % 300 === 150 && grid.invaders.length && mineur("F21")) {
        const a = grid.invaders[Math.floor(Math.random() * grid.invaders.length)];
        if (!a.dore) a.image = dessinAlien((a.type + 1) % 3, a.teinte);
      }
      [...grid.invaders].forEach((invader) => {
        invader.update({ velocity: grid.pas });
        const p = projectiles.find((q) => toucheAlien(q, invader));
        if (p) {
          if (plante("F06")) { planter("F06"); return; }
          if (invader.dore && plante("F04")) { planter("F04"); return; }
          // F06 en bug mineur : parfois, un alien touché ne disparaît qu'au deuxième tir.
          if (invader.coriace === undefined) invader.coriace = mineur("F06", 0.3);
          if (invader.coriace) { invader.coriace = false; retirer(projectiles, p); return; }
          // F17 : deux explosions d'aliens à l'écran en même temps (un éclat vit 40 images).
          if (plante("F17")) {
            if (images - derniereExplosion < 40) { planter("F17"); return; }
            derniereExplosion = images;
          }
          bruiter("alien");
          // F17 en bug mineur : l'alien touché met une seconde à disparaître (il explose ensuite).
          if (avec("F17") && mineur("F17", 0.5)) fantomes.push({ invader, vie: 60 });
          else exploser(invader, invader.couleur);
          impacter(p.position.x, invader.position.y);
          if (invader.dore) bonus = dureeBonus();
          retirer(grid.invaders, invader);
          retirer(projectiles, p);
          if (avec("F14")) {
            score += invader.points;
            if (plante("F14") && score > 200) { planter("F14"); return; }
            if (fun("F14")) gains.push({ x: invader.position.x, y: invader.position.y - 10, points: invader.points, vie: 50 });
          }
        } else if (avec("F05") && !game.over && alienTouche(invader) && !fantome(invader)) {
          if (plante("F05")) { planter("F05"); return; }
          // F05 : un alien percute le vaisseau comme un tir reçu. Pas fun (GDD 1.2) : le choc envoie le
          // vaisseau à l'autre bout de l'écran.
          exploser(invader, invader.couleur);
          retirer(grid.invaders, invader);
          const libre = !invulnerable;
          touche();
          if (!fun("F05") && libre && !plantee) player.position.x = player.position.x < canvas.width / 2 ? canvas.width - 40 : 40;
        }
      });
      // Un alien sorti par le bas de l'écran (F10 avec F05 : la grille descend sans s'arrêter) disparaît, comme
      // dans SpacePlan ; sinon la grille ne se vide jamais et la vague suivante n'arrive pas.
      [...grid.invaders].forEach((invader) => {
        if (invader.position.y - invader.radius > canvas.height) { retirer(grid.invaders, invader); grid.echappes = true; }
      });
      // F21 en bug bloquant : la grille d'un nouveau type vient de s'afficher, le jeu plante.
      if (grid.nouveauType && plante("F21")) planter("F21");
    });
    // F20 : SpaceTron bouge, tire, encaisse nos missiles.
    if (boss) {
      boss.update();
      // F20 en bug bloquant : le jeu plante dès qu'on voit SpaceTron (au bout de deux tiers de seconde).
      if (plante("F20") && boss.age >= 40) planter("F20");
      if (boss.vivant && boss.entre && gameStarted && !game.over && --boss.prochainTir <= 0) {
        boss.tirer();
        boss.prochainTir = !fun("F20") ? 100 : Math.round(BOSS.cadence * (boss.enRage() ? 0.65 : 1));
      }
      [...projectiles].forEach((p) => {
        if (!boss.vivant || !boss.touchePar(p)) return;
        retirer(projectiles, p);
        // Pendant son entrée et juste après un coup, il encaisse sans perdre de vie.
        if (boss.entre && !boss.repit) boss.blesser(p);
      });
    }
    if (annonceBoss > 0) annonceBoss--;
    fantomes.forEach((f) => { f.invader.draw(); if (--f.vie === 0) exploser(f.invader, f.invader.couleur); });
    fantomes = fantomes.filter((f) => f.vie > 0);
    dessinerImpacts();
    c.restore();
    gains.forEach((g) => { g.y -= 1; g.vie--; });
    gains = gains.filter((g) => g.vie > 0);

    piloter();
    // F07 : les flèches déplacent le vaisseau (F01 : à la vitesse du modèle choisi).
    // F22 en bug mineur : après une pause, le vaisseau repart tout seul vers la gauche, deux tiers de seconde.
    if (derive > 0 && !game.over) { derive--; player.velocity.x = player.position.x >= 6 ? -player.vitesse : 0; }
    else if (!game.over && !commandesMortes && keys.gauche && player.position.x >= 6) player.velocity.x = -player.vitesse;
    else if (!game.over && !commandesMortes && keys.droite && player.position.x + 5 <= canvas.width) player.velocity.x = player.vitesse;
    // F07 en bug mineur : le vaisseau glisse encore un peu quand on lâche la touche.
    else if (Math.abs(player.velocity.x) > 0.3 && player.position.x > 6 && player.position.x < canvas.width - 6 && mineur("F07")) player.velocity.x *= 0.9;
    else player.velocity.x = 0;

    // F20 sans vagues : la grille vidée fait venir SpaceTron (une fois). C'est lui qu'il faut abattre pour gagner.
    let grilleVide = grids.length && grids.every((g) => !g.invaders.length);
    // Sans vagues (F12), une grille qui s'est vidée parce que des aliens sont sortis par le bas n'est pas une
    // victoire : une nouvelle grille arrive. (Avec F12, c'est simplement la vague suivante.)
    if (grilleVide && !avec("F12") && grids.some((g) => g.echappes) && !game.over) {
      grids = [new Grid(1)];
      grilleVide = false;
    }
    if (avec("F20") && !avec("F12") && grilleVide && !boss && !game.over && !plante("F09")) appelerBoss();
    const vide = boss ? boss.fini : grilleVide;
    if (plante("F09")) {
      // Rien à abattre : pas de grille, pas de vague, pas de victoire.
    } else if (avec("F12") || avec("F16")) {
      // F12 : une grille vidée, et la vague suivante arrive, sans fin. F16 : la victoire d'étape après la 7e vague ;
      // sans F12, la victoire dès la grille vidée, et la partie s'arrête.
      // F20 : SpaceTron est la vague 7 (puis 14, 21…) ; avec F16, chaque fois qu'on l'abat, la Terre est sauvée.
      // F12 en bug mineur : la nouvelle vague arrive avant la fin de la précédente (il reste deux aliens, poussés vers
      // le bas). Pas juste avant la victoire, ni avant SpaceTron.
      const g0 = grids[0];
      if (avec("F12") && !boss && !pause && !game.over && grids.length === 1 && g0.invaders.length === 2 && !g0.doublee
          && !vagueDuBoss(vague + 1) && !(avec("F16") && vague === VAGUE_VICTOIRE)) {
        g0.doublee = true;
        if (mineur("F12", 0.6)) {
          vague++;
          const g = new Grid(vague), bas = player.position.y - player.height / 2 - 70;
          const decale = g.invaders.reduce((m, i) => Math.max(m, i.position.y + i.radius), 0) + 20;
          g0.invaders.forEach((i) => (i.position.y = Math.min(bas, i.position.y + decale)));
          grids.push(g);
          banniere = 90;
        }
      }
      if (vide && !game.over && !pause) {
        if (!avec("F12")) gagner();
        else if (avec("F16") && (avec("F20") ? vague % VAGUE_VICTOIRE === 0 : vague === VAGUE_VICTOIRE)) victoireEtape();
        else pause = fun("F12") ? 90 : 600;      // Pas fun (GDD 1.2) : dix secondes de vide
      }
      if (pause > 0 && --pause === 0) {
        // F12 en bug bloquant : le jeu plante au début de la deuxième vague.
        if (plante("F12") && vague === 1) { planter("F12"); return; }
        vague++;
        ecranVictoire.hidden = true;
        grids = [];
        boss = null;
        banniere = 90;
      }
      if (!grids.length && !boss) {
        if (vagueDuBoss(vague)) appelerBoss();
        else grids.push(new Grid(vague));
      }
    } else if (vide) {
      // F13 (GDD 0.84) : sans vagues (F12) ni victoire (F16), la grille vidée termine la partie : « Gagné ! Game over. »
      // (F20 : une fois SpaceTron abattu.)
      if (!game.over) finGagnee();
    } else if (!boss && frames % randomInterval === 0) {
      // Le MVP : une grille apparaît au début ; la suivante, seulement près de 3 minutes plus tard (pas de vagues : F12).
      grids.push(new Grid(1));
      randomInterval = Math.floor(Math.random() * 600 + 10000);
      frames = 0;
    }
    if (banniere > 0) banniere--;
    frames++;
    hud();
  }

  // F18 en bug bloquant : après 30 s de jeu, de plus en plus de pas sautés (jusqu'à 4 fois plus lent vers une minute).
  function ralentir() {
    if (!plante("F18") || images < 1800 || game.over) return false;
    lent += 1 / (1 + (images - 1800) / 200);
    if (lent >= 1) { lent -= 1; return false; }
    return true;
  }

  // Le jeu avance à 60 pas par seconde, quel que soit l'écran (certains affichent 120 images par seconde).
  const PAS = 1000 / 60;
  let avant = performance.now(), reste = 0;
  function boucle(maintenant) {
    // (Le banc ne va vite qu'après le 3, 2, 1 : la grille bouge déjà pendant le compte à rebours.)
    reste = banc && gameStarted ? PAS * 40 : Math.min(reste + maintenant - avant, PAS * 4);
    avant = maintenant;
    while (reste >= PAS) {
      if (game.active && !enPause && !ralentir()) tick();
      reste -= PAS;
    }
    requestAnimationFrame(boucle);
  }

  // Le compte à rebours : 3, 2, 1. On peut déjà se déplacer ; ensuite seulement, les aliens et le vaisseau tirent.
  // Ce n'est pas une des 20 fonctionnalités d'Orbit (vérifié le 5 déc. 2026) : il est dans toutes les builds.
  let compte = [];
  function compteARebours() {
    compte.forEach(clearTimeout);
    const img = document.getElementById("build-compte");
    const chiffres = ["three", "two", "one"];
    compte = chiffres.map((n, k) => setTimeout(() => {
      img.src = "../assets/img/games/countdown/" + n + ".png";
      img.classList.add("visible");
    }, k * 900));
    compte.push(setTimeout(() => { img.classList.remove("visible"); gameStarted = true; }, 2800));
  }

  // --- Les écrans par-dessus le jeu : l'intro (F19), le choix du vaisseau (F01), la victoire (F16) ---
  const ecran = document.querySelector(".build-ecran");
  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }
  const voile = (classe) => { const v = h("div", "build-voile " + classe, undefined, ecran); v.hidden = true; return v; };

  const ecranIntro = voile("build-intro");
  const ecranChoix = voile("build-choix");
  const ecranVictoire = voile("build-victoire");
  const ecranPlante = voile("build-plante");

  // Un bug bloquant publié se déclenche (voir le haut du fichier) : l'image se fige tout de suite, puis l'écran du crash
  // redit la phrase de la carte, et la fonctionnalité en cause. « Rejouer » relance une partie (qui plantera encore).
  function planter(f) {
    if (plantee || !game) return;
    plantee = f;
    const partie = game;
    partie.over = true;
    partie.active = false;
    keys.gauche = keys.droite = false;
    compte.forEach(clearTimeout);
    document.getElementById("build-compte").classList.remove("visible");
    setTimeout(() => {
      if (game !== partie) return;         // « Rejouer » a déjà relancé une partie
      ecranPlante.replaceChildren();
      h("p", "build-plante-titre", t("build.plante.titre"), ecranPlante);
      h("p", "build-plante-phrase", t("carte.phrase.bloquant." + f) || t("carte.phrase.bloquant"), ecranPlante);
      h("p", "build-plante-note", t2("build.plante.note", { f, nom: t("f." + f) }), ecranPlante);
      const b = h("button", undefined, t("build.rejouer"), ecranPlante);
      b.addEventListener("click", () => { nouvellePartie(); canvas.focus(); });
      ecranPlante.hidden = false;
      b.focus();
    }, 700);
  }
  // La Terre en pixel art de SpacePlan (son écran de victoire).
  const laTerre = (parent) => { const i = h("img", "build-terre", undefined, parent); i.src = "../assets/img/games/PlanetSaved.png"; i.alt = ""; return i; };
  laTerre(ecranVictoire);
  h("p", "build-victoire-titre", "", ecranVictoire);
  h("p", "build-victoire-etoiles", "★ ★ ★", ecranVictoire);
  h("p", "build-victoire-texte", "", ecranVictoire);
  h("button", undefined, t("build.rejouer"), ecranVictoire).addEventListener("click", () => nouvellePartie());

  let etape = null;            // l'écran ouvert avant la partie : « intro », « choix » ou null
  let finIntro = null;

  // F19 : l'intro, au début de chaque partie, avec le portrait de SpaceTron (celui de SpacePlan).
  // Fun : courte, et elle attend le joueur (Espace ou un clic) : on a le temps de regarder et de lire.
  // Pas fun (« trop longue et on ne peut pas la passer ») : trois paragraphes, 20 secondes, impossible à passer.
  function montrerIntro(ensuite) {
    etape = "intro";
    ecranIntro.replaceChildren();
    const portrait = h("img", "build-intro-portrait", undefined, ecranIntro);
    portrait.src = "../assets/img/brand/SpaceTron-v3-pink.png";
    portrait.alt = "SpaceTron";
    h("p", "build-intro-titre", t("build.intro.titre"), ecranIntro);
    const longue = !fun("F19");
    ecranIntro.classList.toggle("longue", longue);
    ecranIntro.classList.toggle("deborde", mineur("F19"));      // F19 en bug mineur : le texte déborde de l'écran
    (longue ? ["build.intro.long1", "build.intro.long2", "build.intro.long3"] : ["build.intro.texte"])
      .forEach((k) => h("p", "build-intro-texte", t(k), ecranIntro));
    ecranIntro.hidden = false;
    // Une intro interrompue (un interrupteur basculé, « Rejouer ») ne doit pas fermer la suivante : chacune a sa fin.
    const fin = () => {
      if (finIntro !== fin) return;
      finIntro = null;
      // F19 en bug bloquant : le jeu se fige à la fin de l'intro (elle reste à l'écran, figée).
      if (plante("F19")) { planter("F19"); return; }
      ecranIntro.hidden = true;
      ensuite();
    };
    finIntro = fin;
    if (auto && !longue) setTimeout(fin, 2500);        // le direct : la streameuse lit l'intro, puis la passe
    if (longue) setTimeout(fin, 20000);
    else h("button", "build-intro-passer", t("build.intro.passer"), ecranIntro).addEventListener("click", fin);
  }

  // F01 : le choix du vaisseau, avant chaque partie (touches 1, 2, 3, ou un clic).
  function montrerChoix(ensuite) {
    etape = "choix";
    ecranChoix.replaceChildren();
    h("p", "build-intro-titre", t("build.choix.titre"), ecranChoix);
    const rangee = h("div", "build-choix-rangee", undefined, ecranChoix);
    Object.keys(VAISSEAUX).forEach((m, i) => {
      const b = h("button", "build-choix-vaisseau" + (m === modele ? " choisi" : ""), undefined, rangee);
      h("span", "build-choix-touche", String(i + 1), b);
      const img = h("img", "build-choix-dessin", undefined, b);
      img.src = dessinVaisseau(m).src;
      img.alt = "";
      img.style.width = (fun("F01") ? VAISSEAUX[m] : VAISSEAUX.chasseur).largeur * 1.4 + "px";      // leurs tailles se comparent
      h("strong", undefined, t("build.vaisseau." + m), b);
      h("span", undefined, t("build.vaisseau." + m + ".texte"), b);
      // Les boucliers du vaisseau, si F03 est là .
      if (fun("F01") && avec("F03")) {
        const n = VAISSEAUX[m].boucliers;
        h("span", "build-choix-boucliers", t2(n > 1 ? "build.vaisseau.boucliers" : "build.vaisseau.bouclier", { n }), b);
      }
      b.addEventListener("click", () => choisir(m));
    });
    ecranChoix.hidden = false;
    choisir = (m) => {
      // F01 en bug bloquant : le jeu plante quand on choisit le troisième vaisseau (le Croiseur).
      if (plante("F01") && m === "croiseur") { choisir = null; planter("F01"); return; }
      modele = m;
      // F01 en bug mineur : une fois sur deux, le vaisseau à l'écran n'est pas celui qu'on a choisi.
      if (mineur("F01", 0.5)) { const autres = Object.keys(VAISSEAUX).filter((x) => x !== m); modele = autres[Math.floor(Math.random() * autres.length)]; }
      ecranChoix.hidden = true; choisir = null; ensuite();
    };
    // Le direct : la streameuse choisit un vaisseau (le Croiseur si F01 plante : c'est lui qui fait planter le jeu).
    if (auto) {
      const ceChoix = choisir, modeles = Object.keys(VAISSEAUX);
      setTimeout(() => { if (choisir === ceChoix) choisir(plante("F01") ? "croiseur" : modeles[Math.floor(Math.random() * modeles.length)]); }, 1500);
    }
  }
  let choisir = null;

  // F03 : les boucliers du vaisseau choisi ; chacun arrête un tir, et le tir suivant est le dernier.
  // Pas fun : leur S ressemble à un 5 (dessinerBouclier).
  function poserBoucliers() {
    boucliers = boucliersMax = boucliersVus = avec("F03") ? leModele().boucliers : 0;
  }

  // F13 : une nouvelle partie (au chargement, par « Rejouer », ou quand on bascule un interrupteur).
  function nouvellePartie() {
    compte.forEach(clearTimeout);
    etape = null;
    finIntro = null;
    choisir = null;
    [ecranIntro, ecranChoix, ecranVictoire, ecranPlante].forEach((v) => (v.hidden = true));
    plantee = null; derniereExplosion = -999; tirs = []; commandesMortes = false; lent = 0;
    fantomes = []; derive = 0; scoreFige = null; scoreDecale = 0; vusMineurs.clear();
    document.getElementById("build-perdu").hidden = true;
    projectiles = [];
    invaderProjectiles = [];
    eclats = [];
    impacts = [];
    gains = [];
    grids = [];
    frames = 0;
    images = 0;
    vague = Number(adresse.get("vague")) || 1; pause = 0; banniere = 0;      // ?vague=3 : pour essayer une vague (?vague=7 : SpaceTron)
    boss = null; annonceBoss = 0; resultatBoss = null;
    bonus = 0;
    poserBoucliers();
    invulnerable = 0;
    score = 0;
    etoiles = avec("F18") ? creerEtoiles() : [];
    randomInterval = Math.floor(Math.random() * 600 + 1000);
    keys.gauche = keys.droite = false;
    enPause = false;
    player = new Player();
    game = { over: false, active: false };
    gameStarted = false;
    const jouer = () => {
      etape = null;
      player = new Player();          // le modèle choisi (F01)
      poserBoucliers();
      game.active = true;
      compteARebours();
    };
    const choix = () => (avec("F01") ? montrerChoix(jouer) : jouer());
    // L'intro (F19) : au début de chaque partie, « Rejouer » compris.
    if (avec("F19")) montrerIntro(choix);
    else choix();
    // On dessine l'écran une fois (le fond, les étoiles) derrière l'intro ou le choix.
    tickImmobile();
    if (!auto) window.focus();
  }

  function tickImmobile() {
    c.fillStyle = ART.fond;
    c.fillRect(0, 0, canvas.width, canvas.height);
    dessinerDecor(false);
    etoiles.forEach((e) => e.draw());
  }

  // --- Le clavier ---
  addEventListener("keydown", (event) => {
    if (auto) return;                    // le direct : personne d'autre ne joue
    // Échap : dans Orbit, on revient au plateau.
    if (event.key === "Escape" && window.parent !== window) {
      window.parent.postMessage({ orbitBuild: "fermer" }, "*");
      return;
    }
    if (["ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
    if (etape === "intro") { if (event.key === " " && !event.repeat && fun("F19") && finIntro) finIntro(); return; }
    if (etape === "choix") {
      const m = Object.keys(VAISSEAUX)[Number(event.key) - 1];
      if (m && choisir) choisir(m);
      return;
    }
    if (!game || game.over || !game.active) return;
    // F22 : P met en pause et reprend (pas pendant le compte à rebours).
    if ((event.key === "p" || event.key === "P") && avec("F22") && gameStarted && !event.repeat) {
      enPause = !enPause;
      keys.gauche = keys.droite = false;
      // F22 en bug bloquant : le jeu plante quand on reprend après une pause.
      if (!enPause && plante("F22")) { planter("F22"); return; }
      if (!enPause && mineur("F22")) derive = 40;
      bruiter("pause");
      if (enPause) dessinerPause();
      return;
    }
    if (enPause || commandesMortes) return;      // F07 en bug bloquant : le vaisseau ne répond plus
    if (event.key === "ArrowLeft") keys.gauche = true;
    else if (event.key === "ArrowRight") keys.droite = true;
    else if (event.key === " ") {
      // Chaque appui tire, y compris les répétitions quand on garde la touche enfoncée :
      // on peut tirer sans arrêt, sans viser, tant que l'équipe n'a pas publié le correctif de FB03 (GDD 0.66).
      // Pas de tir pendant le compte à rebours (retour du 12 déc. 2026).
      // Corrigé, un appui = un tir : on ignore les répétitions de la touche gardée enfoncée.
      if (gameStarted && !(tirRegle && event.repeat)) tirer();
    }
  });
  addEventListener("keyup", (event) => {
    if (event.key === "ArrowLeft") keys.gauche = false;
    else if (event.key === "ArrowRight") keys.droite = false;
  });

  document.getElementById("build-rejouer").addEventListener("click", () => { nouvellePartie(); canvas.focus(); });
  // Le bouton « Rejouer » toujours visible, en haut, dans l'interface d'Orbit (js/build-jouable.js).
  window.addEventListener("message", (e) => { if (e.data && e.data.orbitBuild === "rejouer") nouvellePartie(); });
  canvas.tabIndex = 0;
  canvas.addEventListener("pointerdown", () => window.focus());

  // --- Les interrupteurs : une ligne par nouvelle fonctionnalité du cycle, On ou Off ; puis celles déjà en ligne ---
  // Basculer un interrupteur relance une partie avec la nouvelle version.
  function majControles() {
    const p = document.querySelector(".build-controles");
    if (!p) return;
    p.textContent = t("build.controles") + (tirRegle ? " · " + t("build.controles.missiles") : "") + (avec("F04") ? " · " + t("build.controles.bonus") : "")
      + (avec("F22") ? " · " + t("build.controles.pause") : "");
  }

  function panneau() {
    if (!publiees.length && !finitions.length) return;
    document.body.classList.add("avec-interrupteurs");
    const main = document.querySelector(".build");
    const colonne = h("div", "build-colonne");
    main.insertBefore(colonne, ecran);
    colonne.appendChild(ecran);
    const controles = document.querySelector(".build-controles");
    if (controles) colonne.appendChild(controles);
    const aside = h("aside", "build-interrupteurs");
    main.insertBefore(aside, colonne);
    // Le nom d'une fonctionnalité, et ce qu'il faut en savoir (pas encore dans la build, ou partie avec son Pas fun).
    const nommer = (f, txt) => {
      h("span", "build-interrupteur-id", f, txt);
      h("span", undefined, t("f." + f), txt);
      if (!SAIT.includes(f)) { h("em", "build-interrupteur-note", t("build.interrupteurs.absent"), txt); return; }
      if (crashs.has(f)) h("em", "build-interrupteur-plante", t("build.bloquant"), txt);
      // Retour 140 : un bug mineur n'est nommé que si l'équipe le connaissait.
      else if (mineursPublies.has(f) && mineursNommes.has(f)) h("em", "build-interrupteur-mineur", t("build.mineur"), txt);
      if (pasFun.has(f)) h("em", "build-interrupteur-pasfun", t("build.pasfun"), txt);
    };
    // Une ligne avec son interrupteur : basculer relance une partie avec la nouvelle version.
    const interrupteur = (ul, sait, ecrire, quand) => {
      const li = h("li", undefined, undefined, ul);
      const label = h("label", "build-interrupteur" + (sait ? "" : " absent"), undefined, li);
      const box = h("input", undefined, undefined, label);
      box.type = "checkbox";
      box.checked = sait;
      box.disabled = !sait;
      h("span", "build-interrupteur-curseur", undefined, label);
      ecrire(h("span", "build-interrupteur-texte", undefined, label));
      box.addEventListener("change", () => {
        quand(box.checked);
        box.blur();
        majControles();
        nouvellePartie();
      });
    };
    const basculer = (liste, f) => (oui) => { if (oui) liste.add(f); else liste.delete(f); };
    if (finitions.length) {
      h("p", "build-interrupteurs-titre", t("build.interrupteurs.finitions"), aside);
      const ulF = h("ul", "build-finitions", undefined, aside);
      finitions.forEach((f) => interrupteur(ulF, true, (txt) => { h("span", "build-interrupteur-id", f, txt); h("span", undefined, t("ticket.finition." + f), txt); }, basculer(finies, f)));
    }
    if (neuves.length) h("p", "build-interrupteurs-titre", t("build.interrupteurs.titre"), aside);
    const ul = h("ul", undefined, undefined, aside);
    neuves.forEach((f) => interrupteur(ul, SAIT.includes(f), (txt) => nommer(f, txt), basculer(actives, f)));
    const anciennes = publiees.filter((f) => !neuves.includes(f));
    if (!anciennes.length) return;
    h("p", "build-interrupteurs-titre en-ligne", t("build.interrupteurs.enLigne"), aside);
    const ul2 = h("ul", "build-en-ligne", undefined, aside);
    anciennes.forEach((f) => nommer(f, h("li", "build-interrupteur-texte", undefined, ul2)));
  }

  if (auto) document.body.classList.add("build-auto");
  else panneau();
  majControles();
  nouvellePartie();
  requestAnimationFrame(boucle);

  // Le direct : une partie finie (perdue, gagnée, ou plantée) repart 4 secondes plus tard, comme quand on clique « Rejouer ».
  if (auto) {
    let finie = 0;
    setInterval(() => {
      const fin = !ecranPlante.hidden || !document.getElementById("build-perdu").hidden
        || (!ecranVictoire.hidden && !ecranVictoire.classList.contains("etape"));
      finie = fin ? finie + 1 : 0;
      // Le banc d'essai des bugs mineurs (tests/banc-mineurs.html, ?mesure=mineurs) : ceux qui se sont montrés pendant
      // les deux premières minutes de jeu (ou jusqu'à la fin de la partie).
      if (banc && adresse.get("mesure") === "mineurs") {
        if (fin || images >= 60 * 120) {
          window.parent.postMessage({ orbitMineurs: { vus: [...vusMineurs], secondes: Math.round(images / 60) } }, "*");
          finie = 0; nouvellePartie();
        }
        return;
      }
      // Le banc d'essai du boss (tests/banc-boss.html, ?vague=7&mesure=boss) : l'issue du combat contre SpaceTron.
      // Un combat de plus de 3 minutes s'arrête là (perdu, faute de temps).
      if (banc && adresse.get("mesure") === "boss") {
        if (!resultatBoss && boss && boss.vivant && boss.age > 60 * 180) resultatBoss = { gagne: false, secondes: 180, vieRestante: boss.vie, plafond: true };
        if (resultatBoss) { window.parent.postMessage({ orbitBoss: resultatBoss }, "*"); finie = 0; nouvellePartie(); }
        return;
      }
      // Le banc d'essai : la vague atteinte et la durée, aussitôt (une partie de plus de 15 minutes s'arrête là).
      const longue = banc && game.active && images >= 60 * 60 * 15;
      if (banc && (fin || longue)) {
        window.parent.postMessage({ orbitBanc: { vague, secondes: Math.round(images / 60), plafond: longue, gagne: !ecranVictoire.hidden || document.getElementById("build-perdu").querySelector("p").textContent === t("build.gagne") } }, "*");
        finie = 0; nouvellePartie(); return;
      }
      if (finie >= 8) { finie = 0; nouvellePartie(); }
    }, banc ? 100 : 500);
  }
})();
