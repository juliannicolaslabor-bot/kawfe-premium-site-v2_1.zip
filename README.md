# Kawfe Premium — Site V2.1

## Pourquoi chez toi ça s'affichait "tout simple" ?
En général c'est parce que tu ouvres le fichier depuis un aperçu (ou un endroit qui ne charge pas les fichiers `assets/`)
ou parce que `fetch(config.json)` est bloqué en mode fichier.

✅ Cette V2.1 règle ça : la config est chargée via `config.js` (donc ça marche même en ouvrant `index.html` directement).

## Déploiement GitHub + Vercel
- Upload tous les fichiers à la racine du repo (pas dans un sous-dossier)
- Vercel → New Project → Import repo → Deploy (Framework: Other)

## Personnalisation
- `config.json` : texte, services, liens Stripe, avis
- `assets/images/` : photos du carrousel
