# DIRECTION — Mon Carnet, film de présentation (v3, motion design)

Skill : guizang-product-video (méthode et moteur : timeline GSAP déterministe, vraie interface, musique originale + bruitages).

## 1. Retours sur les versions précédentes
- v1 (sans skill) : captures fixes, légendes. v2 (explainroo) : enregistrement + voix off. Retour de l'utilisateur :
  « hyper zoomé », « pas de sous-titres », veut « un bon motion design, plus professionnel ».
- Cause du zoom en v2 : fenêtre d'enregistrement 1040×508 (pour ≥ 22 px) + zooms ×1,4 à ×2,5 sur chaque mot → contexte perdu.
- v3 : pas de voix ni de sous-titres ; interface à taille naturelle ; caméra ≤ ×1,16 ; titres de motion design.

## 2. Qualité du produit (dépôt)
- Outil du quotidien pour étudiant·e : école, permis, petite activité. Rassurant, net, rapide.
- Design : nuit #070b15, accent #7aa7ff, dégradé du logo #4f8bff → #6d5cff → #b35cf2 (renderer/index.html, styles.css),
  Bricolage Grotesque 800 / Instrument Sans (renderer/fonts), coins 12–20 px, verre dépoli, thème sombre natif.
- Motifs : tuile-logo (page d'agenda + coche + étincelle) ; la semaine en créneaux ; la courbe de notes ; Titan violet.

## 3. Trois directions
| Axe | A. Nuit de l'appli (retenue) | B. Papier clair | C. Néon trailer |
|---|---|---|---|
| Fond et lumière | nuit bleu-violet, champ de dégradé lent, horizon lumineux pour la marque | blanc, ombres douces | noir, éclairs |
| Typo | Bricolage 800 + Instrument Sans | serif éditoriale | condensée très grasse |
| Motif | l'interface réelle + logo | captures | chiffres |
| Caméra | fenêtres en légère perspective, poussées douces | à plat | coupes rapides |
| Transitions | traversée du logo, flou directionnel, montée de plateau | glissements | coupes sèches |
| Rythme | lancement d'appli, 116 BPM | lent | très serré |
| Son | clavier lumineux + groove léger + bruitages UI | piano | percussions |
**Choix : A** — c'est le thème natif de l'appli ; diffère de v2 sur récit, caméra, son et texte (≥ 3 axes).

## 4. Procédés propres au produit
Chaque procédé existe parce que le produit a cette chose (each device exists because the product has it) :
1. Logo = page d'agenda + coche + étincelle → ouverture : la tuile se pose, la page arrive, la coche se trace, l'étincelle s'allume ; fin identique.
2. L'agenda se remplit avec l'école et Sarool → les vrais événements de la semaine apparaissent un par un.
3. Les notes progressent → les chiffres montent, la vraie courbe se dessine, le détail d'une note s'ouvre.
4. Le permis se réserve tout seul → l'interrupteur « Réservation automatique » est réellement cliqué, notification « Leçon réservée ».
5. Ctrl K est un raccourci → deux touches 3D Ctrl + K, puis la vraie palette où l'on tape « notes ».

## 5. Anti-répétition
- Pas de voix off ni sous-titres (v2), pas de cadres fixes ni de légendes numérotées (v1).
- Entrées variées : latérale (Aujourd'hui, Conduite), plateau qui se lève (Agenda, Ctrl K), miroir (Notes, Titan), basculement (Finances).
- Sorties variées : flou latéral, montée, réduction, agrandissement.

## 6. Règles d'image
- 1920×1080, 30 i/s. Titres 66 px (72 → 66 après revue), 64 px en mise en page B ; texte 29 px / 1,45 ; repère 22 px capitales espacées.
- Interface à taille naturelle : fenêtre 1200×760 (A) ou 1440×900 (B), texte de l'appli ≈ 14–16 px, poussée ×1,10 à ×1,16 sur le sujet.
  Exception assumée à la règle des 22 px, à la demande de l'utilisateur (« trop zoomé »).
- Mise en page A : texte 110–610 px, fenêtre à partir de 670 px ; B : titre centré en haut, fenêtre en dessous.
- Mouvements : expo.out pour les entrées (0,45–1,3 s), power2.inOut pour la caméra ; pas de rebond sauf logo et touches.

## 7. Plan minuté (116 BPM, 1 mesure = 2,069 s)
| Plan | Temps | Sujet | Image | Son |
|---|---|---|---|---|
| intro | 0–4,14 | logo | tuile, page, coche, étincelle, « Mon Carnet », phrase | pop, clic, résolution ; montée |
| hook | 4,14–6,21 | mots | Cours. Permis. Notes. Factures. (½ temps) → « Tout au même endroit. » | souffle, 4 clics, pop ; impact |
| today | 6,21–12,41 | Aujourd'hui | fenêtre en perspective, poussée sur « Prochain cours », curseur → clic Agenda | souffle, clic |
| agenda | 12,41–18,62 | semaine | plateau qui se lève, événements un par un | souffle, pops |
| notes | 18,62–26,90 | notes | chiffres qui montent, défilement, courbe dessinée, détail | souffle, balayage, pop |
| conduite | 26,90–31,03 | permis | clic sur l'interrupteur, notification « Leçon réservée » | souffle, bascule, succès |
| titan | 31,03–37,24 | assistant | frappe de la demande, envoi, réponse qui s'écrit | souffle, frappe, clic, pop |
| pro | 37,24–41,38 | activité | page Finances, montant Urssaf qui monte | souffle, succès |
| ctrlk | 41,38–47,59 | recherche | touches Ctrl + K, palette, frappe « notes » | 3 clics, pop, frappe |
| outro | 47,59–54,59 | fin | horizon, logo, « Mon Carnet », « Gratuit… », adresse GitHub, fondu au noir | souffle, résolution ; Emaj9 |

## 8. Données et vérité
Carnet de démonstration fictif (Camille, École du Numérique). Fonctions montrées : toutes présentes dans renderer/ (v4.7.0).
La notification « Leçon réservée » est un calque du film représentant les notifications réelles de réservation (renderer/notifs.js).

## 9. Mise à jour v4 (version 4.9.0)
- Seuls les plans touchés par les nouveautés sont refaits ; tous les autres reprennent les images déjà rendues de la v3.
- Ouverture : phrase « Tes cours, tes notes, ton permis et ton budget ». Accroche : « Cours. Notes. Permis. Budget. »
- Nouveau plan **banque** (41,38–47,59, 3 mesures) après l'activité : la fenêtre descend du haut, le montant « par jour » se calcule, clic sur « Analyser tout mon budget », le coach Titan répond.
  Entrée nouvelle (descente depuis le haut) pour respecter l'anti-répétition. Ctrl K et la fin sont décalés de 6,21 s.
- Date du tournage figée au 24 novembre 2026 (film-boot.js) ; compte bancaire fictif de Camille (demo.js).
- Musique régénérée pour 60,8 s (même graine), montée ajoutée avant le plan banque ; bruitages recalés (mkcues.py).
