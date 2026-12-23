// L'avis des joueurs pendant la bêta publique (GDD 1.19) : un petit formulaire (une note, un message, un e-mail
// facultatif), envoyé par Formspree, le même service que le formulaire de contact de helioso.com : le message arrive
// à contact@helioso.com. Ouvert depuis la carte de fin du chapitre gratuit et depuis la page de fin de partie.
// Rien n'est gardé dans le jeu. Hors ligne, l'envoi échoue et le message d'erreur donne l'adresse e-mail.

(function () {
  const ADRESSE = "https://formspree.io/f/mpwyqblq";
  let t, langue, contexte;
  let ouvert = null;       // { fond }

  function h(tag, classe, texte, parent) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    if (parent) parent.appendChild(e);
    return e;
  }

  // o : { traduire, langue (fonction), contexte (fonction : { cycle, score } de la partie en cours) }.
  function init(o) { t = o.traduire; langue = o.langue; contexte = o.contexte || (() => ({})); }

  function fermer() {
    if (!ouvert) return;
    ouvert.fond.remove();
    document.removeEventListener("keydown", ouvert.echap);
    ouvert = null;
  }

  function ouvrir() {
    fermer();
    const fond = h("div", "avis-fond", undefined, document.body);
    fond.addEventListener("click", (e) => { if (e.target === fond) fermer(); });
    const boite = h("form", "avis-boite", undefined, fond);
    boite.setAttribute("role", "dialog");
    boite.setAttribute("aria-modal", "true");
    h("div", "accueil-etiquette", t("beta.avis.etiquette"), boite);
    const titre = h("h2", "avis-titre", t("beta.avis.titre"), boite);
    titre.id = "avis-titre";
    boite.setAttribute("aria-labelledby", "avis-titre");
    h("p", "avis-intro", t("beta.avis.intro"), boite);

    // La note, de 1 à 5 : facultative.
    let note = 0;
    const ligneNote = h("div", "avis-note", undefined, boite);
    h("span", "avis-libelle", t("beta.avis.note"), ligneNote);
    const etoiles = [1, 2, 3, 4, 5].map((n) => {
      const b = h("button", "avis-etoile", "★", ligneNote);
      b.type = "button";
      b.setAttribute("aria-label", n + " / 5");
      b.addEventListener("click", () => { note = n; etoiles.forEach((e, i) => e.classList.toggle("allumee", i < n)); });
      return b;
    });

    const libMessage = h("label", "avis-libelle", t("beta.avis.message"), boite);
    const message = h("textarea", "avis-champ", undefined, libMessage);
    message.rows = 5;
    message.required = true;
    const libEmail = h("label", "avis-libelle", t("beta.avis.email"), boite);
    const email = h("input", "avis-champ", undefined, libEmail);
    email.type = "email";
    email.autocomplete = "email";
    h("p", "avis-mention", t("beta.avis.mention"), boite);

    const etat = h("p", "avis-etat", undefined, boite);
    etat.setAttribute("role", "status");
    const pied = h("div", "avis-pied", undefined, boite);
    const annuler = h("button", "couche-bouton depart-retour", t("beta.avis.fermer"), pied);
    annuler.type = "button";
    annuler.addEventListener("click", fermer);
    const envoyer = h("button", "couche-bouton annonce-appel", t("beta.avis.envoyer"), pied);
    envoyer.type = "submit";

    boite.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!message.value.trim()) { message.focus(); return; }
      envoyer.disabled = true;
      etat.textContent = "";
      const c = contexte();
      const donnees = {
        _subject: "Orbit bêta : avis d'un joueur" + (note ? " (" + note + "/5)" : ""),
        note: note ? note + " / 5" : "—",
        message: message.value.trim(),
        langue: langue(),
        cycle: c.cycle ?? "—",
        score: c.score ?? "—",
        page: location.href
      };
      // Formspree refuse tout l'envoi si le champ « email » n'est pas une adresse : on ne l'envoie que s'il est rempli.
      if (email.value.trim()) { donnees.email = email.value.trim(); donnees._replyto = email.value.trim(); }
      try {
        const r = await fetch(ADRESSE, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(donnees)
        });
        if (!r.ok) throw new Error(r.status);
        boite.replaceChildren();
        h("div", "accueil-etiquette", t("beta.avis.etiquette"), boite);
        h("h2", "avis-titre", t("beta.avis.merci"), boite);
        h("p", "avis-intro", t("beta.avis.merci.texte"), boite);
        const fin = h("div", "avis-pied", undefined, boite);
        const ok = h("button", "couche-bouton annonce-appel", t("beta.avis.fermer"), fin);
        ok.type = "button";
        ok.addEventListener("click", fermer);
        ok.focus();
      } catch (err) {
        etat.textContent = t("beta.avis.erreur");
        envoyer.disabled = false;
      }
    });

    const echap = (e) => { if (e.key === "Escape") fermer(); };
    document.addEventListener("keydown", echap);
    ouvert = { fond, echap };
    message.focus();
  }

  window.AvisBeta = { init, ouvrir, fermer, estOuvert: () => !!ouvert };
})();
