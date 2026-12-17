# De la plainte au parquet

## Prompt à donner à Claude Code

> Lis ce fichier en entier, puis fais évoluer le prototype existant « De l’audition au procès-verbal » dans le dépôt. Commence par identifier les composants des six écrans actuels, la gestion de la progression, les animations, les données fictives et les tests. Réutilise les éléments qui fonctionnent déjà. Implémente le parcours guidé de onze étapes décrit ci-dessous, vérifie son fonctionnement sur ordinateur et mobile, puis donne-moi la commande de lancement et le bilan des tests. Ne publie rien.

## 1. Intention de la visite

Le visiteur joue le rôle d’un enquêteur de la Police nationale. Il reçoit Camille Moreau, personnage fictif, pour une audition complémentaire après le vol de son vélo. Il prépare un procès-verbal, vérifie les pièces et découvre comment le dossier pourrait parvenir au parquet.

La démonstration suit un seul dossier. Deux questions lui donnent sa cohérence. Que sait-on de l’heure du vol ? Que couvre le montant de 950 € déclaré par Camille ? Les réponses obtenues pendant l’audition doivent se retrouver dans le PV puis dans la synthèse, avec leurs sources.

**Durée cible** · 3 min 30 à 4 min, au rythme du visiteur. Une action principale visible à la fois. Les étapes 4, 5, 8 et 10 peuvent changer d’état après un clic sans changer de numéro.

## 2. Les nouveautés à intégrer

| Évolution | Ce que le visiteur fait | Ce qu’il comprend |
| --- | --- | --- |
| Préremplissage du PV | Il voit les données passer de la plainte et du dossier vers le PV. | L’intégration entre logiciels évite des ressaisies. |
| Lecture de la facture | Il vérifie les informations extraites d’une pièce et demande une précision à Camille. | L’IA peut rapprocher une pièce et une déclaration sans confondre prix d’achat et préjudice déclaré. |
| Contrôle des pièces | Il rattache au dossier une facture mentionnée dans le PV. | Lire une pièce et la joindre au dossier sont deux actions distinctes. |
| Synthèse pour le parquet | Il relit une proposition et retrouve les documents d’origine. | L’IA peut préparer une synthèse que l’enquêteur corrige avant de la retenir. |
| Passage de la Police à la Justice | Il suit le même dossier jusqu’à une réception fictive au parquet. | Les échanges entre administrations relèvent du circuit métier. L’IA ne signe rien et ne transmet rien. |

## 3. Flux global

| Étape | Écran | Bouton principal | Résultat du clic |
| --- | --- | --- | --- |
| 1 | La plainte de Camille | Ouvrir le dossier | La plainte et le dossier de procédure apparaissent. |
| 2 | Les informations administratives | Préremplir le PV | Les champs se renseignent. Le visiteur retrouve les notes d’audition. |
| 3 | Les deux déclarations | Comparer les extraits avec l’IA | L’assistant distingue les deux horaires et suggère une question. |
| 4 | La chronologie du vol | Poser la question à Camille | La réponse précise le sens de 18 h 30. « Examiner la facture » ouvre l’étape 5. |
| 5 | La facture du vélo | Lire la facture avec l’IA | Les valeurs extraites apparaissent. Le visiteur fait préciser les 950 €, puis demande un brouillon. |
| 6 | La rédaction du PV | Vérifier le texte avec les sources | La proposition reste visible et les extraits apparaissent en regard. |
| 7 | La relecture | Ajouter ce passage au PV | Le passage relu ou corrigé entre dans le brouillon. |
| 8 | Les pièces du dossier | Rattacher la facture | La pièce rejoint le dossier. « Préparer une synthèse avec l’IA » ouvre l’étape 9. |
| 9 | La synthèse | Retenir cette synthèse | Le texte relu rejoint la préparation du dossier. |
| 10 | La transmission au parquet | Simuler la transmission au parquet | La vue du parquet apparaît. « Voir le bilan » mène à la conclusion. |
| 11 | Le bilan | Recommencer la démonstration | Le dossier retrouve son état initial. |

Le parcours se lit en trois parties. Afficher leur nom en petit à côté de la progression.

- **Préparer et conduire l’audition**, étapes 1 à 5.
- **Rédiger et vérifier le PV**, étapes 6 à 8.
- **Préparer la transmission au parquet**, étapes 9 à 11.

