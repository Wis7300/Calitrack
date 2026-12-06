# CaliTrack – suivi de calisthénie (PWA)

Application 100 % locale : pas de compte, pas de serveur, pas de pub. Données dans le navigateur (localStorage), utilisable hors ligne.

## Lancer en local
`python3 -m http.server 8000` dans ce dossier, puis ouvrir http://localhost:8000 (un service worker exige http://localhost ou https).

## Héberger gratuitement
GitHub Pages (dépôt → Settings → Pages), Netlify Drop (glisser le dossier) ou Cloudflare Pages : l'adresse obtenue est en https, requis pour l'installation.

## Installer sur Android
Ouvrir l'adresse dans Chrome → menu ⋮ → « Installer l'application » (ou « Ajouter à l'écran d'accueil »). Ouvrir une fois en ligne : ensuite tout fonctionne hors ligne.

## Structure
- `index.html` : coquille ; `style.css` : thème sombre ; `manifest.webmanifest` + `sw.js` : PWA (cache hors ligne, mise à jour au chargement suivant ; changer `calitrack-v1` dans `sw.js` pour forcer un renouvellement).
- `app.js` : `LIB` (bibliothèque d'exercices, ordre = niveaux), état `S` sauvegardé à chaque modification, vues (accueil, séance, exercices, historique), actions `A`, chrono `T`, suggestion de progression `suggest()` (seuil atteint sur les 2 dernières séances, jamais imposée).

## Sauvegarde
Accueil → « Exporter (JSON) » / « Importer ». Vider les données du navigateur efface l'historique : exporte régulièrement.

## Limites
Pas de synchronisation entre appareils (export/import manuel) ; pas de notifications push du chrono (vibration à la fin du repos si l'écran est allumé).
