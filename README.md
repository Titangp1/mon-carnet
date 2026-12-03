<div align="center">

# Mon Carnet

<p>
<a href="https://github.com/Titangp1/mon-carnet/releases/latest"><img src="https://img.shields.io/badge/T%C3%A9l%C3%A9charger-1d6fd1?style=flat-square&logo=github&logoColor=white" alt="Télécharger"></a>
<img src="https://img.shields.io/badge/version-4.11.2-1f2937?style=flat-square" alt="Version 4.11.2">
<img src="https://img.shields.io/badge/Windows-zip-0078d4?style=flat-square" alt="Windows">
<img src="https://img.shields.io/badge/Electron-JavaScript-47848f?style=flat-square&logo=electron&logoColor=white" alt="Electron">
<img src="https://img.shields.io/badge/IA-Gemini%20%C2%B7%20Groq%20%C2%B7%20Cerebras-6d28d9?style=flat-square" alt="Gemini, Groq, Cerebras">
<img src="https://img.shields.io/badge/licence-tous%20droits%20r%C3%A9serv%C3%A9s-a77d2f?style=flat-square" alt="Tous droits réservés">
</p>

**Ton organisation personnelle dans une seule appli : agenda, école, permis, tâches, budget, courses, activité d'indépendant… et Titan, un assistant IA qui connaît tout le carnet.**
Pour Windows.

[**Télécharger la dernière version**](../../releases/latest) · [**Site et présentation**](https://titangp1.github.io/mon-carnet/) ([English](https://titangp1.github.io/mon-carnet/en/)) · [**Vidéo de présentation**](https://titangp1.github.io/mon-carnet/assets/presentation.mp4) · [Installer](#installer) · [Prise en main](#prise-en-main) · [Historique des versions](#historique-des-versions) · [Versionnage](#versions) · [Publier une version](PUBLIER.md)

</div>

---

## En bref

Mon Carnet rassemble tout ce qui remplit une semaine :
- les **cours** (emploi du temps importé en iCal) et les **mails des profs**, dont les rendez-vous arrivent tout seuls dans l'agenda ;
- les **leçons de conduite** (Sarool), avec les heures faites et la réservation sur tes temps libres ;
- l'**activité d'indépendant** : clients, rendez-vous, encaissements, factures PDF, montant à déclarer à l'Urssaf ;
- l'**agenda** et les **tâches** ;
- ton **compte en banque** (BoursoBank) : solde, dépenses par secteur, ce qu'il te reste pour finir le mois, conseils de Titan ;
- tes **courses** : prix des aliments dans les magasins autour de chez toi, en photo, et un menu pour chaque jour de la semaine ;
- **Titan**, l'assistant IA qui lit, ajoute et déplace tout ça pour toi.

Chaque personne ne voit que les pages qu'elle a choisies (Réglages > Ton profil). Tes données restent sur ton PC, dans `Documents\Mon_Carnet`.

## Points forts

| | |
|---|---|
| **Mails** | Mails de l'école affichés comme dans Gmail (mise en forme d'origine, images masquées tant que tu ne les demandes pas), pièces jointes, réponse dans Gmail, résumé par Titan. |
| **Agenda unique** | Événements perso, cours, leçons de conduite et rendez-vous clients au même endroit. Les mails qui annoncent un rendez-vous ou une date sont lus par Titan et ajoutés tout seuls (annulable). Bouton *Synchroniser*, et synchro automatique quand tu reviens sur l'appli. |
| **École** | Emploi du temps importé depuis un lien iCal ; mails des profs (Gmail / Google Workspace, lecture seule). |
| **Notes** | Notes récupérées toutes seules dans les mails de l'école (note finale et détail par critère), ajout manuel, moyenne, objectif et courbe de progression. |
| **Conduite** | Leçons Sarool relues toutes les 5 min, heures faites (simulateur compris), réservation automatique sur tes temps libres. |
| **Alimentation** | Prix réels relevés dans les magasins autour de chez toi (Open Prices), magasins les moins chers, panier de la semaine. Sous-page *Aliments* avec la photo de chaque produit (Open Food Facts) et ce que tu achètes. *Menu de la semaine* : Titan prévoit chaque repas du lundi au dimanche avec tes aliments, dans ton budget nourriture (calculé à part de la Banque, manger passe en premier). |
| **Banque** | Connexion BoursoBank faite par toi sur le vrai site (le carnet ne voit pas ton mot de passe), lecture seule. Solde, dépenses par secteur, ce que tu peux encore dépenser par jour et par secteur, prélèvements à venir, graphiques, coach Titan (bilan noté, conseils chiffrés, objectif du mois). |
| **Notifications** | Notifications Windows soignées, rangées par catégorie ; les urgentes (dans les 48 h, problème) restent affichées jusqu'à ce que tu les voies. |
| **Activité** | Clients, rendez-vous, encaissements, factures PDF, échéances et montant à déclarer à l'Urssaf. |
| **Titan** | Assistant IA (Gemini, Groq ou Cerebras, gratuits) : répond, ajoute ou déplace des éléments, mémorise tes préférences. Historique des conversations, réponses en direct. |
| **Plusieurs IA** | Avec plusieurs clés, Titan passe tout seul à une autre IA quand l'une est saturée. Ordre de priorité réglable, test de vitesse intégré. |
| **Voix** | Messages vocaux et mode vocal : tu parles, Titan répond à voix haute (voix naturelle Google avec la clé Gemini, voix Windows en secours). |
| **Mises à jour automatiques** | Au lancement puis toutes les 6 h, le carnet cherche une nouvelle version ici, la télécharge, vérifie sa somme SHA-256 et propose *Redémarrer le carnet* (seule l'appli redémarre, pas l'ordinateur). |
| **Sauvegardes** | Une copie de `carnet.json` par jour, gardée 30 jours. |

