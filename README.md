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
| `mise-a-jour-6.sql` | Panel admin : bans temporaires, modifier un build, notes de l'équipe, alertes Discord privées : **à lancer aussi**, après `mise-a-jour-5.sql` |
| `mise-a-jour-7.sql` | Un salon Discord par type de message : **à lancer aussi**, après `mise-a-jour-6.sql` |
| `mise-a-jour-8.sql` | Journal d'activité de tout le site : **à lancer aussi**, après `mise-a-jour-7.sql` |
| `mise-a-jour-11.sql` | Avatar importé en image (dossier « avatars » de Supabase Storage) : **à lancer aussi**, après `mise-a-jour-10.sql` |
| `mise-a-jour-12.sql` | Chat du site, messages privés et blocage (anti-spam, mots interdits) : **à lancer aussi**, après `mise-a-jour-11.sql` |
| `mise-a-jour-10.sql` | Corbeille des builds, joueurs muets, build épinglé, notifications, messages de l'équipe, et correctif du journal des admins : **à lancer aussi**, après `mise-a-jour-9.sql` |
| `mise-a-jour-9.sql` | Recherche de groupe, sondages, réponses de l'auteur, profils, mots interdits, avertissements : **à lancer aussi**, après `mise-a-jour-8.sql` |
| `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`, `icon-mask.png` | L'appli sur téléphone et le mode hors ligne |
| `og.jpg` | L'image d'aperçu quand on colle le lien sur Discord |
| `codex/` | Les images des armes et des accessoires du Codex |
| `raids/` | Les images des boss des 9 raids du jeu |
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

## Mise à jour 6 (panel admin)
1. Dans Supabase, **SQL Editor** > **New query** : colle tout `mise-a-jour-6.sql`, puis **Run**. Le script peut être relancé sans risque.
2. Sur GitHub, envoie `index.html`, `gh.js` et `i18n.js`, puis recharge le site avec **Ctrl + Maj + R**.

Ce qu'elle ajoute : fiche de chaque joueur, bannissements temporaires, modification des builds publiés (nouvelle permission « Modifier des builds »), bandeau d'alerte, notes de version écrites depuis le panel, raids officiels, rôles tout prêts, notes de l'équipe et alertes Discord dans un salon privé.

Alertes de l'équipe : dans le panel Admin > Annonces sur Discord, colle un deuxième webhook créé dans un salon privé, coche ce que tu veux recevoir, puis **Enregistrer** et **Tester**.

## Mise à jour Codex
Rien à faire dans Supabase. Sur GitHub, envoie `index.html`, `i18n.js` et le dossier `codex` en entier, puis recharge le site avec **Ctrl + Maj + R**.
Le Codex a maintenant 3 catégories : Armes, Accessoires et Cores.

## Mise à jour Raids du jeu
Rien à faire dans Supabase. Sur GitHub, envoie `index.html`, `i18n.js` et le dossier `raids` en entier, puis recharge le site avec **Ctrl + Maj + R**.
Les 9 raids du jeu sont prêts dans l'onglet Raid, avec le choix du build utilisé, la case du pass 2x Raid et le temps estimé par tour (5,8 s d'invisibilité du boss entre ses 3 stades, plus le temps de dégâts).

## Mise à jour 7 (salons Discord)
1. Dans Supabase, **SQL Editor** > **New query** : colle tout `mise-a-jour-7.sql`, puis **Run**.
2. Sur GitHub, envoie `index.html`, `gh.js` et `i18n.js`, puis recharge le site avec **Ctrl + Maj + R**.
3. Dans le panel Admin > **Salons Discord**, colle un webhook par ligne (nouveaux builds, annonces, nouveaux codes, builds signalés, commentaires signalés, avis), puis **Enregistrer les salons** et **Tester** chaque ligne. Un champ vide coupe ce type de message.

## Mise à jour 8 (journal d'activité)
1. Dans Supabase, **SQL Editor** > **New query** : colle tout `mise-a-jour-8.sql`, puis **Run**.
2. Sur GitHub, envoie `index.html`, `gh.js` et `i18n.js`, puis recharge le site avec **Ctrl + Maj + R**.
3. Dans le panel Admin > **Équipe**, coche pour chaque admin les cases « Journal : … » qu'il peut voir.

