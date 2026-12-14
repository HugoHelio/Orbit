# Écrit js/formes-vaisseaux.js : la forme des trois vaisseaux retouchés d'ARTY, en cases, pour l'écran-titre (js/decor-table.js).
# À relancer si un dessin de vaisseau change : python game/plateau/outils/formes-vaisseaux.py
from pathlib import Path
from PIL import Image

JEU = Path(__file__).resolve().parents[2]
DESSINS = JEU / "spaceplan-builds/assets/img/arty/retouche"
# La taille d'un « pixel » du dessin, en points de l'image : le Croiseur est dessiné plus fin que les autres.
CASES = {"a-chasseur": 12, "a-croiseur": 9, "a-eclaireur": 12}

blocs = []
for nom, case in CASES.items():
    img = Image.open(DESSINS / f"vaisseau-{nom}.png").convert("RGBA")
    p = img.load()
    lignes = []
    for y in range(0, img.height, case):
        ligne = ""
        for x in range(0, img.width, case):
            points = [p[i, j][3] > 200 for i in range(x + 1, min(x + case, img.width), 2) for j in range(y + 1, min(y + case, img.height), 2)]
            ligne += "#" if points and sum(points) * 2 >= len(points) else "."
        lignes.append(f'    "{ligne}"')
    blocs.append(f'  "{nom}": {{ case: {case}, lignes: [\n' + ",\n".join(lignes) + "\n  ] }")

(JEU / "plateau/js/formes-vaisseaux.js").write_text(
    "// Fichier écrit par outils/formes-vaisseaux.py : la forme de chaque vaisseau, case par case (« case » : sa taille dans l'image).\n"
    "// Sur l'écran-titre, le crayon en suit le bord, puis les pixels la remplissent (js/decor-table.js).\n"
    "window.FORMES_VAISSEAUX = {\n" + ",\n".join(blocs) + "\n};\n", encoding="utf-8", newline="\n")
