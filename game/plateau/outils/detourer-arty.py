# Détoure le portrait d'ARTY généré avec Gemini (retour 147).
# Source : assets/personnages/arty-portrait-source.png (1024 × 1024, fond gris texturé).
# Résultat : assets/personnages/arty-portrait.png (512 × 512, fond transparent), le nom utilisé par le jeu.
# Le fond est rempli depuis les bords : un pixel gris (peu saturé, ni noir ni blanc) relié au bord devient
# transparent. Le contour sombre du robot arrête le remplissage : le blanc des yeux et la moustache restent.
# Lancer depuis la racine du dépôt : python game/plateau/outils/detourer-arty.py
from collections import deque
from PIL import Image

SOURCE = "assets/personnages/arty-portrait-source.png"
SORTIE = "assets/personnages/arty-portrait.png"

im = Image.open(SOURCE).convert("RGBA")
w, h = im.size
px = im.load()


def fond(p):
    r, g, b, _ = p
    return max(r, g, b) - min(r, g, b) < 45 and 70 < max(r, g, b) < 235


vu = [[False] * h for _ in range(w)]
file = deque((x, y) for x in range(w) for y in (0, h - 1)) + deque((x, y) for y in range(h) for x in (0, w - 1))
while file:
    x, y = file.popleft()
    if vu[x][y] or not fond(px[x, y]):
        continue
    vu[x][y] = True
    px[x, y] = (0, 0, 0, 0)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nx, ny = x + dx, y + dy
        if 0 <= nx < w and 0 <= ny < h and not vu[nx][ny]:
            file.append((nx, ny))

im.resize((512, 512), Image.LANCZOS).save(SORTIE)
print("Écrit :", SORTIE)
