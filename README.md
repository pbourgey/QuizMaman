# Le voyage des Dadous

Un quiz sur une carte interactive : il faut trouver le pays où on part.
Chaque mauvaise réponse donne un indice de plus en plus évident.

Site : https://pbourgey.github.io/QuizMaman/

## Personnaliser le quiz

Tout est dans [`src/config.ts`](src/config.ts) : le pays à trouver, la phrase finale, et, pour chaque erreur, l'indice et le GIF affichés.

## La photo d'accueil

Le dépôt est public, donc la photo n'y est stockée que **chiffrée**, dans `public/photo.enc`.
Le site la déchiffre dans le navigateur avec le mot de passe de la famille, puis le retient sur l'appareil.
Les majuscules, les accents, les espaces, les tirets et les barres obliques ne comptent pas.
Si c'est une date, l'année peut s'écrire sur deux ou quatre chiffres.

Pour changer la photo ou le mot de passe (8 lettres ou chiffres au minimum) :

```bash
MOT_DE_PASSE="nouveau mot de passe" npm run photo -- chemin/vers/la-photo.jpg
```

Ne mets jamais la photo d'origine ni le mot de passe dans le dépôt.

## Développer

```bash
npm install
npm run dev
```

- `npm test` lance les tests.
- `npm run carte` refabrique `src/countries.json`, le tracé des pays, à partir de `scripts/build-map.mjs`.

Chaque envoi sur `main` publie le site sur GitHub Pages.

## Crédits

- Frontières : [Natural Earth](https://www.naturalearthdata.com/), via [world-atlas](https://github.com/topojson/world-atlas).
- GIF : [GIPHY](https://giphy.com/).
- Confettis : [canvas-confetti](https://github.com/catdad/canvas-confetti).
