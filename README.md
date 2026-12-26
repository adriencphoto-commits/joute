# Joute VR

Duel à cheval à la lance en réalité virtuelle (Meta Quest), ou à jouer sur téléphone et ordinateur.

**Jouer : https://adriencphoto-commits.github.io/joute/**

- La lance se tient à deux mains : la main arrière porte, la main avant dirige la pointe
- À deux en ligne avec un code à six chiffres et la voix, en VR ou à l'écran, en deux manches gagnantes
- L'estoc : pousser les deux mains juste avant le choc, quand le cercle se referme sur le repère
- L'adversaire change de garde : son écu protège une zone et en découvre une autre
- L'armure s'abîme : écu fendu puis brisé, épaulière, cimier, heaume arraché
- Cinq duels, chacun avec sa difficulté (lance de chêne, cheval nerveux, soleil de face, finale de nuit)
- Après une victoire, la scène du coup se rejoue en miniature, à prendre en main et à rembobiner
- Une quintaine pour s'entraîner

En VR : serrer les deux manettes sur la lance pour partir, A ou X pour se recentrer, B ou Y pour la pause.

Sur téléphone : un doigt posé pour viser, on le lâche pour l'estoc. L'esquive se fait au bouton ou en penchant le téléphone (réglages). Le jeu s'installe sur l'écran d'accueil.

## Fichiers

- `index.html` : le jeu complet, en une seule page (c'est elle qui est en ligne)
- `version.json` : numéro de version
- `manifest.webmanifest`, `icone-*.png` : installation sur l'écran d'accueil
- `source/` : le code d'origine, rangé par parties
- `construire.py` : fabrique `index.html` et `version.json` à partir de `source/` (`python3 construire.py`)

Aucun modèle ni image à charger, tout est calculé par le jeu. Moteur 3D Babylon.js chargé depuis jsDelivr, polices Grenze et Grenze Gotisch (SIL OFL) depuis Google Fonts.
