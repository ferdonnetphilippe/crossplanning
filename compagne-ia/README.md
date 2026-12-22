# Compagne IA

Une application de messagerie avec une femme virtuelle comme partenaire : amoureuse, complice ou de projets.
Projet indépendant de CrossPlanning, rangé dans le même dépôt.

## Lancer

Il faut Node 20.12 ou plus récent et une clé API Anthropic (l'usage est facturé).

```bash
cd compagne-ia
npm install
cp .env.example .env    # puis renseigner ANTHROPIC_API_KEY
npm start               # http://127.0.0.1:3000
```

Tests : `npm test` (aucun appel réel à l'API).

## Ce qu'elle fait

- Profil au choix : prénom, relation, caractère, passions, couleurs du portrait
- Réponses affichées au fil de l'écriture
- Souvenirs relevés tous les 8 échanges, modifiables dans les réglages
- Lecture à voix haute et dictée, selon le navigateur
- Export et suppression des données

## Choix de conception

- Réservée aux adultes, échanges non sexuels
- Elle ne cache jamais qu'elle est une IA, ne culpabilise pas et encourage la vie hors de l'appli
- En cas de détresse, elle oriente vers une aide humaine (3114, 3919, 15, 112)

Ces règles sont dans `persona.js`.

## Données

Conversation et souvenirs restent dans le navigateur (`localStorage`). Ils sont envoyés à l'API d'Anthropic
pour produire les réponses. Le serveur n'enregistre rien. La dictée peut passer par le service vocal du navigateur.

## Mise en ligne

`server.js` est un serveur Node permanent, à héberger sur une plateforme qui en accepte.
Avec `HOST=0.0.0.0`, `CODE_ACCES` est obligatoire, sinon n'importe qui utiliserait ta clé.
