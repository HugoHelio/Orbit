"""Simulateur d'Orbit : Studio, version 2.

Des équipes au profil réaliste (elles se trompent, tentent des choses, s'adaptent) jouent des milliers
de parties. Le simulateur mesure les scores, l'impact de la chance et la durée des cycles.
Les cartes sont lues dans docs/jeu/cartes-orbit-studio.md (via generer_kit).

    python prototype-papier/outil/simuler.py            # étude complète
    python prototype-papier/outil/simuler.py --rapide   # moins de parties
"""
import random, statistics as st, sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import generer_kit as K  # noqa: E402

FEATS = [dict(id=f["id"], blocs=f["blocs"], etoiles=f["etoiles"], must=f["prio"] == "Must",
              resp="P" if f["resp"] == "Prog" else "D") for f in K.feats]
FB = [dict(id=f["id"], type=f["type"], cible=f["cible"] if f["cible"].startswith("F") else None, requiert=f["requiert"],
           manque=f["manque"], incontournable=f["incontournable"], des_le_cycle=f["des_le_cycle"], si_pasfun=f["si_pasfun"])
      for f in K.feedbacks if f["type"] != "Surprise"]   # les surprises : REGLES["surprises"], pour pouvoir en changer le nombre
# Ancienne règle (GDD 0.34 et avant) : le paquet PIX, 12 OK, 2 Bug bloquants, 3 Bug mineurs, 3 Pas fun. Depuis la 0.35 : REGLES["paquet_pix"] et REGLES["carte_fun"].
DECK0 = ["none"] * 12 + ["bugB"] * 2 + ["bugM"] * 3 + ["pasfun"] * 3
BUGS = ("bugB", "bugM")
RANG = {"none": 0, "pasfun": 1, "bugM": 2, "bugB": 3}