## Nouveautés récentes

| | |
|---|---|
| **4.11 · Menu de la semaine** | Sous-page *Aliments* avec les photos des produits, menu du lundi au dimanche préparé par Titan avec ce que tu achètes. |
| **4.10 · Alimentation** | Prix des courses autour de chez toi, magasins les moins chers, recettes, budget nourriture à part. |
| **4.9 · Coach budget** | Titan analyse ton budget et te conseille ; graphiques et analyses dans la page Banque. |
| **4.8 · Banque** | Compte BoursoBank en lecture seule, mails vers l'agenda, notifications urgentes / normales. |
| **4.7 · Prise en main** | Visite guidée des rubriques au premier lancement (et dans Réglages), vidéo de présentation. |
| **4.6 · Notes** | Nouvelle page *Notes* : notes lues dans les mails de l'école, ajout manuel, moyenne, objectif, courbe de progression, points forts et à travailler. |
| **4.4 · Voix naturelle** | Voix humaines de Google pour Titan (Réglages > Voix de Titan), voix Windows en secours. |
| **4.3 · Synchroniser** | Bouton *Synchroniser* dans l'agenda, leçons sur simulateur comptées, mode vocal avec Titan. |

Tout le détail est dans l'[historique des versions](#historique-des-versions).

## Installer

### Sur Windows