## 4. Règles de présentation

- À gauche, expliquer l’intérêt de la fonctionnalité en une ou deux phrases. À droite, montrer l’information qui change dans le dossier. En bas, nommer l’action que le visiteur va réellement accomplir.
- Conserver les fonds clairs, la feuille de PV, les repères de source et les couleurs existantes. Pendant l’analyse d’une pièce, agrandir celle-ci et réduire momentanément le PV. Ne pas ajouter une troisième colonne de texte dense.
- Distinguer « Repris du dossier », « Proposition de l’IA » et « Modifié par l’enquêteur » par des libellés lisibles sans la couleur.
- Garder « Retour » et les commandes de modification en retrait. Aucun bouton générique « Suivant » ne doit permettre de manquer l’action principale.
- Afficher en permanence « Démonstration de Theodo · Dossier fictif · IA simulée ». Garder la mention « Ce site n’est pas un service de l’État. »
- Utiliser des phrases courtes et le vouvoiement. Afficher les titres en entier, sans slogan ni tiret demi-cadratin. Les guillemets des propositions ci-dessous délimitent les textes d’interface. Les citations de Camille gardent leurs guillemets à l’écran.
- L’IA, les documents et les raccordements sont simulés localement. Les propositions sont préécrites. Aucune connexion externe, aucune donnée réelle, aucune signature ni transmission effective. Ne pas demander d’identifiants. Ne pas imiter une interface officielle à l’identique.

## 5. Déroulé écran par écran

### 1 · De la plainte au parquet

**À gauche**

> Vous recevez Camille Moreau, un personnage fictif. Elle a déposé plainte en ligne pour le vol de son vélo.
>
> Vous allez préciser les circonstances du vol avec elle, rédiger un passage du procès-verbal et suivre le dossier jusqu’au parquet.

**À droite** · Afficher la plainte du 17 juin, place des Tilleuls. Dans ce scénario, Camille a également déclaré le montant estimé de son préjudice.

> « Vol de mon vélo vers 18 h 30. J’estime mon préjudice à 950 €. »

**Bouton** · Ouvrir le dossier

### 2 · Retrouver les informations déjà saisies

**À gauche**

> Le nom de Camille, la date et le lieu figurent déjà dans sa plainte. Le logiciel peut les reprendre dans le procès-verbal avec les références du dossier.

**À droite** · Montrer deux fiches sources et la feuille du PV. Au clic sur « Préremplir le PV », faire apparaître les valeurs à leur place, puis conserver les repères de provenance à l’étape 3.

| Origine dans la simulation | Données fictives |
| --- | --- |
| Plainte en ligne, déjà versée au dossier | Camille Moreau, victime · 17 juin · Place des Tilleuls |
| Dossier de procédure dans LRPPN | Référence DEMO-017 · PV d’audition complémentaire |
| Contexte de travail simulé | Service enquêteur · Commissariat de démonstration |

Présenter un exemple de reprise de données. Le détail des champs et des interfaces reste à confirmer avec les équipes métier. Ne créer aucune consultation de fichier policier. Ne jamais présenter le préremplissage comme une génération par l’IA.

### 3 · Comparer la plainte et les notes d’audition

**À gauche**

> Dans sa plainte, Camille situe le vol vers 18 h 30. Pendant l’audition, elle évoque 19 h. Demandez à l’IA de comparer les deux extraits pour repérer ce qu’il reste à préciser.

**À droite** · Afficher la plainte et les notes, sans livrer encore l’interprétation des horaires.

- Plainte · « Vol de mon vélo vers 18 h 30. »
- Notes d’audition · « Je suis sortie du travail à 19 h, le vélo n’était plus là. »

**Bouton** · Comparer les extraits avec l’IA

### 4 · L’IA vous suggère une question

**À gauche**

> L’IA distingue l’heure estimée du vol et celle du constat. Camille n’a pas encore précisé quand elle a vu son vélo pour la dernière fois.

**À droite** · Surligner « vers 18 h 30 » et « 19 h » avec leurs légendes. Afficher une seule question.

> « Quand avez-vous vu votre vélo pour la dernière fois ? »

**Bouton** · Poser la question à Camille

