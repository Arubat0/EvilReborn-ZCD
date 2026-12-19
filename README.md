# EvilReborn ZCD

Site pour Zombie Castle Defense (Roblox) : calculateur de raid, Mon build, publication de builds, liste des joueurs et panel admin.
Il est fait pour être hébergé gratuitement sur **GitHub Pages**, avec **Supabase** pour les comptes Discord, les builds partagés et les admins.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Le site |
| `gh.js` | La connexion à Supabase (Discord, builds, annonces, admins) |
| `config.js` | Tes deux clés Supabase, **à remplir** |
| `supabase.sql` | La base de données et ses règles de sécurité |
| `logo.jpg`, `bg.jpg`, `fav.png` | Logo, bannière et icône d'onglet |

## Mise en route (environ 20 minutes)

### 1. Créer le projet Supabase
1. Crée un compte sur supabase.com, puis **New project** (offre gratuite).
2. Ouvre **SQL Editor > New query**, colle tout le contenu de `supabase.sql` et clique sur **Run**.

### 2. Activer la connexion Discord
1. Va sur discord.com/developers/applications, clique sur **New Application** et donne-lui le nom « EvilReborn ZCD ».
2. Dans **OAuth2**, ajoute le Redirect suivant : `https://TON-PROJET.supabase.co/auth/v1/callback`. Remplace TON-PROJET par l'identifiant de ton projet Supabase.
3. Copie le **Client ID** et le **Client Secret**.
4. Dans Supabase, ouvre **Authentication > Sign In / Providers > Discord**, active Discord, colle les deux valeurs et enregistre.

### 3. Mettre le site sur GitHub
1. Crée un dépôt GitHub (par exemple `EvilReborn-ZCD`) et envoie-y tous les fichiers de ce dossier.
2. Ouvre **Settings > Pages**, choisis **Deploy from a branch**, la branche `main` et le dossier `/ (root)`, puis enregistre.
3. Ton site sera en ligne à l'adresse `https://TON-PSEUDO.github.io/EvilReborn-ZCD/`.

### 4. Relier le site à Supabase
1. Dans Supabase, ouvre **Project Settings > API** et copie la **Project URL** et la clé **anon public**.
2. Colle-les dans `config.js`, puis renvoie ce fichier sur GitHub.
3. Dans Supabase, ouvre **Authentication > URL Configuration**. Mets l'adresse de ton site dans **Site URL**, et ajoute-la aussi dans **Redirect URLs**.

La clé « anon » est faite pour être visible dans le code : ce sont les règles de `supabase.sql` qui protègent les données.

### 5. Te nommer propriétaire
1. Ouvre ton site et clique sur **Connexion Discord**.
2. Dans Supabase, retourne dans **SQL Editor** et lance la requête suivante, avec ton nom Discord à la place de TonPseudoDiscord :
   ```sql
   insert into public.admins (user_id, role)
   select id, 'owner' from public.profiles where name = 'TonPseudoDiscord';
   ```
3. Recharge le site : l'onglet **Admin** apparaît.

## Ajouter un admin
1. La personne ouvre le site et clique une fois sur **Connexion Discord**.
2. Ouvre **Admin > Équipe**. Elle apparaît dans la liste des membres : clique sur **Nommer admin**.
3. Pour retirer un admin, clique sur **Retirer** dans la même carte.

Seul le propriétaire peut nommer ou retirer des admins. Chaque action est notée dans le **Journal des actions**.

## Qui peut faire quoi

| | Visiteur | Connecté (Discord) | Admin | Propriétaire |
|---|---|---|---|---|
| Calculateur, Mon build, Historique | ✓ | ✓ | ✓ | ✓ |
| Voir et comparer les builds des joueurs | ✓ | ✓ | ✓ | ✓ |
| Signaler un build | ✓ | ✓ | ✓ | ✓ |
| Publier un build, supprimer les siens | | ✓ | ✓ | ✓ |
| Panel admin : supprimer ou garder les builds, modifier les annonces | | | ✓ | ✓ |
| Nommer ou retirer des admins | | | | ✓ |

## Différences avec la version sur Claude
- **Lecture des captures** : elle n'existe pas sur GitHub, parce qu'elle demande une IA payante côté serveur. Les stats se remplissent à la main.
- **Données personnelles** : ton build, tes raids et ton historique restent dans ton navigateur, comme avant.
