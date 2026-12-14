// Le son de la démo : de petits signaux sonores et la voix de K6.
//
// Les signaux sont fabriqués par le navigateur (Web Audio API), en style « chiptune » :
// aucun fichier son, quelques lignes par son, et ça marche hors ligne.
// La voix de K6 est la voix de synthèse du navigateur (Web Speech API), réglée pour sonner un peu « robot » :
// gratuite, sans fichier, et elle suit automatiquement chaque changement de texte.
// Plus tard, quand le récit sera stable, Voix.dire pourra jouer des fichiers audio générés une fois pour toutes.
//
// Tout se tait quand le son est coupé (bouton de l'en-tête) et pendant un retour en arrière (classe « saut »).
// Pour l'essai : index.html?voix=julie (ou hortense, paul…) choisit la voix ; la console liste les voix disponibles.

(function () {
  let actif = true;
  let ctx = null;

  function silence() { return !actif || document.body.classList.contains("saut"); }

  // Le contexte audio naît au premier son (le navigateur n'autorise le son qu'après un clic).
  function contexte() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // Une note : fréquence (Hz), départ et durée (s), forme d'onde, volume.
  function note(c, freq, debut, duree, forme, volume) {
    const o = c.createOscillator(), g = c.createGain();
    const t0 = c.currentTime + debut;
    o.type = forme || "square";
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(volume || 0.05, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + duree + 0.02);
    return o;
  }

  // Un souffle de bruit filtré (la carte qu'on retourne).
  function souffle(c, debut, duree, de, vers, volume) {
    const n = Math.floor(c.sampleRate * duree);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let k = 0; k < n; k++) d[k] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    const t0 = c.currentTime + debut;
    src.buffer = buf;
    f.type = "bandpass";
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(de, t0);
    f.frequency.exponentialRampToValueAtTime(vers, t0 + duree);
    g.gain.setValueAtTime(volume, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t0);
  }

  // Les notes utiles (Hz).
  const N = { C4: 262, E4: 330, G4: 392, A4: 440, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, B5: 988, C6: 1047, E6: 1319 };

  // La palette des sons : toujours les mêmes, pour que l'oreille apprenne vite.
  const SONS = {
    // K6, le maître du jeu : trois bips de robot.
    k6(c) { note(c, N.G4, 0, 0.09, "square", 0.04); note(c, N.C5, 0.1, 0.09, "square", 0.04); note(c, N.G5, 0.2, 0.18, "square", 0.04); },
    // PIX, l'agent qui code : des bips rapides et aigus.
    pix(c) { [N.C6, N.E6, N.C6, N.E6].forEach((f, k) => note(c, f, k * 0.06, 0.05, "square", 0.03)); },
    // SCAN, l'agent qui teste : un balayage de radar.
    scan(c) {
      const o = note(c, 700, 0, 0.45, "sine", 0.06);
      o.frequency.exponentialRampToValueAtTime(1600, c.currentTime + 0.4);
    },
    // Vera, l'éditrice : un accord doux.
    vera(c) { [N.A4, N.C5 * 1.06, N.E5].forEach((f, k) => note(c, f, k * 0.08, 0.5, "triangle", 0.05)); },
    // Un membre de l'équipe sous le projecteur : deux notes douces (n : la hauteur).
    equipe(c, n) { const f = [N.C5, N.E5, N.G5][n || 0]; note(c, f, 0, 0.18, "triangle", 0.06); note(c, f * 1.5, 0.12, 0.3, "triangle", 0.06); },
    // Un nouvel élément du plateau : un carillon qui monte.
    nouveau(c) { note(c, N.E5, 0, 0.25, "triangle", 0.06); note(c, N.B5, 0.12, 0.45, "triangle", 0.06); },
    // Un des six temps éclairé : une note de la gamme, qui monte de temps en temps (n : 0 à 5).
    temps(c, n) { note(c, [N.C5, N.D5, N.E5, N.F5, N.G5, N.A5][n || 0], 0, 0.22, "triangle", 0.06); },
    // Un nouveau cycle : une petite fanfare.
    cycle(c) {
      [N.C5, N.E5, N.G5].forEach((f, k) => note(c, f, k * 0.11, 0.12, "square", 0.035));
      note(c, N.C6, 0.33, 0.6, "square", 0.035);
      note(c, N.G5, 0.33, 0.6, "triangle", 0.04);
    },
    // La soirée du festival (GDD 0.77). Le roulement de tambour, avant d'ouvrir la lettre : des coups de plus en plus forts.
    roulement(c) { for (let k = 0; k < 34; k++) souffle(c, k * 0.048, 0.05, 260, 180, 0.08 + k * 0.009); },
    // La grande fanfare : le jeu est choisi.
    fanfare(c) {
      [[N.G4, 0], [N.C5, 0.15], [N.E5, 0.3], [N.G5, 0.45], [N.E5, 0.68], [N.G5, 0.83]].forEach(([f, d]) => note(c, f, d, 0.16, "square", 0.04));
      [N.C5, N.E5, N.G5, N.C6].forEach((f) => note(c, f, 1.02, 1.3, "square", 0.022));
      [N.C4, N.G4].forEach((f) => note(c, f, 1.02, 1.3, "triangle", 0.06));
    },
    // Le public applaudit : une pluie de petits souffles.
    foule(c) { for (let k = 0; k < 70; k++) souffle(c, Math.random() * 1.8, 0.05, 1200 + Math.random() * 900, 2400, 0.05 * (1 - k / 110)); },
    // L'entrée dans le jeu (GDD 0.79). Une feuille glisse sur la table : un souffle doux et plus long.
    papier(c) { souffle(c, 0, 0.34, 2600, 700, 0.1); },
    // Les trois badges de l'équipe se posent l'un après l'autre (au même rythme que l'animation, jeu.css).
    badges(c) { [N.C5, N.E5, N.G5].forEach((f, k) => { souffle(c, 0.15 + k * 0.22, 0.07, 900, 400, 0.12); note(c, f, 0.17 + k * 0.22, 0.35, "triangle", 0.05); }); },
    // Le décollage : l'équipe entre dans le jeu.
    decollage(c) {
      souffle(c, 0, 0.9, 300, 3200, 0.16);
      const o = note(c, 180, 0, 0.8, "triangle", 0.06);
      o.frequency.exponentialRampToValueAtTime(900, c.currentTime + 0.75);
    },
    // Une carte qu'on retourne : un souffle bref.
    carte(c) { souffle(c, 0, 0.16, 1800, 5000, 0.12); }
  };

  // La durée de chaque son (en secondes), pour que K6 attende la fin du son avant de parler.
  const DUREES = { k6: 0.4, pix: 0.25, scan: 0.45, vera: 0.66, equipe: 0.42, nouveau: 0.57, temps: 0.22, cycle: 0.93, carte: 0.16, papier: 0.34, badges: 1, decollage: 0.9, roulement: 1.7, fanfare: 2.3, foule: 1.9 };
  // La règle : entre la fin d'un signal sonore et le début d'une phrase de K6, toujours un petit silence.
  const ECART = 450;
  let finDuSon = 0;   // l'instant (performance.now) où le dernier son se termine

  const Sons = {
    jouer(nom, n) {
      if (silence() || !SONS[nom]) return;
      const c = contexte();
      if (!c) return;
      SONS[nom](c, n);
      finDuSon = Math.max(finDuSon, performance.now() + 1000 * (DUREES[nom] || 0.5));
    }
  };

  // --- La voix de K6 ----------------------------------------------------------------

  const synth = window.speechSynthesis;
  const choix = (new URLSearchParams(location.search).get("voix") || "").toLowerCase();
  let voixListee = false;

  // La voix de la langue : celle demandée dans l'adresse, sinon une voix installée sur l'ordinateur
  // (elle marche hors ligne), sinon la première de la langue.
  function trouverVoix(langue) {
    const deLaLangue = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith(langue));
    if (deLaLangue.length && !voixListee) {
      voixListee = true;
      console.info("Voix disponibles (index.html?voix=…) : " +
        deLaLangue.map((v) => v.name + (v.localService ? "" : " [en ligne]")).join(" · "));
    }
    // K6 a une voix masculine : on cherche d'abord une voix d'homme installée sur l'ordinateur
    // (Windows : Paul en français, David ou Mark en anglais ; Mac : Thomas, Daniel…).
    const homme = (v) => HOMMES.some((nom) => v.name.toLowerCase().includes(nom));
    return (choix && deLaLangue.find((v) => v.name.toLowerCase().includes(choix)))
      || deLaLangue.find((v) => v.localService && homme(v))
      || deLaLangue.find(homme)
      || deLaLangue.find((v) => v.localService)
      || deLaLangue[0] || null;
  }
  const HOMMES = ["paul", "henri", "thomas", "nicolas", "rémy", "remy", "antoine", "jean", "claude",
                  "david", "mark", "guy", "daniel", "alex", "fred", "andrew", "brian", "ryan"];
  if (synth) { synth.getVoices(); synth.addEventListener && synth.addEventListener("voiceschanged", () => synth.getVoices()); }

  // Le timbre « robot » de K6 : grave et lent, presque monocorde (pitch : 0 à 2, rate : 0,1 à 10).
  // Pour l'essai : index.html?hauteur=0.3&debit=0.9
  const reglage = new URLSearchParams(location.search);
  const HAUTEUR = +(reglage.get("hauteur") || 0.4);
  const DEBIT = +(reglage.get("debit") || 0.95);
  let tour = 0;       // chaque nouvelle phrase (ou coupure) annule la phrase qui attendait encore

  // Les mots que la voix lit de travers (scénario, « prononciation ») sont remplacés par leur orthographe à dire.
  // Seulement pour la voix : le texte affiché ne change pas.
  function prononcer(texte, langue) {
    const liste = (window.SCENARIO && SCENARIO.prononciation && SCENARIO.prononciation[langue]) || [];
    return liste.reduce((s, [mot, dit]) => s.replace(new RegExp("\\b" + mot + "\\b", "gi"), dit), texte);
  }

  const Voix = {
    // Dit un texte ; la promesse se résout quand K6 a fini de parler (ou s'il ne parle pas).
    // Si un signal sonore joue, K6 attend qu'il finisse, puis un petit silence, avant de parler.
    async dire(texte, langue) {
      if (!synth || silence() || !texte) return;
      // Le message d'avant s'arrête (K6 ne parle jamais par-dessus lui-même).
      if (synth.speaking || synth.pending) synth.cancel();
      const monTour = ++tour;
      const attente = finDuSon + ECART - performance.now();
      if (attente > 0) await new Promise((ok) => setTimeout(ok, attente));
      if (monTour !== tour || silence()) return;
      // K6 dit le message phrase par phrase : les navigateurs (Chrome, Edge) coupent parfois une phrase
      // trop longue au bout d'une quinzaine de secondes.
      const phrases = prononcer(texte, langue || "fr").replace(/\(★\)|★/g, "").split(/(?<=[.!?…])\s+/).filter((p) => p.trim());
      const v = trouverVoix(langue || "fr");
      for (const phrase of phrases) {
        if (monTour !== tour || silence()) return;
        await new Promise((ok) => {
          const u = new SpeechSynthesisUtterance(phrase);
          if (v) u.voice = v;
          u.lang = v ? v.lang : (langue === "en" ? "en-US" : "fr-FR");
          // Plus rapide à ×2.
          u.pitch = HAUTEUR;
          u.rate = DEBIT * (Anim.vitesse > 1 ? 1.4 : 1);
          let fini = false;
          const finir = () => { if (!fini) { fini = true; ok(); } };
          u.onend = finir;
          u.onerror = finir;
          // Une sécurité : si le navigateur ne dit jamais « fini », on n'attend pas plus que nécessaire.
          setTimeout(finir, 2000 + phrase.length * 120);
          Voix.enCours = finir;
          synth.speak(u);
        });
      }
    },
    // Coupe la voix (pause, retour en arrière, recommencer, son coupé).
    couper() {
      tour++;
      if (synth) synth.cancel();
      if (Voix.enCours) { Voix.enCours(); Voix.enCours = null; }
    },
    enCours: null
  };

  // Le bouton du son, dans l'en-tête, coupe ou rallume les signaux et la voix ensemble.
  Sons.activer = (oui) => { actif = !!oui; if (!actif) Voix.couper(); };

  window.Sons = Sons;
  window.Voix = Voix;
})();
