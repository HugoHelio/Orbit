# Fabrique js/affiche-images.js : les dessins de l'affiche et du diplôme, écrits dans un fichier JavaScript.
# Pourquoi : quand la page est ouverte depuis le disque (hors ligne), le navigateur refuse d'enregistrer une image
# où l'on a dessiné un fichier PNG ; avec les dessins écrits dans le code, il accepte.
# À relancer quand un dessin du jeu change : python game/plateau/outils/affiche-images.py (il faut Pillow).
import base64, io, json, pathlib
from PIL import Image

ICI = pathlib.Path(__file__).resolve().parent
IMG = ICI / "../../spaceplan-builds/assets/img"
LOGOS = ICI / "../../../assets/logos"

fichiers = {f"spaceships/spaceship00{n}.png": IMG for n in (0, 1, 2)}
for k in range(3):
    fichiers[f"invaders/invaderdesign-SP0{k}-shape0{k}.png"] = IMG
for etape in ("jet", "choix2", "retouche"):
    for p in "abc":
        for m in ("eclaireur", "chasseur", "croiseur"):
            fichiers[f"arty/{etape}/vaisseau-{p}-{m}.png"] = IMG
        for k in range(3):
            fichiers[f"arty/{etape}/alien-{p}-{k}-{k}.png"] = IMG
        fichiers[f"arty/{etape}/decor-{p}.png"] = IMG       # GDD 0.96 : le décor d'ARTY
fichiers["brand/SpaceTron-v3-pink.png"] = IMG
fichiers["star-squadron-fusee.png"] = LOGOS

images = {}
for nom, dossier in fichiers.items():
    im = Image.open(dossier / nom).convert("RGBA")
    im.thumbnail((640, 640))
    sortie = io.BytesIO()
    im.save(sortie, "PNG", optimize=True)
    images[nom] = "data:image/png;base64," + base64.b64encode(sortie.getvalue()).decode()

cible = ICI / "../js/affiche-images.js"
cible.write_text("// Fabriqué par outils/affiche-images.py : ne pas modifier à la main.\nwindow.AFFICHE_IMAGES = "
                 + json.dumps(images, indent=1) + ";\n", encoding="utf8")
print(len(images), "dessins,", cible.stat().st_size // 1024, "Ko")
