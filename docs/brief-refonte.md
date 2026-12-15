# Brief de refonte : démo « Du compte rendu au procès-verbal »

Dépôt concerné : `theodogulan/pv-audition-demo`
Site publié : https://theodogulan.github.io/pv-audition-demo/

## 1. Ce qu'on te demande

Refondre entièrement la démo actuelle. Elle simule aujourd'hui un outil de rédaction de PV d'audition. Elle doit devenir une **visite guidée didactique** qui montre à la Police nationale ce que Theodo a appris en construisant MIrAI Compte Rendu (MCR), et ce que ces enseignements changent pour un enquêteur.

Le sujet du site, ce sont les enseignements. Le faux outil n'est plus qu'une illustration de chacun d'eux.

Avant d'écrire du code :

1. Lis le dépôt (structure, pile technique, mode de déploiement sur GitHub Pages).
2. Propose un plan court, puis exécute.
3. Garde la pile et le déploiement existants, sauf s'ils empêchent de tenir les contraintes de la section 7. Dans ce cas, dis-le avant de changer.

## 2. Contexte

- Theodo répond à un marché du ministère de l'Intérieur (Police nationale et ANFSI) sur la réalisation de services numériques en mode produit.
- L'un des cas présentés porte sur l'enquête et le traitement des procédures. Theodo l'appuie sur une référence réelle : MIrAI Compte Rendu, outil d'IA générative qui produit les comptes rendus de réunion des agents du ministère, hébergé sur l'infrastructure souveraine du ministère.
- L'argument central : rédiger un compte rendu et rédiger un procès-verbal reposent sur le même geste. Une parole devient un écrit fidèle, traçable et validé par un agent.

## 3. Public et usage

- Lecteurs : agents de la Police nationale et de l'ANFSI, profils métier et numérique. Ils ne connaissent pas Theodo et n'ont aucune raison de chercher à comprendre.
- Usage confirmé : le lecteur ouvre le lien seul, sans présentateur. Le site doit donc se suffire à lui-même. Personne ne sera là pour expliquer, relancer ou rattraper une incompréhension.
- Durée cible : trois minutes de bout en bout.
- Poste type : ordinateur portable du ministère, réseau filtré, écran 1366 x 768. Le site peut aussi être projeté.

## 4. Pourquoi la version actuelle ne fonctionne pas

- Aucun contexte : on arrive sur un formulaire sans savoir ce qu'on regarde ni pourquoi.
- MCR n'est mentionné nulle part, alors que c'est le message.
- L'interaction est à deviner. Exemple de consigne actuelle : « Activez "18 h 30" pour le rapprocher d'une autre source ».
- Le vocabulaire est celui de l'outil, pas celui de l'enquêteur.
- L'aspect visuel est celui d'un formulaire brut, sans hiérarchie.

Tu peux réutiliser les données fictives et l'idée de vérification par les sources (écran 3 ci-dessous). Le reste est à remplacer, y compris le bouton « Animation ».

## 5. Principe de la visite

Six écrans, parcours linéaire. Les écrans 1 à 4 suivent tous la même grille en deux colonnes.

**Colonne gauche, le propos**

1. Numéro et enseignement en une phrase (titre).
2. Bloc « Ce que nous avons vécu sur MIrAI Compte Rendu ».
3. Bloc « Ce que cela change pour l'enquêteur ».

**Colonne droite, la scène**

- Un extrait du faux outil de rédaction de PV, présenté dans un cadre de fenêtre.
- Une seule action possible, mise en évidence.
- Une légende sous la scène qui dit quoi faire, puis ce qu'il faut observer une fois l'action faite.

Règle absolue : **une idée et une action par écran**.

## 6. Contenu écran par écran

Les textes ci-dessous sont à reprendre tels quels, sauf mention contraire. Voir la section 10 pour ceux qui restent à valider.

### Données fictives communes

- Acte : PV d'audition complémentaire
- Victime : Camille Moreau
- Faits : vol de vélo, le 17 juin, Place des Tilleuls
- Source A1, déclaration initiale : « Vol de mon vélo vers 18 h 30. »
- Source A2, audition du jour : « Je suis sortie du travail à 19 h, le vélo n'était plus là. »

### Écran 0 : ouverture

- Surtitre : Simulation didactique · Données fictives
- Titre : Du compte rendu au procès-verbal
- Sous-titre : Ce que MIrAI Compte Rendu nous a appris, et ce que cela change pour l'enquêteur.
- Texte : Rédiger un compte rendu de réunion et rédiger un procès-verbal d'audition reposent sur le même geste : transformer une parole en un écrit fidèle, traçable et validé par un agent. Theodo a construit MIrAI Compte Rendu au sein du ministère de l'Intérieur, sur son infrastructure souveraine.
- Chiffre mis en avant : de 4 % à 40 % des 50 000 agents cibles l'utilisent chaque mois.
- Bouton : Commencer la visite (3 minutes)

