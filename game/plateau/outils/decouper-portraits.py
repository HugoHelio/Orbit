# Découpe la planche des quatre portraits retouchés (retour 143, faite par l'utilisateur avec ChatGPT)
# en vera-, nora-, sam- et max-portrait.png : un carré par personnage, posé sur le bas de la planche,
# fond noir rendu transparent (rempli depuis les bords, pour garder le noir des cheveux), 304 × 304.
# Lancer : python game/plateau/outils/decouper-portraits.py
from pathlib import Path
from PIL import Image, ImageDraw

DOSSIER = Path(__file__).resolve().parents[3] / "assets" / "personnages"
PLANCHE = DOSSIER / "Planche de portraits pixel art 16 bits.png"
# Le cadre de chaque personnage sur la planche (gauche, haut, droite, bas), mesuré sur ses pixels non noirs.
CADRES = {"max": (74, 54, 592, 588), "nora": (689, 74, 1163, 588), "sam": (82, 633, 584, 1181), "vera": (691, 645, 1163, 1181)}
TAILLE = 304


def main():
    planche = Image.open(PLANCHE).convert("RGBA")
    for nom, (g, h, d, b) in CADRES.items():
        cote = max(d - g, b - h) + 8
        cx = (g + d) // 2
        carre = planche.crop((cx - cote // 2, b + 1 - cote, cx - cote // 2 + cote, b + 1))
        # le fond noir devient transparent, depuis chaque pixel noir du bord du carré
        w, hh = carre.size
        px = carre.load()
        bords = [(x, 0) for x in range(w)] + [(0, y) for y in range(hh)] + [(w - 1, y) for y in range(hh)]
        for x, y in bords:
            r, v, bl, a = px[x, y]
            if a and r + v + bl <= 30:
                ImageDraw.floodfill(carre, (x, y), (0, 0, 0, 0), thresh=14)
        carre.resize((TAILLE, TAILLE), Image.Resampling.LANCZOS).save(DOSSIER / f"{nom}-portrait.png")
    print("Portraits écrits dans", DOSSIER)


if __name__ == "__main__":
    main()
