# Écrit les dessins d'ARTY (GDD 0.95, retour 109) : trois propositions, en premier jet (arty/jet) et retouchées par Sam
# (arty/retouche), à partir des dessins actuels, recolorés.
#   a : « Sobre », du métal mat, des couleurs posées (retour 126 : moins terne ; les vaisseaux, plus saturés, se voient) ;
#   b : « Néon », flashy, en dégradé ;
#   c : « Arcade », des couleurs franches ; son premier jet est RATÉ (l'IA a « halluciné » : une aile en trop, deux nez,
#       une coque qui glisse, un alien de travers). Retouché par Sam, il retrouve la bonne forme.
# Le premier jet de l'Éclaireur gagne un petit cockpit gris.
# GDD 0.96 (la direction artistique) : ARTY peint aussi le décor, un fond d'étoiles et de nébuleuse (decor-<p>.png,
# 680 × 600, la taille de la build), en pixel art, qui se raccorde en haut et en bas (F18 le fait défiler). Le premier
# jet est plus simple ; retouché, il gagne des étoiles qui brillent et une petite planète. Le jet raté de c : sa planète
# est coupée en deux, et la moitié a glissé.
# Le deuxième choix (arty/choix2, 20 déc. 2026) : ce qu'ARTY montre en plus quand sa fiche de specs est claire du premier
# coup. Entre le premier jet et la retouche : la bonne forme, un relief léger, un cockpit allumé, de petites flammes
# sans halo ; un décor en aplats plus fins, plus étoilé, sans planète.
# À relancer après un changement : python game/plateau/outils/arty-propositions.py [dossier de sortie]
# (sans dossier : écrit dans game/spaceplan-builds/assets/img/arty). Les sources sont lues dans le dépôt (git), pour
# que le script donne toujours le même résultat.
import colorsys, io, math, random, subprocess, sys
from pathlib import Path
from PIL import Image

RACINE = Path(__file__).resolve().parents[3]
SOURCE_GIT = "ed8f26e"   # les dessins d'avant la 0.95, qui servent de modèles
ARTY = "game/spaceplan-builds/assets/img/arty"
SORTIE = Path(sys.argv[1]) if len(sys.argv) > 1 else RACINE / ARTY

# Pour chaque dessin : le fichier modèle (son corps a une seule teinte, loin des flammes et des cockpits) et sa teinte.
VAISSEAUX = {"eclaireur": ("b", 330), "chasseur": ("b", 260), "croiseur": ("c", 80)}
ALIENS = {0: 90, 1: 90, 2: 90}   # modèle : alien-a-<type>-0, vert

