// La fiche de specs (GDD 1.0), au Planning : l'équipe choisit une version par ligne, puis donne la fiche à PIX (ou à ARTY).
// PIX pose une question par ligne floue, avec une petite scène (js/scenes-choix.js), et l'équipe corrige la ligne.
// Retour 150 : une vraie discussion, dans cet ordre.
//   1. Le chat seul, au centre. PIX demande « Que voulez-vous que je code ? » ; le prompt attend en bas, en grand,
//      son intention surlignée, avec un seul bouton : « Envoyer le prompt à PIX ».
//   2. PIX répond « J'ai besoin de plus d'informations » : ses questions glissent à droite (une par ligne, deux boutons
//      à cocher ; la question sans réponse brille). « Envoyer à PIX · 1 h » quand tout est choisi.
//   3. PIX relit ligne par ligne : coche verte « Clair », ou « Pas clair » en rouge (le premier choix barré, l'autre qui
//      brille, « Choisir celle-ci »), puis « Corrigé ». À la fin, ce que PIX va coder, et « Continuer ».
// Rien n'est dépensé ici : la fiche rend les lignes corrigées, et le moteur fait payer l'heure (ACTIONS.prompt).
// Ses lignes sont dans le scénario (SCENARIO.fiches), ses textes sous les clés « jeu.fiche. ».

