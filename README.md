# Amaïssa Cos — site e-commerce

Projet Next.js prêt à héberger, avec dashboard admin partagé (Supabase).

## 1. Créer la base de données Supabase (5-10 min, gratuit)

1. Allez sur **supabase.com** → **Start your project** → connectez-vous avec GitHub ou Google
2. Cliquez **New Project**
   - Nom : `amaissa-cos` (ou ce que vous voulez)
   - Mot de passe base de données : générez-en un et **notez-le quelque part** (pas besoin de le retenir par cœur, juste le garder au cas où)
   - Région : choisissez la plus proche (Europe si dispo)
   - Cliquez **Create new project** → patientez ~2 minutes que le projet se prépare

3. Une fois le projet prêt, allez dans **SQL Editor** (menu de gauche) → **New query**
4. Collez exactement ceci, puis cliquez **Run** :

```sql
create table kv_store (
  key text primary key,
  value text not null,
  updated_at timestamptz default now()
);

alter table kv_store enable row level security;

create policy "Public read" on kv_store for select using (true);
create policy "Public write" on kv_store for insert with check (true);
create policy "Public update" on kv_store for update using (true);
```

Ça crée la table qui stockera vos produits ajoutés, promotions et
statuts de stock — visible et modifiable par le site pour tout le monde.

⚠️ Ces règles ("Public write") permettent à n'importe qui connaissant
l'adresse technique de la base d'y écrire — c'est cohérent avec le
niveau de sécurité actuel du site (mot de passe admin vérifié seulement
côté navigateur). Ça convient pour démarrer et tester en vrai, mais
avant un lancement à grande échelle, il faudra sécuriser ça avec une
vraie authentification. Je peux vous aider à faire ça plus tard.

5. Allez dans **Settings** (roue crantée, en bas à gauche) → **API**
6. Notez ces deux valeurs, vous en aurez besoin juste après :
   - **Project URL** (ressemble à `https://xxxxx.supabase.co`)
   - **anon public** key (une longue chaîne de caractères sous "Project API keys")

## 2. Ajouter ces valeurs au projet

### En local (pour tester avec `npm run dev`)
Copiez `.env.local.example` en `.env.local`, et remplissez avec vos
vraies valeurs notées à l'étape 1.

### En ligne (Vercel)
1. Sur vercel.com → votre projet → **Settings → Environment Variables**
2. Ajoutez :
   - `NEXT_PUBLIC_SUPABASE_URL` = votre Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = votre clé anon public
3. Redéployez le projet (voir plus bas)

## 3. Lancer en local

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000

## 4. Héberger / redéployer en ligne (Vercel)

Puisque le projet est déjà en ligne sur Vercel, deux options :

**Option simple (comme la première fois)** : sur vercel.com, dans votre
projet existant, remplacez les fichiers en re-uploadant ce dossier
(glisser-déposer à nouveau), OU connectez le projet à un dépôt GitHub
pour que les mises à jour futures se déploient automatiquement.

**Après tout changement de code ou d'ajout des variables Supabase**,
un redéploiement est nécessaire pour que le site en ligne prenne en
compte les changements — pensez à "Redeploy" depuis l'onglet
Deployments si les variables d'environnement viennent d'être ajoutées.

## Structure

```
app/
  layout.jsx        → structure HTML de base
  page.jsx           → tout le site (une seule page pour l'instant)
lib/
  supabaseClient.jsx → connexion à la base de données partagée
public/
  images/            → toutes les photos, en haute qualité
.env.local.example    → modèle pour vos identifiants Supabase
```

## Ce qui est maintenant partagé entre tous les visiteurs

- Produits ajoutés depuis l'admin
- Statut "rupture de stock" par produit
- Promotions par produit (prix réduit)
- Produits masqués
- Bannière promo générale

Le panier et les favoris restent, eux, propres à chaque visiteur
(normal — chacun a son propre panier).
