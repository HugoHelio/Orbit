// Star Squadron, le moteur des builds jouables de la démo : le jeu tel que l'équipe le publie à chaque fin de cycle.
// Repris du prototype de SpacePlan (SP-C14-Proto-SpacePlan-Playtest, sous licence Helioso) :
// le gameplay est le même ; on a seulement retiré la plateforme SpacePlan autour (menus, résultats du playtest).
// Le fichier d'origine reste dans l'historique git (game/spaceplan-builds/1-mvp/game.js, commit 51b04bc).
//
// Chaque build (son index.html) dit quelles fonctionnalités publiées elle ajoute au MVP :
//   window.BUILD = { f: ["F17", "F18"] }   (sans BUILD, ou f vide : le MVP seul)
// On peut aussi les passer dans l'adresse, pour essayer : index.html?f=F17,F18
//
// --- 1-mvp : le MVP, fin du cycle 1 de la démo ---
// Les 5 Must publiés au cycle 1 (js/script-demo.js du plateau) :
//   F02 Affichage du vaisseau · F07 Contrôles du vaisseau · F09 Grille d'aliens
//   F06 Collision missile / alien ou vaisseau · F13 Game over : on peut perdre
// Ses défauts sont voulus : ce sont ceux que les gamers signalent au Brief du cycle 2 de la démo.
//   FB02 (bug de F06) : la boîte de collision des aliens est plus petite que l'alien : un tir sur son bord le traverse.
//   FB18 (idée F17)  : pas d'explosions. Quand on touche un alien ou qu'on est touché, il disparaît, c'est tout.
//   FB19 (idée F18)  : l'espace est statique, un fond noir sans étoiles.
//   Et d'autres, que la démo ne tire pas encore mais que le joueur sentira :
//   on tire sans arrêt en gardant Espace enfoncé (chaque répétition de la touche tire un missile) ;
//   les missiles des aliens et les nôtres ont la même couleur (FB12, F15) ;
//   la grille ne va pas jusqu'aux bords quand on tue les aliens d'un côté (F11) ;
//   la boîte de collision du vaisseau est trop large (FB01) ;
//   pas de score (F14), pas de victoire (F16), pas de nouvelle vague avant longtemps (F12).
//
// --- 2-update : la première mise à jour, fin du cycle 2 de la démo ---
// Le MVP + les deux fonctionnalités publiées au cycle 2 :
//   F17 Explosions (codée par PIX), publiée avec son Pas fun FN17 (sa carte Fun) : « Les explosions sont trop discrètes » :
//       toutes petites, trop peu de particules, trop lentes.
//   F18 Fond étoilé défilant (codée à la main par le designer) : sans défaut.
// Ce qui ne change pas, comme dans la démo : le bug de F06 reste (son correctif attend le cycle 3) ;
// la grille ne descend pas (F10 n'est pas finie) ; les missiles ont la même couleur (FB12, tirée à la fin du cycle 2) ;
// on tire toujours sans arrêt. Pas de crash quand plusieurs aliens explosent : le bug bloquant de F17 a été corrigé avant la Release.