**Après le clic** · Faire apparaître la réponse sous le nom de Camille. Elle vient du scénario fictif et reste distincte de l’analyse de l’IA.

> « À 18 h 30, je suis sortie téléphoner. Mon vélo était encore là. »

Remplacer le titre par « Camille précise la chronologie ». Afficher « À 18 h 30, le vélo était encore là. À 19 h, Camille a constaté sa disparition. L’heure exacte du vol reste inconnue. »

Conserver la plainte initiale intacte. Introduire la pièce suivante par « Camille vous présente aussi la facture de son vélo. »

**Nouveau bouton** · Examiner la facture

### 5 · L’IA rapproche la facture et la plainte

**À gauche**

> Camille a déclaré un préjudice de 950 €. Vous allez vérifier ce que couvre la facture qu’elle vous présente.

**À droite** · Dessiner une facture fictive lisible en HTML. La mention « Document fictif » doit rester visible. Utiliser uniquement les données suivantes.

| Champ | Valeur |
| --- | --- |
| Référence | FAC-DEMO-042 |
| Date d’achat | 12 mars 2024 |
| Vélo | Horizon Urban 500 |
| Couleur | Bleu nuit |
| Numéro de série | VH2024-008721 |
| Prix du vélo | 890 € |

**Bouton** · Lire la facture avec l’IA

**Après extraction** · Mettre en évidence sur la pièce le modèle, le numéro de série et le prix. Afficher les valeurs extraites en regard pour permettre leur vérification. La facture est à ce stade consultée, sans être jointe à la procédure.

> La facture indique un prix d’achat de 890 € pour le vélo. Camille estime son préjudice à 950 €. Les deux montants couvrent-ils les mêmes biens ?

**Question suggérée** · « Que comprend votre estimation de 950 € ? »

**Bouton** · Demander cette précision à Camille

**Après le clic** · Afficher la réponse fictive.

> « Dans les 950 €, je compte aussi le panier et l’antivol que j’ai achetés séparément. »

Afficher « Le prix d’achat du vélo figure sur la facture. L’estimation de Camille inclut également les accessoires. » Ne pas attribuer automatiquement 60 € aux accessoires. Leurs prix et leurs justificatifs ne sont pas fournis.

**Nouveau bouton** · Demander un brouillon à l’IA

### 6 · L’IA prépare un passage du procès-verbal

**À gauche**

> L’IA reprend les réponses de Camille et les informations de la facture. Elle présente les faits dans l’ordre et distingue les montants selon leur origine.

**À droite** · Ouvrir la feuille au niveau de « Circonstances ». Présenter le passage ci-dessous avec la mention « Proposition de l’IA · À relire ». Il ne fait pas encore partie du PV.

> Camille Moreau indique avoir vu son vélo pour la dernière fois le 17 juin à 18 h 30, place des Tilleuls. À 19 h, en sortant du travail, elle a constaté sa disparition.
>
> Elle estime son préjudice à 950 €, panier et antivol compris. La facture présentée indique un prix d’achat de 890 € pour le vélo seul.

Garder le modèle et le numéro de série dans un encart « Description du vélo » lié à la facture. Ne pas les répéter dans le paragraphe.

**Bouton** · Vérifier le texte avec les sources

### 7 · Vous choisissez le texte du PV

**À gauche**

> Vérifiez d’abord ce que Camille a vu à 18 h 30. Assurez-vous ensuite que le prix du vélo et le montant qu’elle déclare sont correctement attribués.

**À droite** · Garder la proposition au même endroit et ouvrir ses sources. Afficher deux groupes « Horaires » et « Montants ». Chaque valeur de la proposition permet de retrouver son extrait.

| Valeur | Source à montrer |
| --- | --- |
| 17 juin et place des Tilleuls | Plainte initiale |
| 18 h 30 | Réponse complémentaire de Camille sur sa dernière observation |
| 19 h | Notes d’audition sur le constat de disparition |
| 950 € | Plainte et réponse de Camille sur les accessoires |
| 890 € | Facture du vélo |

**Action secondaire** · Modifier le texte. Permettre de corriger ou de réécrire librement le passage. Préserver les repères hors du texte inséré. Ne pas prétendre avoir vérifié automatiquement une correction libre.

**Bouton principal** · Ajouter ce passage au PV

