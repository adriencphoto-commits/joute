# Joute VR

Duel à cheval à la lance en réalité virtuelle (Meta Quest), ou à jouer sur téléphone et ordinateur.

**Jouer : https://adriencphoto-commits.github.io/joute/**

- La lance se tient à deux mains : la main arrière porte, la main avant dirige la pointe
- Cinq chevaliers à désarçonner l'un après l'autre, chacun avec son style
- Une quintaine pour s'entraîner

En VR : serrer les deux manettes sur la lance pour partir, A ou X pour se recentrer, B ou Y pour la pause.

## Fichiers

- `index.html` : le jeu complet, en une seule page (c'est elle qui est en ligne)
- `version.json` : numéro de version
- `source/` : le code d'origine, rangé par parties
- `construire.py` : fabrique `index.html` et `version.json` à partir de `source/` (`python3 construire.py`)

Aucun modèle ni image à charger, tout est calculé par le jeu. Moteur 3D Babylon.js chargé depuis jsDelivr, polices Grenze et Grenze Gotisch (SIL OFL) depuis Google Fonts.
