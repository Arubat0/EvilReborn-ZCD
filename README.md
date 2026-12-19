# EvilReborn ZCD

Site pour Zombie Castle Defense (Roblox) : calculateur de raid, Mon build, publication de builds, liste des joueurs et panel admin.
Il est fait pour être hébergé gratuitement sur **GitHub Pages**, avec **Supabase** pour les comptes Discord, les builds partagés et les admins.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Le site |
| `i18n.js` | La version anglaise (bouton FR / EN) |
| `ocr.js` | La lecture des captures de carte d'arme |
| `gh.js` | La connexion à Supabase (Discord, builds, annonces, admins) |
| `config.js` | Tes deux clés Supabase, **à remplir** |
| `supabase.sql` | La base de données complète et ses règles de sécurité (pour une nouvelle installation) |
| `permissions.sql`, `mise-a-jour-2.sql` | Les anciennes mises à jour, si ta base existait déjà avant |
| `mise-a-jour-3.sql` | Builds liés au compte, commentaires, visites, anti-spam : **à lancer dans tous les cas**, après `supabase.sql` |
| `mise-a-jour-4.sql` | Pseudo et pseudo Roblox modifiables dans Réglages : **à lancer aussi**, après `mise-a-jour-3.sql` |
| `mise-a-jour-5.sql` | Favoris, abonnements, tier list, signalement de commentaires, annonces programmées : **à lancer aussi**, après `mise-a-jour-4.sql` |
| `og.jpg` | L'image d'aperçu quand on colle le lien sur Discord |
| `cores/` | Les icônes des 16 cores |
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

## Ajouter un admin et choisir ses permissions
1. La personne ouvre le site et se connecte une fois (bouton **Connexion**, avec Discord ou par e-mail).
2. Va dans **Admin > Équipe** et clique sur **Nommer admin** à côté de son nom.
3. Coche les permissions à lui donner, puis clique sur **Confirmer** :
   - **Supprimer des builds**
   - **Gérer les signalements** (garder un build signalé)
   - **Modifier les annonces** de l'accueil
   - **Voir le journal** des actions
   - **Gérer les codes** du jeu
   - **Lire les avis** des joueurs
   - **Bannir des joueurs**
4. Pour changer ses permissions plus tard, coche ou décoche une case sous son nom : le changement est immédiat.
5. Pour retirer un admin, clique sur **Retirer**.

Seul le propriétaire peut nommer des admins et choisir leurs permissions. Les permissions sont vérifiées par Supabase : une case décochée bloque vraiment l'action, elle ne fait pas que cacher le bouton. Chaque changement est noté dans le journal.

## Connexion par e-mail et mot de passe
En plus de Discord, les joueurs peuvent créer un compte avec leur e-mail, un pseudo et un mot de passe.
- Dans Supabase, **Authentication > Sign In / Providers > Email** doit être activé.
- Si **Confirm email** est activé, chaque nouveau compte reçoit un e-mail de confirmation à ouvrir avant de se connecter.
- Le lien « Mot de passe oublié ? » envoie un e-mail pour choisir un nouveau mot de passe.
- Le service d'e-mail gratuit de Supabase n'envoie que quelques e-mails par heure. Pour une grosse communauté, branche ton propre service d'envoi dans **Authentication > Emails > SMTP Settings**, ou désactive **Confirm email**.

## Annonces automatiques sur Discord
1. Sur Discord, ouvre les **Paramètres du salon** > **Intégrations** > **Webhooks** > **Nouveau webhook**, puis **Copier l'URL du webhook**.
2. Sur le site, va dans **Admin > Annonces sur Discord**, colle l'adresse, clique sur **Enregistrer**, puis sur **Tester**.
3. Ensuite, chaque nouveau build et chaque annonce publiée sont postés dans ce salon. Seul le propriétaire voit ce réglage, et l'adresse reste cachée dans Supabase.

## Qui peut faire quoi

| | Visiteur | Connecté (Discord ou e-mail) | Admin | Propriétaire |
|---|---|---|---|---|
| Calculateur, Mon build, Historique | ✓ | ✓ | ✓ | ✓ |
| Voir et comparer les builds des joueurs | ✓ | ✓ | ✓ | ✓ |
| Voir les codes, le classement et les profils | ✓ | ✓ | ✓ | ✓ |
| Signaler un build | ✓ | ✓ | ✓ | ✓ |
| Voter, donner son avis | | ✓ | ✓ | ✓ |
| Publier un build, supprimer les siens | | ✓ | ✓ | ✓ |
| Panel admin : builds, annonces, journal, codes, avis, bannissements, statistiques | | | selon ses permissions | ✓ |
| Annonces sur Discord | | | | ✓ |
| Nommer, retirer des admins et choisir leurs permissions | | | | ✓ |

