# Amaïssa Cos — site e-commerce

Projet Next.js prêt à héberger.

## Lancer en local

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000

## Héberger en ligne (le plus simple : Vercel, gratuit)

1. Créer un compte sur https://vercel.com
2. Créer un dépôt GitHub avec ce dossier (ou glisser-déposer le dossier
   directement sur vercel.com — pas besoin de GitHub pour un premier essai)
3. Vercel détecte automatiquement Next.js, aucune configuration nécessaire
4. Cliquer "Deploy" → le site est en ligne en 1-2 minutes avec une URL
   du type amaissa-cosmetics.vercel.app
5. Vous pourrez ensuite brancher votre propre nom de domaine
   (ex: amaissacosmetics.com) dans les réglages du projet Vercel

## ⚠️ Important avant d'ouvrir le site au public

Le dashboard admin (mot de passe `amaissa2026`) sauvegarde actuellement
ses données dans le `localStorage` du navigateur — c'est-à-dire que les
changements que vous faites (stock, promo, nouveaux produits) ne sont
visibles que **sur votre propre appareil**, pas pour vos clients.

Pour que vos changements soient visibles par tout le monde, il faut
brancher une vraie base de données. Options simples, gratuites au
démarrage :
- **Supabase** (recommandé, le plus simple à brancher à Next.js)
- **Firebase Firestore**

Le code est organisé pour que ce branchement soit rapide : il suffit
de remplacer les 2 fonctions `storage.get` et `storage.set` tout en
haut de `app/page.jsx` par de vrais appels à votre base de données.
Je peux vous aider à faire ce branchement dès que vous êtes prêt.

De même, le mot de passe admin est vérifié uniquement dans le
navigateur (pas de vraie sécurité serveur) — à remplacer par une
vraie authentification avant un lancement public sérieux.

## Structure

```
app/
  layout.jsx     → structure HTML de base
  page.jsx        → tout le site (une seule page pour l'instant)
public/
  images/         → toutes les photos, en haute qualité
```
