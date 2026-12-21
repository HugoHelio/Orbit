// Le mini débrief (GDD 0.99 ; retour 124, GDD 1.5), à la fin de chaque Review : un seul écran, moins d'une minute.
// En haut, l'enjeu du cycle. L'équipe dit quelle étape l'a le plus freinée (avant le code, le code, après le code) ;
// alors seulement, chaque case montre les faits du cycle (⚠ sous tension, ✔ bien tenu) et les heures de l'équipe
// (Moteur.heures, retour 130), le jeu montre la case la plus en tension (Moteur.point, gardé dans le journal) et compare avec l'avis de l'équipe. Des faits, pas de leçon :
// l'animateur la fait sortir. La réponse reste avec la partie (etat.ecran.blocages).

(function () {
  let t, langue;
  let ouvert = null;       // { fond, corps, o, choix, fin }
  const ETAPES = [["specs", "heuresSpecs", "humain"], ["code", "heuresCode", "agent"], ["verif", "heuresVerif", "humain"]];
  const MAX_FAITS = 2;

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
  const nombre = (n) => n.toLocaleString(langue() === "fr" ? "fr-FR" : "en-US");
  // Un texte qui compte : « .un » pour 1.
  const compte = (cle, n, autres) => t2(cle + (n === 1 ? ".un" : ""), Object.assign({ n: nombre(n) }, autres || {}));

  function init(o) {
    t = o.traduire; langue = o.langue;
    window.addEventListener("resize", placer);
  }
  // Sous l'en-tête, jusqu'en bas de la page (comme le débrief).
  function placer() {
    if (ouvert) ouvert.fond.style.top = Math.round(document.querySelector(".barre-haut").getBoundingClientRect().bottom + 8) + "px";
  }

  // o : { etat, suite (le texte du bouton de fin) }. Rend la réponse, ou null si l'écran est fermé sans répondre.
  function demander(o) {
    fermer();
    return new Promise((fin) => {
      const fond = h("div", "debrief-fond", undefined, document.body);
      fond.setAttribute("role", "dialog");
      fond.setAttribute("aria-modal", "true");
      ouvert = { fond, corps: h("div", "debrief-corps", undefined, fond), o, choix: null, fin };
      placer();
      dessiner();
      ouvert.corps.querySelector("h2").focus({ preventScroll: true });
    });
  }
  function fermer(reponse) {
    if (!ouvert) return;
    const { fond, fin } = ouvert;
    ouvert = null;
    fond.remove();
    fin(reponse || null);
  }

  // Les faits d'une case : [genre, texte], genre « alerte » (⚠), « ok » (✔) ou « info » (·). Les alertes d'abord.
  function faits(cle, p) {
    const l = [];
    if (cle === "specs") {
      if (p.pixPerdu) l.push(["alerte", t2("jeu.mini.fait.pixPerdu", { cap: nombre(p.cap), n: nombre(p.pixFaits) })]);
      if (p.questions) l.push(["alerte", compte("jeu.mini.fait.questions", p.questions)]);
      if (p.ficheClaire) l.push(["ok", t("jeu.mini.fait.ficheClaire")]);
      if (p.pixFaits && !p.pixPerdu) l.push(["ok", t("jeu.mini.fait.prompts")]);
      if (!p.pixFaits && !p.pixPerdu) l.push(["info", t("jeu.mini.fait.sansPix")]);
    } else if (cle === "code") {
      if (p.pasFinis) l.push(["alerte", compte("jeu.mini.fait.pasFinis", p.pasFinis)]);
      if (p.pixFaits && p.pixFaits >= p.cap) l.push(["ok", compte("jeu.mini.fait.pixPlein", p.pixFaits)]);
      if (!p.pasFinis && p.codeMain + p.pixFaits) l.push(["ok", t("jeu.mini.fait.toutCode")]);
      if (p.codeMain) l.push(["info", compte("jeu.mini.fait.main", p.codeMain)]);
      if (!p.codeMain && !p.pixFaits) l.push(["info", t("jeu.mini.fait.rienCode")]);
    } else {
      if (p.crashs) l.push(["alerte", compte("jeu.mini.fait.crashs", p.crashs)]);
      if (p.crashsAnciens) l.push(["alerte", compte("jeu.mini.fait.crashsAnciens", p.crashsAnciens)]);
      if (p.surprises) l.push(["alerte", compte("jeu.mini.fait.surprises", p.surprises)]);
      if (p.restesTest) l.push(["alerte", compte("jeu.mini.fait.restesTest", p.restesTest)]);
      if (p.connus) l.push(["alerte", compte("jeu.mini.fait.connus", p.connus)]);
      if (p.trouves) l.push(["ok", compte("jeu.mini.fait.trouves", p.trouves)]);
      if (p.publies && !p.surprises && !p.crashs && !p.connus) l.push(["ok", t("jeu.mini.fait.rienPasse")]);
      if (!p.publies) l.push(["info", t("jeu.mini.fait.rienPublie")]);
    }
    return l.slice(0, MAX_FAITS);
  }

  function texteEnjeu(e) {
    if (!e || !e.cle) return null;
    if (e.cle === "mvp") return t("jeu.mini.enjeu.mvp." + (e.ok ? "oui" : "non"));
    if (e.cle === "demandes") return e.n ? compte("jeu.mini.enjeu.demandes", e.n) : t("jeu.mini.enjeu.demandes.zero");
    if (e.cle === "pix") return t2("jeu.mini.enjeu.pix", { n: nombre(e.n), cap: nombre(e.cap) });
    if (e.cle === "vera") return t2("jeu.mini.enjeu.vera", { n: nombre(e.n), vise: nombre(e.vise) }) + " " + t("jeu.mini.enjeu.vera." + e.resultat + (e.cause ? "." + e.cause : ""));
    if (e.cle === "beta") return compte("jeu.mini.enjeu.beta", e.n);
    return null;
  }

  function dessiner() {
    const { fond, corps, o, choix } = ouvert, { etat } = o;
    const p = Moteur.point(etat, etat.cycle);
    const heures = Moteur.heures(etat, etat.cycle);
    fond.setAttribute("aria-label", t("jeu.mini.question"));
    corps.replaceChildren();
    h("div", "accueil-etiquette", t2("jeu.mini.etiquette", { n: etat.cycle }), corps);
    const enjeu = p && texteEnjeu(p.enjeu);
    if (enjeu) h("p", "mini-enjeu", enjeu, corps);
    h("h2", "accueil-titre titre-police debrief-titre", t("jeu.mini.question"), corps).tabIndex = -1;
    const tuyau = h("div", "debrief-tuyau mini-tuyau" + (choix ? " vu" : ""), undefined, corps);
    ETAPES.forEach(([cle, champ, qui], k) => {
      if (k) h("span", "debrief-fleche", "›", tuyau);
      const coince = choix && p && p.coince === cle;
      const b = h("button", "debrief-etape mini-etape " + qui + (coince ? " coince" : ""), undefined, tuyau);
      b.type = "button";
      b.dataset.reponse = cle;
      b.setAttribute("aria-pressed", String(choix === cle));
      // Une fois les faits montrés, la réponse ne change plus : elle se compare aux faits.
      if (choix) b.setAttribute("aria-disabled", "true");
      if (coince) h("span", "mini-coince", t("jeu.mini.coince"), b);
      h("strong", "", t("jeu.mini." + cle), b);
      h("span", "mini-aide-etape", t("jeu.mini." + cle + ".aide"), b);
      // Les faits attendent la réponse : ils ne la soufflent pas. Leur place est déjà gardée (rien ne saute).
      const ul = h("ul", "mini-faits" + (choix ? " vus" : ""), undefined, b);
      if (choix && p) for (const [genre, texte] of faits(cle, p)) h("li", genre, texte, ul);
      // Les heures de l'équipe dans cette case (et les efforts de PIX, sans ses heures, dans « Le code »).
      const hr = h("span", "mini-heures" + (choix ? " vues" : ""), undefined, b);
      if (choix) {
        h("b", "", t2("jeu.mini.heures", { n: nombre(heures[champ]) }), hr);
        if (cle === "code" && heures.codePix) h("em", "", compte("jeu.mini.heures.pix", heures.codePix), hr);
      }
      b.addEventListener("click", () => {
        if (ouvert.choix) return;
        ouvert.choix = cle;
        dessiner();
        ouvert.corps.querySelector(".mini-verdict").focus({ preventScroll: true });
      });
    });
    const verdict = h("p", "debrief-aide mini-verdict", undefined, corps);
    verdict.tabIndex = -1;
    if (!choix) verdict.textContent = t("jeu.mini.aide");
    else if (!p) verdict.textContent = "";
    else if (p.coince === "rien") verdict.textContent = t("jeu.mini.verdict.rien");
    else if (p.coince === choix) verdict.textContent = t("jeu.mini.verdict.juste");
    else verdict.textContent = t2("jeu.mini.verdict.autre", { choix: t("jeu.mini." + choix), coince: t("jeu.mini." + p.coince) });
    if (choix) verdict.classList.add("vu");
    const pied = h("div", "debrief-pied", undefined, corps);
    const suite = h("button", "couche-bouton bouton-continuer", o.suite(), pied);
    suite.disabled = !choix;
    suite.addEventListener("click", () => fermer(ouvert.choix));
  }

  window.MiniDebrief = { init, demander, fermer, rafraichir: () => { if (ouvert) dessiner(); }, estOuvert: () => !!ouvert };
})();