# ------------------------------------------------------------------ règles
REGLES = dict(
    cycles=5,             # cycles 1 à 5
    humain_max=4, humain_c1=4, pix_cap=5, pix_cap_e2=6,   # GDD 0.98 (étude v42) : 5 efforts pour PIX, 6 après E2 (3 et 4 avant). GDD 0.23 : plus de plafond d'efforts humains (le coût de 2 heures suffit)
    humain_c5=4,
    feedback_prod=True,
    review_par_P=True,    # GDD 0.22 : la code review revient au programmeur (garant du code), pas au responsable
    review_bugs=True,     # GDD 0.31 : la code review ne trouve que les bugs, comme SCAN ; le fun se juge au test de la version
    heures=4,             # GDD 0.23 : 4 heures par joueur et par cycle, toutes égales
    effort_humain=2,      # GDD 0.23 : coder un effort soi-même prend 2 heures (plus de jeton Prod)
    tokens=42,            # GDD 0.98 : 42 tokens IA pour la partie (32 depuis la 0.88, 30 depuis la 0.58, 23 depuis la 0.28, 20 avant)
    pix_e2_permanent=True,  # GDD 0.88 : la mise à jour de PIX (E2, cycle 3) reste aux cycles 4 et 5 (étude v35)
    pix_c1_payant=True,   # GDD 0.28 : les efforts de PIX coûtent 1 token dès le cycle 1 (gratuits avant)
    note_depart=1.5,      # GDD 0.67 : la note des gamers commence à 1,5 (2 depuis la 0.32)
    note_min=1.0, note_max=5.0,
    # GDD 0.93 (étude v38) : la note se compte au quart. Un bug mineur publié coûte malus_mineur (un crash : 0,5) ;
    # au cycle 5 (E4), le double. None = la 0.92 : 0,5 pour tout bug.
    malus_mineur=0.25,
    # GDD 0.93 : le soir du festival, la streameuse joue à tout le jeu en ligne : chaque défaut encore en ligne coûte
    # « defaut » (bug mineur ou Pas fun), un crash « bloquant », après le plafond de 5. None = pas de règle (la 0.92).
    streameuse=dict(bloquant=0.5, defaut=0.25),
    fb_note=True,         # simplification : tout feedback traité rapporte de la note (au lieu d'étoiles)
    fb_requiert=True,     # GDD 0.42 : une carte Feedback ne parle que de ce que les gamers ont joué
    pasfun_moins1=True,   # simplification : un Pas fun publié coûte 1 étoile (au lieu de la moitié)
    file_simple=True,     # simplification : à la release, plus de 4 cartes non triées = −0,5 (sans âge)
    e1_si_gamers=True,    # logique : E1 n'apporte du feedback que si le jeu a des gamers
    idees_gamers=True,    # GDD 0.19 : 12 fonctionnalités au départ, 8 « idées de gamers » révélées par le feedback trié
    # GDD 0.34 : les efforts humains tirent dans le paquet Humain (18 OK, 1 bug bloquant, 1 bug mineur) ;
    # None = l'ancienne règle (GDD 0.33 et avant) : un effort humain n'a jamais de défaut
    paquet_humain=["none"] * 18 + ["bugB", "bugM"],
    # GDD 0.35 : les deux questions du Test, deux sortes de cartes. Sous chaque effort, une carte Qualité (ça marche ?) :
    # le paquet PIX n'a plus de Pas fun. Sous chaque fonctionnalité finie (dès le cycle 2), une carte Fun (c'est fun ?),
    # testée par le designer (test de la version) ou, sinon, par les gamers à la Release. None = l'ancienne règle (0.34).
    paquet_pix=["none"] * 15 + ["bugB"] * 2 + ["bugM"] * 3,
    carte_fun=["fun"] * 16 + ["pasfun"] * 4,
    # GDD 0.37 : un défaut publié se répare par un ticket correctif (1 effort). "bloquant" : seul un bug bloquant
    # (le crash) en crée un tout de suite ; un bug mineur ou un Pas fun attend qu'une carte Feedback le signale.
    # "tous" : la règle 0.36 (tout défaut publié). None : l'ancienne règle, réparé pour 1 heure, sans ticket.
    correctif_auto="bloquant",
    # GDD 0.37 : des cartes Feedback « surprise » (un gamer a trouvé un problème dans la dernière version) :
    # elles visent un défaut publié pas encore signalé, et sinon comptent comme un compliment.
    surprises=3,
    # GDD 0.40 : le cycle 1 a un vrai Test, comme les autres : cartes Qualité (paquets PIX et développeurs) et
    # cartes Fun dès le cycle 1. False = l'ancienne règle (0.39) : au cycle 1, ni carte Qualité ni carte Fun.
    verif_c1=True,
    # GDD 0.40 : un Test allégé au cycle 1. Seuls les efforts de PIX ont une carte Qualité (le paquet Contrôle Qualité
    # développeurs arrive au cycle 2), et chacun a 5 heures au lieu de 4 (le cycle 1 dure 25 minutes) : de quoi
    # vérifier et corriger. Avec 4 heures, les 5 Must (6 efforts) laissent un développeur sans heure pour corriger.
    heures_c1=5,
    paquet_humain_c1=False,
    # GDD 0.53 : au cycle 1, une seule carte Pas fun au plus (un Pas fun de trop retourne sous la pioche,
    # on tire la suivante). None = l'ancienne règle (0.52) : autant de Pas fun que la pioche en donne.
    pasfun_max_c1=1,
    # GDD 0.54 : une idée de l'équipe qui n'arrive qu'au début d'un cycle (F19, l'intro, au cycle 2 : au cycle 1, elle
    # faisait croire qu'elle faisait partie de la boucle de jeu). {} = l'ancienne règle (0.53) : 11 idées au départ.
    arrivees={"F19": 2},
    # GDD 0.56 : 6 cartes Feedback où les gamers demandent les idées de l'équipe (FB32 à FB37) ; une telle carte reste
    # dans la pioche si l'idée est déjà publiée ou pas encore arrivée. False = l'ancienne règle (0.55) : pas de ces cartes.
    fb_demandes=True,
    # GDD 0.66 (étude v24) : les cartes incontournables (FB03, le tir continu ; FB05, les aliens des côtés) sortent avant
    # les autres dès la Review de leur cycle, et au plus tard au début du cycle suivant. False = au hasard (0.65).
    fb_incontournables=True,
    # GDD 1.0 (étude v44) : les fiches de specs. Une par cycle, sur le premier ticket de PIX qui en a une, pour 1 heure ;
    # « fiche_claire » : la chance qu'elle soit claire du premier coup (deux cartes Qualité, on garde la meilleure). Ces
    # tickets n'ont plus de specs détaillées. La fiche de F06 règle d'avance FB01 et FB02. fiches=() : la 0.99.
    fiches=("F13", "F06", "F09", "F03", "F10", "F05", "F04", "F12", "F14", "F17", "F16"), fiche_si={"F16": "F12"}, fiche_claire=0.5, fiche_regle={"F06": ("FB01", "FB02")},
    # GDD 0.59 (étude v20). L'ancienne règle (0.58) : pix_corrige=False, rechute=0.0, un_bug_par_ticket=0.
    pix_corrige=True,     # au Test, PIX peut corriger un bug pour 1 token (au lieu de 1 heure du responsable)
    pix_corrige_fun=False,  # ... et aussi un Pas fun
    # GDD 0.76 (étude v31) : PIX garde un effort de secours par cycle, en plus de sa capacité, et seulement pour un bug de
    # son propre code (il a déjà le prompt). pix_secours=None et pix_son_code=False : la 0.75, sans limite.
    pix_secours=1, pix_son_code=True,
    rechute=0.05,         # chance qu'une correction (PIX ou développeur) laisse un bug mineur
    rechute_des=3,        # à partir de ce cycle
    rechute_cachee=False, # le bug restant se voit tout de suite ; True = il est caché (à revérifier)
    # GDD 0.60 (étude v21) : le designer teste toute la version d'un coup : 1 heure, ou 2 à partir de 10 fonctionnalités
    # (en ligne ou finies). None = l'ancienne règle (0.59) : 1 heure par fonctionnalité.
    test_version=dict(heures=1, longue_des=10, heures_longue=2),
    un_bug_par_ticket=2,  # jusqu'à ce cycle, une fonctionnalité a un seul problème au plus, bug ou Pas fun (0 = pas de limite)
    # GDD 0.63 (étude v22) : des cartes Feedback de plus au début de ces cycles, si le jeu a des gamers. {} = la 0.62.
    feedback_plus={4: 1, 5: 1},
    # GDD 0.63 : l'événement E3 porte sur tout le jeu en ligne. Au Brief du cycle 4, chaque bug en ligne renvoie un
    # ticket correctif ; à la Release, s'il reste un bug en ligne, la note baisse de 0,5 (une seule fois).
    # False = la 0.62 : 0,5 de plus par bug publié au cycle 4 sur un Must.
    demo_vera=True,
    reparer_des=4,        # GDD 0.94 : l'équipe répare d'elle-même un défaut en ligne dès ce cycle (5 avant)
    reparer_connus_des=2, # GDD 1.17 : un défaut connu, publié quand même, se répare dès ce cycle (None : la 1.16)
    fb_si_pasfun=True,
    jeu_court=0.25,       # GDD 1.18 : sans les vagues (F12), démo de Vera et direct trop courts : ce malus, après le plafond (None : la 1.17)    # GDD 1.17 : une carte qui raconte un Pas fun précis ne sort que s'il est en ligne (False : la 1.16)
    # GDD 0.71 (étude v27) : à la Release du cycle 4, les investisseurs veulent ce nombre de fonctionnalités en ligne,
    # sans crash. Raté (ou pas de MVP) : malus ; réussi sans aucun bug : bonus ; avec un bug mineur : rien.
    # None = la 0.63 : s'il reste un bug en ligne, −0,5.
    demo=dict(fonctionnalites=11, bonus=0.5, malus=0.5, mineur=0.25),   # 12 avant la GDD 0.76 (étude v31) ; mineur : GDD 0.93
    # Étude v23 (la Beta) : au dernier cycle, un ticket « Peaufiner » sur une fonctionnalité en ligne : 1 effort de son
    # responsable (jamais PIX), une seule fois par fonctionnalité ; ses problèmes sont réparés et elle gagne des gamers.
    # etoiles : le gain (1 = 25 gamers) ; toujours=False : pas de gain si un problème a été réparé. None = pas de règle.
    # Ce que fait l'équipe au cycle 5 est dans son profil, clé « beta » : ajouter (défaut), peaufiner (gel strict),
    # ecoute (gel, sauf les idées demandées par les gamers) ou melange (les humains peaufinent, PIX ajoute).
    # GDD 0.74 (étude v29) : finitions = les seules fonctionnalités à peaufiner (les idées de l'équipe pour la
    # streameuse) ; toutes publiées, la note monte de « toutes » ; ailleurs, on répare les problèmes connus, sans gain.
    # finitions=None : la 0.64, n'importe quelle fonctionnalité en ligne.
    # GDD 0.93 : chaque finition a sa valeur (etoiles par fonctionnalité) et rapporte « chacune » de note (0.74 : « toutes »).
    peaufiner=dict(etoiles=dict(F07=1, F06=2), toujours=True, finitions=("F07", "F06"), chacune=0.25),
    # GDD 0.73 (étude v28) : ARTY, l'agent artiste, au cycle 5, avec des tokens en plus. Deux visuels (vaisseaux, aliens) :
    # 2 tokens chacun. GDD 0.75 (étude v30) : 1 heure du chef de projet ou du designer pour le prompt ; puis l'équipe garde
    # le premier jet (etoiles), ou le designer le retouche (heures et tokens en plus, etoiles_retouche à la place).
    # Ce que fait l'équipe est dans son profil, clé « arty » : retouche (défaut : dès que le designer a les heures, sans
    # toucher à celle du test de la version), tout (il y laisse aussi cette heure), jet (jamais) ou rien (pas d'ARTY).
    # None = la 0.72 : pas d'ARTY.
    # GDD 0.93 : la retouche ne coûte que 2 heures du designer (plus de token) et rapporte 3 étoiles au lieu de 4.
    # GDD 0.96 (étude v41) : la direction artistique, un seul ticket hors du Backlog pour tout le jeu (vaisseaux, aliens,
    # décor), payé par les tokens de Vera ; retouche en une passe de 2 heures. direction=False : les deux visuels de la 0.95.
    arty=dict(cycle=5, tokens=6, cout=6, prompt=1, etoiles=4, retouche=dict(heures=2, tokens=0), etoiles_retouche=6,
              deuxieme=5,   # GDD 1.4 (étude v48) : fiche claire du premier coup, un deuxième choix gratuit, sans erreur
              rate=True, direction=True),   # GDD 0.95 : une proposition sur trois est ratée ; gardée sans retouche, un défaut en ligne
    sans=(),              # étude v28 : les fonctionnalités à retirer du jeu (F21 : la carte FB17 redevient hors liste)
    # Étude v23 : au festival, la streameuse joue à tout le jeu : chaque fonctionnalité en ligne avec un bug coûte 1 de
    # note, même publiée avant. False = la carte E4 d'origine : seulement les bugs publiés au cycle 5.
    festival_tout=False,
    festival_pasfun=False,   # étude v23 : un Pas fun publié au cycle 5 coûte aussi 1 de note
    bonus_gel=0.0,           # étude v23 : la note gagnée si la Beta ne contient aucune nouveauté
)

