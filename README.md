# Triathlon médiéval

Trois épreuves de chevalier en réalité virtuelle (Meta Quest), ou à jouer sur téléphone et ordinateur : le trébuchet, l'épée, puis la joute à cheval.

**Jouer : https://adriencphoto-commits.github.io/joute/**

## Le triathlon

- Un chevalier différent à chaque épreuve. Une victoire vaut trois points, plus un si elle est nette, et la joute compte double
- Les cinq adversaires marquent aussi. Le premier au classement reçoit la couronne
- Un triathlon commencé se reprend plus tard, et chaque épreuve se joue aussi seule
- À deux en ligne avec un code à six chiffres et la voix : tout le triathlon, ou une seule épreuve. Une épreuve gagnée vaut un point, la joute deux

## Le trébuchet

- Un camp de siège au crépuscule, entre braseros, tentes et tours de bois. Abattre les trois tours d'en face avant de perdre les siennes : chaque pierre fait tomber un ou deux étages, qui basculent et brûlent
- Il faut se cacher derrière trois panneaux de rondins. Un boulet en feu fend un panneau, un second le brise, et il se relève un peu plus tard. Un panneau marqué d'un cercle rouge va céder : passer derrière un autre
- Une corne annonce une volée de flèches : rester baissé jusqu'à la dernière. Une pierre peut aussi raser la palissade : se pencher hors du cercle rouge
- Trois coups reçus et l'épreuve est perdue (quatre en difficulté douce). Les trois écus pendus devant soi les comptent
- En VR : tourner le treuil à droite pour la distance, pousser la barre devant soi pour orienter, tirer la corde à gauche, et se baisser pour de vrai
- À l'écran : glisser pour orienter, garder « Treuil » pour charger, « Tirer », et garder « S'abriter » dès qu'il rougit

## L'épée

- Chacun trace trois gestes en secret, attaque ou parade, à gauche, en haut ou à droite. Les deux chevaliers les jouent ensuite au ralenti, geste contre geste
- Une bonne parade touche l'autre et le laisse ouvert au geste suivant. Cinq vies chacun
- La posture de l'adversaire annonce souvent son premier geste, et chacun a sa manie
- En VR : un coup sec trace une attaque, une lame tenue dans la forme bleue trace une parade, la gâchette efface

## La joute

- La lance dans une main, l'écu dans l'autre : il faut frapper et se protéger dans la même passe
- Une forme rouge montre où sa lance va frapper (un écu au casque, un cercle à l'écran), bleue quand l'écu est en place. L'écu arrête le coup et s'abîme ; tenu de biais (en VR) ou levé au tout dernier moment (à l'écran), il dévie la lance et l'adversaire vacille
- À deux en ligne, en deux manches gagnantes
- La lance pèse : elle se baisse quelques secondes avant le choc. Trop tôt, le bras fatigue, la pointe tremble puis tombe
- Tout s'entrechoque : la lance bute sur le cheval, la barrière, le sol et l'adversaire, l'écu aussi. Les deux lances se touchent, et un coup sec écarte celle d'en face
- Une tactique avant chaque charge (à fond, en retenue, en feinte), à choisir d'après l'attitude de l'adversaire
- Des chevaliers à percer à jour, chacun avec sa manie
- Vibrations des manettes en VR et du téléphone sur Android, réglables (sans, douces, fortes). Safari sur iPhone ne les permet pas
- L'estoc : pousser la lance juste avant le choc, quand le cercle se referme sur le repère
- L'adversaire change de garde : son écu protège une zone et en découvre une autre
- L'armure s'abîme : écu fendu puis brisé, épaulière, cimier, heaume arraché
- Cinq duels, chacun avec sa difficulté (lance de chêne, cheval nerveux, soleil de face, finale de nuit)
- Après chaque passe, gagnée, perdue ou ratée, les deux coups sont rejoués au ralenti avec ce que chacun a donné, à tourner et à rembobiner
- Une quintaine pour s'entraîner

En VR, le temps ralentit à l'approche et une seule consigne s'affiche à la fois au-dessus de l'adversaire. Un écu rouge à couvrir, un anneau doré à viser, et la lance frappe ce que la main montre. L'écu devient transparent quand il cache la vue. La toute première charge se joue pas à pas.

Commandes : serrer la manette sur la lance pour partir (main droite ou gauche au choix dans les réglages), l'écu suit l'autre manette, A ou X pour se recentrer, B ou Y pour la pause.

À l'écran, on joue derrière son chevalier et le temps ralentit à l'approche. Sur téléphone : toucher « Baisse » à l'approche, glisser pour viser un point de son corps, toucher « Frappe » quand le cercle se referme, et choisir la hauteur de l'écu (tête, buste, ventre). À la souris : cliquer pour baisser la lance, viser, cliquer encore pour frapper, flèches haut et bas pour l'écu, espace pour esquiver. La toute première charge se joue pas à pas. Le jeu s'installe sur l'écran d'accueil.

## Fichiers

- `index.html` : le jeu complet, en une seule page (c'est elle qui est en ligne)
- `version.json` : numéro de version
- `manifest.webmanifest`, `icone-*.png` : installation sur l'écran d'accueil
- `sons/` : sabot, foule, ovation, chute en armure, lance brisée, hennissement, trébuchet, treuil, boulet, tour qui s'écroule, corne, flèches, épées et musique du tournoi, créés avec ElevenLabs (elevenlabs.io), offre gratuite, usage non commercial
- `source/` : le code d'origine, rangé par parties
- `construire.py` : fabrique `index.html` et `version.json` à partir de `source/` (`python3 construire.py`)

Aucun modèle ni image à charger, tout est calculé par le jeu, sauf les sons du dossier `sons/`. Moteur 3D Babylon.js chargé depuis jsDelivr, polices Grenze et Grenze Gotisch (SIL OFL) depuis Google Fonts.

## Interface commune

Les menus suivent la même feuille de style dans tous les jeux Ludaro (interface/interface.css). L'original est dans le dépôt `ludaro`, `commun/interface.css`. Ici, on ne règle que les couleurs, avec les variables `--ui-*`.

## Espagnol

Les sources restent en français. `langue.json` donne l'espagnol de chaque texte et `langue.py` fabrique la page bilingue (mode d'emploi en tête du fichier). `construire.py` s'en charge.
