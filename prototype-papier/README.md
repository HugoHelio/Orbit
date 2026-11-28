# Prototype papier — abandonné

*Le 29 novembre 2026, le kit papier (plateau, cartes, livret) a été abandonné : Orbit est une expérience numérique, et le papier n'a pas de sens pour elle. Les PDF et les HTML générés ont été effacés (ils restent dans l'historique git).*

Ce dossier ne garde que `outil/` :

- `outil/simuler.py` : **le simulateur**, référence pour le calcul du score et l'équilibrage (voir `docs/jeu/simulation-equilibrage.md`).

      python prototype-papier/outil/simuler.py --rapide

- `outil/generer_kit.py` : il lit les cartes dans `docs/jeu/cartes-orbit-studio.md`. Le simulateur s'en sert pour charger les cartes. Sa partie « génération du kit » n'est plus maintenue.