# Les 8 idées de gamers : cachées au départ, elles apparaissent quand une carte Feedback qui les cite est triée.
IDEES_GAMERS = {f["id"] for f in K.feats if f.get("idee_gamer")}

# Durées (minutes) d'une action sur papier, pour des débutants : hypothèses à caler pendant la partie test.
DUREES = dict(vera=2, decouverte_c1=8, planif=4, tri=0.7, brief=1.0, bloc_pix=0.6, bloc_humain=0.3,
              scan=0.5, relecture=0.6, playtest=1.5, correction=0.5, release=2, par_fonct=0.5,
              par_defaut=0.5, comptage=2.5, pioche=0.3, retro=2, erreur=1.0)

# ------------------------------------------------------------------ profils d'équipes
PROFILS = {
    "Les fonceurs": dict(must=0.6, pix=0.95, detail=0.05, scan=0.1, relire=0.05, playtest=0.1, tri=0.4,
                         garder_bug=0.3, apprend=0.5, erreur=0.12, avidite=0.8,
                         desc="Tout à PIX, peu de vérification, apprennent un peu après un échec"),
    "Les élèves sérieux": dict(must=0.85, pix=0.7, detail=0.4, scan=0.6, relire=0.4, playtest=0.5, tri=0.9,
                               garder_bug=0.9, apprend=0.8, erreur=0.06, avidite=0.4,
                               desc="Font les choses bien, sans tout optimiser"),
    "Les perfectionnistes": dict(must=0.95, pix=0.5, detail=0.9, scan=0.9, relire=0.9, playtest=0.9, tri=1.0,
                                 garder_bug=1.0, apprend=0.2, erreur=0.04, avidite=0.2,
                                 desc="Vérifient tout, briefs détaillés, lents"),
    "Le chef de projet débordé": dict(must=0.8, pix=0.85, detail=0.15, scan=0.5, relire=0.2, playtest=0.3,
                                      tri=0.25, garder_bug=0.7, apprend=0.4, erreur=0.1, avidite=0.6,
                                      desc="Produit beaucoup, trie peu le feedback"),
    "Les artistes": dict(must=0.7, pix=0.6, detail=0.3, scan=0.3, relire=0.2, playtest=1.0, tri=0.7,
                         garder_bug=0.6, apprend=0.6, erreur=0.08, avidite=0.9,
                         desc="Visent les étoiles et le fun, font le test de la version de tout, vérifient peu le code"),
    "L'équipe experte": dict(must=1.0, pix=0.8, detail=0.25, scan=0.85, relire=0.3, playtest=0.6, tri=1.0,
                             garder_bug=1.0, apprend=0.5, erreur=0.0, avidite=0.5,
                             desc="Joue bien : Must d'abord, PIX vérifié par SCAN, feedback trié"),
}


