# Du récit de la victime au procès-verbal

Complément à `Evolution_PV_audition_v2.md` pour l’ouverture de la visite, à l’adresse `#ecran-0`.

## État A · Le prologue

### Textes à l’écran

**Titre en trois temps**

> Comment rester fidèle  
> aux propos d’une victime  
> dans un procès-verbal ?

**Introduction**

> Theodo a développé MIrAI Compte Rendu au sein du ministère de l’Intérieur. L’outil transcrit les réunions et prépare un compte rendu que l’agent relit et corrige.
>
> Dans cette simulation, vous menez l’audition de Camille Moreau. Sur le même principe, un assistant vous propose un passage pour le procès-verbal. Vous le comparez aux propos de Camille et décidez ce qu’il faut garder ou corriger.

**Bouton principal**  
« Lire la plainte de Camille Moreau »

**Lien visible pendant l’animation**  
« Passer l’animation »

## État B · La plainte de Camille Moreau

### Textes à l’écran

**Titre**

> Vous recevez Camille Moreau en audition

**Introduction**

> Camille Moreau a déposé plainte en ligne pour le vol de son vélo. Vous la recevez aujourd’hui pour préciser le déroulement des faits.
>
> Dans sa plainte, elle écrit « vers 18 h 30 ». Au cours de l’audition, cherchez à savoir ce qu’elle a vu à cette heure-là.

**Sur la feuille**

> Plainte en ligne · Extrait
>
> « Vol de mon vélo vers 18 h 30. »
>
> Camille Moreau · 17 juin · Place des Tilleuls

**Bouton principal**  
« Commencer l’audition »

## Intention de l’ouverture

La première question donne au visiteur un critère pour juger le texte proposé. En lisant la plainte, il découvre aussitôt pourquoi chaque mot compte. « Vers 18 h 30 » exprime une estimation. L’audition lui permettra de préciser ce que Camille Moreau a vu et à quel moment.

Laisser au visiteur le soin de découvrir la suite. La réponse de Camille et le second horaire apparaissent au cours de l’audition.

## Déroulé du prologue

Le prologue et la plainte occupent deux états successifs du premier écran. Le fil de progression reste sur **1 / 6**. Le grand numéro 1 apparaît uniquement avec la plainte.

L’animation dure cinq secondes. À gauche, les trois fragments du titre s’ajoutent l’un à l’autre. À droite, l’onde sonore laisse progressivement place à une feuille de procès-verbal. Cette onde revient aux étapes 3 et 4.

| Temps | À gauche | À droite |
| --- | --- | --- |
| 0,3 s | « Comment rester fidèle » | Une onde sonore se dessine de gauche à droite dans la couleur `--voix`. |
| 1,9 s | « aux propos d’une victime » | La feuille apparaît en fondu derrière l’onde. À mesure que celle-ci s’efface, le titre « Procès-verbal » apparaît, suivi de quatre traits qui figurent les lignes du texte. |
| 3,3 s | « dans un procès-verbal ? » | Une ligne du texte se surligne. Au bas de la feuille, la ligne de signature se dessine avec la mention « Signature de l’enquêteur ». Elle reste vierge. |
| 4,3 s | Les deux paragraphes apparaissent, puis le bouton « Lire la plainte de Camille Moreau ». | La feuille reste immobile. |
| 5 s | Le visiteur choisit quand ouvrir la plainte. | La feuille reste affichée. |

Garder la taille du titre d’ouverture et la police du commentaire. Sur petit écran, laisser chaque fragment revenir à la ligne si nécessaire. Pour les lecteurs d’écran, présenter la question entière dans un seul titre dès l’ouverture.

### Commandes et retours

- Pendant l’animation, un clic, une touche ou le lien « Passer l’animation » affiche aussitôt le prologue complet. Ce premier geste laisse le temps de lire l’introduction.
- « Lire la plainte de Camille Moreau » ouvre l’état B. La commande d’avancement en bas à droite reprend le même libellé et la même action. Réserver la couleur d’accent au bouton principal.
- Jouer l’animation une seule fois par session. Après le début de la visite, un retour à `#ecran-0` affiche directement la plainte.
- « Recommencer la démonstration » ramène au prologue complet, animation terminée.
- Si la réduction des mouvements est activée, afficher le prologue complet dès l’ouverture, puis la plainte sans transition animée.
- Avec `?etat=final`, ouvrir directement l’état B.

## Passage du prologue à la plainte

La transition dure au maximum 2,5 secondes. Garder la même feuille à la même place pendant toute la transition.

1. Après le clic sur « Lire la plainte de Camille Moreau », remplacer le contenu de gauche par un fondu croisé. Afficher le numéro 1, le titre de l’état B et ses deux paragraphes.
2. Sur la feuille, effacer en fondu les quatre traits, le surlignage et la ligne de signature.
3. Remplacer « Procès-verbal » par « Plainte en ligne · Extrait ».
4. Dessiner une petite onde à l’emplacement de la citation. À mesure qu’elle s’efface, faire apparaître « Vol de mon vélo vers 18 h 30. ». Réutiliser ici l’animation d’ouverture existante.
5. Afficher « Camille Moreau · 17 juin · Place des Tilleuls ».
6. Faire apparaître le bouton « Commencer l’audition » une fois la citation entièrement visible.

## Deux corrections d’affichage

**Bandeau permanent**

> Démonstration de Theodo · Dossier fictif. Ce site n’est pas un service de l’État.

Garder le bandeau visible pendant le prologue, la transition et la suite de la visite, y compris à 1 366 × 768 px. Vérifier qu’il ne masque ni le titre ni la feuille.

**Lecture vocale**

Afficher la fiche « Informations de la plainte » de l’étape 2 uniquement lorsque le visiteur atteint cette étape. Elle doit être absente de l’arbre d’accessibilité pendant les deux états de `#ecran-0`.

## Tests à ajouter à la grille de recette

| Test | Manipulation | Résultat attendu |
| --- | --- | --- |
| 17 | Ouvrir `#ecran-0` et attendre cinq secondes. | Le titre complet, l’introduction et « Lire la plainte de Camille Moreau » sont visibles. La progression indique 1 / 6. |
| 18 | Interrompre l’animation par un clic, une touche, puis le lien lors de trois essais distincts. | Dans les trois cas, le prologue complet s’affiche. La plainte s’ouvre uniquement à la demande du visiteur. |
| 19 | Commencer l’audition, avancer puis revenir à `#ecran-0`. | La plainte apparaît directement. |
| 20 | Activer la réduction des mouvements et ouvrir une nouvelle session. | Le prologue complet s’affiche immédiatement. Le passage à la plainte se fait sans animation. |
| 21 | Ouvrir la plainte et observer la feuille. | La feuille reste fixe, sans clignotement. La citation apparaît avant « Commencer l’audition ». |
| 22 | Recommencer la démonstration, puis tester séparément `?etat=final`. | La première commande affiche le prologue complet. Le paramètre ouvre la plainte. |
| 23 | Ouvrir la visite à 1 366 × 768 px et parcourir les deux états avec un lecteur d’écran. | Le bandeau reste visible. La question est lue d’un seul tenant. La fiche de l’étape 2 reste absente. |
