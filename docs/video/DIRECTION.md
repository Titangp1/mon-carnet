# DIRECTION — « Mon Carnet en 90 secondes »

Méthode : skill guizang-product-video (direction, plan, son, contrôle). Moteur : skill explainroo (voix, enregistrement, rendu).

## Portée
- Produit : Mon Carnet (appli Windows Electron, dépôt Titangp1/mon-carnet), version 4.7.0, tout le produit.
- Plateforme montrée : bureau (Windows). Non couvert : version Android (le dire si on publie sur les réseaux).
- Public : nouvelles personnes qui installent l'appli. Langue : français. 16:9, 1920×1080, 30 i/s, ~85 s.
- Données : carnet de démonstration fictif (Camille, École du Numérique, auto-école du Centre). Aucune donnée réelle.

## Qualité du produit (d'après le dépôt)
- Qui : étudiant·e qui passe le permis et a une petite activité d'indépendant. Usage quotidien, rapide, rassurant.
- Design : thème sombre « nuit » (#070b15), accent bleu #7aa7ff, violet Titan #8b5cf6 (renderer/styles.css),
  polices Instrument Sans (texte) et Bricolage Grotesque (titres) (renderer/fonts), coins 12–20 px, verre dépoli.
- Motifs : la tuile-logo agenda + coche + étincelle ; la journée découpée en créneaux ; la courbe de notes.

## Trois directions envisagées
| Axe | A. Une journée (retenue) | B. Fiche produit | C. Trailer |
|---|---|---|---|
| Fond et lumière | nuit de l'appli, lueurs bleu-violet | fond clair studio | noir + éclairs néon |
| Typo | Bricolage 800 + Instrument | serif éditoriale | très gros caractères |
| Motif | l'interface réelle | captures en cartes | logo et chiffres |
| Caméra | enregistrement réel, pointeur, zooms sur la voix | plans fixes, ken burns | coupes rapides |
| Transitions | fondus doux, la fenêtre reste en place | glissements | coupes sèches |
| Rythme | posé, 6–9 s par moment | égal | serré |
| Son | voix off FR + ambiance calme + clics | musique seule | percussions |

**Choix : A.** La v1 (sans skill) allait fonctionnalité par fonctionnalité, avec légendes et captures fixes.
La v2 change au moins trois axes : récit (une journée), caméra (vraie appli pilotée), son (voix off française + clics).

## Procédés propres au produit
1. Parce que le carnet est un outil du quotidien → le récit suit une journée (matin → semaine → message → note → permis → assistant → activité).
2. Parce que l'appli tourne vraiment dans un navigateur intégré → on enregistre l'interface réelle ; le pointeur clique ce que la voix nomme.
3. Parce que l'identité est la nuit bleu-violet → look `midnight` avec l'accent #7aa7ff et les polices de l'appli.
4. Parce que les notes progressent → la scène Notes se termine sur la courbe, survolée.
5. Parce que tout est sur le PC → la fin rappelle « gratuit » et les trois étapes d'installation.

## Règles d'image
- Texte d'interface ≥ 22 px à l'écran : viewport 1360×664, zoom sur chaque élément cité (×1,4 à ×2,5).
- Une seule chose principale par plan ; étiquette « moment de la journée » en haut à gauche, couleur accent.
- Pas de rebond exagéré, pas d'arc-en-ciel, pas de texte décoratif.
- Sous-titres activés (lecture sans le son), filigrane désactivé.

## Plan minuté (après voix, total ≈ 82 s)
| Scène | Durée | Sujet | Image | Voix |
|---|---|---|---|---|
| intro | 6,5 s | logo + titre | logo, titre, sous-titre sur #tout, 4 pastilles | « Voici Mon Carnet… » |
| matin | 6,8 s | Aujourd'hui | zoom carte « Prochain cours » (#cours), recul (#avenir) | « Le matin… » |
| agenda | 6,1 s | Agenda | clic Agenda, zoom semaine (#semaine) | « Dans l'agenda… » |
| mails | 5,5 s | Cours | clic Cours, clic mail du prof (#ouvre), zoom lecture | « Les messages… » |
| notes | 9,0 s | Notes | clic Notes, zoom chiffres (#moyenne), défilement + courbe (#courbe) | « Quand une note tombe… » |
| conduite | 7,0 s | Conduite | clic Conduite, zoom réservation auto (#auto) | « Côté permis… » |
| titan | 6,8 s | Titan | clic Titan, zoom réponse (#reponse) | « Titan, ton assistant… » |
| pro | 5,7 s | Finances | clic Finances, zoom Urssaf (#urssaf) | « Et si tu es indépendant… » |
| recherche | 6,5 s | Ctrl K | Ctrl K, saisie « notes », zoom palette | « Pour tout retrouver… » |
| outro | 8,7 s + 2,5 s | installation | titre, 3 icônes sur leurs mots, adresse GitHub, note visite | « Mon Carnet est gratuit… » |

## Son
Voix Kokoro `ff_siwis` (100 % confirmée par le contrôle de diction), musique générée par explainroo (baisse sous la voix),
clics de l'enregistrement. Contrôle : `explainroo verify` (volume, images noires, clarté de la voix).