(function () {
  // --- Les textes : ceux du fichier du scénario (clés « build. »), dans la langue de l'adresse (?lang=en) ---
  const S = window.SCENARIO;
  const langue = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "fr";
  const t = (cle) => (S.textes[langue] || {})[cle] || S.textes.fr[cle] || "";
  document.documentElement.lang = langue;
  document.querySelectorAll("[data-texte]").forEach((e) => (e.textContent = t(e.dataset.texte)));

  // --- Les fonctionnalités publiées en plus du MVP (les interrupteurs) ---
  const dansAdresse = new URLSearchParams(location.search).get("f");
  const publiees = new Set(dansAdresse !== null ? dansAdresse.split(",").filter(Boolean) : ((window.BUILD || {}).f || []));
  const avec = (f) => publiees.has(f);

  // --- Les couleurs du jeu (son dessin, pas l'interface d'Orbit) ---
  const ART = {
    fond: "black",
    vaisseau: "red",
    alien: "rgb(4, 236, 62)",
    etoile: "white",
    missile: "orange"        // le même pour tout le monde : les types de missiles (F15) viendront plus tard
  };

  const canvas = document.getElementById("jeu");
  const c = canvas.getContext("2d");
  canvas.width = 680;
  canvas.height = 600;

  // --- Les objets du jeu ---

  // F02 : le vaisseau, un triangle rouge.
  class Player {
    constructor() {
      this.width = 64;
      this.height = 60;
      this.position = { x: canvas.width / 2, y: canvas.height - 50 };
      this.velocity = { x: 0, y: 0 };
      this.opacity = 1;
    }
    draw() {
      c.save();
      c.globalAlpha = this.opacity;
      c.fillStyle = ART.vaisseau;
      c.beginPath();
      c.moveTo(this.position.x - 32, this.position.y + 30);
      c.lineTo(this.position.x + 32, this.position.y + 30);
      c.lineTo(this.position.x, this.position.y - 30);
      c.closePath();
      c.fill();
      c.restore();
    }
    update() {
      this.draw();
      this.position.x += this.velocity.x;
    }
  }

  // Un missile, du vaisseau ou d'un alien : un rond orange (les mêmes pour les deux camps).
  class Projectile {
    constructor({ position, velocity }) {
      this.position = position;
      this.velocity = velocity;
      this.radius = 5;
    }
    draw() {
      c.beginPath();
      c.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
      c.fillStyle = ART.missile;
      c.fill();
    }
    update() {
      this.draw();
      this.position.x += this.velocity.x;
      this.position.y += this.velocity.y;
    }
  }

  // F09 : un alien, un rond vert.
  class Invader {
    constructor({ position }) {
      this.position = { x: position.x, y: position.y };
      this.radius = 36;
    }
    draw() {
      c.fillStyle = ART.alien;
      c.beginPath();
      c.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
      c.fill();
    }
    update({ velocity }) {
      this.draw();
      this.position.x += velocity.x;
      this.position.y += velocity.y;
    }
    shoot(invaderProjectiles) {
      invaderProjectiles.push(new Projectile({
        position: { x: this.position.x, y: this.position.y + this.radius },
        velocity: { x: 0, y: 3 }
      }));
    }
  }

  // F09 : la grille, 4 aliens sur 2 rangs (8 aliens), qui va et vient de gauche à droite.
  // (11 déc. 2026 : 3 aliens sur un rang ne faisaient pas une grille.)
  // Elle ne descend pas (F10) et garde sa largeur quand des aliens meurent (F11).
  class Grid {
    constructor() {
      this.position = { x: 0, y: 0 };
      this.velocity = { x: 3, y: 0 };
      this.invaders = [];
      const columns = 4, rows = 2;
      this.width = columns * 92;
      for (let x = 0; x < columns; x++) {
        for (let y = 0; y < rows; y++) {
          this.invaders.push(new Invader({ position: { x: x * 92 + 36, y: y * 92 + 46 } }));
        }
      }
    }
    update() {
      this.position.x += this.velocity.x;
      this.position.y += this.velocity.y;
      if (this.position.x + this.width - 20 >= canvas.width || this.position.x <= 2) {
        this.velocity.x = -this.velocity.x;
      }
    }
  }

  // F17 et F18 : une particule (un éclat d'explosion, ou une étoile du fond).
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
      c.globalAlpha = this.opacity;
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
  function creerEtoiles() {
    const etoiles = [];
    for (let i = 0; i < 85; i++) {
      etoiles.push(new Particle({
        position: { x: Math.random() * canvas.width, y: Math.random() * canvas.height },
        velocity: { x: 0, y: 0.3 },
        radius: Math.random() * 2,
        color: ART.etoile
      }));
    }
    return etoiles;
  }

  // F17, avec son Pas fun FN17 (« trop discrètes ») : 4 éclats seulement (14 dans SpacePlan),
  // minuscules, qui s'écartent à peine et s'éteignent lentement : une petite tache qui traîne, sans impact.
  function exploser(objet, couleur) {
    if (!avec("F17")) return;      // dans le MVP : rien ne se passe (FB18)
    for (let i = 0; i < 4; i++) {
      eclats.push(new Particle({
        position: { x: objet.position.x, y: objet.position.y },
        velocity: { x: (Math.random() - 0.5) * 0.5, y: (Math.random() - 0.5) * 0.5 },
        radius: Math.random() * 1.2 + 0.6,
        color: couleur,
        fades: true,
        fondu: 0.006
      }));
    }
  }

  // --- L'état d'une partie ---
  let player, projectiles, invaderProjectiles, grids, frames, randomInterval, game, gameStarted;
  let eclats = [];                                   // F17 : les éclats des explosions
  const etoiles = avec("F18") ? creerEtoiles() : []; // F18 : le fond étoilé (gardé d'une partie à l'autre)
  const keys = { gauche: false, droite: false };

  function retirer(liste, objet) {
    const k = liste.indexOf(objet);
    if (k >= 0) liste.splice(k, 1);
  }

  // F06 (avec son bug) : le missile ne touche l'alien que dans un carré inscrit dans le rond,
  // réduit encore de 2 pixels : un tir sur le bord de l'alien passe au travers (FB02).
  function toucheAlien(p, invader) {
    const demi = Math.sqrt((invader.radius * invader.radius) / 2);
    return p.position.y <= invader.position.y + demi - 2 &&
           p.position.y >= invader.position.y - demi + 2 &&
           p.position.x >= invader.position.x - demi + 2 &&
           p.position.x <= invader.position.x + demi - 2;
  }

  // F06 : un missile alien touche le vaisseau dans tout le rectangle autour du triangle (trop large : FB01).
  function toucheVaisseau(p) {
    return p.position.y + p.radius >= player.position.y - 30 &&
           p.position.x + p.radius >= player.position.x - 32 &&
           p.position.x <= player.position.x + player.width / 2;
  }

  // Un pas de jeu (1/60 de seconde).
  function tick() {
    c.fillStyle = ART.fond;
    c.fillRect(0, 0, canvas.width, canvas.height);

    // F18 : les étoiles défilent.
    etoiles.forEach((e) => {
      if (e.position.y - e.radius >= canvas.height) {
        e.position.x = Math.random() * canvas.width;
        e.position.y = -e.radius;
      }
      e.update();
    });
    // F17 : les éclats des explosions, jusqu'à ce qu'ils s'éteignent.
    eclats = eclats.filter((e) => e.opacity > 0);
    eclats.forEach((e) => e.update());

    player.update();

    // Les missiles des aliens.
    [...invaderProjectiles].forEach((p) => {
      if (p.position.y + p.radius >= canvas.height) retirer(invaderProjectiles, p);
      else p.update();

      if (!game.over && toucheVaisseau(p)) {
        // F13 : le vaisseau disparaît (sans explosion dans le MVP : FB18), puis la défaite.
        retirer(invaderProjectiles, p);
        exploser(player, ART.vaisseau);
        player.opacity = 0;
        game.over = true;
        setTimeout(() => {
          game.active = false;
          document.getElementById("build-perdu").hidden = false;
          document.getElementById("build-rejouer").focus();
        }, 700);
      }
    });

    // Les missiles du vaisseau.
    [...projectiles].forEach((p) => {
      if (p.position.y + p.radius <= 0) retirer(projectiles, p);
      else p.update();
    });

    grids.forEach((grid) => {
      grid.update();
      // Un alien au hasard tire, toutes les 100 images, une fois le compte à rebours fini.
      if (frames % 100 === 0 && grid.invaders.length >= 1 && gameStarted) {
        grid.invaders[Math.floor(Math.random() * grid.invaders.length)].shoot(invaderProjectiles);
      }
      [...grid.invaders].forEach((invader) => {
        invader.update({ velocity: grid.velocity });
        const p = projectiles.find((q) => toucheAlien(q, invader));
        if (p) {
          // L'alien disparaît (sans explosion dans le MVP : FB18).
          exploser(invader, ART.alien);
          retirer(grid.invaders, invader);
          retirer(projectiles, p);
        }
      });
    });

    // F07 : les flèches déplacent le vaisseau.
    if (keys.gauche && player.position.x >= 6) player.velocity.x = -7;
    else if (keys.droite && player.position.x + 5 <= canvas.width) player.velocity.x = 7;
    else player.velocity.x = 0;

    // Une grille apparaît au début ; la suivante, seulement près de 3 minutes plus tard (pas encore de vagues : F12).
    if (frames % randomInterval === 0) {
      grids.push(new Grid());
      randomInterval = Math.floor(Math.random() * 600 + 10000);
      frames = 0;
    }
    frames++;
  }

  // Le jeu avance à 60 pas par seconde, quel que soit l'écran (certains affichent 120 images par seconde).
  const PAS = 1000 / 60;
  let avant = performance.now(), reste = 0;
  function boucle(maintenant) {
    reste = Math.min(reste + maintenant - avant, PAS * 4);
    avant = maintenant;
    while (reste >= PAS) {
      if (game.active) tick();
      reste -= PAS;
    }
    requestAnimationFrame(boucle);
  }

  // Le compte à rebours : 3, 2, 1 ; ensuite, les aliens tirent.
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

  // F13 : une nouvelle partie (au chargement, et par « Rejouer »).
  function nouvellePartie() {
    player = new Player();
    projectiles = [];
    invaderProjectiles = [];
    eclats = [];
    grids = [];
    frames = 0;
    randomInterval = Math.floor(Math.random() * 600 + 1000);
    game = { over: false, active: true };
    gameStarted = false;
    keys.gauche = keys.droite = false;
    document.getElementById("build-perdu").hidden = true;
    compteARebours();
    window.focus();
  }

  // --- Le clavier ---
  addEventListener("keydown", (event) => {
    // Échap : dans la démo, on revient au plateau.
    if (event.key === "Escape" && window.parent !== window) {
      window.parent.postMessage({ orbitBuild: "fermer" }, "*");
      return;
    }
    if (["ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
    if (game.over) return;
    if (event.key === "ArrowLeft") keys.gauche = true;
    else if (event.key === "ArrowRight") keys.droite = true;
    else if (event.key === " ") {
      // Chaque appui tire un missile, y compris les répétitions quand on garde la touche enfoncée :
      // on peut tirer sans arrêt, sans viser (pas de cadence de tir dans ce MVP).
      projectiles.push(new Projectile({
        position: { x: player.position.x, y: player.position.y - 37 },
        velocity: { x: 0, y: -4 }
      }));
    }
  });
  addEventListener("keyup", (event) => {
    if (event.key === "ArrowLeft") keys.gauche = false;
    else if (event.key === "ArrowRight") keys.droite = false;
  });

  document.getElementById("build-rejouer").addEventListener("click", () => { nouvellePartie(); canvas.focus(); });
  canvas.tabIndex = 0;
  canvas.addEventListener("pointerdown", () => window.focus());

  nouvellePartie();
  requestAnimationFrame(boucle);
})();
