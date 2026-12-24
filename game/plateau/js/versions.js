// versions.js — « Mes versions » (GDD 1.22) : l'équipe rejoue à chaque version de sa partie, du MVP à la dernière.
// Une version est une build avec ses réglages (l'adresse de la page, js/jeu.js optionsBuild) : on garde l'adresse à
// chaque Release, avec la partie (etat.ecran.builds, le moteur l'ignore). Une nouvelle partie repart de zéro.
// La liste s'ouvre depuis le dashboard et depuis la page de fin (js/intro.js).

(function () {
  let t, nombre, ouvert = null;     // { fond, echap }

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

  function init(o) { t = o.traduire; nombre = o.nombre; }

  const liste = (etat) => etat.ecran.builds || [];

  // v : { cycle, page, n (fonctionnalités en ligne), plante }. Une Release qui ne change rien au jeu n'ajoute rien.
  function garder(etat, v) {
    const builds = etat.ecran.builds || (etat.ecran.builds = []);
    const sansNeuf = (page) => page.replace(/&neuf=[^&]*/, "");
    const derniere = builds[builds.length - 1];
    if (derniere && sansNeuf(derniere.page) === sansNeuf(v.page)) return;
    builds.push(v);
  }

  // La première version jouable de la partie, si les 5 Must marchent : le MVP. Ensuite, l'Alpha (cycle 4), la Beta (cycle 5).
  function nom(etat, v) {
    const premierMvp = etat.historique.find((x) => x.mvp);
    const mvp = premierMvp ? premierMvp.cycle === v.cycle : !v.plante && liste(etat)[0] === v;
    return t("versions.nom." + (mvp ? "mvp" : v.cycle >= 4 ? v.cycle : "maj"));
  }

  function fermer() {
    if (!ouvert) return;
    document.removeEventListener("keydown", ouvert.echap);
    ouvert.fond.remove();
    ouvert = null;
  }

  function ouvrir(etat) {
    fermer();
    const fond = h("div", "avis-fond versions-fond", undefined, document.body);
    fond.addEventListener("click", (e) => { if (e.target === fond) fermer(); });
    const boite = h("div", "avis-boite", undefined, fond);
    boite.setAttribute("role", "dialog");
    boite.setAttribute("aria-modal", "true");
    boite.setAttribute("aria-labelledby", "versions-titre");
    h("h2", "avis-titre", t("versions.titre"), boite).id = "versions-titre";
    h("p", "avis-intro", t("versions.intro"), boite);
    const ol = h("ol", "versions-liste", undefined, boite);
    liste(etat).forEach((v) => {
      const li = h("li", "", undefined, ol);
      const cycle = t2("versions.cycle", { n: v.cycle }), titre = cycle + " · " + nom(etat, v);
      const texte = h("div", "", undefined, li);
      h("strong", "", titre, texte);
      if (v.plante) h("span", "versions-plante", t("versions.plante"), texte);
      const bilan = etat.historique.find((x) => x.cycle === v.cycle);
      const gamers = bilan ? bilan.gamers : etat.gamers;
      h("span", "versions-detail", t2("versions.detail", { n: v.n, gamers: nombre(gamers) }), texte);
      const b = h("button", "couche-bouton", "▶ " + t("versions.jouer"), li);
      b.setAttribute("aria-label", t2("versions.jouer.aide", { x: titre }));
      b.addEventListener("click", () => BuildJouable.jouer({
        page: v.page, titre, retour: "versions.retour"
      }).then(() => b.focus()));
    });
    const pied = h("div", "avis-pied", undefined, boite);
    const ok = h("button", "couche-bouton depart-retour", t("versions.fermer"), pied);
    ok.addEventListener("click", fermer);
    const echap = (e) => { if (e.key === "Escape" && !BuildJouable.estOuvert()) fermer(); };
    document.addEventListener("keydown", echap);
    ouvert = { fond, echap };
    ok.focus();
  }

  window.Versions = { init, liste, garder, ouvrir, fermer };
})();
