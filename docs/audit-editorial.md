# Du dossier au procès-verbal

Audit éditorial de la [visite de Theodo](https://theodogulan.github.io/pv-audition-demo/#ecran-0) et consignes pour Claude Code · 16 décembre 2026

## Ce que montre le parcours actuel

Le parcours principal mène désormais à un passage inséré dans le brouillon. Les boutons décrivent les actions. La feuille de PV reste visible et les citations permettent de vérifier les horaires. Conserver ces trois acquis.

Le visiteur doit pouvoir raconter ce qu’il vient de faire en une phrase. « L’assistant m’a suggéré une question. La réponse de Camille a changé la façon dont j’ai rédigé le PV. »

| Priorité | Observation | Modification |
| --- | --- | --- |
| 1 | À l’étape 3, la même question apparaît à la troisième puis à la deuxième personne. La gauche résume les horaires déjà annotés à droite. | À gauche, expliquer ce que l’IA repère. À droite, conserver une seule question, adressée à Camille. |
| 1 | À l’étape 4, le titre donne la réponse avant la lecture des propos de Camille. | Faire lire la réponse, puis montrer ce qu’elle change dans le récit des faits. |
| 1 | À l’étape 5, l’avertissement répété parle encore d’une estimation. Camille vient pourtant de préciser qu’elle voyait son vélo à 18 h 30. | Distinguer la préparation du passage et sa vérification. Expliquer le changement de sens une seule fois. |
| 1 | Le bilan confirme l’insertion et insiste sur la ligne de signature vide. Le panneau porte encore sur la mesure du temps. | Donner la place principale au bénéfice recherché pour le policier et la victime. |
| 2 | À l’étape 2, l’explication du préremplissage précède la question que le visiteur doit résoudre. | Conserver la provenance des champs sur la feuille et consacrer la gauche au passage de la plainte à l’audition. |
| 2 | Pendant la comparaison, la feuille presque vide occupe le centre. La question et la réponse sont serrées dans la marge. | Élargir temporairement la zone des extraits et rendre sa place au PV quand le texte est prêt. |

## Prompt d’intégration

> Modifie le prototype existant en suivant les propositions ci-dessous. Conserve les six adresses, le parcours guidé, la typographie, les sources fictives, les contrôles au clavier et la possibilité de modifier le texte avant insertion. Ne change pas les données pour simplifier le scénario. Les paragraphes en citation sont les textes à afficher. Les consignes d’intégration restent hors de l’interface.
>
> À gauche, explique ce que l’aide apporte au moment précis où le visiteur l’utilise. À droite, montre les éléments du dossier qui permettent de le constater. Le bouton principal décrit la prochaine action. Limite la gauche à un titre et deux paragraphes courts. Garde « Retour » et les actions secondaires. N’ajoute ni QCM ni écran supplémentaire.
>
> Affiche « Dossier fictif · IA simulée » dès l’accueil et pendant le parcours. Précise dans le volet de fonctionnement que les suggestions sont préécrites. Maintiens la mention indiquant que ce site n’est pas un service de l’État. Utilise des phrases entières, sans tirets demi-cadratins. Exécute les tests du projet et la grille de recette ci-dessous. Ne publie rien.

## 1. La plainte · #ecran-0

**Titre**  
De l’audition au procès-verbal

> Vous êtes chargé de l’audition de Camille Moreau, un personnage fictif. Elle a déposé plainte en ligne pour le vol de son vélo.
>
> Avec l’aide de l’IA, vous allez préciser la chronologie des faits et rédiger le passage du procès-verbal qui décrit les circonstances du vol.

**À droite**  
Garder l’extrait original « Vol de mon vélo vers 18 h 30. » ainsi que le nom, la date et le lieu. Réserver les annotations aux étapes suivantes.

**Bouton** « Ouvrir le dossier d’audition »

## 2. L’audition · #ecran-1

**Titre**  
Comparer la plainte et les notes d’audition

> Dans sa plainte, Camille situe le vol vers 18 h 30. En audition, elle vous parle de 19 h.
>
> Demandez à l’IA de comparer les deux extraits pour repérer ce qu’il reste à éclaircir.

**À droite**  
Conserver les deux extraits bruts. Regrouper les champs préremplis sous la mention « Identité, date et lieu repris de la plainte ». Dans le volet technique, expliquer que cette reprise automatique peut fonctionner sans IA. La comparaison des modes de saisie reste facultative.

**Bouton** « Comparer les extraits avec l’IA »

## 3. Le point à préciser · #ecran-2

**Titre**  
L’IA vous suggère une question

> L’IA compare la plainte et vos notes. Elle repère un point à éclaircir. Camille n’a pas encore précisé quand elle a vu son vélo pour la dernière fois.
>
> La question proposée vous aide à préciser la chronologie pendant l’audition.

**À droite**  
Conserver les citations, sans répéter les horaires dans leurs légendes.

| Extrait | Annotation sous l’extrait |
| --- | --- |
| « Vol de mon vélo vers 18 h 30. » | Heure estimée du vol |
| « Je suis sortie du travail à 19 h, le vélo n’était plus là. » | Heure du constat |

Surligner « vers 18 h 30 » et « 19 h ». Remplacer l’encart qui répète deux fois la question par un seul bloc intitulé « Question suggérée par l’IA ».

> Quand avez-vous vu votre vélo pour la dernière fois ?

**Bouton** « Poser cette question à Camille »

Le bouton se trouve dans le prolongement de la question. Ne pas annoncer qu’on peut la modifier ou la passer tant que ces actions ne sont pas proposées à l’écran.

## 4. La réponse · #ecran-3

**Titre**  
Camille précise la chronologie

> Dans sa plainte, Camille situait le vol vers 18 h 30. Grâce à votre question, vous savez maintenant ce qu’elle a vu à cette heure-là. L’IA peut s’appuyer sur sa réponse pour préparer le récit des faits.

**À droite**  
Afficher d’abord la réponse sous le nom de Camille, immédiatement et en entier.

> « À 18 h 30, je suis sortie téléphoner. Mon vélo était encore là. »

Puis afficher deux lignes simples, sous le titre « Ce que Camille a constaté ».

| Heure | Observation |
| --- | --- |
| 18 h 30 | Le vélo était encore là. |
| 19 h | Le vélo avait disparu. |

**Sous les deux lignes** « L’heure exacte du vol reste inconnue. »

Garder la plainte initiale accessible par « Relire la plainte ». Présenter la réponse comme une déclaration du personnage fictif, distincte de l’analyse de l’IA. Aucune modification du document initial. Remplacer « Réplique fictive du scénario » par « Réponse de Camille » si la mention permanente est visible.

**Bouton** « Demander à l’IA de rédiger le passage »

## 5. La rédaction · #ecran-4

### Avant l’ouverture des sources

**Titre**  
L’IA prépare un passage du PV

> L’IA reprend la date et le lieu de la plainte, puis organise les réponses de Camille dans l’ordre des faits.
>
> Avant de conserver le texte, vérifiez ce qu’il indique pour 18 h 30 et pour 19 h.

**Dans la feuille**  
Conserver le statut « Proposition de l’IA · À relire ». Remplacer la formulation actuelle, qui place la date du 17 juin juste avant « indique », par un texte qui rattache clairement la date aux faits.

> Camille Moreau indique avoir vu son vélo pour la dernière fois le 17 juin à 18 h 30, place des Tilleuls. À 19 h, en sortant du travail, elle a constaté qu’il avait disparu.

**Bouton** « Vérifier le texte avec les sources »

### Après l’ouverture des sources

**Titre**  
Vous choisissez le texte du PV

> À 18 h 30, Camille voyait encore son vélo. Écrire que le vol a eu lieu à cette heure contredirait sa dernière réponse.
>
> Comparez le passage aux extraits. Vous pouvez le modifier avant de l’ajouter au procès-verbal.

Retirer l’encadré « Point de vigilance » dans les deux états. Le texte de relecture explique déjà le risque. Rendre la date et le lieu plus discrets que les horaires. Relier chaque horaire à sa source par un repère numéroté commun au texte et à l’extrait. Garder les repères hors du texte inséré.

| Élément du PV | Provenance |
| --- | --- |
| 17 juin, place des Tilleuls | Informations de la plainte |
| 18 h 30 | Réponse complémentaire de Camille |
| 19 h | Notes d’audition |

**Bouton principal** « Ajouter ce passage au PV »  
**Action secondaire** « Modifier le texte »

Garder la possibilité de réécrire tout le passage. Après une modification, afficher « Modifié par l’enquêteur » et conserver les sources comme repères. Le choix du visiteur détermine le texte du bilan.

## 6. Le bilan · #ecran-5

**Titre**  
Plus de temps pour écouter la victime

> L’assistant a préparé un passage à partir des réponses de Camille. Vous avez choisi les mots qui figurent dans le procès-verbal.
>
> Le temps gagné sur la rédaction pourrait vous permettre de mieux écouter la victime, de répondre à ses questions et de lui expliquer la suite de la procédure.

**À droite**  
Garder le PV effectivement rédigé et sa signature vide. Remplacer « Qui a fait quoi ? » par « Comment ce passage a été rédigé ».

| Libellé | Texte |
| --- | --- |
| Logiciel | Il a repris l’identité, la date et le lieu. |
| IA | Elle a rapproché les déclarations, suggéré une question et proposé un texte. |
| Enquêteur | Vous avez interrogé Camille et retenu la proposition après consultation des sources. |

Si la personne a modifié le texte, écrire « Vous avez interrogé Camille et corrigé le passage avant de l’ajouter au PV. » Ne pas attribuer une validation officielle à la simple insertion.

**Lien** « Quels bénéfices pour le policier et la victime ? »

**Titre du volet**  
Pendant et après l’audition

> Pendant l’audition, le policier doit écouter la victime tout en prenant des notes. Une aide à la rédaction peut lui permettre de moins interrompre l’échange pour saisir le récit.
>
> Dans le cas de Camille, une question complémentaire a permis de préciser les faits. Le policier peut aussi prendre le temps de répondre à ses inquiétudes, de la rassurer et de lui expliquer comment transmettre un justificatif si elle le retrouve.

Conserver « Relire les sources », « Revenir au passage » et « Recommencer la démonstration ». Retirer l’ancien volet de chronométrage. Le gain de temps reste un objectif à mesurer en situation réelle.

## Deux volets à conserver

**Le lien avec MIrAI Compte Rendu**

> Theodo a développé MIrAI Compte Rendu au sein du ministère de l’Intérieur. Le service transcrit une réunion et prépare un compte rendu que l’agent relit et corrige.
>
> Dans cette simulation, l’enquêteur retrouve cette aide dans son éditeur de procédure. Il peut aussi revenir aux propos de la victime au moment de vérifier une phrase.

Si le chiffre d’adoption de MCR est conservé, le présenter séparément sous « Usage de MIrAI Compte Rendu ». Ne pas l’associer aux résultats du prototype.

**Comprendre le fonctionnement**

Conserver les rubriques sur la plainte, les notes, la transcription et les éditeurs LRPPN et XPN. Placer en tête du volet « Cette simulation utilise des réponses et des propositions préécrites. Aucun logiciel du ministère n’est connecté. » Garder les hypothèses de raccordement au conditionnel.

## Recette et test de compréhension

1. Tester le chemin principal. Chaque bouton doit produire le résultat annoncé. Aucune réponse complémentaire ne doit être visible avant la question.
2. Aux étapes 3 et 4, contrôler que la question et la réponse sont lisibles sans chercher dans la marge, y compris à 1 366 × 768 px. Réduire la largeur du PV vide si nécessaire. Sur mobile, afficher la consigne, les extraits, puis le bouton.
3. À l’étape 5, vérifier qu’aucun texte ne présente 18 h 30 comme l’heure certaine du vol. Tester les variantes avec et sans modification, puis le retour depuis le bilan.
4. Vérifier la lisibilité du passage entre les deux états de relecture. Éviter la superposition temporaire des titres. Conserver le focus sur une commande pertinente et annoncer l’arrivée des sources.
5. Contrôler le bandeau de simulation, les libellés accessibles, les repères de source et les volets. Tester le clavier et la réduction des mouvements.
6. Faire parcourir la visite sans commentaire. Demander ensuite « Qu’a repéré l’IA ? », « Qu’avez-vous appris de Camille ? » et « Qui choisit ce qui entre dans le PV ? ». Si le visiteur répond que l’IA a trouvé l’heure du vol, revoir les étapes 3 et 4.
