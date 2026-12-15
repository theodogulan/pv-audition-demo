# Direction visuelle et animations : démo « Du compte rendu au procès-verbal »

Ce document complète `brief-refonte-demo-pv-audition.md`.

- Il **remplace la section 8** (direction visuelle) du premier brief.
- En cas de conflit sur l'apparence ou le mouvement, ce document l'emporte.
- En cas de conflit sur les textes, le parcours ou les contraintes techniques, le premier brief l'emporte. En particulier : aucune ressource externe, chaque écran tient à 1366 x 768 sans défilement, chaque écran se comprend en capture fixe.

## 1. L'ambition

Le site doit donner envie d'aller au bout. Un lecteur de la Police nationale l'ouvre seul, sans obligation de le lire. La qualité visuelle et le mouvement sont ce qui le retient, et ils doivent en même temps porter le propos.

Le ton reste sérieux. Le public est composé de policiers et d'agents du numérique de l'État : pas d'humour, pas d'effet gratuit, pas d'esthétique de jeune pousse. Vivant, précis, soigné.

## 2. L'idée directrice : une seule feuille, du début à la fin

Le sujet du site est un geste : **une parole devient un écrit**. Toute la direction visuelle en découle.

**La feuille du procès-verbal est un objet persistant.** Elle entre en scène à l'écran 1 et ne la quitte plus. Elle ne se recharge jamais entre deux écrans. Elle se remplit au fil de la visite :

| Écran | Ce qui arrive à la feuille |
|---|---|
| 0, ouverture | Elle n'est pas encore là. Seule la voix existe. |
| 1 | Elle apparaît. L'en-tête (identité, date, lieu) se remplit depuis le dossier. |
| 2 | La rubrique « Circonstances » s'écrit. |
| 3 | L'heure des faits est tranchée et rattachée à sa source. |
| 4 | Elle recule et se multiplie : cent petites feuilles, une par enquêteur. |
| 5, clôture | Elle revient au premier plan, complète, annotée des quatre enseignements. |

À la fin, le lecteur a vu un procès-verbal se construire sous ses yeux. C'est la récompense de la visite et c'est ce qui la rend mémorable. Si tu ne dois réussir qu'une chose, c'est cette continuité.

**Deux matières visuelles** traversent le site :

- **La voix** : une ligne d'onde sonore, fine, gris bleuté, toujours en mouvement léger.
- **L'écrit** : du texte posé sur la feuille, net, immobile une fois écrit.

Chaque fois que l'assistant produit du texte, on voit l'onde se résorber et le texte prendre sa place. Ce passage de l'onde au texte est la signature du site. Il sert à l'ouverture, à l'écran 2, et nulle part ailleurs sans raison.

## 3. Jetons de conception

### Couleurs

| Nom | Valeur | Emploi |
|---|---|---|
| Encre | `#101B3B` | Texte, titres |
| Encre douce | `#56627D` | Texte secondaire, légendes |
| Fond | `#F3F5F9` | Arrière-plan de page, blanc froid |
| Feuille | `#FFFFFF` | La feuille du procès-verbal, seul blanc pur de la page |
| Accent | bleu de la charte Theodo, à défaut `#1E46E6` | L'action attendue, le focus, la progression |
| Surligneur | `#FFE14D` | Les passages surlignés dans les sources et dans l'acte |
| Divergence | `#D9480F` | Uniquement la contradiction de l'écran 3 et la chute de l'écran 4 |
| Voix | `#8A97B1` | L'onde sonore |

Règles :

- L'accent est réservé à ce que le lecteur doit faire. Jamais décoratif.
- Le surligneur est tracé comme un vrai coup de surligneur : bords légèrement irréguliers, tracé de gauche à droite, posé derrière le texte.
- Pas de dégradés, pas de bleu `#000091`, pas d'association bleu, blanc, rouge. Le site ne doit pas ressembler à un site de l'État.
- Pas de mode sombre. Les captures doivent être identiques partout.

### Typographie : deux voix

Deux familles, clairement distinctes, qui disent qui parle.

- **Le commentaire de Theodo** (titres, enseignements, légendes, boutons) : Bricolage Grotesque, variable.
- **L'acte** (tout ce qui est écrit sur la feuille, et les extraits de sources) : Source Serif 4, variable.