Une seule insertion, même après un double clic. Une saisie vide ne peut pas être insérée. Si le visiteur revient corriger le texte, remplacer uniquement le passage concerné avec son accord.

### 8 · Vérifier les pièces du dossier

**À gauche**

> L’assistant compare les documents mentionnés dans le PV avec les pièces jointes au dossier. Vous pouvez ainsi repérer un justificatif qui reste à rattacher.

**À droite** · Montrer le dossier DEMO-017 et la liste des pièces.

| Élément | État initial |
| --- | --- |
| Plainte initiale | Présente |
| PV d’audition complémentaire | Brouillon à relire |
| Facture FAC-DEMO-042 | Consultée, à joindre |
| Signature du PV | En attente |

Si le passage retenu mentionne la facture, surligner cette mention et afficher « Le PV mentionne la facture du vélo. Vous l’avez consultée, mais elle ne figure pas encore parmi les pièces jointes. »

Si le visiteur a retiré cette mention, afficher uniquement « La facture présentée par Camille est disponible. Vous pouvez la joindre au dossier. » Ne jamais signaler une incohérence avec une phrase qui n’existe plus.

**Bouton** · Rattacher la facture

Après le clic, déplacer la pièce dans la liste des documents joints. Afficher « Facture jointe au dossier DEMO-017 ». Aucun doublon. Le PV reste un brouillon. Ne pas afficher « Dossier complet » ni certifier sa conformité.

**Nouveau bouton** · Préparer une synthèse avec l’IA

### 9 · Préparer une synthèse pour le parquet

**À gauche**

> L’IA rassemble les éléments de plusieurs pièces dans une synthèse courte. Vous pouvez retrouver chaque information dans le dossier et corriger le texte avant de le retenir.

**À droite** · Présenter « Projet de synthèse · À relire ». Il s’agit d’une aide proposée pour la démonstration. Ne pas la présenter comme un acte obligatoire ou un document officiel du parquet.

| Rubrique | Proposition | Source consultable |
| --- | --- | --- |
| Faits déclarés | Vol d’un vélo le 17 juin, place des Tilleuls | Plainte |
| Chronologie | Vélo vu à 18 h 30. Disparition constatée à 19 h. Heure exacte inconnue. | Audition |
| Vélo | Horizon Urban 500, bleu nuit, série VH2024-008721 | Facture |
| Préjudice déclaré | 950 €, panier et antivol compris | Déclarations de Camille |
| Prix d’achat du vélo | 890 € | Facture FAC-DEMO-042 |

Ne pas produire de qualification juridique, d’avis sur la crédibilité ou de recommandation de poursuites. Si le visiteur a modifié librement le PV, présenter les données comme issues des sources d’origine et afficher sa version en regard. Demander de vérifier les différences avant de retenir la synthèse. Ne pas réintroduire silencieusement une information supprimée.

**Action secondaire** · Modifier la synthèse

**Bouton principal** · Retenir cette synthèse

Conserver la synthèse comme document de travail séparé. Elle ne modifie pas le PV et ne part pas automatiquement avec les pièces.

### 10 · Du service enquêteur au parquet

**À gauche**

> La procédure pénale numérique (PPN) organise les échanges dématérialisés entre les services d’enquête et la Justice. Vous allez suivre le dossier de Camille jusqu’à sa réception au parquet.

**Transition explicite** · « Pour la suite de cette simulation, supposons que les actes aient été relus et signés dans les outils métier. » Ne pas ajouter de fausse signature au brouillon ou donner de pouvoir de signature à l’assistant.

**À droite** · Montrer trois zones reliées par un parcours simple.

1. Police nationale · Dossier de procédure dans LRPPN.
2. Échange numérique · Communication pénale numérique (CPN).
3. Ministère de la Justice · Réception au parquet.

**Bouton** · Simuler la transmission au parquet

Faire apparaître les trois mêmes pièces dans la vue de réception. Conserver les références du dossier et de la facture pour que le visiteur reconnaisse les documents. Le PV reprend le passage réellement retenu. Ne pas ajouter la synthèse de travail au lot.

**Résultat** · « Réception simulée au parquet · 3 pièces ». Mentionner la plainte, le PV d’audition complémentaire et la facture. Ne pas simuler de décision du parquet.

