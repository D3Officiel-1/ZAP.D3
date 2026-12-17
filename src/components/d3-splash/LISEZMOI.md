# Splash 3D D3 EPARGNE (thème clair)

Deux fichiers, aucune bibliothèque. Le fond est blanc pur (#ffffff).

## Intégration dans la PWA

1. Copie `d3-splash.css` et `d3-splash.js` à la racine publique de l'app (là où se trouve `index.html`).

2. Dans le `<head>` de `index.html` :

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600&family=Unbounded:wght@600;800;900&display=swap">
<link rel="stylesheet" href="/d3-splash.css">
```

3. Tout premier élément du `<body>` (avant le reste de l'app), pour que le splash apparaisse tout de suite :

```html
<script src="/d3-splash.js"></script>
```

Le splash s'insère tout seul, joue l'animation (environ 4,4 s), puis disparaît dès que la page est entièrement chargée. Il ne se rejoue pas pendant la même session.

## Continuité avec l'écran de lancement du système

Dans `manifest.webmanifest`, mets le même blanc pour éviter un flash de couleur au démarrage :

```json
{ "background_color": "#ffffff", "theme_color": "#ffffff" }
```

## Mode hors ligne

Ajoute `/d3-splash.css` et `/d3-splash.js` à la liste de précache du service worker. Pour que les polices du splash fonctionnent hors ligne, mets aussi Unbounded et Manrope en cache (ou héberge-les toi-même).

## Réglages

Tout est facultatif. Ajoute l'élément suivant dans le HTML pour changer le comportement :

```html
<div id="d3-splash" class="d3s" data-auto="false" data-once="false"></div>
```

- `data-auto="false"` : le splash ne se ferme pas tout seul, tu appelles `D3Splash.hide()` quand ton app est prête.
- `data-once="false"` : le splash se joue à chaque chargement, pas seulement à la première ouverture de la session.

API : `D3Splash.play()` rejoue, `D3Splash.hide()` lance la sortie. Deux événements sont émis sur `document` : `d3splash:hide` quand la sortie démarre et `d3splash:done` quand le splash a disparu.

## Transition vers la page suivante (par exemple /welcome)

Le splash se termine sur du blanc pur, comme ta page. Pour enchaîner avec `/welcome`, écoute `d3splash:hide` (la sortie démarre, il reste environ 1,4 s de fondu) et lance l'entrée de ta page à ce moment-là. Tu peux aussi mettre `data-auto="false"` et appeler `D3Splash.hide()` toi-même quand ton routeur est prêt.

## Personnalisation

- Couleurs : variables en haut de `d3-splash.css` (`--leaf*` pour le monogramme, `--gold*` pour les pièces, `--ink` pour le texte).
- Durée : les délais des animations sont dans la section « Chronologie » du CSS. Les utilisateurs qui ont activé « réduire les animations » voient le splash sans mouvement.
