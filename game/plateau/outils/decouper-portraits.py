# Découpe la planche des quatre portraits (retours 143 et 144) en vera-, nora-, sam- et max-portrait.png.
# Source : la planche sur fond blanc (Gemini), où le contour sombre de chaque personnage se détache du fond
# (sur la planche à fond noir, les cheveux de Sam se confondaient avec le fond).
# 1. Le fond : le blanc relié au bord du cadre, plus les trous de blanc entre les mèches, sauf dans la zone
#    du visage de chaque personnage (le blanc des yeux, la boucle d'oreille de Vera, les reflets de la peau).
# 2. Le bord : un pixel du contour mêlé de blanc (lissage, JPEG) reçoit une transparence partielle et la couleur
#    du contour voisin, pour ne laisser aucun liseré blanc sur un fond sombre.
# 3. Pas de redimensionnement : chaque portrait garde la résolution de la planche (un carré de 460 pixels).
# Lancer : python game/plateau/outils/decouper-portraits.py
from collections import deque
from pathlib import Path
from PIL import Image

DOSSIER = Path(__file__).resolve().parents[3] / "assets" / "personnages"
PLANCHE = DOSSIER / "Gemini_Generated_Image_65093fa4f44b2321.jpeg"
COTE = 460
# Le cadre de chaque personnage sur la planche (gauche, haut, droite, bas), mesuré sur ses pixels non blancs,
# et la zone de son visage (dans ce cadre) où un blanc enfermé fait partie du dessin.
CADRES = {
    "max": ((55, 41, 488, 481), (0, 0, 433, 440)),
    "nora": ((558, 56, 956, 481), (100, 170, 200, 200)),
    "sam": ((60, 514, 483, 964), (150, 175, 290, 215)),
    "vera": ((563, 522, 955, 964), (100, 150, 330, 410)),
}
SEUIL_BLANC = 215  # un pixel est « blanc » si ses trois composantes dépassent ce seuil (le JPEG bruite le fond)


def lum(c):
    return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]


def decouper(planche, cadre, visage):
    g, h, d, b = cadre
    cx = (g + d) // 2
    x0, y0 = cx - COTE // 2, b + 1 - COTE
    img = planche.crop((x0, y0, x0 + COTE, y0 + COTE))
    px = img.load()
    n = COTE
    blanc = [[min(px[x, y]) > SEUIL_BLANC for x in range(n)] for y in range(n)]
    fond = [[False] * n for _ in range(n)]
    vu = [[False] * n for _ in range(n)]
    # chaque région blanche : fond si elle touche le bord, ou si elle est hors de la zone du visage
    vg, vh, vd, vb = visage[0] + g - x0, visage[1] + h - y0, visage[2] + g - x0, visage[3] + h - y0
    for sy in range(n):
        for sx in range(n):
            if vu[sy][sx] or not blanc[sy][sx]:
                continue
            q, pts, bord = deque([(sx, sy)]), [], False
            vu[sy][sx] = True
            while q:
                x, y = q.popleft()
                pts.append((x, y))
                if x in (0, n - 1) or y in (0, n - 1):
                    bord = True
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    a, c = x + dx, y + dy
                    if 0 <= a < n and 0 <= c < n and not vu[c][a] and blanc[c][a]:
                        vu[c][a] = True
                        q.append((a, c))
            mx = sum(p[0] for p in pts) / len(pts)
            my = sum(p[1] for p in pts) / len(pts)
            if bord or not (vg <= mx <= vd and vh <= my <= vb):
                for x, y in pts:
                    fond[y][x] = True

    out = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    po = out.load()
    for y in range(n):
        for x in range(n):
            if fond[y][x]:
                continue
            c = px[x, y]
            # un pixel au bord du fond (à 2 pixels près) : on le démêle du blanc
            pres = any(fond[y + dy][x + dx] for dx in (-2, -1, 0, 1, 2) for dy in (-2, -1, 0, 1, 2)
                       if 0 <= x + dx < n and 0 <= y + dy < n)
            if not pres:
                po[x, y] = c + (255,)
                continue
            # la couleur pleine voisine : la plus sombre à 3 pixels près, hors du fond (le contour)
            voisins = [px[x + dx, y + dy] for dx in range(-3, 4) for dy in range(-3, 4)
                       if 0 <= x + dx < n and 0 <= y + dy < n and not fond[y + dy][x + dx]]
            f = min(voisins, key=lum)
            if lum(c) <= lum(f) + 2:
                po[x, y] = c + (255,)
                continue
            a = (255 - lum(c)) / max(1.0, 255 - lum(f))
            if a >= 0.92:
                po[x, y] = c + (255,)
            elif a > 0.06:
                po[x, y] = f + (round(a * 255),)
    return out


def main():
    planche = Image.open(PLANCHE).convert("RGB")
    for nom, (cadre, visage) in CADRES.items():
        decouper(planche, cadre, visage).save(DOSSIER / f"{nom}-portrait.png")
    print("Portraits écrits dans", DOSSIER)


if __name__ == "__main__":
    main()
