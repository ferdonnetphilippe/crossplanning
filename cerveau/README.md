# Pollen

Application de cuisine gratuite : vingt cerveaux de cuisiniers imaginaires proposent des plats, votent, se contredisent, puis apprennent des dégustations. Sans serveur, sans compte, sans clé d'API : l'hébergement statique suffit et chaque utilisation coûte zéro.

- `data.js` : 263 ingrédients, 20 cerveaux, 60 intuitions, 340 classiques à revisiter, 32 familles de plats (tarte, gratin, curry…) à combiner avec tout ingrédient, 31 bases culinaires.
- `engine.js` : lecture de la demande, propositions, votes, apprentissage, sommeil, rêve.
- `cuisson.js` : doses et modes de cuisson. `fiche.js` : la fiche technique (denrées par élément, matériel, phases, contrôles). `gestes.js` : 59 gestes techniques expliqués, reconnus dans les étapes. Textes originaux.
- `app.js`, `index.html` : l'écran. `sw.js`, `manifest.webmanifest` : installation et mode hors ligne.
- `essais.mjs` : `node cerveau/essais.mjs` (ou `plats` et `palais` séparément, à lancer en parallèle).

Essayer sur sa machine : `python3 -m http.server -d cerveau`. En ligne : publier le dossier `cerveau/` tel quel, sans étape de construction.

## Ce qu'il apprend

Une dégustation notée corrige l'écart entre le vote du conseil et la bouche : liens entre ingrédients, goûts de la personne, exigences de chaque cerveau, écoute accordée à chacun. Toutes les cinq dégustations il oublie les liens faibles, transmet du meilleur cerveau au moins fiable et rêve une paire jamais goûtée. La mémoire reste dans le navigateur.

Un plat inconnu s'apprend en donnant son nom et ses ingrédients essentiels ; il rejoint alors les classiques de la personne.

## Le pourcentage

C'est un rang, pas une note de goût : la part des idées imaginées pour la même demande que le plat dépasse au vote du conseil. « 90 % et plus » ne montre que le meilleur dixième.

## Données et droits

Les profils sont des lectures de cuisinier écrites pour ce projet, pas des mesures. Ne pas y verser FlavorDB (CC BY-NC-SA : usage commercial interdit). Les cerveaux sont des personnages, avec leurs propres intuitions de cuisine. Aucun chef réel n'est nommé et aucune recette n'est copiée. Polices Caprasimo et Figtree : licence SIL OFL, jointe dans `fonts/`.
