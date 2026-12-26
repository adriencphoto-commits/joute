# Joute VR

Duel à cheval à la lance en réalité virtuelle (Meta Quest), ou à jouer sur téléphone et ordinateur.

**Jouer : https://adriencphoto-commits.github.io/joute/**

- La lance dans une main, l'écu dans l'autre : il faut frapper et se protéger dans la même passe
- Un cercle montre où sa lance va frapper, rouge à découvert, bleu quand l'écu est en place. De face, l'écu arrête le coup et s'abîme ; de biais, il le dévie et l'adversaire vacille
- À deux en ligne avec un code à six chiffres et la voix, en VR ou à l'écran, en deux manches gagnantes
- L'estoc : pousser la lance juste avant le choc, quand le cercle se referme sur le repère
- L'adversaire change de garde : son écu protège une zone et en découvre une autre
- L'armure s'abîme : écu fendu puis brisé, épaulière, cimier, heaume arraché
- Cinq duels, chacun avec sa difficulté (lance de chêne, cheval nerveux, soleil de face, finale de nuit)
- Après une victoire, la scène du coup se rejoue en miniature, à prendre en main et à rembobiner
- Une quintaine pour s'entraîner

En VR : serrer la manette sur la lance pour partir (main droite ou gauche au choix dans les réglages), l'écu suit l'autre manette, A ou X pour se recentrer, B ou Y pour la pause.

Sur téléphone : le pouce droit vise et se relâche pour l'estoc, le pouce gauche porte l'écu. On peut aussi esquiver en penchant le téléphone (réglages). Au clavier et à la souris : la souris vise, un clic donne l'estoc, les flèches ou ZQSD portent l'écu, espace esquive. Le jeu s'installe sur l'écran d'accueil.

## Fichiers

- `index.html` : le jeu complet, en une seule page (c'est elle qui est en ligne)
- `version.json` : numéro de version
- `manifest.webmanifest`, `icone-*.png` : installation sur l'écran d'accueil
- `sons/` : sabot, foule, ovation, chute en armure, lance brisée, hennissement et musique du tournoi, créés avec ElevenLabs (elevenlabs.io), offre gratuite, usage non commercial
- `source/` : le code d'origine, rangé par parties
- `construire.py` : fabrique `index.html` et `version.json` à partir de `source/` (`python3 construire.py`)

Aucun modèle ni image à charger, tout est calculé par le jeu, sauf les sons du dossier `sons/`. Moteur 3D Babylon.js chargé depuis jsDelivr, polices Grenze et Grenze Gotisch (SIL OFL) depuis Google Fonts.