Dans « Comprendre le fonctionnement », préciser que Cassiopée fait partie des outils de gestion des affaires pénales côté Justice. Ne pas représenter d’alimentation directe ou automatique de Cassiopée par LRPPN ou par l’IA. Réserver XPN à l’explication de la future évolution de l’éditeur. Ne pas inclure Portalis dans ce scénario pénal.

**Nouveau bouton** · Voir le bilan

### 11 · Plus de temps pour écouter la victime

**À gauche**

> Deux questions ont permis de préciser quand Camille avait vu son vélo pour la dernière fois et ce que couvrait son estimation de 950 €.
>
> Le temps gagné sur la rédaction pourrait permettre au policier de mieux écouter la victime, de la rassurer et de lui expliquer la suite de la procédure.

**À droite** · Montrer le résultat de la session sous « Qui a fait quoi ? ».

- **Le logiciel** a repris les informations de la plainte et du dossier.
- **L’IA simulée** a rapproché les déclarations, proposé deux questions, extrait des informations de la facture et préparé les textes.
- **Vous** avez interrogé Camille, choisi le texte du PV, joint la facture et relu la synthèse.
- **Les services de police et de justice** assurent la suite de la procédure dans leurs outils.

Adapter le bilan aux actes réellement effectués. Ne pas assimiler l’affichage d’une pièce à une vérification humaine. Ne pas afficher de gain de temps chiffré sans mesure.

**Lien** · Quels bénéfices pour le policier et la victime ?

Dans le volet, reprendre l’exemple de Camille. Expliquer qu’en limitant les ressaisies et la recherche de pièces, l’enquêteur pourrait consacrer davantage de temps à l’échange et aux questions de la victime.

**Bouton** · Recommencer la démonstration

## 6. Intégration dans le projet existant

Conserver les liens actuels quand ils ont déjà été partagés. Distinguer le numéro affiché de l’identifiant technique. Donner aux nouveaux écrans des identifiants lisibles et stables. Si une ancienne adresse désigne une étape sans prérequis, revenir à la première action manquante. Ne jamais sauter une étape en fabriquant un état de dossier.

| Ancien écran | Nouveau parcours |
| --- | --- |
| #ecran-0 | 1 · Accueil |
| #ecran-1 | 2 et 3 · Préremplissage puis comparaison |
| #ecran-2 et #ecran-3 | 4 · Question puis réponse dans le même écran |
| Nouvelle étape | 5 · Lecture de la facture |
| #ecran-4 | 6 et 7 · Proposition puis vérification |
| Nouvelles étapes | 8 à 10 · Pièces, synthèse et réception |
| #ecran-5 | 11 · Bilan |

Conserver les volets « Le lien avec MIrAI Compte Rendu » et « Comprendre le fonctionnement ». Dans le premier, rappeler que MCR prépare un compte rendu de réunion que l’agent relit. Faire le lien avec les deux textes proposés pendant la visite, le passage du PV et la synthèse. Dans le second, expliquer la distinction entre la reprise de données, l’analyse simulée et le circuit de transmission.

## 7. Grille de recette

- Parcourir la visite avec les seules actions principales. Vérifier qu’aucun état n’est bloquant et que le bilan arrive après la réception simulée.
- Contrôler que les réponses sur 18 h 30 et les accessoires restent absentes avant les questions correspondantes.
- Vérifier que la facture peut être consultée avant d’être jointe. Un second clic ne crée pas une nouvelle pièce.
- Vérifier que ni le PV ni la synthèse n’affirment que le vol a eu lieu exactement à 18 h 30 ou que les accessoires coûtent 60 €.
- Modifier le PV en retirant la mention de facture. Contrôler le message de l’étape 8 et la relecture de la synthèse.
- Revenir sur un passage déjà retenu. Conserver la saisie manuelle. Si le texte change, marquer la synthèse à revoir et réinitialiser la réception simulée.
- Contrôler les trois pièces reçues. Aucun envoi réel, aucune signature automatique, aucune décision judiciaire.
- Recommencer la démonstration. Vérifier que toutes les données de session sont revenues à leur état initial.
- Tester le clavier, les libellés accessibles, la réduction des mouvements, une fenêtre de 1 366 × 768 px et le mobile.
- Chronométrer une visite sans commentaire oral. Si elle dépasse quatre minutes, raccourcir les explications secondaires et conserver les actions qui montrent comment le dossier évolue.
