# Personnages en pixel art

| Fichier | Personnage | Origine |
|---|---|---|
| `Planche de portraits pixel art 16 bits.png` | Les quatre portraits retouchés sur fond noir (21 déc. 2026, retour 143) | Faite par Hugo avec ChatGPT à partir des portraits de SpacePlan |
| `Gemini_Generated_Image_65093fa4f44b2321.jpeg` | La même planche sur fond blanc (retour 144) : **la source des quatre portraits** | Faite par Hugo avec Gemini ; découpée par `game/plateau/outils/decouper-portraits.py` en `vera-`, `nora-`, `sam-` et `max-portrait.png` (fond transparent, bord démêlé du blanc, 460 × 460, sans redimensionnement) |
| `vera-portrait.png` | Vera, éditrice chez Nebulous Publishing | Portrait « Kira » de SpacePlan (HLC), généré par IA |
| `max-portrait.png` | Max, le programmeur d'Orbital Studio | Portrait « Ben » de SpacePlan, généré par IA |
| `sam-portrait.png` | Sam, le designer d'Orbital Studio (depuis le 5 déc. 2026) | Portrait « Bill » de SpacePlan, généré par IA, retouché : le costume et la cravate remplacés par un t-shirt vert à col rond, puis recadré sur le visage (moins de t-shirt) |
| `nora-portrait.png` | Nora, le chef de projet d'Orbital Studio | Portrait « Jessica » de SpacePlan, généré par IA |
| `reserve-bill-portrait.png` | Source du portrait de Sam (version en costume) | Portrait « Bill » de SpacePlan, généré par IA |
| `reserve-luke-portrait.png` | En réserve (ancien portrait de Sam, jusqu'au 4 déc. 2026) | Portrait « Luke » de SpacePlan, généré par IA |
| `pix.png`, `pix-portrait.png` | PIX, l'agent codeur | Redessiné à partir du robot K6, créé par Hugo pour SpacePlan (droits acquis), grille 19 × 30 |
| `scan.png`, `scan-portrait.png` | SCAN, l'agent testeur | Idem |
| `arty-portrait.png` | ARTY, l'agent artiste (cycle 5, GDD 0.73) : le même robot, rose, avec un béret, des lunettes et une moustache | Généré par l'utilisateur avec Gemini (`arty-portrait-source.png`), détouré par `game/plateau/outils/detourer-arty.py` (512 × 512) |
| `k6-maitre.png`, `k6-portrait.png` | K6, le maître de jeu (le guide d'Helioso Orbit) | Le robot K6, mascotte de SpacePlan, créé par Hugo (droits acquis) ; version « professeur » |
| `k6-visiere.png`, `k6-visiere-tete.png` | **K6, le maître de jeu (choisi le 30 nov. 2026)** : le robot à visière (yeux souriants cyan sur l'écran, oreilles, réacteur bleu), affiché dans la démo | Image fournie par Hugo le 30 nov. 2026, générée par IA ; tête découpée |
| `k6-classique-tete.png` | K6 classique (antenne, sans chapeau), pour comparer (`?k6=classique`) | `K6-robot_normal.png` de SpacePlan |


**À faire avant diffusion :** une passe de retouche des portraits humains, pour qu'ils soient uniques et issus de nos propres générations (voir le backlog du plan de sprints).
