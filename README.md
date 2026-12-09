# Lean Startup — Lyftu

Landing page interactive de Lyftu, une plateforme de suivi sportif entre professionnels et pratiquants.

## Aperçu

La page suit le parcours : hero vidéo → problème → promesse → solution (démo interactive de l'application) → marché, concurrence et avis → vidéo → professionnels → inscription fictive à la bêta.

Les témoignages de la section « avis » sont des exemples à remplacer par les verbatims des entretiens.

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

Le projet est une page statique dans `landing-page/`. Servez ce dossier avec un serveur HTTP local (par exemple `python3 -m http.server` depuis `landing-page/`) pour que la vidéo du hero se charge.

