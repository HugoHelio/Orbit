// La fiche de specs (GDD 1.0), au Planning : l'équipe choisit une version par ligne, puis donne la fiche à PIX (ou à ARTY).
// PIX pose une question par ligne floue, avec une petite scène (js/scenes-choix.js), et l'équipe corrige la ligne.
// Retour 123 : comme une discussion avec un agent IA. À gauche, le fil avec PIX (ses bulles à gauche, celles de l'équipe
// à droite, et la barre d'envoi dessous : le prompt de l'équipe, avec la fiche jointe) ; à droite, la fiche, comme un document
// ouvert à côté du chat.
// Rien n'est dépensé ici : la fiche rend les lignes corrigées, et le moteur fait payer l'heure (ACTIONS.prompt).
// Ses lignes sont dans le scénario (SCENARIO.fiches), ses textes sous les clés « jeu.fiche. ».

(function () {
  let S, t;

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    // Pas de guillemet ni de point d'interrogation seul en début de ligne.
    if (texte !== undefined) e.textContent = texte.replace(/ ([»?!:;])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
    if (parent) parent.appendChild(e);
    return e;
  }
  const t2 = (cle, valeurs) => Object.entries(valeurs).reduce((s, [k, v]) => s.split("{" + k + "}").join(v), t(cle));

  function init(o) {
    S = o.scenario; t = o.traduire;
    ScenesChoix.init({ traduire: t });
  }

  // La fiche d'ARTY (GDD 1.4) est la même ; « agent » dit qui la lit, et quelques phrases changent (« .arty »).
  // o : { f (la clé dans SCENARIO.fiches), role, nom (celui qui écrit), heures, pourquoi (la phrase de K6, une fois) }. Rend { floues: [les lignes corrigées] }, ou null (« Fermer pour l'instant », retour 122).
  function ouvrir(o) {
    const F = S.fiches[o.f], cle = "jeu.fiche." + o.f + ".";
    const nomDe = (i) => t("jeu.fiche.nom." + F.specs[i].nom);
    const agent = F.agent || "pix", dit = (c) => t("jeu.fiche." + c + (F.agent ? "." + F.agent : ""));
    const choix = F.specs.map(() => null), floues = [];
    let etape = "remplir", ligne = 0;       // remplir, question (sur « ligne »), fin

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
    const titreFiche = t2("jeu.fiche.titre", { f: t(cle + "titre") });
    h("div", "aig-titre", titreFiche, titres);
    h("div", "fiche-qui", t2("jeu.fiche.qui", { nom: o.nom }), titres);
    panneau.setAttribute("aria-label", entete.textContent);
    const fermerB = h("button", "couche-bouton secondaire fiche-fermer", t("jeu.fiche.fermer"), entete);
    fermerB.addEventListener("click", () => fermer(null));
    const zone = h("div", "fiche-zone", undefined, panneau);

    // À gauche, le chat avec l'agent.
    const chat = h("div", "fiche-chat", undefined, zone);
    const chatTete = h("div", "fiche-chat-tete", undefined, chat), tete = h("img", "pixel", undefined, chatTete);
    tete.src = "../../assets/personnages/" + agent + "-portrait.png";
    tete.alt = "";
    h("strong", "", t("agent." + agent), chatTete);
    const fil = h("div", "fiche-fil", undefined, chat);
    fil.setAttribute("aria-live", "polite");
    const consigneZone = h("div", "fiche-consigne-zone", undefined, chat);
    const pied = h("div", "fiche-pied", undefined, chat);
    const prompt = h("p", "fiche-prompt", sansGuillemets(t(cle + "prompt")), pied);
    const ligneEnvoi = h("div", "fiche-ligne-envoi", undefined, pied);
    const jointe = h("div", "fiche-jointe", "\u{1F4C4} " + titreFiche, ligneEnvoi);
    const envoi = h("div", "fiche-envoi", undefined, ligneEnvoi);

    // À droite, la fiche : les lignes à choisir.
    const gauche = h("div", "fiche-gauche", undefined, zone);
    const corps = h("div", "", undefined, gauche);

    function sansGuillemets(mots) { return mots.replace(/^\s*[«“]\s*/, "").replace(/\s*[»”]\s*$/, ""); }
    // Une bulle dans le fil. Dans un chat, plus de guillemets autour de ce que dit l'agent.
    function bulle(qui, mots, scene, image, jointeAussi) {
      if (qui === "agent") fil.querySelectorAll(".fiche-bulle .scene-choix").forEach((e) => e.remove());   // seule la dernière scène reste
      const b = h("div", "fiche-bulle " + qui, undefined, fil);
      if (qui === "agent") {
        const img = h("img", "pixel", undefined, b);
        img.src = "../../assets/personnages/" + agent + "-portrait.png";
        img.alt = t("agent." + agent);
      }
      const texte = h("div", "fiche-bulle-texte", sansGuillemets(mots), b);
      if (jointeAussi) h("div", "fiche-jointe", "\u{1F4C4} " + titreFiche, texte);
      if (scene) {
        const s = ScenesChoix.creer(scene, true);
        s.setAttribute("role", "img");
        s.setAttribute("aria-label", image);
        texte.appendChild(s);
      }
    }
    // Une phrase de K6 dans le fil, au milieu, comme une note du système.
    function note(mots) {
      const n = h("div", "fiche-note", undefined, fil), img = h("img", "pixel", undefined, n);
      img.src = "../../assets/personnages/k6-visiere-tete.png";
      img.alt = "K6";
      h("span", "", mots, n);
    }
    // Ce que dit PIX, la scène qui le montre, et la consigne sous le fil.
    function dire(mots, scene, image, consigne, genre) {
      bulle("agent", mots, scene, image);
      consigneZone.replaceChildren();
      if (consigne) h("div", "fiche-consigne" + (genre ? " " + genre : ""), consigne, consigneZone);
    }

    function dessiner() {
      corps.replaceChildren();
      F.specs.forEach((s, i) => {
        const d = h("div", "fiche-spec" + (etape === "question" && ligne === i ? " active" : ""), undefined, corps);
        h("h4", "", nomDe(i), d);
        const v = h("div", "fiche-versions", undefined, d);
        (s.premiere === "claire" ? ["claire", "floue"] : ["floue", "claire"]).forEach((k) => {
          const b = h("button", "fiche-version", t(cle + i + "." + k), v);
          b.dataset.version = i + "." + k;
          b.setAttribute("aria-pressed", String(choix[i] === k));
          b.disabled = etape === "fin" || (etape === "question" && (ligne !== i || choix[i] === k));
          if (s.schemas) { const z = ScenesChoix.creer(s.schemas[k]); z.classList.add("fiche-schema"); b.appendChild(z); }
          b.addEventListener("click", () => {
            choix[i] = k;
            if (etape === "question") {
              bulle("equipe", t2("jeu.fiche.reponse", { nom: nomDe(i), texte: t(cle + i + "." + k) }));
              return suite();
            }
            dessiner();
            corps.querySelector("[data-version='" + i + "." + k + "']").focus({ preventScroll: true });
          });
        });
      });
      donner.disabled = choix.includes(null);
    }

    // PIX relit la fiche : une question sur la première ligne floue, ou « C'est clair ».
    function suite() {
      ligne = choix.indexOf("floue");
      envoi.replaceChildren();
      fermerB.remove();
      jointe.classList.add("envoyee");
      if (ligne >= 0) {
        etape = "question";
        if (!floues.includes(ligne)) floues.push(ligne);
        dire(t(cle + ligne + ".question"), F.specs[ligne].scene, t("jeu.fiche.image.question"), t2("jeu.fiche.corrigez", { nom: nomDe(ligne) }));
        dessiner();
        const b = corps.querySelector(".fiche-spec.active button:not(:disabled)");
        if (b) b.focus({ preventScroll: true });
        return;
      }
      etape = "fin";
      dessiner();
      dire(dit("clair"), F.fin, dit("image.fin"), dit(floues.length ? "normal" : "bonus"), floues.length ? "" : "bonus");
      Sons.jouer(floues.length ? "carte" : "nouveau");
      const b = h("button", "couche-bouton bouton-continuer", t("pioche.continuer"), envoi);
      b.addEventListener("click", () => fermer({ floues }));
      b.focus({ preventScroll: true });
    }

    let rendre;
    const reponse = new Promise((ok) => (rendre = ok));
    async function fermer(valeur) {
      fond.classList.remove("visible");
      await Anim.pause(250);
      fond.remove();
      rendre(valeur);
    }
    const donner = h("button", "couche-bouton fiche-donner", dit("donner").replace("{h}", o.heures), envoi);
    donner.addEventListener("click", () => {
      bulle("equipe", t(cle + "prompt"), null, null, true);   // le prompt part avec la fiche jointe
      prompt.remove();
      suite();
    });
    // Retour 127 : la fiche est une réaction de l'agent, au moment où l'équipe choisit qui écrit le prompt.
    if (o.pourquoi) note(t("jeu.fiche.pourquoi"));
    dire(t2(F.agent ? "jeu.fiche.attend." + F.agent : "jeu.fiche.attend", { n: F.specs.length }));
    dessiner();
    ajuster();
    requestAnimationFrame(() => fond.classList.add("visible"));
    return reponse;

    // Tout doit tenir sans barre de défilement : la fiche garde la même hauteur du début à la fin.
    function ajuster() {
      const place = fond.clientHeight - 84;
      if (panneau.offsetHeight > place) panneau.style.zoom = Math.max(0.6, place / panneau.offsetHeight);
    }
  }

  window.FicheSpecs = { init, ouvrir };
})();