class Partie:
    def __init__(self, prof, rng, regles=REGLES):
        self.p, self.r, self.R = dict(prof), rng, regles
        self.f = {x["id"]: dict(x, blocks=[], rel=False, bonus=0, attente_note=0.0, travail=0,
                                visible=not (regles["idees_gamers"] and x["id"] in IDEES_GAMERS)
                                and (regles.get("arrivees") or {}).get(x["id"], 1) <= 1)
                  for x in FEATS if x["id"] not in regles.get("sans", ())}
        self.deck = list(regles.get("paquet_pix") or DECK0); rng.shuffle(self.deck); self.disc = []
        self.fdeck = list(regles.get("carte_fun") or []); rng.shuffle(self.fdeck); self.fdisc = []
        self.pasfun_c1 = 0                      # GDD 0.53 : les Pas fun tirés au cycle 1
        self.hdeck = list(regles["paquet_humain"] or []); rng.shuffle(self.hdeck); self.hdisc = []
        # GDD 0.46 : les surprises parlent d'une version précédente (« c'était mieux avant ») : pas avant la 2e version.
        self.fbdeck = [x for x in FB if regles.get("fb_demandes", True) or not x["manque"]] + [dict(id=f"FS{i + 1}", type="Surprise", cible=None, requiert=[], versions_min=2)
                               for i in range(regles.get("surprises") or 0)]
        self.versions = 0
        self.secours_pris = {}                  # GDD 0.76 : les efforts de secours de PIX, par cycle
        rng.shuffle(self.fbdeck)
        self.file, self.pix_file = [], []
        self.credits, self.note, self.pioches, self.maxj, self.bonus_e1 = regles["tokens"], regles["note_depart"], 0, 0, 0
        self.t, self.mauvais, self.tires = [], 0, 0
        self.log = Counter()
        # les fonctionnalités que l'équipe croit être les Must au cycle 1
        self.cru_must = set()
        autres = [i for i, x in self.f.items() if not x["must"] and x["visible"]]
        for x in FEATS:
            if x["must"]:
                self.cru_must.add(x["id"] if rng.random() < self.p["must"] else rng.choice(autres))

    def draw(self):
        if not self.deck:
            self.deck, self.disc = self.disc, []
            self.r.shuffle(self.deck)
        return self.deck.pop() if self.deck else "none"

    def un_seul_bug(self, f, a, paquet, defausse):
        """Étude v20 : la fonctionnalité a déjà tiré un bug ; le 2e retourne sous la pioche, on tire une carte OK."""
        if a in BUGS and self.c <= self.R.get("un_bug_par_ticket", 0) and f.get("bug_tire") and "none" in paquet:
            if defausse:
                defausse.pop()
            paquet.insert(0, a)
            a = paquet.pop(max(i for i, x in enumerate(paquet) if x == "none"))
            if defausse is not None:
                defausse.append(a)
        if a in BUGS:
            f["bug_tire"] = f.get("bug_tire", 0) + 1
            self.log["deux_bugs"] += f["bug_tire"] == 2
        return a

    def defaut_humain(self):
        """GDD 0.34 : un effort humain tire aussi une carte, dans le paquet Humain (moins risqué)."""
        if not self.hdeck:
            self.hdeck, self.hdisc = self.hdisc, []
            self.r.shuffle(self.hdeck)
        a = self.hdeck.pop() if self.hdeck else "none"
        self.hdisc.append(a)
        self.log["cartes_humaines"] += 1; self.log["defauts_humains"] += a != "none"
        return a

    def pressee(self, carte):
        return 0 < carte.get("incontournable", 0) <= self.c

    fiche_c = 0              # le cycle de la dernière fiche de specs

    def tirer_feedback(self):
        """La prochaine carte Feedback dont la phrase parle de ce que les gamers ont joué (GDD 0.42) :
        une carte qui suppose une fonctionnalité pas encore publiée reste dans la pioche."""
        ordre = list(range(len(self.fbdeck) - 1, -1, -1))
        if self.R.get("fb_incontournables"):   # GDD 0.66 : les cartes incontournables passent devant
            ordre.sort(key=lambda i: not self.pressee(self.fbdeck[i]))
        for i in ordre:
            carte = self.fbdeck[i]
            if not self.R.get("fb_requiert", True) or (all(self.f[x]["rel"] for x in carte["requiert"])
                                                        and all(not self.f[x]["rel"] and (self.f[x]["visible"] or x in IDEES_GAMERS)
                                                                for x in carte.get("manque", []))
                                                        and self.versions >= carte.get("versions_min", 0)
                                                        and self.c >= carte.get("des_le_cycle", 1)   # GDD 0.86
                                                        and not (self.R.get("fb_si_pasfun") and carte.get("si_pasfun")
                                                                 and not (self.f[carte["cible"]]["rel"] and self.f[carte["cible"]].get("fun")
                                                                          and self.f[carte["cible"]]["fun"]["c"] == "pasfun"))):
                return self.fbdeck.pop(i)
        return None

    def fun_sans_doublon(self, f, a):
        """GDD 0.59 : la fonctionnalité a déjà un bug ; le Pas fun retourne sous la pioche, on tire une carte Fun."""
        if a == "pasfun" and self.c <= self.R.get("un_bug_par_ticket", 0) and f.get("bug_tire") and "fun" in self.fdeck:
            if self.c == 1:
                self.pasfun_c1 -= 1
            self.log["pasfun_tires"] -= 1
            self.fdeck.insert(0, a)
            a = self.fdeck.pop(max(i for i, x in enumerate(self.fdeck) if x == "fun"))
        return a

    def tirer_fun(self, c=None):
        """GDD 0.35 : la carte Fun d'une fonctionnalité finie. GDD 0.53 : au cycle 1, un seul Pas fun au plus."""
        if not self.fdeck:
            self.fdeck, self.fdisc = self.fdisc, []
            self.r.shuffle(self.fdeck)
        a = self.fdeck.pop() if self.fdeck else "fun"
        maxi = self.R.get("pasfun_max_c1")
        if c == 1 and maxi is not None and a == "pasfun" and self.pasfun_c1 >= maxi and "fun" in self.fdeck:
            self.fdeck.insert(0, a)                     # le Pas fun de trop retourne sous la pioche
            k = max(i for i, x in enumerate(self.fdeck) if x == "fun")
            a = self.fdeck.pop(k)
        if c == 1 and a == "pasfun":
            self.pasfun_c1 += 1
        self.log["cartes_fun"] += 1; self.log["pasfun_tires"] += a == "pasfun"
        return a

    def defaut(self, detail):
        a = self.draw()
        if detail:
            b = self.draw()
            a, autre = (a, b) if RANG[a] <= RANG[b] else (b, a)
            self.deck.insert(0, autre)
        self.tires += 1; self.mauvais += a != "none"
        return a

    def defaut_non_signale(self):
        """GDD 0.37 : la fonctionnalité publiée la plus récente dont un défaut n'est pas encore signalé."""
        cands = [f for f in self.f.values() if f["rel"] and not f.get("signale") and (
            any(b["c"] in BUGS for b in f["blocks"]) or (f.get("fun") and f["fun"]["c"] == "pasfun"))]
        return max(cands, key=lambda f: f.get("publie_au", 0)) if cands else None

    def reparer(self, f):
        """Le ticket correctif est publié : la fonctionnalité retrouve ses étoiles."""
        for b in f["blocks"]:
            if b["c"] != "none":
                self.disc.append(b["c"]); b["c"] = "none"
        if f.get("fun") and f["fun"]["c"] == "pasfun":
            f["fun"]["c"] = "fun"
        f["reparer"] = False; f["signale"] = False; f["connu_pub"] = False
        self.log["correctifs_publies"] += 1

    def bug_en_ligne(self, f):
        return f["rel"] and any(b["c"] in BUGS for b in f["blocks"])

    def peaufine(self, pa, res, faits):
        """Étude v23 : les humains peaufinent les fonctionnalités en ligne, celles jamais vérifiées d'abord."""
        regle = self.R["peaufiner"]
        places = 5 - self.log["visuels_demandes"] - sum(1 for f in self.f.values() if f["travail"])   # le Backlog a 5 places
        cands = [f for f in self.f.values() if f["rel"] and not f["travail"]]
        cands.sort(key=lambda f: (f.get("verifiee", False), self.r.random()))
        fins = regle.get("finitions")
        casses = lambda f: any(b["c"] != "none" for b in f["blocks"]) or (f.get("fun") and f["fun"]["c"] == "pasfun")
        if fins:
            cands = [self.f[x] for x in fins if self.f[x]["rel"]] + [f for f in cands if f["id"] not in fins and casses(f)]
        faites = 0
        for f in cands:
            q = f["resp"]
            if places <= 0 or pa[q] - res[q] < self.R["effort_humain"]:
                continue
            places -= 1; faits[q] += 1
            if not self.agit(pa, q, self.R["effort_humain"]):
                continue
            casse = any(b["c"] != "none" for b in f["blocks"]) or (f.get("fun") and f["fun"]["c"] == "pasfun")
            if casse:
                self.reparer(f); self.log["peaufines_repares"] += 1
            gain = regle["etoiles"] if isinstance(regle["etoiles"], (int, float)) else regle["etoiles"].get(f["id"], 0)
            if fins:
                if f["id"] in fins:
                    f["bonus"] += gain; faites += 1; self.log["finitions"] += 1
                    self.note = min(5, self.note + (regle.get("chacune") or 0))
            elif not casse or regle["toujours"]:
                f["bonus"] += gain
            self.temps += DUREES["bloc_humain"]; self.log["peaufines"] += 1
        if fins and faites == len(fins) and regle.get("toutes"):
            self.note = min(5, self.note + regle["toutes"])

    def visuels(self, pa, res, c):
        """GDD 0.75 : un prompt, le premier jet d'ARTY (vaisseaux, puis aliens), et le designer le retouche, ou non."""
        A, choix = self.R["arty"], self.p.get("arty", "retouche")
        if choix == "rien":
            return
        for fid in (("F02",) if A.get("direction") else ("F02", "F09")):
            qui = "CP" if pa["CP"] >= A["prompt"] else "D"
            if self.credits < A["cout"] or not self.agit(pa, qui, A["prompt"]):
                continue
            self.credits -= A["cout"]
            self.log["visuels_demandes"] += 0 if A.get("direction") else 1   # GDD 0.96 : hors du Backlog
            # GDD 1.4 : la fiche du cycle est celle d'ARTY.
            claire = False
            if self.R["fiches"] and A.get("deuxieme"):
                self.fiche_c = c; claire = self.r.random() < self.R["fiche_claire"]
            r, garde = A["retouche"], 0 if choix == "tout" else res["D"]
            if (choix != "jet" and self.credits >= r["tokens"] and pa["D"] - garde >= r["heures"]
                    and self.agit(pa, "D", r["heures"])):
                self.credits -= r["tokens"]; self.log["retouches"] += 1
                self.f[fid]["bonus"] += A["etoiles_retouche"]
            elif claire:
                self.f[fid]["bonus"] += A["deuxieme"]
            else:
                # GDD 0.95 (étude v40) : l'équipe choisit la ratée une fois sur trois au hasard, moins si elle regarde bien
                # (playtest : le soin du designer) ; gardée telle quelle, une silhouette de moins, et la streameuse la compte.
                rate = A.get("rate") and self.r.random() < (1 - self.p["playtest"]) / 3
                self.f[fid]["bonus"] += A["etoiles"] - (1 if rate else 0)
                self.f[fid]["visuel_rate"] = bool(rate); self.log["visuels_rates"] += bool(rate)
            self.log["visuels"] += 1

    def done(self, f):
        return len(f["blocks"]) >= f["blocs"]

    def etoiles(self, f):
        if any(b["c"] == "bugB" for b in f["blocks"]):
            return 0
        s = f["etoiles"]
        if any(b["c"] == "pasfun" for b in f["blocks"]) or (f.get("fun") and f["fun"]["c"] == "pasfun"):
            s = s - 1 if self.R["pasfun_moins1"] else s // 2
        return s + f["bonus"]

    def jouable(self):
        return all(f["rel"] and not any(b["c"] == "bugB" for b in f["blocks"]) for f in self.f.values() if f["must"])

    def gamers(self):
        return 25 * sum(self.etoiles(f) for f in self.f.values() if f["rel"]) if self.jouable() else 0

    def ordre(self):
        fs = [f for f in self.f.values() if f["visible"] and not f["rel"] and not self.done(f)]
        jou = self.jouable()

        def cle(f):
            prio = 0 if (jou or f["id"] in self.cru_must) else 1
            valeur = f["etoiles"] / f["blocs"] * (1 + self.p["avidite"]) + self.r.random() * 0.8
            return (prio, -valeur)
        return sorted(fs, key=cle)

    def agit(self, pa, qui, n=1):
        """Dépense n PA ; parfois l'action est perdue (hésitation, erreur de règle)."""
        if pa[qui] < n:
            return False
        pa[qui] -= n
        if self.r.random() < self.p["erreur"]:
            self.temps += DUREES["erreur"]; self.log["erreurs"] += 1
            return False
        return True

    def correcteur(self, pa, f, fun=False, b=None):
        """Qui corrige ? PIX (1 token, étude v20) ou le responsable (1 heure). None : personne ne peut."""
        secours = self.R.get("pix_secours")
        pix = (self.R.get("pix_corrige") and self.credits > 1 and self.c is not None
               and (not fun or self.R.get("pix_corrige_fun"))
               and (secours is None or self.secours_pris.get(self.c, 0) < secours)
               and (not self.R.get("pix_son_code") or (b is not None and b["by"] == "PIX")))
        humain = pa[f["resp"]] > 0
        if pix and (not humain or self.r.random() < self.p["pix"]):
            return "PIX"
        return "H" if humain else None

    def corrige(self, pa, f, fun=False, b=None):
        qui = self.correcteur(pa, f, fun, b)
        if qui == "PIX":
            self.secours_pris[self.c] = self.secours_pris.get(self.c, 0) + 1
            self.credits -= 1; self.log["corrections_pix"] += 1
            return True
        return bool(qui) and self.agit(pa, f["resp"])

    def corriger(self, pa, f):
        fun = f.get("fun")
        if fun and fun["c"] == "pasfun" and fun["k"] and not f["rel"]:
            if self.corrige(pa, f, True):
                self.fdisc.append("pasfun"); fun["c"] = "fun"
                self.temps += DUREES["correction"]; self.log["corrections"] += 1
        if f["rel"] and self.R.get("correctif_auto"):
            return   # GDD 0.37 : une fonctionnalité publiée se répare par un ticket correctif
        for b in f["blocks"]:
            if b["c"] != "none" and b["k"]:
                if self.corrige(pa, f, b=b):
                    if not b.get("rechute"):
                        self.disc.append(b["c"])
                    b["c"] = "none"
                    self.temps += DUREES["correction"]; self.log["corrections"] += 1
                    if self.R.get("rechute") and self.c >= self.R["rechute_des"] and self.r.random() < self.R["rechute"]:
                        visible = not self.R["rechute_cachee"]
                        b.update(c="bugM", k=visible, s=visible, rechute=True); self.log["rechutes"] += 1

    def cycle(self, c):
        p, R, D = self.p, self.R, DUREES
        self.c = c
        for fid, cy in (R.get("arrivees") or {}).items():   # GDD 0.54 : une nouvelle idée de l'équipe arrive
            if c >= cy and not self.f[fid]["visible"]:
                self.f[fid]["visible"] = True
        arty = R.get("arty")
        if arty and c == arty["cycle"]:
            self.credits += arty["tokens"]
        self.temps = D["vera"] + D["planif"] + (D["decouverte_c1"] if c == 1 else 0) + D["retro"]
        h = R.get("heures_c1", R["heures"]) if c == 1 else R["heures"]
        pa = {"CP": h, "D": h, "P": h}
        # E2 (cycle 3) : PIX passe à 4 efforts. GDD 0.88 : c'est une mise à jour, elle reste pour les cycles 4 et 5.
        pixcap = R["pix_cap_e2"] if c == 3 or (c > 3 and R.get("pix_e2_permanent")) else R["pix_cap"]
        hmax = R["humain_c1"] if c == 1 else (R["humain_c5"] if c == 5 else R["humain_max"])
        faits = {"D": 0, "P": 0}
        verif = c > 1 or R.get("verif_c1")   # GDD 0.40 : le Test dès le cycle 1
        cout = 0 if c == 1 and not R["pix_c1_payant"] else 1
        if c == 4 and R.get("demo_vera"):   # GDD 0.63 : Vera essaie le jeu et signale chaque bug en ligne
            for f in self.f.values():
                if self.bug_en_ligne(f) and not f.get("signale"):
                    f["travail"] += 1; f["reparer"] = True; f["signale"] = True; self.log["correctifs_vera"] += 1
            self.log["bug_debut_c4"] += any(self.bug_en_ligne(f) for f in self.f.values())
        # GDD 0.94 (étude v39) : dès le cycle 4, l'équipe répare d'elle-même un défaut en ligne pas encore signalé
        # (un ticket correctif, 1 effort, sans bonus) ; une équipe soigneuse le fait plus souvent (garder_bug).
        # GDD 1.17 : dès le cycle 2, un défaut que l'équipe connaissait (publié quand même) se répare aussi.
        if R.get("reparer_des") and self.jouable():
            for f in self.f.values():
                casse = any(b["c"] in BUGS for b in f["blocks"]) or (f.get("fun") and f["fun"]["c"] == "pasfun")
                permis = c >= R["reparer_des"] or (R.get("reparer_connus_des") and c >= R["reparer_connus_des"] and f.get("connu_pub"))
                if permis and f["rel"] and casse and not f.get("signale") and not f["travail"] and self.r.random() < p["garder_bug"]:
                    f["travail"] += 1; f["reparer"] = True; f["signale"] = True; self.log["reparations_equipe"] += 1
        # 1. tri du feedback
        while self.file and pa["CP"] > (1 if len(self.file) <= 2 else 0) and self.r.random() < p["tri"]:
            ok = self.agit(pa, "CP")
            for _ in range(2):
                if not self.file:
                    break
                carte = self.file.pop(0); self.temps += D["tri"]
                if not ok:
                    self.file.append(carte); continue
                f = self.f.get(carte["cible"]) if carte["cible"] else None
                if carte["type"] == "Surprise":
                    # Elle vise un défaut publié pas encore signalé, le plus récent d'abord ; sinon, un compliment.
                    f = self.defaut_non_signale()
                    self.log["surprises"] += 1
                    if f is None:
                        self.log["cartes_triees"] += 1; continue
                    self.log["surprises_utiles"] += 1
                if f and f["rel"] and f["id"] in carte.get("manque", []):
                    # GDD 0.56 : l'idée demandée a été publiée entre le tirage et le tri : la carte est écartée.
                    self.log["demandes_deja_livrees"] += 1; self.log["cartes_triees"] += 1; continue
                if f and not f["visible"]:
                    # Une idée de gamer : la carte triée la fait entrer dans les idées de l'équipe.
                    f["visible"] = True; self.log["idees_revelees"] += 1
                if f and carte["type"] in ("Bug", "Idée", "Pas fun", "Surprise"):
                    if f["rel"] and R.get("correctif_auto"):
                        f["reparer"] = True; f["signale"] = True
                    if R["fb_note"]:
                        f["travail"] += 1 if f["rel"] else 0
                        f["attente_note"] += 0.5
                    elif carte["type"] == "Bug":
                        f["travail"] += 1; f["attente_note"] += 0.5
                    elif f["rel"]:
                        f["travail"] += 1; f["bonus_att"] = f.get("bonus_att", 0) + 1
                    else:
                        f["bonus"] += 1
                self.log["cartes_triees"] += 1
        # 2. corrections connues et travail demandé par les gamers
        for f in self.f.values():
            self.corriger(pa, f)
            while f["travail"] and pa[f["resp"]] >= R["effort_humain"] and (not R["feedback_prod"] or faits[f["resp"]] < hmax):
                faits[f["resp"]] += 1
                if self.agit(pa, f["resp"], R["effort_humain"]):
                    f["travail"] -= 1; self.temps += D["bloc_humain"]
                    if not f["travail"] and f["rel"] and f.get("reparer"):
                        self.reparer(f)
                    if f.get("bonus_att"):
                        f["bonus"] += f["bonus_att"]; f["bonus_att"] = 0
        res = {"P": 1 if p["relire"] > 0.5 and verif else 0, "D": 1 if p["playtest"] > 0.5 and verif else 0}
        beta = p.get("beta", "ajouter") if c == R["cycles"] and R.get("peaufiner") and self.jouable() else "ajouter"
        if beta in ("peaufiner", "ecoute"):   # on ne commence rien de nouveau, on finit ce qui est commencé
            self.pix_file = [f for f in self.pix_file if f["blocks"] or (beta == "ecoute" and f["attente_note"])]
            if not any(f["blocks"] and not f["rel"] for f in self.f.values()):
                res = {"P": 0, "D": 0}
        if arty and c == arty["cycle"] and self.jouable():
            self.visuels(pa, res, c)
        if beta != "ajouter":
            self.peaufine(pa, res, faits)
        ordre = [f for f in self.ordre() if beta not in ("peaufiner", "ecoute") or f["blocks"]
                 or (beta == "ecoute" and f["attente_note"])]
        en_pix = {x["id"] for x in self.pix_file}
        # 3a. les humains produisent (1 bloc, 2 au cycle 1) sur leurs fonctionnalités
        for f in ordre:
            while (not self.done(f) and f["id"] not in en_pix and faits[f["resp"]] < hmax
                   and pa[f["resp"]] - res[f["resp"]] >= R["effort_humain"]):
                faits[f["resp"]] += 1
                if self.agit(pa, f["resp"], R["effort_humain"]):
                    if R["paquet_humain"] and (c > 1 or (verif and R.get("paquet_humain_c1"))):
                        f["blocks"].append(dict(by="H", c=self.un_seul_bug(f, self.defaut_humain(), self.hdeck, self.hdisc), k=False, s=False))
                    else:
                        f["blocks"].append(dict(by="H", c="none", k=True, s=True))
                    self.temps += D["bloc_humain"]; self.log["blocs_humains"] += 1
        # 3b. briefs pour PIX
        a_produire = sum(x["blocs"] - len(x["blocks"]) for x in self.pix_file)
        # GDD 1.3 : la fiche de F16 n'existe que si F12 est en ligne.
        a_fiche = lambda f: f["id"] in R["fiches"] and (f["id"] not in R["fiche_si"] or self.f[R["fiche_si"][f["id"]]]["rel"])
        for f in ordre:
            if a_produire >= pixcap + 1:
                break
            vise_must = not self.jouable() and f["id"] in self.cru_must
            if f["id"] in en_pix or self.done(f) or (not vise_must and self.r.random() > p["pix"]):
                continue
            # GDD 0.38 : des specs détaillées seulement pour une fonctionnalité de 2 efforts ou plus.
            detail = verif and f["blocs"] >= 2 and self.r.random() < p["detail"] and not a_fiche(f)
            cb = 2 if detail else 1
            qui = "CP" if pa["CP"] >= cb else ("D" if pa["D"] - res["D"] >= cb else None)
            if not qui:
                break
            if self.agit(pa, qui, cb):
                if a_fiche(f) and self.fiche_c != c:
                    self.fiche_c = c; f["fiche"] = True; self.log["fiches"] += 1
                    detail = self.r.random() < R["fiche_claire"]
                f["detail"] = detail; self.pix_file.append(f); en_pix.add(f["id"])
                self.temps += D["brief"]; a_produire += f["blocs"] - len(f["blocks"]); self.log["briefs"] += 1
        # 3c. PIX produit (les blocs en trop attendent)
        prod = 0
        for f in list(self.pix_file):
            while not self.done(f) and prod < pixcap and self.credits >= cout:
                carte = self.un_seul_bug(f, self.defaut(f.get("detail")), self.deck, None) if verif else "none"
                f["blocks"].append(dict(by="PIX", c=carte, k=False, s=False))
                self.credits -= cout; prod += 1; self.temps += D["bloc_pix"]; self.log["blocs_pix"] += 1
            if self.done(f):
                self.pix_file.remove(f)
        # 4. vérification
        if verif:
            prets = [f for f in self.f.values() if not f["rel"] and self.done(f)]
            if R.get("carte_fun"):   # GDD 0.35 : une carte Fun sous chaque fonctionnalité finie
                for f in prets:
                    if not f.get("fun"):
                        f["fun"] = dict(c=self.fun_sans_doublon(f, self.tirer_fun(c)), k=False)
            tests = 0
            for f in prets:
                for b in f["blocks"]:
                    if not b["s"] and tests < 4 and self.credits > 1 and self.r.random() < p["scan"]:
                        b["s"] = True; tests += 1; self.credits -= 1; self.temps += D["scan"]; self.log["tests_scan"] += 1
                        if b["c"] in BUGS:
                            b["k"] = True
            for f in prets:
                for b in f["blocks"]:
                    rev = "P" if R["review_par_P"] else f["resp"]
                    # GDD 0.31 : on ne relit pas un effort que SCAN a déjà testé (même question : y a-t-il un bug ?)
                    deja = b["s"] if R["review_bugs"] else False
                    if not b["s"] and not b["k"] and not deja and pa[rev] > 0 and self.r.random() < p["relire"]:
                        if self.agit(pa, rev):
                            self.temps += D["relecture"]; self.log["relectures"] += 1
                            b["s"] = True
                            if not R["review_bugs"] or b["c"] in BUGS:
                                b["k"] = True
            tv = R.get("test_version")
            attente = [f for f in prets if f.get("fun") and not f["fun"]["k"]]
            if tv and attente:
                taille = sum(1 for f in self.f.values() if f["rel"] or f in prets)
                h = tv["heures_longue"] if taille >= tv["longue_des"] else tv["heures"]
                # plus il y a de cartes à retourner, plus l'équipe a envie de tester
                if pa["D"] >= h and self.r.random() < 1 - (1 - p["playtest"]) ** len(attente):
                    for _ in range(h):
                        self.agit(pa, "D")
                    self.temps += D["playtest"] * h; self.log["playtests"] += 1
                    for f in attente:
                        f["fun"]["k"] = True
            for f in prets:
                # Le test de la version (le designer joue la fonctionnalité entière) : utile s'il reste un effort de PIX
                # dont on ne sait pas s'il est fun (GDD 0.31 : un effort sans bug connu peut encore être Pas fun).
                if R.get("carte_fun"):
                    if tv:
                        continue
                    # GDD 0.35 : le designer teste la carte Fun de la fonctionnalité (1 heure).
                    if pa["D"] > 0 and f.get("fun") and not f["fun"]["k"] and self.r.random() < p["playtest"]:
                        if self.agit(pa, "D"):
                            self.temps += D["playtest"]; self.log["playtests"] += 1
                            f["fun"]["k"] = True
                    continue
                if pa["D"] > 0 and any(b["by"] == "PIX" and not b["k"] and not b.get("j") for b in f["blocks"])                         and self.r.random() < p["playtest"]:
                    if self.agit(pa, "D"):
                        self.temps += D["playtest"]; self.log["playtests"] += 1
                        for b in f["blocks"]:
                            b["j"] = True
                            if b["c"] == "pasfun":
                                b["k"] = True
            for f in prets:
                self.corriger(pa, f)
        # 5. release
        sortis, reveles, bugs = 0, 0, 0
        for f in self.f.values():
            if f["rel"] or not self.done(f):
                continue
            connus = {b["c"] for b in f["blocks"] if b["c"] in BUGS and b["k"]}
            if f["must"] and not self.jouable() and connus == {"bugM"}:
                connus = set()   # sans MVP, on publie quand même un Must au bug mineur (il ne casse pas le MVP)
            if connus and self.r.random() < p["garder_bug"]:
                continue
            f["rel"] = True; sortis += 1; f["publie_au"] = c
            # GDD 1.17 : ce que l'équipe savait en publiant (un bug ou un Pas fun retourné avant la Release)
            f["connu_pub"] = any(b["c"] in BUGS and b["k"] for b in f["blocks"]) or bool(f.get("fun") and f["fun"]["c"] == "pasfun" and f["fun"]["k"])
            if f.get("fiche"):
                self.fbdeck = [x for x in self.fbdeck if x["id"] not in R["fiche_regle"].get(f["id"], ())]
            f["verifiee"] = all(b["s"] or b["k"] for b in f["blocks"]) and bool(f.get("fun") and f["fun"]["k"])
            self.log[f"publiees_c{c}"] += 1
            if f.get("fun") and not f["fun"]["k"]:   # pas testée fun : les gamers la testent
                f["fun"]["k"] = True; reveles += 1; self.log["fun_par_gamers"] += 1
                self.log["pasfun_publies"] += f["fun"]["c"] == "pasfun"
            for b in f["blocks"]:
                if b["c"] != "none" and not b["k"]:
                    b["k"] = True; reveles += 1
                if b["c"] in BUGS:
                    bugs += 1
                    if not (c == 5 and R.get("festival_tout")):
                        malus = 0.5 if b["c"] == "bugB" or R.get("malus_mineur") is None else R["malus_mineur"]
                        self.note -= malus * (2 if c == 5 else 1)
                    if c == 4 and f["must"] and not R.get("demo_vera"):
                        self.note -= 0.5
        if c == 4 and R.get("demo_vera"):
            en_ligne = [f for f in self.f.values() if f["rel"]]
            propres = [f for f in en_ligne if not any(b["c"] == "bugB" for b in f["blocks"])]
            bug = any(self.bug_en_ligne(f) for f in en_ligne)
            demo = R.get("demo")
            if not demo:
                rate = bug
                self.note -= 0.5 if rate else 0
            else:
                rate = len(propres) < demo["fonctionnalites"] or len(propres) < len(en_ligne) or not self.jouable()
                self.note += -demo["malus"] if rate else demo.get("mineur", 0) if bug else demo["bonus"]
            self.log["demo_ratee"] += rate; self.log["demo_conquis"] += not rate and not bug
        if c == 5:
            en_ligne = sum(self.bug_en_ligne(f) for f in self.f.values())
            self.log["bugs_festival"] += en_ligne
            if R.get("festival_tout"):
                self.note -= en_ligne
            if R.get("festival_pasfun"):
                self.note -= sum(1 for f in self.f.values() if f.get("publie_au") == 5 and f["fun"]["c"] == "pasfun")
            if not sortis and self.jouable():
                self.note += R.get("bonus_gel") or 0
        self.versions += sortis > 0
        # Un défaut vu par les gamers renvoie un ticket correctif : seulement le bug bloquant (0.37), ou tout défaut (0.36).
        mode = R.get("correctif_auto")
        if mode:
            for f in self.f.values():
                if not f["rel"] or f.get("signale"):
                    continue
                bloq = any(b["c"] == "bugB" for b in f["blocks"])
                autre = any(b["c"] == "bugM" for b in f["blocks"]) or (f.get("fun") and f["fun"]["c"] == "pasfun")
                if bloq or (mode == "tous" and autre):
                    f["travail"] += 1; f["reparer"] = True; f["signale"] = True; self.log["correctifs_auto"] += 1
        self.temps += D["release"] + D["par_fonct"] * sortis + D["par_defaut"] * reveles + D["comptage"]
        self.log["bugs_publies"] += bugs
        for f in self.f.values():  # le feedback livré fait monter la note
            if f["rel"] and f["attente_note"] and not f["travail"]:
                self.note += f["attente_note"]; f["attente_note"] = 0
        restantes = len(self.file)
        if R["file_simple"] and restantes > 4:
            self.note -= 0.5; self.log["communaute_ignoree"] += 1
        self.note = max(R["note_min"], min(R["note_max"], self.note))
        court = R.get("jeu_court") and self.jouable() and not self.f["F12"]["rel"]
        if c == 4 and R.get("demo_vera") and R.get("demo") and court:   # GDD 1.18 : la démo de Vera est trop courte
            self.note = max(R["note_min"], self.note - R["jeu_court"]); self.log["demo_courte"] += 1
        st_ = R.get("streameuse")
        if c == R["cycles"] and st_ and self.jouable():   # GDD 0.93 : la streameuse compte les défauts en ligne
            for f in self.f.values():
                if not f["rel"]:
                    continue
                if any(b["c"] == "bugB" for b in f["blocks"]):
                    self.note -= st_["bloquant"]; self.log["defauts_festival"] += 1
                elif any(b["c"] == "bugM" for b in f["blocks"]) or (f.get("fun") and f["fun"]["c"] == "pasfun"):
                    self.note -= st_["defaut"]; self.log["defauts_festival"] += 1
                if f.get("visuel_rate"):   # GDD 0.95 : un dessin raté d'ARTY
                    self.note -= st_["defaut"]; self.log["defauts_festival"] += 1
            if court:   # GDD 1.18 : « Déjà fini ? »
                self.note -= R["jeu_court"]; self.log["defauts_festival"] += 1
            self.note = max(R["note_min"], self.note)
        j = self.gamers()
        if c == 1:
            self.log["jouable_c1"] += int(self.jouable())
        # l'équipe apprend de ses erreurs
        if j == 0 and self.r.random() < 0.85:
            self.cru_must = {x["id"] for x in FEATS if x["must"]}
        if bugs and self.r.random() < p["apprend"]:
            p["scan"] = min(1, p["scan"] + 0.3); p["garder_bug"] = 1
        if restantes > 4 and self.r.random() < p["apprend"]:
            p["tri"] = min(1, p["tri"] + 0.4)
        # feedback pour le cycle suivant (E1 : +2 cartes au cycle 2, si le jeu a des gamers)
        self.maxj = max(self.maxj, j)
        if c == 1 and (j > 0 or not R["e1_si_gamers"]):
            self.bonus_e1 = 2
        if j > 0:   # GDD 0.63 : une carte Feedback de plus au début des cycles 4 et 5
            self.bonus_e1 += (R.get("feedback_plus") or {}).get(c + 1, 0)
        while self.pioches < self.maxj // 100 + self.bonus_e1:
            carte = self.tirer_feedback()
            if not carte:
                break
            self.file.append(carte); self.pioches += 1; self.temps += D["pioche"]
        # GDD 0.66 : une carte incontournable pas encore sortie arrive au début du cycle suivant, en plus des autres.
        if j > 0 and R.get("fb_incontournables"):
            while any(self.pressee(x) for x in self.fbdeck):
                carte = self.tirer_feedback()
                if not carte or not self.pressee(carte):
                    if carte:
                        self.fbdeck.insert(0, carte)
                    break
                self.file.append(carte); self.temps += D["pioche"]; self.log["incontournables_en_plus"] += 1
        self.t.append(self.temps)
        return j

    def jouer(self):
        j = 0
        for c in range(1, self.R["cycles"] + 1):
            j = self.cycle(c)
        return dict(score=round(j * self.note), gamers=j, note=self.note, credits=self.credits,
                    chance=(self.mauvais / self.tires) if self.tires else 0.0, temps=self.t, log=self.log)


