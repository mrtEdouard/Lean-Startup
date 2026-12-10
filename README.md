# Lean Startup — Lyftu

Landing page interactive de Lyftu, une plateforme de suivi sportif entre professionnels et pratiquants.

## Aperçu

La page suit le parcours : hero → problème → promesse → solution (captures du MVP : téléphone côté sportif, écran d'ordinateur côté pro, dans `img/`) → nos avantages → inscription fictive à la bêta. Chaque étape existe en version sportif et en version professionnel.

Les sources des chiffres 80 % (sportifs) et 70 % (pros) restent à compléter.

Deux parcours : dans le hero, le sélecteur « Je suis un sportif / professionnel » adapte le problème, la promesse, la solution (démo de l'appli ou tableau de suivi pro) et le formulaire d'inscription. Le choix est mémorisé et partageable par lien (`?profil=pro` ou `?profil=sportif`).

Site public : [lyftu.edouardmouret.fr](https://lyftu.edouardmouret.fr)

## Prototypes

- `landing-page/index.html` : landing page marketing.
- `mvp/index.html` : espace sportif aux couleurs de la DA (Ring Rome, Outfit, vert #1cec84), avec lecteur de séance plein écran (schémas animés, répétitions, repos, bilan envoyé au pro). Ouvrir directement le fichier ou le servir en statique.
- `frontend/` : application Angular 22 avec authentification fictive et espaces patient/professionnel.

## Lancer localement

### Application Angular

Lancez l'application Angular :

```bash
cd frontend
npm install
npm start
```

Le MVP est disponible sur `http://localhost:4200/`. Le build de production se génère avec `npm run build`.

### Landing page

Le projet est une page statique dans `landing-page/`. Servez ce dossier avec un serveur HTTP local (par exemple `python3 -m http.server` depuis `landing-page/`) pour que les polices et les scripts se chargent correctement.

## Direction artistique

Les éléments de la DA sont dans `DA/` : logos (plans de travail 7, 9, 11, 12), motif du trait (plan de travail 13), couleurs (`codecouleur.css` : `#1cec84`, `#defe5a`) et polices.
La landing utilise Outfit (titres en Bold), copiée dans `landing-page/fonts/`. Elle propose un mode clair et un mode sombre (bouton en haut à droite, choix mémorisé).
Le trait du plan de travail 13 est une seule courbe continue (B-spline) : il se trace au chargement dans le hero, puis suit le scroll sur toute la page avec une boucle entre chaque section. À la souris, il se bombe très légèrement, sans rebond, pour s'écarter du curseur.
Sur ordinateur : défilement doux (sans calage forcé sur les sections), menu burger qui apparaît dès que la barre de navigation sort de l'écran, curseur en point lumineux, aura qui suit la souris et lueurs d'ambiance inspirées du plan de travail 9 dans le hero. Sur mobile, le menu burger est toujours visible. Les effets de souris sont désactivés sur écran tactile et si l'utilisateur réduit les animations.