Les deux sont sous licence libre (SIL OFL). **Héberge les fichiers `woff2` dans le dépôt**, par exemple via les paquets `@fontsource-variable`, avec `font-display: swap`. Aucun appel à un service de polices.

| Rôle | Famille | Taille / interligne | Graisse |
|---|---|---|---|
| Titre d'ouverture | Bricolage Grotesque | 64 / 68 | 600 |
| Titre d'enseignement | Bricolage Grotesque | 40 / 46 | 600 |
| Texte courant | Bricolage Grotesque | 18 / 28 | 400 |
| Légende de scène | Bricolage Grotesque | 16 / 24 | 500 |
| Texte de l'acte | Source Serif 4 | 17 / 28 | 400 |
| Extraits de sources | Source Serif 4, italique | 17 / 28 | 400 |

Lignes de moins de 65 caractères dans la colonne de gauche. Casse de phrase partout : aucune étiquette en capitales.

### Composition

```
+--------------------------------------------------------------------+
| Simulation, données fictives                              Theodo   |
|                                                                    |
|  2                               +------------------------------+  |
|  La première utilisation         |  PV d'audition complémentaire|  |
|  décide de tout.                 |  Camille Moreau   17 juin    |  |
|                                  |  ............................|  |
|  Ce que nous avons vécu          |  Circonstances               |  |
|  sur MIrAI Compte Rendu          |  ~~~~~~~~ onde ~~~~~~~~      |  |
|  ...                             |                              |  |
|                                  |  [ Proposer un premier jet ] |  |
|  Ce que cela change              +------------------------------+  |
|  pour l'enquêteur                  Demandez un premier jet.        |
|  ...                                                               |
|                                                                    |
|  o-----o-----O-----o-----o-----o          Précédent     Suivant    |
+--------------------------------------------------------------------+
```

- Colonne gauche alignée à gauche, 5/12. Scène à droite, 7/12.
- La feuille a des proportions de page (portrait, rognée en bas par le cadre si besoin). Elle porte une marge verticale fine à gauche, comme un vrai acte, et une ombre en deux couches qui la décolle du fond.
- La colonne de gauche n'a ni carte, ni bordure, ni fond : c'est du texte posé sur la page. Seule la feuille est un objet.
- Le numéro de l'enseignement est grand et léger (Bricolage Grotesque, 300, couleur Voix). Les écrans forment bien une suite, la numérotation est donc légitime.
- La progression est un fil horizontal à six arrêts, en bas à gauche. Le tronçon parcouru se trace en accent.

## 4. Les animations, écran par écran

Chaque animation doit montrer ce qui a changé. Aucune n'est là pour faire joli.

### Écran 0 : la voix devient un titre

C'est le seul moment orchestré qui se joue sans action du lecteur.

1. La page s'ouvre sur une onde sonore seule, centrée, qui oscille (0,6 s).
2. L'onde se résorbe de gauche à droite. À mesure qu'elle disparaît, le titre « Du compte rendu au procès-verbal » s'écrit à sa place, comme si la voix se déposait en texte (1,2 s).
3. Le sous-titre et le texte apparaissent en fondu (0,3 s).
4. Le chiffre de MCR se joue en dernier, sous forme de cinquante pastilles, une pour mille agents. Deux se remplissent en accent (4 %), puis vingt (40 %), avec un décalage de 20 ms entre pastilles. Le libellé « de 4 % à 40 % des 50 000 agents cibles » reste affiché en clair à côté.

Durée totale : 2,5 s au plus. Un clic ou une touche pendant la séquence l'achève immédiatement. Elle ne se rejoue pas quand on revient sur l'écran.

### Écran 1 : la fenêtre qui vient se ranger dans l'acte

- Position « Outil à part » : deux fenêtres côte à côte, la feuille et un outil séparé. Au premier affichage, les trois informations (identité, date, lieu) se recopient une à une de l'une vers l'autre : chacune glisse d'une fenêtre à l'autre avec un léger temps d'arrêt. Le compteur monte : 1, 2, 3 ressaisies.
- Bascule vers « Dans l'acte » : la fenêtre de l'outil rétrécit et vient s'amarrer dans la marge droite de la feuille. Les trois champs se remplissent d'un seul mouvement avec la mention « Repris du dossier ». Le compteur redescend à 0.
- C'est un déplacement continu des mêmes éléments (technique FLIP), pas un fondu entre deux images. Le lecteur doit voir la fenêtre voyager.

