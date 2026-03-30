# CrossPlanning 🎬🍳

Outil de coordination de tournages vidéo entre Rennes et Le Mans.

## Déploiement rapide

### 1. Supabase (base de données gratuite)
- Créez un compte sur [supabase.com](https://supabase.com)
- Créez un nouveau projet (Region: West EU)
- Allez dans **SQL Editor** → collez le contenu de `supabase-schema.sql` → Run
- Allez dans **Settings → API** → copiez l'URL et la clé anon

### 2. Configurer les clés
- Copiez `.env.example` en `.env`
- Collez votre URL et clé Supabase dedans

### 3. Déployer sur Vercel
- Allez sur [vercel.com](https://vercel.com)
- Glissez-déposez ce dossier entier
- Ajoutez les variables d'environnement (VITE_SUPABASE_URL et VITE_SUPABASE_KEY)
- C'est en ligne !

## Codes d'accès
| Rôle | Nom | Code |
|------|-----|------|
| Admin | — | ADMIN |
| Vidéaste | Milan | MILAN |
| Vidéaste | Sacha | SACHA |
| Vidéaste | Orlo | ORLO |
| Vidéaste | Philippe | PHILIPPE |
| Vidéaste | Eli | ELI |
| Cuisinier | Brynn | BRYNN |
| Cuisinier | Bintou | BINTOU |
| Cuisinier | Joseph | JOSEPH |
| Cuisinier | Michel | MICHEL |
| Cuisinier | Nicole | NICOLE |
| Cuisinier | Sylvette | SYLVETTE |