(function () {
  let S, t;

  const nb = (m) => m.replace(/ ([»?!:;])/g, "\u00a0$1").replace(/« /g, "«\u00a0");   // pas de signe seul en début de ligne
  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = nb(texte);
    if (parent) parent.appendChild(e);
    return e;
  }
  const t2 = (cle, valeurs) => Object.entries(valeurs).reduce((s, [k, v]) => s.split("{" + k + "}").join(v), t(cle));
  // Dans un chat, plus de guillemets autour de ce que dit l'agent.
  const sansGuillemets = (mots) => mots.replace(/^\s*[«“]\s*/, "").replace(/\s*[»”]\s*$/, "");
  const portrait = (nom) => "../../assets/personnages/" + nom + "-portrait.png";

  function init(o) {
    S = o.scenario; t = o.traduire;
    ScenesChoix.init({ traduire: t });
  }

  // La fiche d'ARTY (GDD 1.4) est la même ; « agent » dit qui la lit, et quelques phrases changent (« .arty »).
  // o : { f (la clé dans SCENARIO.fiches), role, nom (celui qui écrit), heures, pourquoi (la phrase de K6, une fois) }.
  // Rend { floues: [les lignes corrigées] }, ou null (« Fermer pour l'instant », retour 122).
  function ouvrir(o) {
    const F = S.fiches[o.f], cle = "jeu.fiche." + o.f + ".";
    const nomDe = (i) => t("jeu.fiche.nom." + F.specs[i].nom);
    const texteDe = (i, k) => t(cle + i + "." + k);
    const agent = F.agent || "pix", Agent = t("agent." + agent);
    const dit = (c) => t("jeu.fiche." + c + (F.agent ? "." + F.agent : ""));
    const choix = F.specs.map(() => null), etat = F.specs.map(() => ""), floues = [];
    let phase = "prompt", ferme = false;   // prompt, remplir, lecture, question, fin

    const couche = document.getElementById("couche-cartes");
    const fond = h("div", "couche-fond aig-fond fiche-fond jeu-fiche-fond fiche-specs-fond");
    fond.style.cursor = "default";
    couche.insertBefore(fond, couche.firstChild);
    const panneau = h("div", "aiguillage jeu-fiche fiche-specs", undefined, fond);
    panneau.setAttribute("role", "dialog");
    const entete = h("div", "aig-entete", undefined, panneau);
    const visage = h("img", "jeu-fiche-visage pixel", undefined, entete);
    visage.src = "../../assets/personnages/" + S.equipe[o.role] + "-portrait.png";
    visage.alt = "";
    const titres = h("div", "fiche-titres", undefined, entete);
    h("div", "aig-titre", t2("jeu.fiche.titre", { f: t(cle + "titre") }), titres);
    h("div", "fiche-qui", t2("jeu.fiche.qui", { nom: o.nom, agent: Agent }), titres);
    panneau.setAttribute("aria-label", entete.textContent);
    const fermerB = h("button", "couche-bouton secondaire fiche-fermer", t("jeu.fiche.fermer"), entete);
    fermerB.addEventListener("click", () => fermer(null));
    const zone = h("div", "fiche-zone", undefined, panneau);

    // À gauche (au centre au début), le chat avec l'agent.
    const chat = h("div", "fiche-chat", undefined, zone);
    const chatTete = h("div", "fiche-chat-tete", undefined, chat), tete = h("img", "pixel", undefined, chatTete);
    tete.src = portrait(agent);
    tete.alt = "";
    h("strong", "", Agent, chatTete);
    const fil = h("div", "fiche-fil", undefined, chat);
    fil.setAttribute("aria-live", "polite");
    const envoi = h("div", "fiche-pied", undefined, chat);

    // À droite, les questions de l'agent : elles glissent quand il les pose.
    const droite = h("div", "fiche-questions", undefined, zone);
    const haut = h("div", "fiche-q-haut", undefined, droite);
    h("h3", "", t2("jeu.fiche.questions", { agent: Agent }), haut);
    const rappel = h("div", "fiche-rappel", t("jeu.fiche.intention") + " ", haut);
    h("b", "", t(cle + "intention"), rappel);
    const blocs = F.specs.map((s, i) => {
      const q = h("div", "fiche-q", undefined, droite);
      const ti = h("div", "fiche-q-titre", undefined, q);
      h("span", "fiche-q-num", String(i + 1), ti);
      const tx = h("div", "", undefined, ti);
      h("div", "fiche-q-tag", nomDe(i), tx);
      h("div", "fiche-q-texte", t(cle + i + ".q"), tx);
      const etiquette = h("span", "fiche-q-etat", undefined, ti);
      const opts = h("div", "fiche-versions", undefined, q);
      const boutons = {};
      (s.premiere === "claire" ? ["claire", "floue"] : ["floue", "claire"]).forEach((k) => {
        const b = h("button", "fiche-version", undefined, opts);
        b.dataset.version = i + "." + k;
        h("span", "fiche-rond", undefined, b);
        const corps = h("span", "fiche-version-corps", undefined, b);
        h("span", "", texteDe(i, k), corps);
        if (s.schemas) { const z = ScenesChoix.creer(s.schemas[k]); z.classList.add("fiche-schema"); corps.appendChild(z); }
        b.addEventListener("click", () => cliquer(i, k));
        boutons[k] = b;
      });
      return { q, etiquette, boutons };
    });

    // Une bulle dans le fil ; seule la dernière scène de l'agent reste.
    function bulle(qui, mots, o2 = {}) {
      const b = h("div", "fiche-bulle " + qui + (o2.classe ? " " + o2.classe : ""), undefined, fil);
      const img = h("img", "pixel", undefined, b);
      img.src = qui === "agent" ? portrait(agent) : "../../assets/personnages/" + S.equipe[o.role] + "-portrait.png";
      img.alt = qui === "agent" ? Agent : o.nom;
      const texte = h("div", "fiche-bulle-texte", undefined, b);
      if (o2.quiDit) h("span", "fiche-qui-dit", o2.quiDit, texte);
      if (o2.remplir) o2.remplir(texte); else texte.append(nb(sansGuillemets(mots)));
      if (o2.scene) {
        fil.querySelectorAll(".fiche-bulle .scene-choix").forEach((e) => e.remove());
        const sc = ScenesChoix.creer(o2.scene, true);
        sc.setAttribute("role", "img");
        sc.setAttribute("aria-label", o2.image || "");
        texte.appendChild(sc);
      }
      return b;
    }
    // L'agent écrit (trois points), puis parle.
    async function agentDit(mots, o2) {
      const e = h("div", "fiche-bulle agent", undefined, fil);
      const img = h("img", "pixel", undefined, e);
      img.src = portrait(agent);
      img.alt = Agent;
      h("div", "fiche-bulle-texte fiche-ecrit", undefined, e).innerHTML = "<i></i><i></i><i></i>";
      await Anim.pause(900);
      e.remove();
      if (!ferme) bulle("agent", mots, o2);
    }
    // Une phrase de K6 dans le fil, au milieu, comme une note du système.
    function note(mots) {
      const n = h("div", "fiche-note", undefined, fil), img = h("img", "pixel", undefined, n);
      img.src = "../../assets/personnages/k6-visiere-tete.png";
      img.alt = "K6";
      h("span", "", mots, n);
    }
    // Le prompt : le contexte, puis l'intention surlignée.
    function prompt(el) {
      el.append(nb(t(cle + "contexte")) + " ");
      h("span", "fiche-intention", t(cle + "intention"), el);
    }

    // 1. Le prompt, en grand, prêt à partir.
    function piedPrompt() {
      envoi.replaceChildren();
      const auteur = h("div", "fiche-auteur", undefined, envoi), img = h("img", "pixel", undefined, auteur);
      img.src = "../../assets/personnages/" + S.equipe[o.role] + "-portrait.png";
      img.alt = "";
      auteur.append(nb(t2("jeu.fiche.promptDe", { nom: o.nom })));
      prompt(h("p", "fiche-prompt", undefined, envoi));
      const l = h("div", "fiche-ligne-envoi", undefined, envoi);
      const b = h("button", "couche-bouton bouton-continuer fiche-donner", t2("jeu.fiche.envoyerPrompt", { agent: Agent }), l);
      b.addEventListener("click", envoyerPrompt);
      b.focus({ preventScroll: true });
    }
    async function envoyerPrompt() {
      envoi.replaceChildren();
      envoi.hidden = true;
      bulle("equipe", "", { classe: "prompt", quiDit: o.nom, remplir: prompt });
      Sons.jouer("carte");
      await Anim.pause(400);
      // Retour 127 : la fiche est une réaction de l'agent ; la première fois, K6 dit pourquoi.
      if (o.pourquoi) note(t("jeu.fiche.pourquoi"));
      await agentDit(t2("jeu.fiche.attend", { n: F.specs.length }));
      if (ferme) return;
      phase = "remplir";
      zone.classList.add("ouverte");
      envoi.hidden = false;
      piedReponses();
      dessiner();
    }

    // 2. Les réponses : un compteur, et le bouton qui les envoie (l'heure de prompt).
    let compte, donner;
    function piedReponses() {
      envoi.replaceChildren();
      const l = h("div", "fiche-ligne-envoi", undefined, envoi);
      compte = h("span", "fiche-compte", undefined, l);
      donner = h("button", "couche-bouton bouton-continuer fiche-donner", dit("donner").replace("{h}", o.heures), l);
      donner.addEventListener("click", relire);
      majCompte();
    }
    function majCompte() {
      const n = choix.filter(Boolean).length;
      compte.textContent = t2("jeu.fiche.reponses", { n, t: choix.length });
      compte.classList.toggle("plein", n === choix.length);
      donner.disabled = n < choix.length;
    }

    function dessiner() {
      const premiere = choix.indexOf(null);
      blocs.forEach((b, i) => {
        const e = etat[i];
        b.q.className = "fiche-q" + (e ? " " + e : "") + (phase === "remplir" && i === premiere ? " attend" : "") + (choix[i] && !e ? " repondue" : "");
        b.etiquette.textContent = e === "ok" ? t(floues.includes(i) ? "jeu.fiche.etat.corrige" : "jeu.fiche.etat.ok")
          : e === "doute" ? t("jeu.fiche.etat.doute") : e === "lue" ? t2("jeu.fiche.etat.lue", { agent: Agent }) : "";
        Object.entries(b.boutons).forEach(([k, el]) => {
          const pris = choix[i] === k, rejetee = e === "doute" && k === "floue", appelle = e === "doute" && k === "claire";
          el.classList.toggle("choisie", pris && e !== "doute");
          el.classList.toggle("valide", pris && e === "ok");
          el.classList.toggle("rejetee", rejetee);
          el.classList.toggle("appelle", appelle);
          el.querySelector(".fiche-rond").textContent = pris && e === "ok" ? "✓" : rejetee ? "✕" : "";
          el.querySelector(".fiche-marque")?.remove();
          const marque = rejetee ? t("jeu.fiche.marque.pasClair") : appelle ? t("jeu.fiche.marque.choisir")
            : pris && e === "ok" ? t(floues.includes(i) ? "jeu.fiche.etat.corrige" : "jeu.fiche.etat.ok") : "";
          if (marque) h("span", "fiche-marque", marque, el);
          el.disabled = phase !== "remplir" && !(phase === "question" && appelle);
          el.setAttribute("aria-pressed", String(pris));
        });
      });
    }

    function cliquer(i, k) {
      if (phase === "remplir") { choix[i] = k; dessiner(); majCompte(); return; }
      if (phase !== "question" || etat[i] !== "doute" || k !== "claire") return;
      choix[i] = "claire";
      etat[i] = "ok";
      phase = "lecture";
      bulle("equipe", texteDe(i, "claire"), { quiDit: nomDe(i) });
      dessiner();
      Sons.jouer("nouveau");
      agentDit(t("jeu.fiche.compris")).then(() => Anim.pause(400)).then(() => lireDepuis(i + 1));
    }

    // 3. L'agent relit les lignes une à une : coche verte, ou il s'arrête et pose sa question.
    async function relire() {
      envoi.replaceChildren();
      envoi.hidden = true;
      fermerB.remove();
      bulle("equipe", "", { quiDit: t("jeu.fiche.reponsesQui"), remplir: (el) => F.specs.forEach((s, i) => {
        if (i) el.append(document.createElement("br"));
        el.append(nb(t2("jeu.fiche.reponse", { nom: nomDe(i), texte: texteDe(i, choix[i]) })));
      }) });
      phase = "lecture";
      dessiner();
      await agentDit(t("jeu.fiche.lit"));
      lireDepuis(0);
    }
    async function lireDepuis(i) {
      for (; i < F.specs.length; i++) {
        if (ferme) return;
        if (etat[i] === "ok") continue;
        etat[i] = "lue";
        dessiner();
        await Anim.pause(700);
        if (choix[i] === "claire") { etat[i] = "ok"; dessiner(); await Anim.pause(250); continue; }
        etat[i] = "doute";
        floues.push(i);
        phase = "question";
        dessiner();
        Sons.jouer("carte");
        await agentDit(texteDe(i, "question"), { scene: F.specs[i].scene, image: t("jeu.fiche.image.question") });
        const b = blocs[i].boutons.claire;
        if (!ferme) b.focus({ preventScroll: true });
        return;
      }
      phase = "fin";
      dessiner();
      await agentDit(dit("clair"), { scene: F.fin, image: dit("image.fin") });
      if (ferme) return;
      Sons.jouer(floues.length ? "carte" : "nouveau");
      envoi.hidden = false;
      envoi.replaceChildren();
      h("div", "fiche-consigne" + (floues.length ? "" : " bonus"), dit(floues.length ? "normal" : "bonus"), envoi);
      const l = h("div", "fiche-ligne-envoi", undefined, envoi);
      const b = h("button", "couche-bouton bouton-continuer", t("pioche.continuer"), l);
      b.addEventListener("click", () => fermer({ floues }));
      b.focus({ preventScroll: true });
    }

    let rendre;
    const reponse = new Promise((ok) => (rendre = ok));
    async function fermer(valeur) {
      ferme = true;
      fond.classList.remove("visible");
      await Anim.pause(250);
      fond.remove();
      rendre(valeur);
    }

    // Le début : l'agent demande ce qu'on veut, et le prompt attend en bas.
    ajuster();
    requestAnimationFrame(() => fond.classList.add("visible"));
    agentDit(t(F.agent ? "jeu.fiche.demande." + F.agent : "jeu.fiche.demande")).then(() => { if (!ferme) piedPrompt(); });
    return reponse;

    // Tout doit tenir sans barre de défilement : la fiche a une hauteur fixe, réduite si l'écran est petit.
    function ajuster() {
      const place = fond.clientHeight - 40, haute = 640;
      if (haute > place) panneau.style.zoom = Math.max(0.6, place / haute);
    }
  }

  window.FicheSpecs = { init, ouvrir };
})();