Pas de scène interactive sur cet écran.

### Écran 1 : L'outil va à l'agent, pas l'inverse

- Sur MCR : Le premier prototype était techniquement réussi, mais peu adopté. L'usage a décollé quand MCR s'est intégré aux outils de visioconférence et au navigateur des agents.
- Pour l'enquêteur : L'assistant s'ouvre dans l'acte en cours de rédaction. Pas de second écran, pas de copier-coller, pas de ressaisie de ce qui figure déjà au dossier.
- Scène : une bascule à deux positions.
  - « Outil à part » : deux fenêtres côte à côte, l'identité, la date et le lieu sont à recopier de l'une à l'autre. Compteur : 3 ressaisies.
  - « Dans l'acte » : une seule fenêtre, l'assistant en marge, l'identité, la date et le lieu portent la mention « Repris du dossier ». Compteur : 0 ressaisie.
- Légende : Basculez entre les deux situations.

### Écran 2 : La première utilisation décide de tout

- Sur MCR : L'outil était connu et essayé, mais peu d'agents y revenaient. La mesure a montré que le frein se situait à la première utilisation, pas dans la notoriété. Nous avons travaillé cette première expérience plutôt que la communication.
- Pour l'enquêteur : Dès la première audition, l'assistant doit rendre un service visible en quelques secondes, sans formation préalable.
- Scène : l'acte avec la rubrique « Circonstances » vide et un seul bouton, « Proposer un premier jet ».
  - Au clic, le texte s'écrit progressivement dans la rubrique (deux secondes au plus) : « Le 17 juin, la victime constate le vol de son vélo, stationné Place des Tilleuls. Heure des faits : à préciser. »
  - La mention « Proposition, à relire » apparaît, avec trois boutons : Garder, Modifier, Écarter.
  - « Heure des faits : à préciser » est surligné. C'est le lien avec l'écran suivant.
- Légende avant : Demandez un premier jet. Légende après : Un texte exploitable en quelques secondes, que l'enquêteur garde, modifie ou écarte.

### Écran 3 : L'IA propose, l'agent décide et signe

- Sur MCR : Un compte rendu n'a de valeur que si son auteur peut s'y fier et l'assumer. L'agent relit, corrige et valide chaque compte rendu.
- Pour l'enquêteur : Le procès-verbal reste l'acte de l'enquêteur. Chaque phrase proposée renvoie à sa source. Quand deux sources divergent, l'assistant le signale et ne tranche pas.
- Scène : la phrase de l'écran 2 avec « Heure des faits : à préciser » surligné, et à côté un panneau « Deux déclarations, deux heures » qui affiche les extraits A1 et A2, heures surlignées.
  - Trois choix : « Retenir la déclaration initiale », « Retenir l'audition du jour », « Consigner les deux et faire préciser ».
  - Le choix met à jour la phrase dans l'acte et ajoute une ligne de traçabilité : « Décision de l'enquêteur · source A1 » (ou A2, ou A1 et A2).
  - L'assistant ne signe jamais. La mention finale est « À relire et signer par l'enquêteur ».
- Légende avant : Deux sources se contredisent. À vous de trancher. Légende après : La décision et sa source restent attachées à la phrase.

### Écran 4 : On mesure pour savoir où agir

- Sur MCR : C'est la mesure qui a localisé le frein à la première utilisation. Sans elle, nous aurions investi dans la communication, sans effet.
- Pour la Police nationale : Dès le premier mois, nous suivons le parcours d'usage de l'assistant étape par étape, et nous concentrons l'effort là où il se rompt.
- Scène : un entonnoir horizontal à quatre étapes, avec la mention visible « Chiffres illustratifs ».
  - Enquêteurs équipés : 100
  - Ont ouvert l'assistant : 72
  - Ont gardé un premier jet : 31
  - L'utilisent chaque semaine : 24
  - La plus forte chute (72 vers 31) est cliquable. Au clic s'affiche : « Le parcours se rompt entre l'ouverture et le premier jet gardé. Décision : retravailler la première proposition, pas relancer une campagne d'information. »
- Légende : Repérez l'étape où l'usage se rompt.

### Écran 5 : clôture

- Titre : Trois minutes, quatre enseignements
- Récapitulatif, une ligne par enseignement (reprendre les quatre titres).
- Bloc « Nos premières semaines à la Police nationale » :
  1. Observer des auditions avec les enquêteurs, en commissariat.
  2. Livrer une première version dans l'outil de rédaction existant, sur l'infrastructure du ministère.
  3. Mesurer l'usage dès la première semaine et ajuster.
- Bouton : Revoir la visite

## 7. Contraintes techniques