1. Télécharge `Mon-Carnet-Windows-x.y.z.zip` dans la [dernière version](../../releases/latest).
2. Clic droit sur le zip > **Extraire tout…**, puis lance **Mon Carnet.exe**.
3. Au premier lancement, indique ton prénom et ce que tu veux suivre (école, permis, activité d'indépendant). La carte **Premiers pas** de la page Aujourd'hui t'aide ensuite à relier tes services.

Les mises à jour s'installent ensuite toutes seules (suivi et journal : Réglages > Mises à jour).

## Prise en main

**En vidéo :** [regarder la présentation de Mon Carnet](https://titangp1.github.io/mon-carnet/assets/presentation.mp4) (1 min, motion design sur la vraie appli, musique originale). Ses sources sont dans [docs/video](docs/video).

Au premier lancement :

1. **Accueil** : indique ton prénom et ce que tu veux suivre (école, permis, activité d'indépendant).
2. **Visite guidée** : le carnet pointe chaque rubrique et explique à quoi elle sert. Flèches ou *Suivant* pour avancer, Échap pour passer. Tu peux la revoir dans **Réglages > Ton profil > Visite guidée**, ou en tapant « visite » dans la recherche (Ctrl K).
3. **Premiers pas** (page Aujourd'hui) : relie tes services un par un, à ton rythme.
   - *Emploi du temps* : colle le lien iCal / ICS donné par ton école.
   - *Mails de l'école* : adresse Gmail de l'école + mot de passe d'application Google (16 lettres).
   - *Conduite* : connecte ton compte Sarool.
   - *Titan* : ajoute une clé d'IA gratuite (Gemini conseillé).

Raccourcis utiles : **Ctrl K** pour tout retrouver, **Ctrl J** pour parler à Titan, **Ctrl N** pour ajouter un événement.

### Activer Titan

Ajoute au moins une clé gratuite dans **Réglages > Titan AI** :
- **Gemini** ([aistudio.google.com/apikey](https://aistudio.google.com/apikey)), conseillée ;
- **Groq** ([console.groq.com/keys](https://console.groq.com/keys)), nécessaire pour les messages vocaux ;
- **Cerebras**.

Réglages > Utilisation de Titan affiche les jetons consommés et les incidents récents.

## Tes données

Tout reste sur ton PC, dans **`Documents\Mon_Carnet`** :

| Élément | Contenu |
|---|---|
| `carnet.json` | Ce que tu saisis |
| `sauvegardes\` | Une copie par jour (30 jours) |
| `Factures\`, `Pièces jointes\` | Tes documents |
| `Systeme\` | Clés d'IA et mot de passe mail (chiffrés par Windows), connexions (Sarool, BoursoBank), conversations avec Titan, journaux, caches (prix et photos des courses, 24 h pour les prix) |

Rien n'est écrit ailleurs. Les clés chiffrées ne fonctionnent que sur ta session Windows : sur un autre PC, il suffit de les recoller.

**Changer de PC** : copie le dossier `Documents\Mon_Carnet` sur le nouveau PC avant de lancer l'appli.

## Organisation du code

```
main.js               processus principal Electron : fenêtre, données, menus
preload.js            pont entre l'interface et le processus principal
main/                 services côté PC
  ai.js                            Titan : Gemini, Groq, Cerebras, relais entre IA
  mail.js                          mails de l'école (IMAP, lecture seule)
  sarool.js                        leçons de conduite
  banque.js                        BoursoBank : connexion faite par toi, lecture seule des opérations
  alim.js                          prix des courses (Open Prices), position, photos des produits (Open Food Facts)
  notify.js                        notifications Windows (urgentes ou non)
  tts.js                           voix de Titan
  update.js                        mises à jour automatiques (GitHub, SHA-256)
renderer/             l'interface : pages (banque.js, alim.js, notes.js…), Titan, agenda, styles, polices
tools/
  pack.py                          construit app.asar (fichier de mise à jour)
```

## Versions

Mon Carnet suit un **numéro de version sémantique** `majeur.mineur.correctif` :

| Version | Tag Git | Date | Statut |
|---|---|---|---|
| **4.11.2** | `v4.11.2` | 03/12/2026 | dernière version : mails affichés comme dans Gmail |
| 4.11.1 | `v4.11.1` | 01/12/2026 | budgets de l'Alimentation cohérents |
| 4.11.0 | `v4.11.0` | 01/12/2026 | aliments en photo, menu de la semaine |
| 4.10.1 | `v4.10.1` | 01/12/2026 | budget nourriture propre, plus de 50 € de côté par défaut |
| 4.10.0 | `v4.10.0` | 01/12/2026 | page Alimentation |
| 4.9.2 | `v4.9.2` | 01/12/2026 | page Banque plus aérée |
| 4.9.1 | `v4.9.1` | 01/12/2026 | vidéo mise à jour, correctif d'affichage |
| 4.9.0 | `v4.9.0` | 01/12/2026 | coach budget, analyses |
| 4.8.1 | `v4.8.1` | 01/12/2026 | mails vers l'agenda, notifications urgentes |
| 4.8.0 | `v4.8.0` | 01/12/2026 | page Banque |
| 4.7.0 | `v4.7.0` | 30/11/2026 | visite guidée, vidéo |
| 4.6.2 | `v4.6.2` | 30/11/2026 | notes de projet seulement |
| 4.6.1 | `v4.6.1` | 30/11/2026 | notes « Note publiée » |
| 4.6.0 | `v4.6.0` | 29/11/2026 | page Notes |
| 4.5.0 | `v4.5.0` | 18/11/2026 | version Android (retirée en 4.9.0) |
| 4.4.0 | `v4.4.0` | 18/11/2026 | voix naturelle pour Titan |
| 4.3.0 | `v4.3.0` | 18/11/2026 | bouton Synchroniser, mode vocal |
| 4.2.0 | `v4.2.0` | 17/11/2026 | ordre des IA, test de vitesse |
| 4.1.0 | `v4.1.0` | 17/11/2026 | historique des conversations |
| 4.0.3 | `v4.0.3` | 17/11/2026 | correctif Titan (Gemini / Groq) |
| 4.0.2 | `v4.0.2` | 17/11/2026 | tout dans `Documents\Mon_Carnet` |
| 4.0.1 | `v4.0.1` | 17/11/2026 | carte Premiers pas |

- **majeur** : change quand l'appli change en profondeur (la 4.0 a ouvert le carnet à tout le monde, avec l'accueil et les profils).
- **mineur** : nouvelles fonctions (`4.4.0` → `4.5.0`).
- **correctif** : correction publiée sans nouvelle fonction (`4.0.2` → `4.0.3`).

La version vient de `package.json` ; le tag Git `vX.Y.Z` porte le même numéro. Le carnet compare ce numéro à celui de la dernière version publiée pour savoir s'il doit se mettre à jour.

Chaque version publiée contient :
- `Mon-Carnet-Windows-x.y.z.zip`, l'appli complète pour Windows ;
- `app-update.bin` (le nouvel `app.asar`) et `app-update.sha256`, lus par la mise à jour automatique.

La marche à suivre pour publier est dans [PUBLIER.md](PUBLIER.md).

## Historique des versions

<details open>
<summary><b>4.11.2</b> · mails affichés comme dans Gmail</summary>

- Les mails s'affichent dans leur vraie mise en forme (version HTML), sur fond blanc comme dans Gmail : gras, vrais liens, tableaux, signatures. Le texte s'affiche tout de suite, la mise en forme le remplace dès qu'elle est chargée.
- Mise en forme nettoyée : scripts, formulaires, cadres et faux liens sont retirés.
- Images masquées par défaut (l'expéditeur ne sait pas quand tu ouvres le mail) : *Afficher*, ou *Toujours pour cet expéditeur*.
- Mails en texte seul plus lisibles : lignes recollées, `*gras*`, liens `<https://…>` propres (plus de `>;` qui traîne).
- Alimentation : emoji des lentilles qui ne s'affichait pas sous Windows 10.
</details>

<details>
<summary><b>4.11.1</b> · budgets de l'Alimentation cohérents</summary>

- Un seul calcul pour toute la page Alimentation et pour Titan : budget de la semaine, par jour et par repas (semaine ÷ 7 jours × repas par jour). Nouvelle carte « Cette semaine » dans la vue d'ensemble.
- Fin de mois : les jours du mois suivant sont comptés au rythme habituel ; un gros reste n'est plus mis d'un coup sur une semaine (au plus 2 fois le rythme habituel par jour).
- Les recettes ont le même prix par repas que le menu et partent des aliments cochés.
- Coûts recalculés à partir des ingrédients (repas, journée, semaine). Le menu sépare le coût des repas, le budget, ce qu'il reste et les courses à acheter.
- Panier de base selon le nombre de personnes ; message pour refaire le menu si les personnes ou les repas par jour changent.
- Le budget fixé à la main reste modifiable ; le jour actuel du menu s'affiche correctement.
</details>

<details>
<summary><b>4.11.0</b> · aliments en photo, menu de la semaine</summary>

- La page **Alimentation** a trois sous-pages : *Vue d'ensemble*, *Aliments* et *Menu de la semaine*.
- **Aliments** : les 20 aliments de base avec la photo du produit le plus relevé autour de toi. Clique sur un aliment pour voir jusqu'à 8 produits précis (photo, marque, contenance, prix, prix au kilo, magasin le moins cher). Coche ce que tu achètes et ajoute tes autres aliments habituels.
- Les photos viennent d'**Open Food Facts**. Elles se chargent petit à petit, sans dépasser la limite du service, et restent ensuite sur ton PC.
- **Menu de la semaine** : Titan prévoit un repas différent pour chaque jour, du lundi au dimanche (dîner seul, déjeuner et dîner, ou les trois repas), avec les aliments que tu achètes et les prix autour de toi, dans ton budget nourriture. Il réutilise les restes pour ne rien gaspiller. Le jour même est mis en avant ; clique sur un repas pour les ingrédients et les étapes. Liste de courses de la semaine à copier ou à transformer en tâche.
- Titan connaît ton menu et tes aliments dans la conversation.
- README remis à jour (fonctions, nouveautés, organisation du code, lien de la vidéo).
</details>

<details>
<summary><b>4.10.1</b> · budget nourriture</summary>

- **Banque** : plus de 50 € « gardés de côté » par défaut. La somme mise de côté vaut 0 € tant que tu ne la règles pas dans « Budgets ».
- **Alimentation** : un budget nourriture calculé à part de l'enveloppe Courses de la Banque, car manger passe en premier : tes habitudes de courses (jamais moins que l'enveloppe de la Banque ni que 4 € par jour et par personne), plus la moitié de ce qu'il reste dans « Autres dépenses », plafonné à 70 % de ce qu'il te reste à dépenser.
- Nouvelle carte « D'où vient ton budget nourriture ».
</details>

<details>
<summary><b>4.10.0</b> · page Alimentation</summary>

- Nouvelle page **Alimentation** (groupe Argent) : ta position (adresse IP ou ville tapée, arrondie à 1 km) et les prix réels relevés en magasin autour de toi grâce à **Open Prices** (Open Food Facts) : Carrefour, Leclerc, Lidl, Auchan, Monoprix…
- Pour 20 produits de base : prix courant au kilo ou au litre, petit prix, prix d'un paquet et magasin le moins cher.
- Classement des magasins proches les moins chers, coût d'un panier de base pour la semaine.
- Budget courses repris de la page Banque (ou fixé à la main) et **recettes de Titan** qui tiennent dans ce budget, avec coût par part, étapes et liste de courses (copiable ou transformée en tâche).
- Titan peut lire ces prix dans la conversation (« qu'est-ce que je mange ce soir pour pas cher ? »).
</details>

<details>
<summary><b>4.9.2</b> · page Banque plus aérée</summary>

- Les blocs de la page Banque (coach, analyses, secteurs, graphiques, opérations) sont espacés comme dans les autres pages.
</details>

<details>
<summary><b>4.9.1</b> · vidéo mise à jour</summary>

- Vidéo de présentation mise à jour (1 min) : nouveau plan Banque avec le coach Titan, ouverture et accroche qui parlent du budget. Les autres plans sont repris tels quels.
- Banque : le montant « par jour » ne passe plus à la ligne dans sa case.
- Site : l'image d'accueil n'est plus étirée.
</details>

<details>
<summary><b>4.9.0</b> · coach budget et analyses</summary>

- **Coach Titan** sur la page Banque : il analyse tout ton budget (mois en cours, 6 derniers mois, commerçants, abonnements, petites dépenses) et donne un bilan noté sur 10, ce que tu peux encore dépenser par secteur, des conseils chiffrés, les risques à surveiller et un objectif du mois.
- Analyse refaite automatiquement chaque jour après l'actualisation (désactivable), et une notification quand elle est prête.
- **Pose tes questions** au coach (« je peux m'acheter un jeu à 60 € ? »), avec des suggestions.
- **Analyses calculées sur le PC** : projection du solde en fin de mois, secteurs qui dérapent par rapport à tes habitudes, petites dépenses, coût annuel des abonnements, part du week-end, taux d'épargne, plus grosse dépense, nombre de jours que tient ton solde.
- Nouveaux graphiques : projection en pointillé sur la courbe du solde, dépenses selon le jour de la semaine, commerçants où part ton argent.
- Titan (la conversation principale) peut lire ton budget pour répondre à une question d'argent.
- La version Android est retirée pour l'instant.
</details>

<details>
<summary><b>4.8.1</b> · mails vers l'agenda, notifications</summary>

- Chaque nouveau mail de l'école est lu par Titan : rendez-vous, examen, soutenance, réunion, date de rendu ou cours déplacé sont ajoutés tout seuls à l'agenda (bouton Annuler). Réglable dans Réglages > Notifications et rappels.
- Les mails sans date ni rendez-vous (pubs, newsletters) ne sont pas envoyés à l'IA.
- Notifications Windows refaites : nom « Mon Carnet » et logo, rangées par rubrique (Agenda, Cours, Mails, Conduite…).
- Deux niveaux : **urgent** (ce qui bouge dans les 48 h, annulation, rappel juste avant un rendez-vous : reste à l'écran avec Ouvrir / Ignorer) et **normal** (nouveaux mails, notes, ce qui est loin).
- « Le carnet reste ouvert en arrière-plan » ne s'affiche plus qu'une seule fois.
</details>

<details>
<summary><b>4.8.0</b> · page Banque</summary>

- Nouvelle page *Banque* (groupe Argent) : relie ton compte BoursoBank en te connectant toi-même sur le vrai site, dans une fenêtre à part (validation sur le téléphone comprise). Le carnet ne voit jamais ton mot de passe.
- Lecture seule garantie : pendant la lecture, l'appli bloque toute requête autre qu'une lecture et toute page sensible (virements, carte, profil).
- Tableau de bord : solde, dépenses du mois, entrées, montant que tu peux dépenser par jour jusqu'à la fin du mois.
- Ce que tu peux encore dépenser par secteur (courses, restos, transports, shopping, loisirs…), d'après ton solde, une somme gardée de côté et les prélèvements encore à venir. Budgets réglables.
- Camembert par secteur, courbe du solde, entrées et dépenses par mois, liste des opérations avec recherche et reclassement.
- « Analyser mes dépenses » : Titan donne un avis et des conseils à partir d'un résumé par secteur (sans nom ni numéro de compte).
- Bouton pour masquer les montants, et « Se déconnecter et oublier la session ».
</details>

<details>
<summary><b>4.7.0</b> · visite guidée et vidéo</summary>

- Visite guidée juste après l'accueil : une bulle pointe chaque rubrique (Aujourd'hui, Agenda, Conduite, Cours, Notes, Titan, Activité, recherche, notifications, Réglages) et explique à quoi elle sert.
- À revoir quand tu veux : Réglages > Ton profil > *Visite guidée*, ou « visite » dans la recherche (Ctrl K).
- Vidéo de présentation (fichier `Mon-Carnet-Presentation.mp4` de cette version), accessible depuis la fin de la visite.
</details>

<details>
<summary><b>4.6.2</b> · notes de projet seulement</summary>

- La page *Notes* ne garde que les notes de projet : les QCM de la plateforme (« Note publiée : Quiz_… ») sont déjà compris dedans et ne sont plus ajoutés.
- Les QCM importés par la 4.6.1 sont retirés tout seuls (sauf ceux modifiés à la main).
- Les mails de notes restent tous récupérés dans tout l'historique Gmail.
</details>

<details>
<summary><b>4.6.1</b> · notes publiées par la plateforme</summary>

- Les avis « Note publiée : … » de la plateforme de l'école (« Votre note relative à … a été publiée », 19 / 20) sont lus, même envoyés depuis une adresse hors de la liste des expéditeurs suivis.
- Recherche dans tout l'historique Gmail, jusqu'à 400 mails de notes par type.
- Pas de notification pour les anciennes notes importées.
</details>

<details>
<summary><b>4.6.0</b> · page Notes</summary>

- Nouvelle page *Notes* (menu École) : le carnet lit les mails de notes de l'école (« Notes projet : … ») et en tire la note finale et le détail par critère pondéré.
- Synchro automatique : à chaque relève des mails, et recherche dans tout l'historique Gmail toutes les 30 min. Notification à chaque nouvelle note.
- Ajout et modification à la main (coefficient, détail par critère : la note est calculée si tu la laisses vide).
- Moyenne générale, dernière et meilleure note, objectif (note à viser à la prochaine), courbe de progression, répartition par mention, points forts et à travailler.
</details>

<details>
<summary><b>4.5.0</b> · version Android</summary>

- Fichier `Mon-Carnet-Android.apk` sur la page des versions : tout le carnet sur le téléphone, indépendant du PC (emploi du temps, agenda, tâches, conduite, clients, finances, Titan avec voix).
- Les mails de l'école et la connexion Sarool restent réservés au PC.
</details>

<details>
<summary><b>4.4.0</b> · voix naturelle</summary>

- Voix humaines de Google pour Titan, avec la clé Gemini : Réglages > Voix de Titan pour choisir et écouter.
- La voix de Windows reste en secours.
</details>

<details>
<summary><b>4.3.0</b> · synchroniser, mode vocal</summary>

- Agenda : bouton *Synchroniser* (emploi du temps, conduite, mails). Synchro automatique quand tu reviens sur l'appli, agenda Sarool relu toutes les 5 min.
- Les leçons sur simulateur comptent dans les heures de conduite effectuées.
- Mode vocal avec Titan (bouton haut-parleur à côté du micro) : tu parles, il répond à voix haute et t'écoute à nouveau.
</details>

<details>
<summary><b>4.2.0</b> · ordre des IA</summary>

- Réglages > Ordre des IA : choisis laquelle passe en premier, ou ordre automatique (la plus rapide d'abord).
- Bouton *Tester la vitesse des IA* : même question à chaque IA, temps de réponse et vérification.
- Page Titan réalignée : conversations à gauche, fil et zone de saisie centrés.
</details>

<details>
<summary><b>4.1.0</b> · conversations avec Titan</summary>

- Historique des conversations à gauche (Aujourd'hui, Hier, 7 derniers jours…), nouvelle conversation, suppression.
- Sous chaque message : l'heure, copier, modifier et renvoyer, réessayer, IA utilisée.
- Réponses plus rapides : le texte s'affiche pendant qu'il s'écrit.
</details>

<details>
<summary><b>4.0.3</b> · correctif Titan</summary>

- Plus d'erreur Gemini « thought_signature » quand une autre IA avait pris le relais.
- Quand Gemini est surchargé, Titan essaie ses autres modèles avant de passer à Groq.
</details>

<details>
<summary><b>4.0.2</b> · tout dans Documents\Mon_Carnet</summary>

- Clés d'IA, connexions mail et Sarool, conversations avec Titan : tout est dans `Documents\Mon_Carnet\Systeme`. Plus rien dans AppData (l'ancien dossier est recopié automatiquement).
</details>

<details>
<summary><b>4.0.1</b> · premiers pas</summary>

- Carte *Premiers pas* sur la page Aujourd'hui : emploi du temps, mails de l'école, Sarool, clé d'IA, profil pro.
- Date de début d'activité choisie par chacun (échéances Urssaf et étapes de lancement calculées).
</details>

<details>
<summary><b>4.0</b> · Mon Carnet pour tout le monde</summary>

- L'appli s'appelle « Mon Carnet » et peut servir à n'importe qui : accueil au premier lancement (prénom, école, permis, activité), pages affichées selon ce que tu suis.
- Données dans `Documents\Mon_Carnet` (les anciennes sont recopiées automatiquement).
- Titan plus fiable : attend quand une IA demande de patienter, met de côté une IA dont le quota du jour est atteint, réessaie en cas de coupure et explique ce qui bloque.
</details>

<details>
<summary><b>3.7</b></summary>

- Titan connaît toute l'application : mémoire, personnalisation (Bref / Détaillé / Coach), suivi des jetons.
- Mises à jour avec suivi (étapes, progression, journal) et installation fiable.
</details>

## Licence

Mon Carnet est © 2026 **Titangp1**, tous droits réservés. Le code est visible ici, mais aucune licence libre n'est accordée pour l'instant.

Les polices embarquées (Bricolage Grotesque, Instrument Sans) sont sous licence SIL OFL 1.1 : voir `renderer/fonts/`.
