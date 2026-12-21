// Les deux canons du bonus (F04, retour 126) : touché, l'alien doré arme le vaisseau de deux canons, au bout des ailes,
// pendant 8 secondes. Un petit canon en pixel art : un fût de métal, une bague dorée (la couleur du bonus), une bouche
// qui brille. Ils sortent de la coque en glissant, crachent un éclair à chaque tir, et clignotent quand le bonus se termine.
// Le même dessin sur tous les vaisseaux (le triangle du MVP comme les dessins d'ARTY) : c'est toujours un renfort,
// jamais un dessin provisoire. Utilisé par star-squadron.js et par la page d'essai (essai-canons.html).

(function () {
  // Une lettre par pixel, de la bouche (en haut) au pied ; « . » : transparent.
  const DESSIN = [
    ".OEO.",
    ".OLO.",
    ".OMO.",
    ".OMO.",
    ".OLO.",
    "OGHGO",
    "OGGGO",
    "OLMDO",
    "OLMDO",
    "OLMDO",
    "ODDDO",
    ".OOO."
  ];
  const COULEURS = { O: "#141824", L: "#eef3fa", M: "#9fb0c6", D: "#56637a", G: "#ffc21a", H: "#fff3c4", E: "#fff8d6" };
  const LARGE = DESSIN[0].length, HAUT = DESSIN.length;

  // La taille d'un pixel du canon, d'après la largeur du vaisseau.
  const pixel = (largeur) => Math.max(2, Math.round(largeur / 20));

  // o : { x (le milieu du canon), haut (le haut du canon), px, t (le compteur d'images), age (images depuis le début
  // du bonus), reste (la part du bonus qui reste, de 1 à 0), eclair (images qui restent à l'éclair du tir) }.
  function dessiner(c, o) {
    const { px } = o;
    // Les deux dernières secondes, ils clignotent : le bonus va finir.
    if (o.reste < 0.25 && Math.floor(o.t / 6) % 2) return;
    const sortie = Math.min(1, (o.age || 0) / 12);                  // ils sortent de la coque en glissant
    const x0 = Math.round(o.x - (LARGE * px) / 2), y0 = Math.round(o.haut + (1 - sortie) * px * 5);
    c.save();
    c.globalAlpha *= 0.4 + 0.6 * sortie;
    // Un halo doré autour de la bouche, qui respire.
    const bx = x0 + (LARGE * px) / 2, by = y0 + px / 2, r = px * (2.6 + 0.6 * Math.sin(o.t / 5));
    const halo = c.createRadialGradient(bx, by, 0, bx, by, r);
    halo.addColorStop(0, "rgba(255, 214, 90, 0.8)");
    halo.addColorStop(1, "rgba(255, 194, 26, 0)");
    c.fillStyle = halo;
    c.fillRect(bx - r, by - r, r * 2, r * 2);
    // Le canon, pixel par pixel ; la bouche passe du blanc au doré.
    const bouche = Math.floor(o.t / 8) % 2 ? COULEURS.E : COULEURS.G;
    DESSIN.forEach((ligne, j) => {
      for (let i = 0; i < LARGE; i++) {
        const k = ligne[i];
        if (k === ".") continue;
        c.fillStyle = k === "E" ? bouche : COULEURS[k];
        c.fillRect(x0 + i * px, y0 + j * px, px, px);
      }
    });
    // L'éclair du tir : une petite étoile blanche et dorée au-dessus de la bouche.
    if (o.eclair > 0) {
      const e = px * (1 + o.eclair * 0.5);
      c.fillStyle = COULEURS.G;
      c.fillRect(bx - e / 2, by - px - e * 1.6, e, e * 1.6);
      c.fillRect(bx - e, by - px - e, e * 2, e * 0.6);
      c.fillStyle = "#ffffff";
      c.fillRect(bx - e / 4, by - px - e * 1.2, e / 2, e);
    }
    c.restore();
  }

  // Le haut des canons : leur pied au-dessus du bas de la coque, sur les ailes, loin du feu des réacteurs
  // (retour 127 : ils touchaient les flammes du Croiseur).
  const hautSur = (hautVaisseau, hauteur, px) => hautVaisseau + hauteur - (HAUT + 3) * px;

  window.Canons = { dessiner, pixel, haut: (px) => HAUT * px, hautSur };
})();