- Site statique, publié sur GitHub Pages, sans serveur.
- **Aucune ressource externe** : pas de CDN, pas de police distante, pas de script tiers. Le réseau du ministère peut les bloquer. Le site doit fonctionner hors ligne une fois chargé.
- Aucune mesure d'audience, aucun cookie, aucun appel réseau. Aucune IA réelle : tout est scénarisé.
- Conserver `noindex, nofollow`.
- Navigation :
  - boutons Précédent et Suivant, toujours au même endroit ;
  - flèches gauche et droite du clavier ;
  - indicateur de progression (« 2 / 6 ») ;
  - une ancre par écran (`#ecran-2`) pour pouvoir partager ou capturer un écran précis.
- **Chaque écran tient dans la fenêtre à 1366 x 768, sans défilement.** Il doit rester compréhensible en capture fixe, car les écrans seront repris dans un mémoire ou une diapositive.
- Chaque scène a un état initial et un état final. Prévoir un moyen simple d'afficher directement l'état final pour la capture (par exemple `?etat=final`).
- Accessibilité : tout est utilisable au clavier, focus visible, contrastes suffisants, annonce des changements d'état (`aria-live`), respect de `prefers-reduced-motion`.
- Mobile : lisible, colonnes empilées. Ce n'est pas la priorité.

## 8. Direction visuelle

Objectif : sobre, institutionnel, soigné. La version actuelle a été jugée laide, c'est un motif de refonte à part entière.

- Beaucoup de blanc, largeur de contenu limitée (1200 px environ), colonnes 5/12 et 7/12.
- Typographie généreuse : titre d'enseignement autour de 36 à 40 px, texte courant 18 px. Pile de polices système, ou la police Theodo si elle est déjà dans le dépôt.
- Une seule couleur d'accent, un bleu profond, réservée à l'action à faire et aux éléments surlignés. Reprendre le bleu de la charte Theodo si tu le trouves dans le dépôt, sinon voir la section 10.
- La scène est présentée dans une carte en forme de fenêtre (barre de titre discrète, ombre légère) pour qu'on comprenne tout de suite qu'il s'agit d'une simulation.
- L'action attendue est le seul élément en couleur pleine de l'écran. Une pulsation légère peut l'indiquer tant qu'elle n'a pas été faite.
- Bandeau permanent et discret : « Simulation · Données fictives ».
- Mention Theodo discrète en pied de page.

Interdits :

- **Ne pas utiliser le système de design de l'État (DSFR) ni la Marianne.** Ils sont réservés aux sites de l'État, et le site ne doit pas pouvoir être pris pour un service officiel.
- Pas d'apparence de tableau de bord, pas de badges multicolores, pas d'icônes décoratives.

## 9. Règles de rédaction

- Français uniquement, phrases courtes et affirmatives.
- Vocabulaire de l'enquêteur : acte, audition, procès-verbal, déclaration, source. Pas de vocabulaire d'outil (« activer », « rapprocher », « point »).
- Pas d'anglicismes ni de jargon produit à l'écran : pas de « plugin », « sprint », « backlog », « onboarding », « AARRI ».
- Aucun tiret cadratin ou demi-cadratin comme ponctuation. Utiliser des virgules, des points ou deux phrases.
- Pas d'écriture inclusive.
- Ne citer aucun projet passé du ministère autre que MIrAI Compte Rendu. Désigner l'outil de l'enquêteur par « l'outil de rédaction de procédure », sans nom de logiciel.
- Les seuls chiffres réels sont ceux de MCR (4 %, 40 %, 50 000 agents). Tout autre chiffre porte la mention « illustratif ». N'en invente aucun sur MCR.

## 10. Points à valider avec Guillaume

Ne bloque pas dessus. Mets en œuvre le brief tel quel et liste ces points en fin de travail.

1. Les formulations des blocs « Sur MCR » des écrans 1 à 4 : elles reconstituent le retour d'expérience et doivent être confirmées par l'équipe MCR.
2. Les trois engagements du bloc « Nos premières semaines à la Police nationale ».
3. La valeur exacte du bleu et la police de la charte Theodo.

## 11. Critères de réussite

- Un lecteur seul, qui ne connaît ni Theodo ni MCR, peut dire après trois minutes les quatre enseignements et ce que fait l'assistant.
- Le premier écran dit en moins de dix secondes de quoi il s'agit, qui parle et combien de temps cela prend. C'est lui qui décide si le lecteur continue.
- À aucun moment il ne se demande où cliquer.
- Chaque écran, capturé seul, se comprend sans les autres.
- Le site se charge sans aucun appel vers un domaine tiers.
- Le parcours complet est faisable au clavier.

## 12. Vérification attendue avant de rendre

1. Lance le site en local et parcours les six écrans, dans l'ordre puis par ancre directe.
2. Vérifie à 1366 x 768 qu'aucun écran ne défile.
3. Vérifie l'onglet réseau : zéro requête externe.
4. Fais une capture de chaque écran, état initial et état final, et range-les dans `captures/`.
5. Rends un compte rendu court : ce qui a été fait, ce qui s'écarte du brief et pourquoi, et la liste de la section 10.