def pct(v, q):
    v = sorted(v); return v[min(len(v) - 1, int(q * len(v)))]


def etude(n=3000, graine=1):
    out = {}
    for nom, prof in PROFILS.items():
        rng = random.Random(graine)
        res = [Partie(prof, rng).jouer() for _ in range(n)]
        sc = [r["score"] for r in res]
        out[nom] = dict(
            moyen=st.mean(sc), p10=pct(sc, .1), med=st.median(sc), p90=pct(sc, .9), mini=min(sc), maxi=max(sc),
            zero=sum(s == 0 for s in sc) / n, gamers=st.mean(r["gamers"] for r in res),
            note=st.mean(r["note"] for r in res), note5=sum(r["note"] >= 5 for r in res) / n, jouable_c1=sum(r["log"]["jouable_c1"] for r in res) / n,
            bugs=st.mean(r["log"]["bugs_publies"] for r in res), credits=st.mean(r["credits"] for r in res),
            temps=[st.mean(r["temps"][c] for r in res) for c in range(REGLES["cycles"])], res=res)
    return out


def chance(res):
    """Parties chanceuses / malchanceuses : part de cartes Défaut défavorables tirées (10 % extrêmes)."""
    res = sorted([r for r in res if r["log"]["blocs_pix"] > 3], key=lambda r: r["chance"])
    k = max(1, len(res) // 10)
    bon, mal = res[:k], res[-k:]
    return dict(taux_chanceux=st.mean(r["chance"] for r in bon), taux_malchanceux=st.mean(r["chance"] for r in mal),
                score_chanceux=st.mean(r["score"] for r in bon), score_malchanceux=st.mean(r["score"] for r in mal),
                score_moyen=st.mean(r["score"] for r in res))


def temps_classe(n_equipes=6, n=500, graine=7):
    """Une classe mélange les profils ; l'animateur attend l'équipe la plus lente à chaque cycle."""
    rng = random.Random(graine)
    noms = list(PROFILS)
    totaux, par_cycle = [], [[] for _ in range(REGLES["cycles"])]
    for _ in range(n):
        eq = [Partie(PROFILS[rng.choice(noms)], rng).jouer() for _ in range(n_equipes)]
        tc = [max(e["temps"][c] for e in eq) for c in range(REGLES["cycles"])]
        for c, v in enumerate(tc):
            par_cycle[c].append(v)
        totaux.append(sum(tc))
    return dict(par_cycle=[st.mean(v) for v in par_cycle], total=st.mean(totaux), p90=pct(totaux, .9))


def meilleur_score(n=20000, graine=3):
    """Cherche le meilleur score atteignable : beaucoup de stratégies tirées au hasard, sans erreur."""
    rng = random.Random(graine)
    best = 0
    for _ in range(n):
        prof = dict(must=1, pix=rng.random(), detail=rng.random() * .6, scan=rng.random(), relire=rng.random(),
                    playtest=rng.random(), tri=1, garder_bug=1, apprend=1, erreur=0, avidite=rng.random())
        best = max(best, Partie(prof, rng).jouer()["score"])
    return best


if __name__ == "__main__":
    rapide = "--rapide" in sys.argv
    etu = etude(600 if rapide else 3000)
    print("| Profil | Score moyen | 10 % pires | Médiane | 10 % meilleurs | Min | Max | Parties à 0 | Gamers | Note | Note 5 | Jouable au cycle 1 | Bugs publiés | Crédits restants |")
    print("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|")
    for nom, e in etu.items():
        print(f"| {nom} | {e['moyen']:.0f} | {e['p10']} | {e['med']:.0f} | {e['p90']} | {e['mini']} | {e['maxi']} | "
              f"{100 * e['zero']:.0f} % | {e['gamers']:.0f} | {e['note']:.2f} | {100 * e['note5']:.0f} % | {100 * e['jouable_c1']:.0f} % | {e['bugs']:.1f} | {e['credits']:.1f} |")
    print("\nCHANCE")
    for nom in PROFILS:
        print(nom, {k: round(v, 2) for k, v in chance(etu[nom]["res"]).items()})
    print("\nTEMPS par cycle (min)")
    for nom, e in etu.items():
        print(nom, [round(x, 1) for x in e["temps"]], "total", round(sum(e["temps"]), 1))
    tc = temps_classe(n=150 if rapide else 500)
    print("CLASSE de 6 équipes (on attend la plus lente):", [round(x, 1) for x in tc["par_cycle"]],
          "total", round(tc["total"], 1), "p90", round(tc["p90"], 1))
    print("\nMEILLEUR score trouvé:", meilleur_score(3000 if rapide else 20000),
          "| plafond théorique:", 25 * sum(f["etoiles"] for f in FEATS) * REGLES["note_max"])
