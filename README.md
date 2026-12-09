# Lean Startup — Lyftu

Landing page interactive de Lyftu, une plateforme de suivi sportif entre professionnels et pratiquants.

## Aperçu

La page suit le parcours : hero vidéo → problème → promesse → solution (démo interactive de l'application) → marché, concurrence et avis → vidéo → professionnels → inscription fictive à la bêta.

Les témoignages de la section « avis » sont des exemples à remplacer par les verbatims des entretiens.

Site public : [lyftu.edouardmouret.fr](https://lyftu.edouardmouret.fr)

## Prototypes

- `landing-page/index.html` : landing page marketing.
- `mvp/index.html` : première itération fonctionnelle de l'espace sportif, en wireframe noir et blanc.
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

## Direction artistique

Les éléments de la DA sont dans `DA/` : logos (plans de travail 7, 9, 11, 12), motif du trait (plan de travail 13), couleurs (`codecouleur.css` : `#1cec84`, `#defe5a`) et polices.
La landing utilise Ring Rome Medium pour les titres et Outfit pour le reste (copies dans `landing-page/fonts/`).
La version démo de Ring Rome n'a ni accents ni ponctuation : la page les dessine en CSS par-dessus les lettres de base. Pour un usage public, il faudra la licence complète de la police.
