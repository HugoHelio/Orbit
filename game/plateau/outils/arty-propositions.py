# Écrit les dessins d'ARTY (GDD 0.95, retour 109) : trois propositions, en premier jet (arty/jet) et retouchées par Sam
# (arty/retouche), à partir des dessins actuels, recolorés.
#   a : « Sobre », du métal mat, des couleurs éteintes ;
#   b : « Néon », flashy, en dégradé ;
#   c : « Arcade », des couleurs franches ; son premier jet est RATÉ (l'IA a « halluciné » : une aile en trop, deux nez,
#       une coque qui glisse, un alien de travers). Retouché par Sam, il retrouve la bonne forme.
# Le premier jet de l'Éclaireur gagne un petit cockpit gris.
# À relancer après un changement : python game/plateau/outils/arty-propositions.py [dossier de sortie]
# (sans dossier : écrit dans game/spaceplan-builds/assets/img/arty). Les sources sont lues dans le dépôt (git), pour
# que le script donne toujours le même résultat.
import colorsys, io, subprocess, sys
from pathlib import Path
from PIL import Image

RACINE = Path(__file__).resolve().parents[3]
SOURCE_GIT = "ed8f26e"   # les dessins d'avant la 0.95, qui servent de modèles
ARTY = "game/spaceplan-builds/assets/img/arty"
SORTIE = Path(sys.argv[1]) if len(sys.argv) > 1 else RACINE / ARTY

# Pour chaque dessin : le fichier modèle (son corps a une seule teinte, loin des flammes et des cockpits) et sa teinte.
VAISSEAUX = {"eclaireur": ("b", 330), "chasseur": ("b", 260), "croiseur": ("c", 80)}
ALIENS = {0: 90, 1: 90, 2: 90}   # modèle : alien-a-<type>-0, vert

# Les palettes : par dessin, une teinte (ou deux, en dégradé du haut vers le bas), et des facteurs de saturation et de valeur.
PALETTES = {
    "a": dict(ks=0.38, kv=0.78, eclaireur=210, chasseur=355, croiseur=55, aliens=[85, 20, 250]),
    "b": dict(ks=1.7, kv=1.2, eclaireur=(315, 190), chasseur=(55, -30), croiseur=(180, 280),
              aliens=[(100, 55), (310, 390), (180, 235)]),
    "c": dict(ks=1.15, kv=1.08, eclaireur=45, chasseur=135, croiseur=5, aliens=[0, 215, 50]),
}


def lire(chemin):
    octets = subprocess.run(["git", "show", f"{SOURCE_GIT}:{ARTY}/{chemin}"], cwd=RACINE, capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(octets)).convert("RGBA")


def ecart(h1, h2):
    d = abs(h1 - h2) % 360
    return min(d, 360 - d)


def recolorer(img, teinte_source, cible, ks, kv):
    img = img.copy()
    p = img.load()
    haut = max(1, img.height - 1)
    for y in range(img.height):
        if isinstance(cible, tuple):
            h_cible = (cible[0] + (cible[1] - cible[0]) * y / haut) % 360
        else:
            h_cible = cible
        for x in range(img.width):
            r, g, b, a = p[x, y]
            if a == 0:
                continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if s < 0.15 or ecart(h * 360, teinte_source) > 25:
                continue
            s2, v2 = min(1, s * ks), min(1, v * kv)
            if ks > 1 and ecart(h_cible, 240) < 35:   # un bleu saturé paraît sombre : on l'éclaircit (palette néon)
                s2, v2 = s2 * 0.8, max(v2, 0.97)
            r2, g2, b2 = colorsys.hsv_to_rgb(h_cible / 360, s2, v2)
            p[x, y] = (round(r2 * 255), round(g2 * 255), round(b2 * 255), a)
    return img


def cockpit(img, case=12):
    """Le premier jet de l'Éclaireur : quelques cases grises au milieu de la coque (retour 109)."""
    img = img.copy()
    p = img.load()
    gris, reflet = (74, 85, 104, 255), (118, 130, 150, 255)
    milieu = img.width // 2
    for cy in range(8, 14):
        for cx in ((-1, 0) if cy < 10 else (-2, -1, 0, 1)):
            for y in range(cy * case, (cy + 1) * case):
                for x in range(milieu + cx * case, milieu + (cx + 1) * case):
                    if p[x, y][3] > 0:
                        p[x, y] = reflet if (cy in (8, 9) and cx == -1) else gris
    return img


def coller(img, boite, dx, dy):
    """Copie une partie du dessin et la recolle décalée (par-dessus, transparence comprise)."""
    morceau = img.crop(boite)
    img.alpha_composite(morceau, (boite[0] + dx, boite[1] + dy))


def glisser(img, x0, dy):
    """La partie droite du dessin glisse vers le bas (le dessin devient de travers)."""
    w, h = img.size
    droite = img.crop((x0, 0, w, h))
    img.paste((0, 0, 0, 0), (x0, 0, w, h))
    img.alpha_composite(droite, (x0, dy))


def rate(nom, img):
    """Le premier jet raté de la palette c : une erreur que l'œil attentif voit, sans être grotesque."""
    img = img.copy()
    w, h = img.size
    if nom == "eclaireur":       # une aile en trop, à gauche seulement
        coller(img, (0, int(h * 0.66), int(w * 0.36), h), 0, -int(h * 0.30))
    elif nom == "chasseur":      # deux nez
        coller(img, (int(w * 0.36), 0, int(w * 0.64), int(h * 0.38)), int(w * 0.17), int(h * 0.05))
    elif nom == "croiseur":      # la coque glisse : le côté droit décroche
        glisser(img, int(w * 0.55), int(h * 0.10))
    elif nom == 0:               # l'alien classique, de travers
        glisser(img, int(w * 0.5), int(h * 0.14))
    elif nom == 1:               # l'Impérial perd une aile
        img.paste((0, 0, 0, 0), (int(w * 0.80), 0, w, h))
    elif nom == 2:               # le Golgoth a trois pattes
        coller(img, (0, int(h * 0.62), int(w * 0.30), h), int(w * 0.36), 0)
    return img


def main():
    for etape in ("jet", "retouche"):
        (SORTIE / etape).mkdir(parents=True, exist_ok=True)
        for p, pal in PALETTES.items():
            for nom, (modele, teinte) in VAISSEAUX.items():
                img = recolorer(lire(f"{etape}/vaisseau-{modele}-{nom}.png"), teinte, pal[nom], pal["ks"], pal["kv"])
                if etape == "jet" and nom == "eclaireur":
                    img = cockpit(img)
                if etape == "jet" and p == "c":
                    img = rate(nom, img)
                img.save(SORTIE / etape / f"vaisseau-{p}-{nom}.png")
            for typ, teinte in ALIENS.items():
                modele = lire(f"{etape}/alien-a-{typ}-0.png")
                for coul, cible in enumerate(pal["aliens"]):
                    img = recolorer(modele, teinte, cible, pal["ks"], pal["kv"])
                    if etape == "jet" and p == "c":
                        img = rate(typ, img)
                    img.save(SORTIE / etape / f"alien-{p}-{typ}-{coul}.png")
    print("Dessins écrits dans", SORTIE)


if __name__ == "__main__":
    main()
