# Pollen · DÉMÉTER (site, version 1)

Site vitrine de Pollen avec la consultation de DÉMÉTER (texte et photo).

## Lancer en local
```
npm install
npm run dev
```
La consultation a besoin de la fonction serveur `api/demeter.js` : en local, lance `vercel dev` plutôt que `npm run dev`.

## Mettre en ligne (Vercel)
1. Importer le dépôt sur vercel.com, dossier racine : `pollen`.
2. Variables d'environnement :
   - `ANTHROPIC_API_KEY` : ta clé API (console.anthropic.com).
   - `DEMETER_PROMPT` : le texte complet du prompt DÉMÉTER (le SKILL.md demeter-pollen).
3. Déployer.

Le dépôt est **public** : ne jamais y mettre le prompt, le Carnet ni la table FlavorDB. Ils restent dans les variables d'environnement.
Sans `DEMETER_PROMPT`, DÉMÉTER tourne avec un prompt court de secours.
