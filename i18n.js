/* EvilReborn ZCD — version anglaise.
   Le bouton FR / EN en haut du site choisit la langue ; le choix est gardé dans le navigateur.
   Pour corriger une traduction : modifie la ligne "texte français": "English text" dans DICT. */
(function () {
  "use strict";
  let lang = "fr";
  try { lang = localStorage.getItem("evr.lang") || ((navigator.language || "").toLowerCase().startsWith("fr") ? "fr" : "en"); } catch (e) {}

  const DICT = {
    // Navigation et en-tête
    "Accueil": "Home", "Mon build": "My build", "Publier": "Publish", "Joueurs": "Players", "Codes": "Codes", "Raid": "Raid", "Réglages": "Settings", "Admin": "Admin",
    "Avis": "Feedback", "Connexion Discord": "Discord login", "Sans 2x Raid": "No 2x Raid", "Donner mon avis": "Give feedback", "Se déconnecter": "Log out",
    // Bienvenue
    "Bienvenue sur EvilReborn ZCD": "Welcome to EvilReborn ZCD", "Deux réglages et c'est parti. Tout se modifie ensuite dans Réglages.": "Two settings and you're good to go. You can change everything later in Settings.",
    "Gamepasses": "Gamepasses", "Forge et drops": "Forge and drops", "Mobs": "Mobs", "Or gagné": "Gold earned", "Expérience": "Experience", "Raids": "Raids",
    "Charger des raids d'exemple": "Load sample raids", "Lecture seule : rien n'est envoyé au jeu.": "Read-only: nothing is sent to the game.", "Continuer": "Continue", "Logo EvilReborn ZCD": "EvilReborn ZCD logo",
    // Accueil
    "Builds, DPS et gains de raid pour Zombie Castle Defense.": "Builds, DPS and raid earnings for Zombie Castle Defense.", "Prêt à farmer": "Ready to farm",
    "Règle ton premier raid dans le calculateur.": "Set up your first raid in the calculator.", "Marques de raid / heure": "Raid Marks / hour", "Noyaux / heure": "Cores / hour",
    "Ouvrir le calculateur": "Open the calculator", "Annonces": "Announcements", "Première version du site": "First version of the site",
    "Calcule tes gains de raid par tour, par session et par heure.": "Work out your raid earnings per run, per session and per hour.",
    "Mon build : DPS boss, priorités, objectif et comparaison.": "My build: boss DPS, priorities, goal and comparison.",
    "Publie tes builds et compare-les à ceux des joueurs.": "Publish your builds and compare them with other players'.",
    "Remplissage automatique depuis une capture de ta carte d'arme.": "Auto-fill from a screenshot of your weapon card.",
    "Aucun build enregistré": "No build saved", "Saisir mon arme": "Enter my weapon", "Modifier": "Edit", "Mes raids enregistrés": "My saved raids", "Aucun raid pour l'instant.": "No raid yet.",
    "Les raids d'exemple ont des valeurs inventées : remplace-les par ce que tu vois en jeu.": "The sample raids use made-up values: replace them with what you see in game.",
    "Ce qui rapporte le plus": "What helps the most",
    // Mon build / Publier
    "Ton arme actuelle. C'est elle qui s'affiche dans Accueil et sert à toutes les comparaisons. Mets-la à jour à chaque changement.": "Your current weapon. It shows on Home and is used for every comparison. Update it whenever it changes.",
    "Publie ton build ou celui d'un autre joueur, quelqu'un de ton clan par exemple, à partir de sa capture. Ton build à toi ne change pas.": "Publish your build or another player's, someone from your clan for example. Your own build doesn't change.",
    "Publier un build": "Publish a build", "Ton arme": "Your weapon", "Remplir avec une capture": "Fill from a screenshot", "Glisse, colle (Ctrl+V) ou clique. Mets ta carte d'arme et tes accessoires : plusieurs captures d'un coup, ça marche.": "Drag, paste (Ctrl+V) or click. Add your weapon card and attachments: several screenshots at once works.", "Glisse, colle (Ctrl+V) ou clique. Tout se remplit tout seul.": "Drag, paste (Ctrl+V) or click. Everything fills in by itself.",
    "ou remplis à la main": "or fill in by hand", "Arme": "Weapon", "Skin": "Skin", "facultatif": "optional", "Rareté": "Rarity", "ex. Galaxy": "e.g. Galaxy",
    "Stats de l'arme": "Weapon stats", "Ces 8 stats servent au calcul du DPS. Recopie-les depuis ta carte d'arme.": "These 8 stats are used for the DPS. Copy them from your weapon card.",
    "Dégâts": "Damage", "Dégâts par balle": "Damage per bullet", "Cadence de tir": "Fire rate", "Tirs par minute": "Shots per minute", "Taille du chargeur": "Magazine size", "Balles par chargeur": "Bullets per magazine",
    "Vitesse de rechargement": "Reload speed", "Durée du rechargement": "Reload time", "Chance de critique": "Crit chance", "Max 100 %": "Max 100%", "Dégâts critiques": "Crit damage", "Ex. 10,78": "e.g. 10.78",
    "Double tir": "Double shot", "Balles en plus": "Extra bullets", "Tueur de géants": "Giant slayer", "Bonus contre les boss": "Bonus against bosses", "Précision": "Accuracy", "Rebond": "Bounce",
    "Perforation": "Pierce", "Chance de drop": "Drop chance", "Gain d'or": "Gold gain", "Autres stats": "Other stats", "n'entrent pas dans le DPS": "not used for DPS",
    "Distance au boss": "Distance to boss", "pour Tir lointain et Combat rapproché": "for Long shot and Close combat", "Près du boss (20 studs ou moins)": "Close to the boss (20 studs or less)",
    "Distance moyenne": "Medium distance", "Loin du boss (50 studs ou plus)": "Far from the boss (50 studs or more)",
    "Accessoires": "Attachments", "Touche un accessoire pour le remplir : rareté, 3 stats avec leur rank, et son core.": "Tap an attachment to fill it in: rarity, 3 stats with their rank, and its core.",
    "Vue": "Sight", "Laser": "Laser", "Silencieux": "Suppressor", "Poignée avant": "Foregrip", "Magazine": "Magazine", "Adhérence arrière": "Rear grip", "Stock": "Stock", "Vide": "Empty",
    "Aucun": "None", "Stats": "Stats", "stat · valeur · rank": "stat · value · rank", "Stat 1": "Stat 1", "Stat 2": "Stat 2", "Stat 3": "Stat 3", "Core": "Core", "choisis le core et son tier": "pick the core and its tier",
    "Aucun core": "No core", "(ne change pas le DPS)": "(doesn't change DPS)", "Qui et pourquoi": "Who and why", "Pseudo": "Name", "Usage": "Use", "Note": "Note",
    "Boss": "Boss", "Farm": "Farm", "Hybride": "Hybrid", "DPS boss": "Boss DPS", "DPS normal": "Normal DPS", "Temps de tir": "Firing time", "Enregistrer mon build": "Save my build", "Publier ce build": "Publish this build",
    "Priorités": "Priorities", "Objectif": "Goal", "Comparer": "Compare", "Ce que rapporte +10 % sur chaque stat :": "What +10% on each stat gives you:",
    "Meilleur core à ajouter": "Best core to add", "Seuls les cores qui changent le DPS contre un boss sont listés.": "Only cores that change DPS against a boss are listed.",
    "Remplis les stats pour voir quoi améliorer en priorité.": "Fill in the stats to see what to improve first.", "Remplis les stats d'abord.": "Fill in the stats first.",
    "Quel DPS boss vises-tu ? Écris par ex. 5 B ou 1,2 T.": "What boss DPS are you aiming for? Type e.g. 5 B or 1.2 T.", "DPS visé": "Target DPS", "DPS boss visé": "Target boss DPS", "Stat à monter": "Stat to raise",
    "Écris un nombre, par exemple 5 B ou 1,2 T.": "Type a number, for example 5 B or 1.2 T.", "Remplis d'abord les stats.": "Fill in the stats first.",
    "Comparer avec": "Compare with", "Ce build": "This build", "Écart": "Difference", "Détail du calcul": "Calculation details", "Un critique": "One crit", "Critique moyen": "Average crit",
    "Projectiles / s": "Projectiles / s", "Tir par chargeur": "Firing per magazine", "Rechargement": "Reloading", "Tier du core": "Core tier",
    "Build enregistré.": "Build saved.", "Remplis au moins les dégâts et la cadence.": "Fill in at least damage and fire rate.", "Build publié dans Joueurs.": "Build published in Players.",
    "Connecte-toi avec Discord pour publier.": "Log in with Discord to publish.", "Publication impossible. Réessaie.": "Couldn't publish. Try again.",
    "Rien n'a pu être lu sur cette capture. Essaie une image plus nette.": "Nothing could be read on this screenshot. Try a sharper image.",
    "La lecture des captures n'est pas disponible ici : remplis les stats à la main.": "Screenshot reading isn't available here: fill in the stats by hand.",
    // Cores
    "Brûler": "Burn", "Chance de largage": "Drop chance", "Vitalité": "Vitality", "Poison": "Poison", "Vitesse lors de l'élimination": "Speed on kill", "Tir lointain": "Long shot", "Chance": "Luck",
    "Givre": "Frost", "Vol de vie lors de l'élimination": "Lifesteal on kill", "Économiseur de munitions": "Ammo saver", "Combat rapproché": "Close combat", "Explosion à la mort": "Death explosion",
    "Exécuter": "Execute", "Meilleur lancer": "Better roll", "Combo": "Combo", "Esquive": "Dodge",
    "Tes tirs enflamment les ennemis : le feu les blesse une fois par seconde pendant 3 secondes.": "Your hits set enemies on fire. The fire hurts them once per second for 3 seconds.",
    "Utilise les dégâts de ton tir, donc les critiques et le Tueur de géants comptent. Un ennemi qui brûle ne peut être rallumé qu'une fois le feu éteint.": "Uses the damage of your hit, so crits and Giant Slayer count. A burning enemy can only be set on fire again when the fire is out.",
    "Les ennemis lâchent plus souvent des objets pour toi.": "Enemies drop items more often for you.",
    "Seulement les objets, pas les accessoires ni l'or. S'ajoute à la chance de drop de tes accessoires.": "Only item drops, not attachments or gold. Adds to the drop chance of your attachments.",
    "Tu as plus de vie maximum.": "You have more max health.", "Marche en raid et dans les niveaux normaux.": "Works in raids and in normal levels.",
    "Tes tirs empoisonnent les ennemis. Le poison s'accumule tant que tu continues à tirer.": "Your hits poison enemies. The poison stacks up while you keep hitting.",
    "Se cumule jusqu'à 25 fois. Brûler et Poison marchent ensemble sur la même arme.": "Stacks up to 25 times. Burn and Poison work together on the same gun.",
    "Chaque élimination te fait courir plus vite un moment.": "Every kill makes you run faster for a moment.", "Une nouvelle élimination relance le temps.": "A new kill starts the timer again.",
    "Plus de dégâts aux ennemis éloignés de toi.": "More damage to enemies that are far away from you.", "Compte à partir de 50 studs. Marche aussi sur les boss.": "Counts from 50 studs away. Also works on bosses.",
    "Ajoute à ta chance.": "Adds to your luck.", "Marche partout tant que l'arme est équipée, même au lobby. Pas à la station d'accessoires.": "Works everywhere while the gun is equipped, also in the lobby. Not at the attachment station.",
    "Tes tirs ralentissent les ennemis et les gèlent un moment.": "Your hits slow enemies down and freeze them for a moment.",
    "Un ennemi peut geler au plus toutes les 3 secondes. Très bien contre les ennemis rapides.": "An enemy can freeze at most every 3 seconds. Great against fast enemies.",
    "Chaque élimination te soigne un peu.": "Every kill heals you a bit.", "Soigne une part de ta vie maximum.": "Heals a part of your max health.",
    "Certains de tes tirs n'utilisent pas de balle.": "Some of your shots use no bullet.", "Moins de rechargements dans les longs combats.": "Fewer reloads in long fights.",
    "Plus de dégâts aux ennemis proches de toi.": "More damage to enemies close to you.", "Compte jusqu'à 20 studs. Ne marche pas sur les boss volants.": "Counts up to 20 studs away. Does not work on flying bosses.",
    "Les ennemis que tu tues explosent et blessent ceux autour.": "Enemies you kill explode and hurt the enemies around them.",
    "L'explosion utilise la vie maximum de l'ennemi mort. Fort contre les grosses vagues.": "The blast uses the max health of the dead enemy. Strong against big waves.",
    "Les ennemis avec très peu de vie meurent d'un coup quand tu les touches.": "Enemies with very little health left die at once when you hit them.", "Ne marche pas sur les boss.": "Does not work on bosses.",
    "Ta roulade revient plus vite et va plus vite et plus loin.": "Your roll comes back sooner and goes faster and farther.", "Aide à sortir des attaques.": "Helps you get out of attacks.",
    "Continue de toucher le même ennemi et tes dégâts augmentent.": "Keep hitting the same enemy and your damage grows.",
    "Bonus complet après 5 secondes. Une courte pause ou une nouvelle cible le remet à zéro.": "Full bonus after 5 seconds. A short break or a new target starts it over.",
    "Une chance qu'un coup ne te fasse aucun dégât.": "A chance that a hit does no damage to you.", "Fort contre les boss qui frappent fort.": "Strong against bosses that hit hard.",
    // Joueurs
    "Builds des joueurs": "Players' builds", "Builds": "Builds", "Classement": "Leaderboard", "Toutes les armes": "All weapons", "Rareté max": "Max rarity", "toutes": "all",
    "Plus fort": "Strongest", "Plus aimés": "Most liked", "Plus récents": "Newest", "Signaler": "Report", "Signalé": "Reported", "Signalement impossible": "Couldn't report",
    "Aucun build ne correspond à ces filtres.": "No build matches these filters.", "Aucun build publié pour l'instant. Sois le premier, depuis l'onglet Publier.": "No build published yet. Be the first, from the Publish tab.",
    "Impossible de charger les builds. Vérifie ta connexion.": "Couldn't load the builds. Check your connection.", "Chargement des builds…": "Loading builds…",
    "Stats de l'arme ": "Weapon stats", "Aucun accessoire renseigné.": "No attachment filled in.", "Comparer avec mon build": "Compare with my build", "Fermer": "Close", "Supprimer (admin)": "Delete (admin)",
    "J'aime ce build": "Like this build", "Voir son profil": "View profile", "Joueur": "Player", "Meilleur DPS par arme": "Best DPS per weapon", "Build": "Build", "Top de la semaine": "Top of the week",
    "Les plus aimés": "Most liked", "Aucun build publié ces 7 derniers jours.": "No build published in the last 7 days.", "Aucun vote pour l'instant. Clique sur le pouce d'un build pour voter.": "No votes yet. Click a build's thumb to vote.",
    "Le classement apparaîtra quand des builds seront publiés.": "The leaderboard will appear once builds are published.",
    "Joueur Discord": "Discord player", "C'est ton profil": "This is your profile", "Builds publiés": "Published builds", "Meilleur DPS boss": "Best boss DPS", "J'aime reçus": "Likes received",
    "Ses builds": "Their builds", "Aucun build publié.": "No build published.", "Build supprimé.": "Build deleted.",
    "Connecte-toi avec Discord pour voter.": "Log in with Discord to vote.", "Ton compte est banni : tu ne peux pas voter.": "Your account is banned: you can't vote.", "Vote impossible, réessaie.": "Couldn't vote, try again.",
    // Codes
    "Codes du jeu": "Game codes", "Entre-les dans le jeu pour récupérer les récompenses. « Copier » met le code dans ton presse-papiers.": "Enter them in the game to get the rewards. \"Copy\" puts the code on your clipboard.",
    "Ajouter un code": "Add a code", "Code": "Code", "Récompense": "Reward", "Ajouter": "Add", "Copier": "Copy", "Copié !": "Copied!", "Actif": "Active", "Expiré": "Expired",
    "Marquer expiré": "Mark expired", "Remettre actif": "Mark active", "Aucun code pour le moment. Reviens bientôt !": "No codes right now. Check back soon!", "Chargement des codes…": "Loading codes…",
    "Écris le code.": "Type the code.", "Code ajouté.": "Code added.", "Ajout impossible : vérifie tes permissions.": "Couldn't add: check your permissions.",
    "Copie impossible : sélectionne le code à la main.": "Couldn't copy: select the code by hand.", "Les codes ne sont pas disponibles.": "Codes aren't available.", "Impossible de charger les codes.": "Couldn't load the codes.",
    // Raid
    "Calculateur de raid": "Raid calculator", "Choisis un raid ou crée le tien, puis règle le nombre de tours.": "Pick a raid or create your own, then set the number of runs.",
    "Le raid": "The raid", "Nom": "Name", "ex. P T5": "e.g. P T5", "Marques de raid par tour": "Raid Marks per run", "Noyaux par tour": "Cores per run", "Ces gains sont…": "These earnings are…",
    "ceux de l'écran de fin (déjà doublés si j'ai 2x Raid)": "the ones on the end screen (already doubled if I have 2x Raid)", "les gains de base, sans gamepass": "the base earnings, without gamepass",
    "Durée d'un tour (min)": "Run length (min)", "et secondes": "and seconds", "Enregistrer ce raid": "Save this raid", "Nouveau": "New", "Supprimer": "Delete", "Enregistré": "Saved",
    "La session": "The session", "Nombre de tours": "Number of runs", "Bonus en plus (×)": "Extra bonus (×)", "Multiplicateur appliqué :": "Multiplier applied:",
    "Marques de raid": "Raid Marks", "Noyaux": "Cores", "Durée totale": "Total time", "Marques / heure": "Marks / hour", "Ajouter à l'historique": "Add to history", "Ajouté à l'historique": "Added to history",
    "Aucun raid enregistré : remplis le formulaire puis « Enregistrer ce raid ».": "No saved raid: fill in the form then \"Save this raid\".",
    "Combien de tours de": "How many runs of", "pour atteindre ton total ?": "to reach your total?", "ton raid": "your raid", "J'en ai": "I have", "Il m'en faut": "I need",
    "Pour tout avoir": "To get everything", "Mettre ce nombre de tours dans le calculateur": "Put this number of runs in the calculator", "Indique un total visé.": "Enter a target total.",
    "Objectif atteint.": "Goal reached.", "Rien à farmer : tout est atteint.": "Nothing to farm: everything is reached.", "Ce raid ne permet pas d'atteindre les deux objectifs.": "This raid can't reach both goals.",
    "Il manque": "Missing", "Marques de raid :": "Raid Marks:", "Noyaux :": "Cores:", "Dégâts :": "Damage:", ", environ": ", about", "2x Raid déjà compté à l'écran": "2x Raid already counted on screen",
    "Historique": "History", "Marques au total": "Total Marks", "Noyaux au total": "Total Cores", "Tours joués": "Runs played", "Date": "Date", "Tours": "Runs", "Durée": "Time",
    "Aucune session. Dans l'onglet Raid, « Ajouter à l'historique » enregistre ta session.": "No session yet. In the Raid tab, \"Add to history\" saves your session.", "Supprimer cette session": "Delete this session",
    // Réglages
    "Revoir l'écran de bienvenue": "Show the welcome screen again", "Ouvrir": "Open", "Effacer l'historique": "Clear history", "Effacer": "Clear", "Tout remettre à zéro": "Reset everything",
    "Raids, historique et gamepasses": "Raids, history and gamepasses", "Réinitialiser": "Reset", "Confirmer ?": "Confirm?",
    "Lecture seule : rien n'est envoyé au jeu. Ton build et tes raids restent dans ce navigateur ; seuls les builds que tu publies sont partagés.": "Read-only: nothing is sent to the game. Your build and raids stay in this browser; only the builds you publish are shared.",
    // Avis
    "Donne ton avis": "Give your feedback", "Un bug, une idée ou ton ressenti : ton message arrive directement à l'équipe du site.": "A bug, an idea or how you feel: your message goes straight to the site team.",
    "Bug": "Bug", "Idée": "Idea", "Autre": "Other", "Ton message": "Your message", "Explique en quelques mots…": "Explain in a few words…", "Annuler": "Cancel", "Envoyer": "Send", "Envoi…": "Sending…",
    "Écris au moins quelques mots.": "Write at least a few words.", "Merci ! Ton avis a bien été envoyé.": "Thanks! Your feedback was sent.", "Envoi impossible, réessaie.": "Couldn't send, try again.",
    "Connecte-toi avec Discord pour donner ton avis.": "Log in with Discord to give feedback.", "Ton compte est banni.": "Your account is banned.",
    // Admin
    "Panel admin": "Admin panel", "Tu as toutes les permissions.": "You have every permission.", "Tes permissions :": "Your permissions:", "Builds signalés": "Reported builds", "Actions d'admin": "Admin actions",
    "Aucun build signalé. Tout est propre.": "No reported build. All clean.", "Voir": "View", "Garder": "Keep", "Annonces de l'accueil": "Home announcements", "Version": "Version", "Titre": "Title",
    "Nouveautés": "What's new", "une par ligne": "one per line", "Publier l'annonce": "Publish announcement", "Annonce publiée sur l'accueil.": "Announcement published on Home.", "Enregistrement…": "Saving…",
    "Tous les builds": "All builds", "Chercher un pseudo, une arme…": "Search a name, a weapon…", "Chercher un build": "Search a build", "Statistiques": "Statistics", "Builds par arme": "Builds per weapon",
    "Membres": "Members", "J'aime donnés": "Likes given", "Codes actifs": "Active codes", "Avis à lire": "Feedback to read", "Joueurs bannis": "Banned players",
    "Avis des joueurs": "Player feedback", "À lire": "To read", "Traités": "Handled", "Tous": "All", "Marquer traité": "Mark handled", "Remettre à lire": "Mark unread", "Aucun avis à lire.": "No feedback to read.", "Aucun avis.": "No feedback.",
    "Un joueur banni ne peut plus publier, voter, signaler ni donner son avis. Les admins ne peuvent pas être bannis.": "A banned player can no longer publish, vote, report or give feedback. Admins can't be banned.",
    "Chercher un joueur à bannir…": "Search a player to ban…", "Chercher un joueur": "Search a player", "Bannis": "Banned", "Bannir": "Ban", "Débannir": "Unban", "Raison (facultatif)": "Reason (optional)",
    "Aucun joueur trouvé.": "No player found.", "Aucun joueur banni.": "No banned player.", "Joueur banni.": "Player banned.", "Joueur débanni.": "Player unbanned.", "Sans raison": "No reason", "Sans nom": "No name",
    "Annonces sur Discord": "Discord announcements", "Le site poste un message dans un salon de ton serveur à chaque nouveau build et à chaque annonce publiée.": "The site posts a message in a channel of your server for every new build and every announcement.",
    "Sur Discord, ouvre les": "On Discord, open", "Paramètres du salon": "Channel settings", "Intégrations": "Integrations", "Webhooks": "Webhooks", "Clique sur": "Click", "Nouveau webhook": "New webhook",
    ", puis sur": ", then", "Copier l'URL du webhook": "Copy webhook URL", "Colle-la ici et clique sur": "Paste it here and click", "Enregistrer": "Save", "Tester": "Test", "Couper": "Turn off",
    "Ce n'est pas une adresse de webhook Discord.": "That's not a Discord webhook address.", "Enregistré. Clique sur « Tester » pour vérifier.": "Saved. Click \"Test\" to check.", "Annonces Discord coupées.": "Discord announcements turned off.",
    "Message d'essai envoyé : regarde ton salon Discord.": "Test message sent: check your Discord channel.", "Test impossible.": "Test failed.", "Enregistrement impossible.": "Couldn't save.",
    "Équipe": "Team", "Propriétaire": "Owner", "Toutes les permissions.": "Every permission.", "Retirer": "Remove", "Nommer admin": "Make admin", "Choisis ses permissions :": "Pick their permissions:", "Confirmer": "Confirm", "Échec": "Failed",
    "Supprimer des builds": "Delete builds", "Gérer les signalements": "Handle reports", "Modifier les annonces": "Edit announcements", "Voir le journal": "View the log", "Gérer les codes": "Manage codes", "Lire les avis": "Read feedback", "Bannir des joueurs": "Ban players",
    "Coche ou décoche une permission : elle s'applique tout de suite. Pour nommer un nouvel admin, choisis un membre qui s'est déjà connecté avec Discord :": "Tick or untick a permission: it applies right away. To make someone admin, pick a member who already logged in with Discord:",
    "Seul le propriétaire peut nommer des admins et changer leurs permissions.": "Only the owner can make admins and change their permissions.", "Chercher un pseudo Discord…": "Search a Discord name…", "Chercher un membre": "Search a member",
    "Personne d'autre ne s'est encore connecté. Demande à ton futur admin de cliquer sur « Connexion Discord ».": "Nobody else has logged in yet. Ask your future admin to click \"Discord login\".",
    "Journal des actions": "Action log", "Aucune action pour l'instant.": "No action yet.", "Un admin": "An admin", "Action impossible.": "Action failed.", "Suppression impossible.": "Couldn't delete.",
    "Bannissement impossible.": "Couldn't ban.", "Modification impossible.": "Couldn't change.", "Chargement…": "Loading…", "Pas de connexion.": "No connection.",
    ". Tes builds publiés sont liés à ton compte Discord.": ". Your published builds are linked to your Discord account.", "Connecté en tant que": "Logged in as",
    "Pour publier un build,": "To publish a build,", "connecte-toi avec Discord": "log in with Discord", ". Tout le reste du site marche sans compte.": ". Everything else works without an account.",
    "Ton compte est banni : tu ne peux plus publier de build.": "Your account is banned: you can no longer publish builds.", "Les codes ajoutés ici apparaissent tout de suite dans l'onglet Codes pour tous les joueurs.": "Codes added here show up right away in the Codes tab for every player.", "Ajouter le code": "Add code", "ex. ZOMBIE2026": "e.g. ZOMBIE2026", "ex. 500 gemmes": "e.g. 500 gems", "Ce code existe déjà.": "This code already exists.", "Ajout…": "Adding…", "Aucun code pour l'instant. Ajoute le premier ci-dessus.": "No code yet. Add the first one above.", "Connexion": "Log in", "Continuer avec Discord": "Continue with Discord", "ou avec ton e-mail": "or with your email", "Se connecter": "Log in", "Créer un compte": "Sign up", "E-mail": "Email", "Mot de passe": "Password",
    "Mot de passe oublié ?": "Forgot password?", "Retour à la connexion": "Back to login", "Créer mon compte": "Create my account", "Recevoir le lien": "Send me the link", "Nouveau mot de passe": "New password",
    "Au moins 8 caractères.": "At least 8 characters.", "Enregistrer le mot de passe": "Save password", "Choisis ton nouveau mot de passe.": "Choose your new password.",
    "Connecte-toi pour publier tes builds, voter et donner ton avis.": "Log in to publish your builds, vote and give feedback.",
    "Mot de passe : au moins 8 caractères. Un e-mail de confirmation va t'être envoyé.": "Password: at least 8 characters. A confirmation email will be sent to you.",
    "Entre ton e-mail : tu vas recevoir un lien pour choisir un nouveau mot de passe.": "Enter your email: you'll get a link to choose a new password.",
    "E-mail ou mot de passe incorrect.": "Wrong email or password.", "Confirme d'abord ton e-mail : clique sur le lien reçu par e-mail.": "Confirm your email first: click the link you received.",
    "Un compte existe déjà avec cet e-mail. Connecte-toi.": "An account already exists with this email. Log in.", "Trop d'essais. Attends quelques minutes et réessaie.": "Too many tries. Wait a few minutes and try again.",
    "Mot de passe trop faible : au moins 8 caractères.": "Password too weak: at least 8 characters.", "La connexion par e-mail est désactivée pour le moment.": "Email login is turned off for now.",
    "Cette adresse e-mail n'est pas valide.": "This email address isn't valid.", "Ça n'a pas marché. Réessaie.": "That didn't work. Try again.", "Entre une adresse e-mail valide.": "Enter a valid email address.",
    "Mot de passe : au moins 8 caractères.": "Password: at least 8 characters.", "Entre ton mot de passe.": "Enter your password.", "Choisis un pseudo de 3 à 24 caractères.": "Pick a name of 3 to 24 characters.",
    "Connecté !": "Logged in!", "Compte créé !": "Account created!", "Compte créé ! Ouvre l'e-mail de confirmation que tu viens de recevoir, puis reviens te connecter.": "Account created! Open the confirmation email you just got, then come back to log in.",
    "Si un compte existe avec cet e-mail, un lien vient de t'être envoyé.": "If an account exists with this email, a link has just been sent.", "Mot de passe changé. Tu es connecté.": "Password changed. You're logged in.",
    "Connecte-toi pour publier.": "Log in to publish.", "Connecte-toi pour voter.": "Log in to vote.", "Connecte-toi pour donner ton avis.": "Log in to give feedback.",
    "connecte-toi": "log in", "avec Discord ou ton e-mail. Tout le reste du site marche sans compte.": "with Discord or your email. Everything else works without an account.",
    "Préparation de la lecture… (la première fois, quelques secondes)": "Getting the reader ready… (a few seconds the first time)", "Les stats manquantes sont à remplir à la main.": "Fill in the missing stats by hand.", "Rien n'a pu être lu sur cette capture. Essaie une image plus nette, avec seulement la carte d'arme.": "Nothing could be read on this screenshot. Try a sharper image showing only the weapon card.", "La capture n'a pas pu être lue. Vérifie ta connexion, puis réessaie ou remplis à la main.": "The screenshot couldn't be read. Check your connection, then try again or fill in by hand.", "Runes": "Runes", "Tu peux équiper 3 runes au maximum.": "You can equip up to 3 runes.", "Effet (ex. +12 % dégâts)": "Effect (e.g. +12% damage)", "Aucune rune renseignée.": "No rune filled in.", "Publier le build": "Publish build", "Publier ton build": "Publish your build", "Ton build sera visible par tous dans l'onglet Joueurs. Ton build enregistré ne change pas.": "Your build will be visible to everyone in the Players tab. Your saved build doesn't change.", "ex. build full DPS boss": "e.g. full boss DPS build", "Build publié dans Joueurs !": "Build published in Players!", "Publication impossible pour le moment.": "Can't publish right now.", "Publication…": "Publishing…", "Mes builds": "My builds", "Clique sur un build pour l'ouvrir et le modifier.": "Click a build to open and edit it.", "Enregistre ton premier build : il apparaîtra ici.": "Save your first build: it will show up here.",
    "Ouvert": "Open", "Renommer": "Rename", "Dupliquer": "Duplicate", "Nouveau build": "New build", "Nom du build": "Build name", "Nouveau build vide : remplis-le puis enregistre-le.": "New empty build: fill it in, then save it.",
    "Supprimer ce build ?": "Delete this build?", "Il sera retiré de « Mes builds ». Cette action est définitive.": "It will be removed from \"My builds\". This can't be undone.", "Codex": "Codex", "Codex des cores": "Core codex", "Les 16 cores du jeu, leur effet et leur valeur à chaque tier.": "The game's 16 cores, their effect and their value at each tier.",
    "Chercher un core…": "Search a core…", "Chercher un core": "Search a core", "Comptent dans le DPS": "Count in DPS", "Autres": "Others", "Compte dans le DPS": "Counts in DPS", "Aucun core ne correspond.": "No core matches.",
    "Commentaires": "Comments", "Écris un commentaire…": "Write a comment…", "Ton commentaire": "Your comment", "Connecte-toi pour commenter.": "Log in to comment.", "Aucun commentaire pour l'instant. Sois le premier !": "No comments yet. Be the first!",
    "Écris quelque chose.": "Write something.", "Les commentaires ne sont pas disponibles.": "Comments aren't available.", "Impossible de charger les commentaires.": "Couldn't load comments.",
    "Partager": "Share", "Lien copié : colle-le sur Discord ou ailleurs.": "Link copied: paste it on Discord or anywhere.",
    "Doucement ! Trop d'actions d'un coup : réessaie dans quelques minutes.": "Slow down! Too many actions at once: try again in a few minutes.",
    "Connecte-toi pour signaler un build.": "Log in to report a build.", "Synchronisation…": "Syncing…",
    "Connecte-toi": "Log in", "pour retrouver tes builds sur tous tes appareils.": "to get your builds on all your devices.",
    "Enregistrés dans ton compte : tu les retrouves sur tous tes appareils.": "Saved to your account: you'll find them on all your devices.",
    "Synchronisation impossible pour le moment : tes builds restent dans ce navigateur.": "Can't sync right now: your builds stay in this browser.",
    "Ce build n'a pas pu être envoyé dans ton compte.": "This build couldn't be sent to your account.",
    "Visiteurs aujourd'hui": "Visitors today", "Visiteurs (7 jours)": "Visitors (7 days)", "Visiteurs au total": "Total visitors", "Visiteurs par jour": "Visitors per day", "(14 derniers jours)": "(last 14 days)",
    "Sauvegarde": "Backup", "Télécharge une copie de toutes les données du site (builds, codes, annonces, commentaires, avis, bannis, équipe) dans un fichier. Garde-la en lieu sûr.": "Download a copy of all the site's data (builds, codes, announcements, comments, feedback, bans, team) as a file. Keep it somewhere safe.",
    "Télécharger la sauvegarde": "Download backup", "Préparation…": "Preparing…", "Sauvegarde impossible.": "Backup failed.",
    "Trop de demandes, réessaie dans un moment.": "Too many requests, try again in a moment.",
    "Mon compte": "My account",
    "Affichage": "Display",
    "Communauté": "Community",
    "Aide": "Help",
    "Mes données": "My data",
    "Couleur du site": "Site colour",
    "Sang toxique": "Toxic blood",
    "Nuit violette": "Violet night",
    "Or royal": "Royal gold",
    "Glace": "Ice",
    "Format des nombres": "Number format",
    "Court": "Short",
    "Complet": "Full",
    "Taille du texte": "Text size",
    "Petit": "Small",
    "Normal": "Normal",
    "Grand": "Large",
    "Moins d'animations": "Fewer animations",
    "Plus fluide sur les téléphones lents": "Smoother on slow phones",
    "Onglet à l'ouverture du site": "Tab when the site opens",
    "Le dernier onglet utilisé": "The last tab used",
    "Nouveautés du site": "What's new",
    "Voir les mises à jour précédentes": "See previous updates",
    "Masquer les anciennes mises à jour": "Hide older updates",
    "Raids, historique, gamepasses et affichage": "Raids, history, gamepasses and display",
    "Rien n'est envoyé au jeu. Tes raids et ton historique restent dans ce navigateur. Les builds de « Mes builds » sont enregistrés dans ton compte quand tu es connecté. Seuls les builds que tu publies sont visibles par les autres.": "Nothing is sent to the game. Your raids and history stay in this browser. Builds in \"My builds\" are saved to your account when you're logged in. Only the builds you publish are visible to others.",
    "La connexion n'est pas disponible.": "Login isn't available.",
    "Connecte-toi pour publier, voter, commenter et retrouver tes builds sur tous tes appareils. Tout le reste du site marche sans compte.": "Log in to publish, vote, comment and find your builds on all your devices. Everything else works without an account.",
    "Pseudo Roblox non renseigné": "No Roblox username yet",
    "Ton compte est banni : tu ne peux plus changer ton profil.": "Your account is banned: you can no longer change your profile.",
    "Pseudo affiché": "Display name",
    "Pseudo Roblox": "Roblox username",
    "Ex. : EvilReborn_123": "E.g. EvilReborn_123",
    "Voir mon profil": "View my profile",
    "Ton pseudo doit faire entre 2 et 24 caractères, sans < ni >.": "Your name must be 2 to 24 characters, without < or >.",
    "Ton pseudo Roblox doit faire 3 à 20 caractères : lettres, chiffres ou _.": "Your Roblox username must be 3 to 20 characters: letters, digits or _.",
    "Profil enregistré.": "Profile saved.",
    "Le profil ne peut pas encore être modifié : il faut lancer mise-a-jour-4.sql dans Supabase.": "The profile can't be edited yet: mise-a-jour-4.sql must be run in Supabase.",
    "Ton profil n'a pas pu être enregistré. Réessaie.": "Your profile couldn't be saved. Try again.",
    "Rejoins les autres joueurs pour parler builds, codes et raids.": "Join other players to talk builds, codes and raids.",
    "Rejoindre le serveur Discord": "Join the Discord server",
    "Le serveur Discord n'a pas encore été ajouté.": "The Discord server hasn't been added yet.",
    "Le serveur Discord n'a pas encore été ajouté. Ajoute son lien dans le panel Admin.": "The Discord server hasn't been added yet. Add its link in the Admin panel.",
    "Lien du serveur Discord": "Discord server link",
    "Le lien d'invitation affiché dans l'onglet Réglages, pour que les joueurs rejoignent ton serveur.": "The invite link shown in the Settings tab, so players can join your server.",
    "Lien d'invitation Discord": "Discord invite link",
    "Colle un lien d'invitation qui commence par https://discord.gg/ ou https://discord.com/invite/.": "Paste an invite link starting with https://discord.gg/ or https://discord.com/invite/.",
    "Lien enregistré : il apparaît dans l'onglet Réglages.": "Link saved: it shows in the Settings tab.",
    "Lien retiré.": "Link removed.",
    "Le lien n'a pas pu être enregistré.": "The link couldn't be saved.",
    "Mise à jour 8 : Réglages": "Update 8: Settings",
    "Mise à jour 7 : partage et communauté": "Update 7: sharing and community",
    "Mise à jour 6 : Mes builds": "Update 6: My builds",
    "Mise à jour 5 : captures et accessoires": "Update 5: screenshots and accessories",
    "Mise à jour 4 : connexion par e-mail": "Update 4: email login",
    "Mise à jour 3 : joueurs et codes": "Update 3: players and codes",
    "Mise à jour 2 : comptes et panel admin": "Update 2: accounts and admin panel",
    "Lancement d'EvilReborn ZCD": "EvilReborn ZCD launch",
    "Mon compte : choisis ton pseudo, ajoute ton pseudo Roblox et vois tes stats.": "My account: choose your name, add your Roblox username and see your stats.",
    "4 couleurs pour le site : Sang toxique, Nuit violette, Or royal et Glace.": "4 site colours: Toxic blood, Violet night, Royal gold and Ice.",
    "Format des nombres court ou complet, taille du texte et moins d'animations.": "Short or full number format, text size and fewer animations.",
    "Choix de l'onglet ouvert au lancement du site.": "Choose the tab that opens when the site starts.",
    "Aide, notes de version et lien du serveur Discord.": "Help, release notes and Discord server link.",
    "Mes builds enregistrés dans ton compte, sur tous tes appareils.": "My builds saved to your account, on all your devices.",
    "Bouton « Partager » : un lien qui ouvre directement la fiche d'un build.": "\"Share\" button: a link that opens a build's page directly.",
    "Commentaires sous chaque build.": "Comments under every build.",
    "Nouvel onglet Codex : les 16 cores, leur effet et leur valeur à chaque tier.": "New Codex tab: the 16 cores, their effect and their value at each tier.",
    "Point vert sur Codes quand un nouveau code arrive.": "Green dot on Codes when a new code arrives.",
    "Aperçu du site avec son image quand on colle le lien sur Discord.": "Site preview with its image when the link is pasted on Discord.",
    "Protection contre le spam : publications, commentaires, avis et signalements limités.": "Spam protection: posts, comments, feedback and reports are limited.",
    "Admin : compteur de visites et sauvegarde des données du site.": "Admin: visit counter and site data backup.",
    "Enregistre jusqu'à 30 builds et passe de l'un à l'autre.": "Save up to 30 builds and switch between them.",
    "Renommer, dupliquer ou supprimer un build.": "Rename, duplicate or delete a build.",
    "Bouton « Publier le build » directement sous Mon build.": "\"Publish build\" button right under My build.",
    "L'onglet Publier est remplacé par ce bouton.": "The Publish tab is replaced by this button.",
    "Lecture automatique des captures d'accessoires : emplacement, rareté, stats, rank et core.": "Automatic reading of accessory screenshots: slot, rarity, stats, rank and core.",
    "Icône de chaque core sur les accessoires.": "Each core's icon on accessories.",
    "Nouvelle rareté Omega.": "New Omega rarity.",
    "3 emplacements de runes dans le build.": "3 rune slots in the build.",
    "Connexion avec un e-mail et un mot de passe, en plus de Discord.": "Log in with an email and password, as well as Discord.",
    "Mot de passe oublié : lien de réinitialisation par e-mail.": "Forgot password: reset link by email.",
    "Admin : ajout et gestion des codes depuis le panel.": "Admin: add and manage codes from the panel.",
    "J'aime sur les builds, classement et profil de chaque joueur.": "Likes on builds, leaderboard and a profile for each player.",
    "Nouvel onglet Codes.": "New Codes tab.",
    "Bouton Avis pour signaler un bug ou proposer une idée.": "Feedback button to report a bug or suggest an idea.",
    "Version anglaise du site (bouton FR / EN).": "English version of the site (FR / EN button).",
    "Les cores Combo, Économiseur de munitions, Brûler, Tir lointain et Combat rapproché comptent dans le DPS, avec la distance au boss.": "The Combo, Ammo saver, Burn, Long shot and Close combat cores count in DPS, with the distance to the boss.",
    "Admin : joueurs bannis, statistiques et annonces automatiques sur Discord.": "Admin: banned players, statistics and automatic Discord announcements.",
    "Connexion avec Discord.": "Log in with Discord.",
    "Les builds publiés sont partagés en ligne avec tous les joueurs.": "Published builds are shared online with all players.",
    "Panel admin pour gérer le site en équipe.": "Admin panel to run the site as a team.",
    "Le propriétaire choisit les permissions de chaque admin.": "The owner chooses each admin's permissions.",
    "Calculateur de raid avec objectifs et historique.": "Raid calculator with goals and history.",
    "Mon build : calcul du DPS boss de ton arme.": "My build: boss DPS of your weapon.",
    "Accessoires avec 3 stats, leur rank (F à SSS) et leur core.": "Accessories with 3 stats, their rank (F to SSS) and their core.",
    "Remplissage automatique avec une capture de la carte d'arme.": "Auto-fill from a weapon card screenshot.",
    "Onglet Joueurs avec la fiche détaillée de chaque build.": "Players tab with a detailed page for each build.",
    "Écran de bienvenue et gamepasses.": "Welcome screen and gamepasses.",
    "Comment remplir mon build avec une capture ?": "How do I fill my build from a screenshot?",
    "Comment est calculé le DPS ?": "How is DPS calculated?",
    "Pourquoi créer un compte ?": "Why create an account?",
    "Les autres voient-ils mes builds ?": "Can others see my builds?",
    "Comment partager un build ?": "How do I share a build?",
    "Comment changer mon pseudo ?": "How do I change my name?",
    "Un code ne marche pas ?": "A code doesn't work?",
    "Le site est-il officiel ?": "Is the site official?",
    "Dans Mon build, clique sur la zone des captures ou colle une image avec Ctrl + V. Le site lit la carte d'arme et les fiches d'accessoires. Vérifie les valeurs ensuite : une image floue peut être mal lue.": "In My build, click the screenshot area or paste an image with Ctrl + V. The site reads the weapon card and accessory cards. Check the values afterwards: a blurry image can be misread.",
    "À partir des dégâts, de la cadence, du chargeur, du rechargement, des critiques, du double tir et du Tueur de géants. Les cores Combo, Économiseur de munitions, Brûler, Tir lointain et Combat rapproché sont comptés. C'est une estimation : le jeu peut donner un résultat un peu différent.": "From damage, fire rate, magazine, reload, crits, double shot and Giant slayer. The Combo, Ammo saver, Burn, Long shot and Close combat cores are counted. It's an estimate: the game may give a slightly different result.",
    "Tout le site marche sans compte. Le compte sert à publier, voter, commenter, signaler un build et retrouver Mes builds sur tous tes appareils.": "The whole site works without an account. An account lets you publish, vote, comment, report a build and find My builds on all your devices.",
    "Non. Seuls les builds que tu publies avec « Publier le build » apparaissent dans l'onglet Joueurs.": "No. Only builds you publish with \"Publish build\" appear in the Players tab.",
    "Ouvre-le dans l'onglet Joueurs, puis clique sur « Partager » : le lien est copié et ouvre directement sa fiche.": "Open it in the Players tab, then click \"Share\": the link is copied and opens its page directly.",
    "Ici, dans Mon compte. Le pseudo choisi remplace ton nom Discord partout sur le site.": "Right here, in My account. The name you choose replaces your Discord name across the site.",
    "Les codes expirent vite. Préviens-nous avec le bouton Avis en haut du site.": "Codes expire fast. Let us know with the Feedback button at the top of the site.",
    "Non, c'est un site de fans, sans lien avec les créateurs du jeu. Rien n'est envoyé au jeu.": "No, it's a fan site with no link to the game's creators. Nothing is sent to the game.",
    "Horreur": "Horror",
    "Fantastique": "Fantasy",
    "Nature": "Nature",
    "Classique": "Classic",
    "Vampire": "Vampire",
    "Lave": "Lava",
    "Sakura": "Sakura",
    "Néon": "Neon",
    "Émeraude": "Emerald",
    "Océan": "Ocean",
    "Ombre": "Shadow",
    "Mise à jour 9 : couleurs du site": "Update 9: site colours",
    "7 nouvelles couleurs : Vampire, Lave, Sakura, Néon, Émeraude, Océan et Ombre.": "7 new colours: Vampire, Lava, Sakura, Neon, Emerald, Ocean and Shadow.",
    "Les 11 couleurs sont rangées par style : Horreur, Fantastique, Nature et Classique.": "The 11 colours are grouped by style: Horror, Fantasy, Nature and Classic.",
    "Mise à jour 10 : accueil": "Update 10: home page",
    "Le lien du serveur Discord et les nouveautés du site sont maintenant sur l'Accueil.": "The Discord server link and what's new are now on the Home page.",
    "Le résumé du raid quitte l'Accueil : le calculateur reste dans l'onglet Raid.": "The raid summary leaves the Home page: the calculator stays in the Raid tab.",
  };

  // Phrases avec des nombres ou des noms
  const PAT = [
    [/^Exemple : (.+)$/, (m) => `Example: ${m[1]}`],
    [/^Roblox : (.+)$/, (m) => `Roblox: ${m[1]}`],
    [/^(C'est ton profil|Joueur) · Roblox : (.+)$/, (m) => `${m[1] === "Joueur" ? "Player" : "This is your profile"} · Roblox: ${m[2]}`],
    [/^Le site s'ouvrira sur : (.+)\.$/, (m) => `The site will open on: ${trx(m[1])}.`],
    [/^(\d+) builds? publiés?$/, (m) => `${m[1]} build${m[1] === "1" ? "" : "s"} published`],
    [/^\+(\d+) cette semaine$/, (m) => `+${m[1]} this week`],
    [/^(\d+) \/ 7 remplis$/, (m) => `${m[1]} / 7 filled`],
    [/^(.+) Marques et (.+) Noyaux par tour de (.+?)(, avec 2x Raid)?\.$/, (m) => `${m[1]} Marks and ${m[2]} Cores per run of ${m[3]}${m[4] ? ", with 2x Raid" : ""}.`],
    [/^(.+) Marques\/h · (.+) Noyaux\/h$/, (m) => `${m[1]} Marks/h · ${m[2]} Cores/h`],
    [/^(.+) Marques de raid\/h · (.+) Noyaux\/h$/, (m) => `${m[1]} Raid Marks/h · ${m[2]} Cores/h`],
    [/^(\d[\d\s,.]*) tours?$/, (m) => `${m[1]} run${m[1] === "1" ? "" : "s"}`],
    [/^(\d+) tours?, environ$/, (m) => `${m[1]} runs, about`],
    [/^(\d+) signalements?$/, (m) => `${m[1]} report${m[1] === "1" ? "" : "s"}`],
    [/^\(actuellement (.+)\)$/, (m) => `(currently ${m[1]})`],
    [/^Il manque (.+) (Noyaux|Marques de raid), mais ce raid n'en donne pas\.$/, (m) => `${m[1]} ${m[2] === "Noyaux" ? "Cores" : "Raid Marks"} missing, but this raid doesn't give any.`],
    [/^(Noyaux|Marques de raid) :$/, (m) => (m[1] === "Noyaux" ? "Cores:" : "Raid Marks:")],
    [/^Connecté en tant que (.+) · (Propriétaire|Admin)\. Seuls le propriétaire et les admins voient cet onglet\.$/, (m) => `Logged in as ${m[1]} · ${m[2] === "Admin" ? "Admin" : "Owner"}. Only the owner and admins can see this tab.`],
    [/^Connecté · (Propriétaire|Admin)\. Seuls le propriétaire et les admins voient cet onglet\.$/, (m) => `Logged in · ${m[1] === "Admin" ? "Admin" : "Owner"}. Only the owner and admins can see this tab.`],
    [/^Tes permissions : (.+)\.$/, (m) => `Your permissions: ${m[1].split(", ").map(trx).join(", ")}.`],
    [/^([×−].+) par rapport à ton build$/, (m) => `${m[1]} vs your build`],
    [/^(.+) j'aime(.*)$/, (m) => `${m[1]} like${/^1\b/.test(m[1].split(" · ").pop()) ? "" : "s"}${m[2]}`],
    [/^Core : (.+)$/, (m) => `Core: ${trx(m[1].replace(/ T\d$/, ""))}${(m[1].match(/ T\d$/) || [""])[0]}`],
    [/^(.+?) ([+-]?\d+ %)$/, (m) => (DICT[m[1]] ? `${DICT[m[1]]} ${m[2]}` : null)],
    [/^(.+) · par (.+)$/, (m) => `${trx(m[1])} · by ${m[2]}`],
    [/^Avec tes cores : $/, () => "With your cores: "],
    [/^de DPS boss \(sans cores : (.+)\)\.$/, (m) => `boss DPS (without cores: ${m[1]}).`],
    [/^Rempli automatiquement : (.+)\. Les champs en vert viennent de la capture : vérifie-les avant d'enregistrer\.$/, (m) => `Filled in automatically: ${m[1].replace("arme", "weapon").replace("rareté", "rarity").replace(/stats?/, "stats").replace(/accessoires?/, "attachments")}. Green fields come from the screenshot: check them before saving.`],
    [/^Lecture de (la capture|\d+ captures)… \(jusqu'à une minute\)$/, () => "Reading the screenshot… (up to a minute)"],
    [/^Impossible d'atteindre (.+) avec (.+) seule\.$/, (m) => `Can't reach ${m[1]} with ${trx(m[2].charAt(0).toUpperCase() + m[2].slice(1))} alone.`],
    [/^· (.+) de jeu$/, (m) => `· ${m[1]} of play`],
    [/^Il manque (.+)$/, (m) => `Missing ${m[1]}`],
    [/^(Rareté|Tier|Core) (.+)$/, (m) => (DICT[m[2]] ? `${trx(m[1])} ${DICT[m[2]]}` : null)],
    [/^(Rank stat|Stat|Valeur en % stat) (\d) (.+)$/, (m) => `${m[1] === "Valeur en % stat" ? "Value in % stat" : m[1]} ${m[2]} ${trx(m[3])}`],
    [/^Voir le détail de (.+)$/, (m) => `View details of ${m[1]}`],
    [/^(\d+) actifs?$/, (m) => `${m[1]} active`],
    [/^Code (.+) ajouté\.$/, (m) => `Code ${m[1]} added.`],
    [/^Lecture de la capture… (\d+) %$/, (m) => `Reading the screenshot… ${m[1]}%`],
    [/^(Rempli automatiquement : .+\.) Les stats manquantes sont à remplir à la main\.$/, (m) => trx(m[1]) + " Fill in the missing stats by hand."],
    [/^(\d) \/ 3 équipées$/, (m) => `${m[1]} / 3 equipped`],
    [/^Rune (\d)$/, (m) => `Rune ${m[1]}`],
    [/^(Nom|Effet|Rareté) de la rune (\d)$/, (m) => `Rune ${m[2]} ${m[1] === 'Nom' ? 'name' : m[1] === 'Effet' ? 'effect' : 'rarity'}`],
    [/^« (.+) » mis à jour\.$/, (m) => `"${m[1]}" updated.`],
    [/^« (.+) » enregistré dans Mes builds\.$/, (m) => `"${m[1]}" saved in My builds.`],
    [/^\((\d+)\)$/, (m) => `(${m[1]})`],
    [/^Ouvrir (.+)$/, (m) => `Open ${m[1]}`],
    [/^Tu as déjà (\d+) builds : supprimes-en un d'abord\.$/, (m) => `You already have ${m[1]} builds: delete one first.`],
    [/^Maximum (\d+) builds\.$/, (m) => `Up to ${m[1]} builds.`],
    [/^(.+) \(copie\)$/, (m) => `${m[1]} (copy)`],
    [/^« (.+) » supprimé\.$/, (m) => `"${m[1]}" deleted.`],
    [/^Dès le tier (\d)$/, (m) => `From tier ${m[1]}`],
    [/^Sauvegarde téléchargée : (\d+) builds?, (\d+) codes, (\d+) commentaires\.$/, (m) => `Backup downloaded: ${m[1]} builds, ${m[2]} codes, ${m[3]} comments.`],
    [/^Raid (.+)$/, (m) => `Raid ${m[1]}`],
  ];

  const MONTHS = { "janv.": "Jan", "févr.": "Feb", "mars": "Mar", "avr.": "Apr", "mai": "May", "juin": "Jun", "juil.": "Jul", "août": "Aug", "sept.": "Sep", "oct.": "Oct", "nov.": "Nov", "déc.": "Dec",
    "janvier": "January", "février": "February", "avril": "April", "juillet": "July", "septembre": "September", "octobre": "October", "novembre": "November", "décembre": "December" };
  const MRE = new RegExp("(\\d{1,2}) (" + Object.keys(MONTHS).map((k) => k.replace(".", "\\.")).join("|") + ")(?=\\s|,|$|\\.)", "g");

  function nums(t) {
    // 1 234,5 → 1,234.5 (seulement entre chiffres)
    return t.replace(/(\d),(\d)/g, "$1.$2").replace(/(\d)[\u202f\u00a0 ](?=\d{3}\b)/g, "$1,");
  }
  function trx(t) { const r = tr(t); return r == null ? t : r; }
  function tr(t) {
    if (t in DICT) return DICT[t];
    for (const [re, fn] of PAT) { const m = t.match(re); if (m) { const r = fn(m); if (r != null) return r; } }
    return null;
  }
  function translateText(raw) {
    const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0], core = raw.trim().replace(/\s+/g, " ");
    if (!core) return raw;
    let out = tr(core);
    if (out == null) {
      if (!/\d/.test(core)) return raw;
      out = core;
    }
    out = out.replace(MRE, (s, d, mo) => `${MONTHS[mo]} ${d}`);
    out = out.replace(/\bHybride\b/g, "Hybrid");
    if (/\d/.test(out)) out = nums(out);
    return lead + out + trail;
  }

  const done = new WeakMap();
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1 };
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 || SKIP[root.tagName]) return;
    if (root.matches?.("[data-noi18n], .cc")) return;
    doAttrs(root);
    root.querySelectorAll?.("[placeholder],[aria-label],[title]").forEach(doAttrs);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = tw.nextNode())) doText(n);
  }
  function doText(n) {
    const p = n.parentElement; if (!p || SKIP[p.tagName] || p.closest("[data-noi18n], .cc")) return;
    if (done.get(n) === n.nodeValue) return;
    const v = translateText(n.nodeValue);
    if (v !== n.nodeValue) n.nodeValue = v;
    done.set(n, n.nodeValue);
  }
  function doAttrs(el) {
    for (const a of ["placeholder", "aria-label", "title"]) {
      const v = el.getAttribute?.(a); if (!v) continue;
      const key = "i18n" + a; if (el[key] === v) continue;
      const t = translateText(v); if (t !== v) el.setAttribute(a, t); el[key] = el.getAttribute(a);
    }
  }

  function addToggle() {
    const bar = document.querySelector("header .bar"); if (!bar || document.getElementById("langBtn")) return;
    const b = document.createElement("button");
    b.id = "langBtn"; b.type = "button"; b.className = "btn auth"; b.setAttribute("data-noi18n", "");
    b.textContent = lang === "en" ? "FR" : "EN";
    b.title = lang === "en" ? "Passer en français" : "Switch to English";
    b.onclick = () => { try { localStorage.setItem("evr.lang", lang === "en" ? "fr" : "en"); } catch (e) {} location.reload(); };
    const sp = bar.querySelector(".sp"); sp ? sp.after(b) : bar.append(b);
  }

  function start() {
    addToggle();
    if (lang !== "en") return;
    document.documentElement.lang = "en";
    walk(document.body);
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") doAttrs(m.target);
        else m.addedNodes.forEach(walk);
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label", "title"] });
  }
  window.EVR_LANG = lang;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