# Les palettes : par dessin, une teinte (ou deux, en dégradé du haut vers le bas), et des facteurs de saturation et de valeur
# (ksv et kvv : ceux des vaisseaux, s'ils diffèrent de ceux des aliens).
PALETTES = {
    "a": dict(ks=0.6, kv=0.95, ksv=0.9, kvv=1.0, eclaireur=210, chasseur=355, croiseur=55, aliens=[85, 20, 250]),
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


def mi_chemin(jet, retouche, flammes=False):
    """Le deuxième choix : la moitié du relief de la retouche, posée sur le premier jet sans erreur."""
    w, h = retouche.size
    fond = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    fond.paste(jet, (0, 0))
    img = fond.copy()
    p, a, b = img.load(), fond.load(), retouche.load()
    for y in range(h):
        for x in range(w):
            (r1, g1, b1, a1), (r2, g2, b2, a2) = a[x, y], b[x, y]
            if a1 == 0 and a2 == 0:
                continue
            tuyere = a1 > 0 and abs(x - w / 2) < w * 0.09 and y > h * 0.75 and r2 > 200 and r2 > b2 + 120   # le feu qui sort de la coque
            if flammes and y > h * 0.75 and (tuyere or a1 == 0 and r2 > 180):
                # Les flammes : deux couleurs, plus courtes, sans halo.
                p[x, y] = ((255, 214, 90, 255) if g2 > 190 else (255, 122, 26, 255)) if a2 > 200 and y < h * 0.95 else (0, 0, 0, 0)
            elif a1 < 128 or a2 < 128:
                p[x, y] = (r1, g1, b1, a1)
            else:
                p[x, y] = melange((r1, g1, b1), (r2, g2, b2), 0.5) + (255,)
    return img


def cockpit_bleu(img, case=12):
    """Le cockpit gris de l'Éclaireur s'allume."""
    img = cockpit(img, case)
    p = img.load()
    for y in range(img.height):
        for x in range(img.width):
            if p[x, y] == (74, 85, 104, 255):
                p[x, y] = (58, 120, 214, 255)
            elif p[x, y] == (118, 130, 150, 255):
                p[x, y] = (150, 196, 255, 255)
    return img


# Le décor : couleur du fond, deux couleurs de nébuleuse, couleur des étoiles, la planète (retouche) et sa teinte.
DECORS = {
# Retour 121 (20 déc. 2026) : les nébuleuses étaient trop colorées, elles chargeaient l'écran. Elles restent, mais
# presque de la couleur du fond : un voile à peine visible, juste plus clair de quelques niveaux.
# Retour 122 : les planètes aussi, sombres et éteintes, pour ne pas gêner la lecture des aliens.
    "a": dict(fond=(14, 18, 28), neb=[(22, 27, 39), (25, 26, 37)], force=1, etoiles=(150, 158, 170), planete=(44, 50, 64)),
    "b": dict(fond=(12, 4, 30), neb=[(25, 9, 44), (13, 15, 44)], force=1, etoiles=(235, 240, 255), planete=(78, 34, 92)),
    "c": dict(fond=(4, 4, 10), neb=[(11, 12, 25), (17, 7, 14)], force=1, etoiles=(255, 255, 255), planete=(64, 46, 30)),
}
DECOR_TAILLE, PIXEL = (680, 600), 4   # dessiné en petit (170 × 150), puis agrandi : des pixels de 4
ETOILE = 2                            # les étoiles, posées après l'agrandissement : des pixels de 2 (3 pour les plus brillantes)


def melange(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def decor(p, etape):
    w, h = DECOR_TAILLE[0] // PIXEL, DECOR_TAILLE[1] // PIXEL
    d, retouche, choix2 = DECORS[p], etape == "retouche", etape == "choix2"
    rng = random.Random("decor-" + p)          # la même nébuleuse au jet et à la retouche
    nuages = [(rng.uniform(0, w), rng.uniform(0, h), rng.uniform(14, 34), rng.uniform(0.5, 1), k % 2) for k in range(9)]
    img = Image.new("RGB", (w, h), d["fond"])
    px = img.load()
    for y in range(h):
        for x in range(w):
            dens = [0.0, 0.0]
            for nx, ny, r, f, k in nuages:
                dy = min(abs(y - ny), h - abs(y - ny))        # raccord en haut et en bas
                dens[k] += f * math.exp(-((x - nx) ** 2 + dy ** 2) / (r * r))
            c = d["fond"]
            for k in (0, 1):
                t = min(1, dens[k]) * d["force"]
                if choix2:
                    t = round(t * 8) / 8 * 0.9                # le deuxième choix : des aplats plus fins
                elif not retouche:
                    t = round(t * 3) / 3 * 0.8                # le premier jet : trois aplats, plus pâles
                c = melange(c, d["neb"][k], t)
            px[x, y] = c
    if retouche or (p == "c" and not choix2):
        planete(img, d, rate=(p == "c" and not retouche))
    img = img.resize(DECOR_TAILLE, Image.NEAREST)
    # Les étoiles : plus nombreuses retouchées, et quelques-unes en croix. Retour 127 : dessinées en grand, avec des
    # pixels de 2 ou 3 (et non de 4, comme la nébuleuse) : à 4, elles étaient trop grosses et gênaient la lecture du jeu.
    W, H = DECOR_TAILLE
    grand = img.load()
    def point(x, y, couleur, e):
        for ex in range(e):
            for ey in range(e):
                grand[(x + ex) % W, (y + ey) % H] = couleur
    for i in range(140 if retouche else 105 if choix2 else 70):
        x, y = rng.randrange(w) * PIXEL, rng.randrange(h) * PIXEL
        eclat = rng.uniform(0.45, 1)
        e = ETOILE + (eclat > 0.85)                          # les plus brillantes, un pixel de plus
        point(x, y, melange(d["fond"], d["etoiles"], eclat), e)
        if retouche and i % 12 == 0:
            for ex, ey in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                point(x + ex * e, y + ey * e, melange(d["fond"], d["etoiles"], 0.5), ETOILE)
    return img


def planete(img, d, rate):
    """Une petite planète éclairée d'un côté, en haut à droite. Ratée : coupée en deux, la moitié a glissé."""
    w, h = img.size
    cx, cy, r = int(w * 0.8), int(h * 0.22), 9
    px = img.load()
    for y in range(cy - r, cy + r + 1):
        for x in range(cx - r, cx + r + 1):
            dx, dy = x - cx, y - cy
            if dx * dx + dy * dy <= r * r:
                lum = 0.55 + 0.45 * max(0, (-dx - dy) / (r * 1.4))
                px[x, y] = melange(d["fond"], d["planete"], lum)
    if rate:
        moitie = img.crop((cx, cy - r, cx + r + 1, cy + r + 1))
        img.paste(d["fond"], (cx, cy - r, cx + r + 1, cy + r + 1))
        img.paste(moitie, (cx + 3, cy - r + 6))


def main():
    for etape in ("jet", "retouche"):
        (SORTIE / etape).mkdir(parents=True, exist_ok=True)
        for p, pal in PALETTES.items():
            for nom, (modele, teinte) in VAISSEAUX.items():
                img = recolorer(lire(f"{etape}/vaisseau-{modele}-{nom}.png"), teinte, pal[nom], pal.get("ksv", pal["ks"]), pal.get("kvv", pal["kv"]))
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
            decor(p, etape).save(SORTIE / etape / f"decor-{p}.png")
    (SORTIE / "choix2").mkdir(parents=True, exist_ok=True)
    for p, pal in PALETTES.items():
        def peindre(etape, fichier, teinte, cible):
            vaisseau = fichier.startswith("vaisseau")
            return recolorer(lire(f"{etape}/{fichier}"), teinte, cible, pal.get("ksv", pal["ks"]) if vaisseau else pal["ks"],
                             pal.get("kvv", pal["kv"]) if vaisseau else pal["kv"])
        for nom, (modele, teinte) in VAISSEAUX.items():
            img = mi_chemin(*(peindre(e, f"vaisseau-{modele}-{nom}.png", teinte, pal[nom]) for e in ("jet", "retouche")), flammes=True)
            (cockpit_bleu(img) if nom == "eclaireur" else img).save(SORTIE / "choix2" / f"vaisseau-{p}-{nom}.png")
        for typ, teinte in ALIENS.items():
            for coul, cible in enumerate(pal["aliens"]):
                img = mi_chemin(*(peindre(e, f"alien-a-{typ}-0.png", teinte, cible) for e in ("jet", "retouche")))
                img.save(SORTIE / "choix2" / f"alien-{p}-{typ}-{coul}.png")
        decor(p, "choix2").save(SORTIE / "choix2" / f"decor-{p}.png")
    print("Dessins écrits dans", SORTIE)


if __name__ == "__main__":
    main()