### Écran 2 : le premier jet

- Avant le clic : la rubrique « Circonstances » contient une onde sonore au repos, discrète.
- Au clic sur « Proposer un premier jet » : le bouton se comprime, l'onde s'anime brièvement, puis se résorbe pendant que le texte s'écrit **mot par mot** (pas lettre par lettre), avec un curseur. Durée : 2 s au plus.
- Un petit chronomètre discret compte les secondes à côté de la rubrique, puis se fige. Il rend visible « en quelques secondes ».
- À la fin, le surligneur se trace sur « Heure des faits : à préciser ».
- Les boutons Garder, Modifier, Écarter montent ensemble, une fois le texte terminé.

### Écran 3 : les deux sources

C'est l'écran le plus important. Il mérite le plus de soin.

- Les deux extraits A1 et A2 arrivent à droite de la feuille. Le surligneur se trace sur « 18 h 30 », puis sur « 19 h ».
- Deux traits fins (SVG) se dessinent depuis chaque heure surlignée jusqu'à l'emplacement vide dans la phrase de l'acte. Ils sont en couleur Divergence : la contradiction se voit avant d'être lue.
- Au survol ou au focus d'un choix : aperçu en transparence de ce que deviendrait la phrase.
- Au choix : l'heure retenue voyage le long de son trait et vient se loger dans la phrase. L'autre trait s'efface, son extrait passe en gris. Les traits repassent en couleur Encre : la divergence est résolue.
- La ligne de traçabilité « Décision de l'enquêteur · source A1 » se pose sous la phrase, d'un mouvement net et court, comme un coup de tampon (échelle de 1,08 à 1, 150 ms). Pas de dessin de tampon officiel.
- La mention « À relire et signer par l'enquêteur » reste visible, avec une ligne de signature vide.

### Écran 4 : cent feuilles

- En arrivant, la feuille recule, rétrécit, et se multiplie en une grille de cent petites feuilles (dix par dix). Une feuille égale un enquêteur.
- Les quatre étapes se jouent l'une après l'autre, 0,5 s chacune : à chaque étape, les feuilles perdues s'éteignent (opacité 20 %) et le compteur de l'étape s'affiche. 100, puis 72, puis 31, puis 24.
- Entre 72 et 31, les quarante et une feuilles perdues s'éteignent en couleur Divergence avant de pâlir. Cette zone porte ensuite un anneau qui pulse : c'est l'action attendue.
- Au clic sur la chute : le texte de décision apparaît, relié à la zone par un trait.
- La mention « Chiffres illustratifs » est visible en permanence sur cet écran.

### Écran 5 : la feuille annotée