Le journal note les builds, commentaires, signalements, avis, comptes, abonnements, votes et actions des admins. Il est gardé pour toujours ; seul le propriétaire peut l'effacer (en entier ou par catégorie).

## Mise à jour 9 (communauté, modération et appli)
1. Dans Supabase, **SQL Editor** > **New query** : colle tout `mise-a-jour-9.sql`, puis **Run**.
2. Sur GitHub, envoie `index.html`, `gh.js`, `i18n.js`, `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png` et `icon-mask.png`, puis recharge le site avec **Ctrl + Maj + R**.
3. Dans le panel Admin > **Équipe**, coche « Gérer les mots interdits » pour les admins qui doivent s'en occuper. La permission « Bannir et avertir des joueurs » sert aussi aux avertissements.

Le SQL ajoute une liste de départ d'insultes, de mots haineux et d'arnaques connues (« free robux »…), en français et en anglais. Tu peux en ajouter ou en retirer dans le panel Admin > **Mots interdits**. Les admins ne sont jamais bloqués par cette liste.

Le mode maintenance se règle dans le panel Admin. Pendant la maintenance, les admins doivent se connecter depuis l'écran de maintenance (lien « Connexion admin ») pour continuer à voir le site.

## Mise à jour 10 (notifications, outils et panel)
1. Dans Supabase, **SQL Editor** > **New query** : colle tout `mise-a-jour-10.sql`, puis **Run**.
2. Sur GitHub, envoie `index.html`, `gh.js`, `i18n.js`, `mise-a-jour-8.sql` et `README.md`, puis recharge le site avec **Ctrl + Maj + R**.

Ce SQL corrige aussi le journal des actions des admins, qui n'enregistrait plus rien depuis la mise à jour 8.

## Thèmes du site (mise à jour 25)
Envoie sur GitHub `index.html`, `i18n.js` et le dossier `fonts/` en entier (avec tous ses fichiers), puis recharge le site avec **Ctrl + Maj + R**. Pas de SQL.
Le dossier `fonts/` contient les polices des thèmes (licence libre SIL OFL, voir `fonts/OFL-LICENCE.txt`). Elles ne se téléchargent que si un joueur choisit le thème qui les utilise.

## Avatar importé (mise à jour 27)
1. Dans Supabase, **SQL Editor** > **New query** : colle tout `mise-a-jour-11.sql`, puis **Run**. Il crée le dossier public « avatars » (256 Ko par image au maximum).
2. Envoie `index.html`, `gh.js`, `i18n.js` et `README.md` sur GitHub, puis recharge le site avec **Ctrl + Maj + R**.
Les images sont recadrées en rond et réduites à 256 × 256 dans le navigateur avant l'envoi. Un admin avec la permission « Bannir » peut retirer l'image d'un joueur depuis sa fiche.

## Chat du site, messages privés et joueurs en ligne (mise à jour 12)

1. Dans Supabase, **SQL Editor** > **New query** : colle tout `mise-a-jour-12.sql`, puis **Run**.
2. Le bouton rond en bas à droite ouvre le chat. L'onglet « En ligne » montre qui a le site ouvert (Supabase Realtime, rien à régler en plus).
3. Seuls les comptes connectés et non bannis peuvent écrire. Un joueur muet ne peut pas écrire. Limite : 1 message par seconde et 6 messages en 20 secondes. Le site garde les 500 derniers messages.
4. Chacun peut supprimer ses messages ; l'équipe (droit « signalements » ou « bannir ») peut supprimer n'importe quel message.
5. Onglet « Privé » : messages privés entre 2 joueurs. Seules ces 2 personnes peuvent les lire (l'équipe ne les voit pas). Chacun peut bloquer un joueur pour qu'il ne puisse plus lui écrire. Anti-spam : 1 message par seconde et 10 en 20 secondes ; le site garde les 300 derniers messages de chaque conversation.