## Le calcul du DPS
- Il reprend la formule de ZCD Analytics : cadence, chargeur, rechargement, critiques, double tir et tueur de géants.
- Les cores qui comptent contre un boss sont inclus : **Combo**, **Économiseur de munitions**, **Brûler**, et **Tir lointain** ou **Combat rapproché** selon la distance au boss choisie dans Mon build.
- Les autres cores (Vitalité, Givre, Poison…) sont affichés avec leur description, mais ne changent pas le DPS.
- Les valeurs par tier sont dans `index.html`, dans la liste `CORES`.

## Différences avec la version sur Claude
- **Joueur banni** : un joueur banni ne peut plus publier, voter, signaler ni donner son avis. Les admins ne peuvent pas être bannis.
- **Lecture des captures** : sur GitHub, elle se fait dans le navigateur du joueur avec Tesseract (gratuit, sans serveur). Elle lit la carte d'arme (arme, skin, rareté, stats) et les fiches d'accessoires (emplacement, rareté, 3 stats avec leur rank, core et tier). On peut mettre plusieurs captures d'un coup. Le moteur se télécharge au premier usage (quelques Mo).
- **Données personnelles** : tes raids et ton historique restent dans ton navigateur. « Mes builds » est enregistré dans ton compte quand tu es connecté.

## Mise à jour 3
1. Dans Supabase, **SQL Editor** > **New query** : colle tout `mise-a-jour-3.sql`, puis **Run**. Le script peut être relancé sans risque.
2. Sur GitHub, envoie `index.html`, `gh.js`, `i18n.js`, `ocr.js`, `og.jpg` et le dossier `cores` (**Add file** > **Upload files**, puis **Commit changes**).
3. Recharge le site avec **Ctrl + Maj + R**.

Ce qu'elle ajoute :
- **Builds liés au compte** : une fois connecté, « Mes builds » te suit sur tous tes appareils (30 au maximum).
- **Lien de partage** : le bouton **Partager** d'un build copie un lien qui ouvre directement sa fiche.
- **Commentaires** sous chaque build (il faut être connecté). Chacun peut supprimer les siens, et les admins avec la permission de supprimer des builds peuvent tous les supprimer.
- **Codex des cores** : un onglet avec les 16 cores, leur effet et leur valeur à chaque tier.
- **Aperçu sur Discord** : l'image `og.jpg` s'affiche quand on colle le lien. Discord garde les aperçus en mémoire un moment : un lien déjà collé peut mettre du temps à changer.
- **Point vert sur Codes** quand un nouveau code est arrivé depuis ta dernière visite.
- **Compteur de visites** dans le panel Admin : chaque navigateur compte une fois par jour, avec un graphique sur 14 jours.
- **Anti-spam** : 5 builds publiés en 10 minutes (30 par jour), 5 commentaires par minute (60 par jour), 3 avis en 10 minutes (15 par jour). Signaler demande d'être connecté, une fois par build.
- **Sauvegarde** : dans le panel Admin, un bouton télécharge toutes les données du site dans un fichier `.json`.

Bon à savoir : sur l'offre gratuite, Supabase met le projet en pause après une semaine sans aucune visite. Il suffit de le relancer depuis le tableau de bord Supabase.

## Mise à jour 4 (onglet Réglages)
1. Dans Supabase, **SQL Editor** > **New query** : colle tout `mise-a-jour-4.sql`, puis **Run**. Le script peut être relancé sans risque.
2. Sur GitHub, envoie `index.html`, `gh.js` et `i18n.js`, puis recharge le site avec **Ctrl + Maj + R**.
3. Dans le panel Admin, colle le lien d'invitation de ton serveur dans la carte **Lien du serveur Discord**.

Ce qu'elle ajoute :
- **Mon compte** : pseudo affiché, pseudo Roblox, stats et déconnexion.
- **Affichage** : 11 couleurs rangées par style (Horreur, Fantastique, Nature, Classique), nombres courts ou complets, taille du texte, moins d'animations, onglet ouvert au lancement. Ces choix restent dans le navigateur du joueur.
- **Communauté** : bouton vers ton serveur Discord et notes de toutes les mises à jour du site.
- **Aide** : questions fréquentes.

Pour ajouter une note de version plus tard : dans `index.html`, cherche `const CHANGES=[`, ajoute une ligne en haut de la liste et augmente `CHANGES_V` de 1. Le point vert s'allumera sur Réglages pour tous les joueurs.

## Mise à jour 5 (communauté)
1. Dans Supabase, **SQL Editor** > **New query** : colle tout `mise-a-jour-5.sql`, puis **Run**. Le script peut être relancé sans risque.
2. Sur GitHub, envoie `index.html`, `gh.js` et `i18n.js`, puis recharge le site avec **Ctrl + Maj + R**.

Ce qu'elle ajoute : favoris, suivre un joueur, comparer 2 builds, tier list des armes, build de la semaine, badges, recherche (Ctrl + K), signalement de commentaires et annonces programmées.

Annonces programmées : le script essaie d'activer `pg_cron` pour publier l'annonce toute seule (vérification toutes les 5 minutes). Si ton projet ne le permet pas, un message « pg_cron indisponible » s'affiche et l'annonce est publiée à la première visite d'un joueur après l'heure choisie.