- Les cent feuilles se rassemblent en une seule, qui revient au premier plan. Elle est complète : en-tête, circonstances, heure tranchée, ligne de traçabilité.
- Les quatre enseignements se posent dans la marge, un par un, chacun relié par un trait à la partie de la feuille qu'il a produite. L'enseignement 4 pointe vers le bord de la feuille (la mesure porte sur l'usage, pas sur le contenu).
- La ligne de signature reste vide. C'est le dernier message : l'enquêteur signe, pas l'outil.
- Le bloc « Nos premières semaines à la Police nationale » apparaît ensuite, sans effet.

### Passage d'un écran à l'autre

- La feuille ne disparaît jamais : elle se déplace ou se transforme vers son état suivant.
- La colonne de gauche change par un fondu croisé court avec un glissement de 12 px (250 ms).
- Le fil de progression se trace jusqu'à l'arrêt suivant.
- Retour en arrière : mêmes mouvements, inversés.

## 5. Détails d'interaction

- **L'action attendue** est le seul élément en accent plein. Tant qu'elle n'est pas faite, un anneau pulse doucement autour (une pulsation toutes les 2 s). Il s'arrête dès l'action faite.
- **Le bouton Suivant** est discret tant que l'action de l'écran n'est pas faite, puis passe en accent. Il reste toujours cliquable : on ne bloque pas le lecteur.
- **Légende de scène** : quand elle passe de la consigne à l'observation, l'ancienne sort par le haut et la nouvelle entre par le bas (200 ms).
- **Boutons** : légère compression à l'appui (échelle 0,97). Pas de flèche dans les libellés.
- **Focus clavier** : anneau accent de 3 px, décalé de 2 px, sur tous les éléments actionnables.
- **Curseur** : main sur ce qui est cliquable, et uniquement là.

## 6. Règles de mouvement

| Type | Durée | Courbe |
|---|---|---|
| Réponse à un geste (appui, survol, focus) | 120 à 200 ms | `cubic-bezier(0.2, 0.8, 0.2, 1)` |
| Transformation d'une scène | 400 à 700 ms | `cubic-bezier(0.2, 0.8, 0.2, 1)` |
| Tracé (surligneur, traits, fil) | 300 à 500 ms | `ease-out` |
| Séquence d'ouverture | 2,5 s au plus | orchestrée |

- Hors ouverture, **tout mouvement répond à une action du lecteur** ou à l'arrivée sur un écran.
- Rien ne boucle indéfiniment, sauf l'anneau de l'action attendue et l'oscillation légère de l'onde.
- N'animer que `transform` et `opacity`, plus `stroke-dashoffset` pour les tracés. Viser 60 images par seconde sur un portable modeste.
- `prefers-reduced-motion` : plus aucun déplacement ni tracé. Les états finaux s'affichent directement, avec de simples fondus de 150 ms. Le site reste entièrement compréhensible.
- `?etat=final` (prévu au premier brief) affiche l'état final de la scène sans aucune animation, pour les captures.

## 7. Mise en œuvre

- Transitions et animations CSS, Web Animations API, SVG pour l'onde, les traits et le surligneur.
- L'API View Transitions peut servir en amélioration progressive pour la continuité de la feuille. Prévoir un repli FLIP propre si elle n'est pas disponible.
- Pas de bibliothèque chargée depuis un CDN. Si une bibliothèque d'animation est vraiment utile, elle est légère et embarquée dans le dépôt. Pas de Lottie, pas de canvas, pas de WebGL.
- La feuille est un seul composant, présent en permanence dans la page, dont l'état dépend de l'écran courant. Ne la recrée pas à chaque écran.

## 8. À ne pas faire

Ces choix sont les réflexes habituels d'une page générée. Ils feraient basculer le site dans le générique.

- Des cartes arrondies identiques partout, avec la même ombre grise.
- Un fond crème avec une serif et un accent terracotta. Un fond noir avec un accent vert vif.
- Une petite étiquette en capitales espacées au-dessus de chaque titre.
- Un seul mot du titre en italique ou en couleur.
- Des dégradés, des halos, des formes floues en arrière-plan, de la transparence givrée.
- Une apparition en fondu et glissement sur chaque bloc au chargement.
- Des particules, de la parallaxe, des confettis, des émojis, des icônes décoratives.
- Une police à chasse fixe pour faire « technique ».
- Tout ce qui évoque un tampon, un logo ou un document officiel de l'État.

## 9. Ordre de travail

1. Jetons (couleurs, polices embarquées, échelle typographique) et composition statique des six écrans, dans leur état final. À ce stade, le site doit déjà être beau sans une seule animation.
2. La feuille persistante et sa continuité d'un écran à l'autre.
3. Écran 3 : surligneur, traits, choix. C'est l'écran qui compte le plus.
4. Écran 2, puis écran 1.
5. Écran 4 et clôture (les cent feuilles et le retour annoté).
6. La séquence d'ouverture, en dernier.
7. Mouvement réduit, clavier, `?etat=final`.

Si le temps manque, coupe par la fin de cette liste, jamais par le début.

## 10. Vérification attendue

- Fais des captures à chaque étape de l'ordre de travail et critique-les avant de continuer. Compare-les à la liste de la section 8.
- Parcours le site en entier avec `prefers-reduced-motion` activé.
- Enregistre le parcours complet (GIF ou vidéo courte) et range-le dans `captures/`.
- Vérifie que l'onglet réseau ne montre aucun domaine tiers, polices comprises.
- Avant de rendre, retire un effet. Celui dont l'absence ne se remarque pas.

## 11. Points à valider avec Guillaume

1. Le bleu exact de la charte Theodo, pour remplacer la valeur de repli de l'accent.
2. Le choix des deux polices. Si la charte Theodo impose une police de titre, elle remplace Bricolage Grotesque. Source Serif 4 reste pour l'acte.
3. La séquence d'ouverture : à confirmer une fois vue, c'est le parti pris le plus fort.
