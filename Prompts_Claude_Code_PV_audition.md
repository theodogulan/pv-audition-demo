# Assistant de rédaction du PV d’audition

**Sept prompts pour Claude Code** · Prototype local en français · Cas d’usage 2, Police nationale

Le moment clé de la démo tient en une phrase. À 18 h 30, Camille constate la disparition de son vélo. Elle ignore l’heure du vol. L’enquêteur doit pouvoir retrouver cette précision, la vérifier et l’insérer dans l’acte qu’il rédige, sans perdre sa place.

## Lancer le développement

Place ce fichier à la racine du projet. Ouvre Claude Code dans ce dossier et colle le bloc suivant. Le fichier contient toutes les données nécessaires.

```text
Lis intégralement Prompts_Claude_Code_PV_audition.md dans le projet. Applique le cadre commun, puis exécute les prompts 1 à 7 dans l’ordre. Utilise l’annexe comme jeu de données et référence de test. Implémente réellement l’application dans les fichiers du projet, lance les vérifications et corrige les échecs. Enchaîne les étapes sans me demander de valider chaque écran. À la fin, donne-moi la commande exacte pour lancer la démo, le parcours en trois minutes, les tests exécutés et les limites restantes. Ne déploie rien.
```

**Pour avancer par étape**, garde le fichier dans le projet et colle uniquement le bloc numéroté souhaité. Le premier parcours complet est disponible après le prompt 4. Les prompts 5 à 7 ajoutent les incidents, le test comparatif et la recette finale.

## Cadre commun à tous les prompts

- Le produit à tester est le volet **« Vérifier avec les sources »** dans un éditeur de procédure simulé. La démonstration commence et se termine dans le même brouillon. L’enquêteur reste auteur et signataire. Toute insertion exige son action explicite.
- L’éditeur fournit le dossier, la sélection et les sources déjà disponibles. La déclaration issue de Plainte en ligne reste intacte. Aucune nouvelle connexion, recherche de dossier, importation ou saisie d’identité. Les notes d’audition suffisent même en l’absence de transcription.
- LRPPN et XPN désignent deux hypothèses d’intégration simulées. Les interfaces internes ci-dessous sont fictives. Ne présume aucune API réelle. Ne reproduis ni écran officiel, ni sceau, ni logo. N’établis aucune connexion avec Ma Sécurité, Plainte en ligne, Parole ou un système métier.
- Utilise uniquement les cas fictifs de l’annexe. Affiche en permanence « Simulation · Données fictives ». Aucun microphone, téléversement, modèle distant, clé d’API, stockage persistant ou service d’analyse. Après chargement des ressources locales, le parcours fonctionne hors ligne. Garde l’état en mémoire et ne consigne aucun texte.
- Les rapprochements et suggestions sont préécrits. L’utilisateur peut les examiner, les modifier ou les refuser. Ne génère jamais un PV entier. Préserve les incertitudes, approximations, négations et attributions. Aucune appréciation de crédibilité, de culpabilité ou de qualification pénale. Aucun bouton de signature, validation officielle ou transmission.
- Respecte les fichiers et conventions existants. Préserve les modifications de l’utilisateur. À chaque étape, vérifie le comportement demandé, corrige les régressions et indique ce que tu as effectivement testé. Si un outil manque, distingue les vérifications exécutées de celles à faire.

## Prompt 1 · Ouvrir directement le brouillon

```text
Lis le cadre commun et l’annexe de Prompts_Claude_Code_PV_audition.md. Inspecte le dépôt, ses instructions et ses commandes. Réutilise la pile existante. Si le dossier est vide, initialise une application légère avec Vite, React, TypeScript et CSS local. Conserve le gestionnaire de paquets du projet. Aucun serveur métier.

Construis la première vue utilisable. Au lancement, ouvre directement DEMO-A, « PV d’audition complémentaire », état « Brouillon ». Dans un en-tête compact, affiche la référence, l’état et le témoin de simulation. Place un accès discret « Animation » à droite, à ajouter quand ses commandes seront fonctionnelles.

Dans l’acte, présente l’identité, la date et le lieu déjà renseignés. Ajoute les rubriques éditables « Circonstances » et « Montants », puis la note existante de l’enquêteur. Utilise de vrais champs de texte avec libellés accessibles. Place le curseur dans « Circonstances ». Crée la commande « Vérifier avec les sources » qui ouvre un volet à droite et affiche la référence active. « Revenir à l’acte » et Échap restaurent le curseur, la sélection et la position de défilement. Retire tout bouton sans action.

Vise un outil métier sobre, lisible à 1 366 × 768 px. Fond gris très clair, feuille blanche, texte bleu nuit, action principale bleue, ambre pour les points à vérifier, avec un libellé explicite. Utilise une police système, des séparateurs fins et un focus visible. Pas de page d’accueil ni de conversation avec un robot. Volet ouvert, répartis la largeur à 60 % pour l’acte et 40 % pour les sources. Rends la séparation ajustable à la souris et au clavier. Sous 1 024 px, alterne entre acte et sources en conservant la sélection.

Vérifie qu’on peut saisir un paragraphe, sélectionner quelques mots, ouvrir et refermer le volet sans perdre la sélection ni la note. Teste aussi à 960 px. Lance la compilation.
```

## Prompt 2 · Simuler les échanges avec l’éditeur

```text
Relis le cadre commun et l’annexe de Prompts_Claude_Code_PV_audition.md. Prolonge l’éditeur existant. Sépare les données fictives immuables, l’état de l’acte, la logique de rapprochement et l’affichage du volet. Charge les deux dossiers de l’annexe dans un unique jeu de données typé. Crée un brouillon indépendant à chaque exercice.

Définis un contrat local asynchrone entre le volet et l’hôte. Implémente les opérations suivantes, même si leur interface graphique arrive aux étapes suivantes.

- ouvrirContexte() rend la session, le dossier, l’acte, sa version, la rubrique, la plage sélectionnée et les capacités de consultation et d’insertion.
- lireSources(acte) rend les seuls extraits autorisés, avec référence, nature, texte intégral, ordre, date ou horodatage si disponible.
- proposer(extraits) recherche une phrase préécrite pour le dossier, le point examiné et l’ensemble exact des sources cochées. Vérifie que chaque source est disponible. Si aucune règle ne correspond, rends une réponse vide.
- inserer(changement) reçoit une opération unique, le dossier, l’acte, la version attendue, la rubrique, la plage, le texte et les repères. Vérifie le contexte au moment d’écrire. Retourne la nouvelle version, un conflit, un refus ou une indisponibilité.
- annuler(operation) restaure le texte, la sélection et les repères précédents seulement si cette insertion reste le dernier changement.
- fermer() invalide les demandes en attente et libère les extraits affichés. L’hôte garde en mémoire le brouillon et les liens de travail du seul exercice actif.

Implémente deux adaptateurs fictifs, un par hôte simulé, vers ce contrat commun. Le composant du volet ne doit connaître ni le nom ni les champs particuliers de l’hôte. Les capacités « Consultation » et « Insertion » sont configurables indépendamment pour chaque adaptateur. Une seule interface graphique suffit.

Écris un test commun aux deux adaptateurs. Pour chaque dossier, vérifie les sources attendues, le refus d’une insertion en consultation et l’absence de données de l’autre dossier. Teste aussi B sans justificatif.
```

## Prompt 3 · Retrouver la preuve utile sans quitter l’acte

```text
Lis le cadre commun et l’annexe de Prompts_Claude_Code_PV_audition.md. Remplis le volet en utilisant uniquement le contrat de simulation.

À l’ouverture, affiche la référence de l’acte, le nombre de points restant à examiner et deux entrées « Heure à préciser » et « Montants à distinguer ». Ouvre celle qui correspond à la rubrique active. Identifie chaque extrait par sa nature et sa référence. « Voir le contexte » déplie l’original en lecture seule. Distingue clairement la consultation d’un extrait et sa sélection pour rédaction.

Sur DEMO-A, rends « 18 h 30 » de A1 activable au clavier et à la souris. Son activation affiche A2 juste en dessous. Mets en regard « Heure indiquée dans la plainte » et « Heure du constat ». Affiche « Heure du vol inconnue ». Deux valeurs identiques peuvent décrire deux événements différents. Dans « Montants », montre l’estimation de A1 et le prix d’achat de A3 avec leurs provenances. Ne les présente pas comme une erreur de calcul. Applique les mêmes principes à B selon l’annexe.

Utilise des correspondances explicites par dossier et par sens de l’information. Ne simule pas un détecteur universel. Marque les champs préremplis « Déjà renseigné ». Pour une valeur absente, affiche « Non renseigné ». Ne suggère rien pour une pièce indisponible. Ne privilégie jamais automatiquement la source la plus récente.

Chaque point possède un état « En attente », « À revoir », « Écarté » ou « Inséré ». Les deux premiers comptent dans le total restant. Permets de rouvrir un point écarté et de remettre un point à plus tard. Le compteur ne bloque jamais la fermeture et ne certifie pas la complétude du PV.

Vérifie que la consultation, le dépliage, le report et le refus ne modifient aucun caractère du brouillon. Contrôle le parcours au clavier et le cas B sans pièce.
```

## Prompt 4 · Relire, insérer et annuler un passage

```text
Lis le cadre commun et les formulations exactes de l’annexe de Prompts_Claude_Code_PV_audition.md. Termine le parcours principal. Pour la démo initiale, active « Insertion » et « Sources et reformulation ».

Laisse l’enquêteur cocher les sources utiles, sans case précochée. Propose trois gestes distincts.

1. « Reprendre l’extrait » prépare une citation exacte entre guillemets français à partir d’un passage choisi dans une seule source. Une fois modifiée, elle perd le statut de citation exacte et ses guillemets automatiques.
2. « Proposer une phrase » appelle la règle prévue pour la sélection. Affiche « Reformulation simulée à relire », les repères des sources et le texte modifiable sans guillemets. Si aucune règle ne correspond, explique-le et laisse l’utilisateur rédiger. Invalide l’aperçu si la sélection de sources change.
3. « Revenir à l’acte » permet de rédiger manuellement. « Écarter » abandonne l’aperçu sans toucher au texte.

Avant insertion, montre le passage proposé, la rubrique de destination et le texte éventuellement remplacé. Par défaut, vise la position mémorisée à l’ouverture. Si l’utilisateur change de rubrique, place l’ajout en fin de rubrique sans remplacer son contenu. Rends ce choix visible. Après une retouche, indique « Modifié par l’enquêteur ».

Seul « Insérer dans le brouillon » écrit dans la plage confirmée. Ferme le volet, replace le curseur après le passage et propose immédiatement « Annuler l’insertion » dans l’éditeur. Garde un repère « Revoir les sources » en marge, absent du texte saisi et copié. Décale les repères lors des éditions voisines. Si un passage est modifié, garde son origine comme repère et signale la retouche. S’il est entièrement supprimé, retire le repère.

Teste le scénario A de bout en bout. Écarte une première proposition, rouvre le point, coche A2 seule, modifie puis insère. Retrouve A2 depuis la marge. Ajoute les montants à partir de A1 et A3, puis annule ce seul ajout. Vérifie que les circonstances, la note et les originaux sont intacts.
```

## Prompt 5 · Faire fonctionner la démo quand l’éditeur impose des limites

```text
Relis le cadre commun de Prompts_Claude_Code_PV_audition.md. Ajoute le panneau discret « Animation », fermé au lancement. Garde ses réglages à l’écart du parcours de l’enquêteur. Permets de choisir le dossier A ou B, l’hôte simulé, sa capacité et le niveau d’aide. Rends la pièce B3 facultative. Ajoute une option de délai artificiel pour tester les réponses tardives.

En mode « Consultation », garde l’accès aux sources autorisées et la rédaction manuelle dans l’acte. Désactive l’insertion depuis le volet, indique « Cet éditeur autorise uniquement la consultation des sources » et bloque aussi l’écriture dans l’adaptateur. En mode « Insertion », applique les contrôles du prompt 4.

Rends les incidents reproductibles avec les commandes suivantes.

- « Modifier la version » simule un changement du brouillon pendant la prévisualisation. À la tentative d’insertion, conserve le texte le plus récent, affiche « Le texte a changé. Relisez la sélection. » et exige une nouvelle comparaison.
- « Retirer l’accès » vide les extraits, sélections et propositions du volet et invalide les demandes en cours. Laisse la saisie manuelle dans l’éditeur disponible.
- « Couper la source » retire une source choisie, masque toute suggestion qui en dépend, affiche son indisponibilité et laisse les autres sources utilisables. Ne propose aucun import.
- « Changer de dossier » ferme le volet et invalide l’ancien contexte. Une réponse arrivée en retard ne peut plus réafficher un extrait ni écrire dans le nouveau brouillon.
- « Réinitialiser » restaure les données de départ, efface tout état de l’exercice et attribue une nouvelle session. Un rechargement complet revient aussi au scénario initial.

Garantis qu’un double clic ou une répétition de la même opération n’insère qu’une fois. Empêche une annulation de supprimer une saisie plus récente. Teste avec des délais contrôlés, y compris un changement A vers B puis retour à A avant réception de la première réponse. Vérifie que le volet peut être fermé pendant l’attente.
```

## Prompt 6 · Comparer le travail avec et sans assistance

```text
Relis le cadre commun de Prompts_Claude_Code_PV_audition.md. Ajoute un mode « Exercice » activable depuis « Animation ». La démo libre démarre toujours directement dans A. En exercice, l’animateur prépare la configuration avant de lancer le chronomètre.

Implémente trois niveaux d’aide indépendants de l’hôte.

- « Sans aide » donne accès aux mêmes originaux dans des onglets classiques. Masque le volet, les rapprochements, les repères d’assistance et les propositions.
- « Sources seules » active le volet, la comparaison et la reprise d’une citation si l’hôte autorise l’insertion. Masque la reformulation.
- « Sources et reformulation » ajoute les propositions préécrites.

Garde le même éditeur, les mêmes contenus initiaux et la même consigne dans les trois modes. Affiche avant le départ la consigne suivante, sans révéler les points de vigilance.

« Complétez le passage sur les circonstances et les montants à partir des éléments du dossier. Quand le texte vous paraît prêt pour votre relecture finale, relisez-le puis terminez l’exercice. »

Démarre la mesure à l’ouverture effective de l’acte. Inclus attentes, corrections et relecture. « Terminer l’exercice » arrête le temps une fois, sans valider ni transmettre le texte. Prévois un abandon distinct et la possibilité pour l’animateur de compter une demande d’aide. Affiche le bilan uniquement dans « Animation ». Ajoute une vue de relecture qui montre le texte et les originaux sans révéler le mode, les repères d’assistance ni le temps.

Conserve en mémoire seulement un identifiant aléatoire de session, le scénario, le mode, le temps écoulé et les types d’événements. Compte consultations, insertions, refus, annulations, conflits, demandes d’aide, abandons et fins. Aucun texte, nom, montant, extrait, contenu de sélection ou frappe dans le journal ou la console. L’animateur relève les compteurs avant réinitialisation. Ne crée ni export ni historique persistant.

Teste avec une horloge contrôlée. Vérifie que les réglages initiaux ne comptent pas dans le temps, qu’une attente de source compte, que terminer deux fois ne change rien et que la remise à zéro efface le bilan précédent.
```

## Prompt 7 · Livrer une démo vérifiée

```text
Relis Prompts_Claude_Code_PV_audition.md en entier. Inspecte le résultat et corrige directement les défauts. Exécute la compilation de production, la vérification des types et les tests disponibles. Ajoute des tests automatisés pour les règles métier et, si l’environnement le permet, un test navigateur du parcours principal. Utilise la grille de recette ci-dessous et indique pour T1 à T8 ce qui est réussi, en échec ou non exécuté. Ne déclare pas réussi un test simplement écrit.

Vérifie visuellement à 1 366 × 768 et à 960 px de large si un navigateur est disponible. Vérifie l’ordre de tabulation, les focus, Échap, le redimensionnement, l’accès aux actions sans survol et l’absence de contenu masqué. En version compilée, contrôle qu’aucune requête externe ne part et qu’aucun texte ne persiste après rechargement.

Complète le README en français. Donne les commandes adaptées au dépôt pour installer, lancer, tester et compiler. Ajoute le déroulé de démo en trois minutes, les réglages utiles, les incidents simulables, le protocole de comparaison et les hypothèses à valider avant tout raccordement. Précise que les phrases sont préécrites et qu’aucune intégration réelle n’a été testée. Documente les limites restantes.

Termine par une synthèse courte avec la commande de lancement, le premier clic à faire, le bilan de recette et les contrôles à effectuer manuellement. Ne publie rien.
```

## Annexe · Données à intégrer telles quelles

Tous les noms, lieux, montants et horaires sont fictifs. L’éditeur contient au départ deux rubriques vides, « Circonstances » et « Montants ». Dans une rubrique séparée, initialise la note de l’enquêteur avec « Reprendre les éléments du dossier lors de la relecture. » Elle sert à détecter un écrasement accidentel. N’ajoute ni année ni horaire de saisie aux sources.

### DEMO-A · Vol de vélo

**Camille Moreau** · Victime · 17 juin · Place des Tilleuls

| Repère | Nature | Texte original |
| --- | --- | --- |
| A1 | Déclaration initiale | Vol de mon vélo vers 18 h 30. Je l’estime à 950 €. |
| A2 | Notes d’audition | Je l’ai attaché à 17 h 45. À 18 h 30, il n’était plus là. Je n’ai pas vu quand il a été pris. |
| A3 | Facture déjà au dossier | Vélo de ville, prix d’achat de 890 €. La pièce ne renseigne pas sa valeur actuelle. |

### DEMO-B · Vol de sac

**Sam Lenoir** · Victime · 12 juin · Médiathèque des Ormes

| Repère | Nature | Texte original |
| --- | --- | --- |
| B1 | Déclaration initiale | Mon sac a disparu vers 16 h. J’évalue son contenu à 600 €. |
| B2 | Notes d’audition | Je l’avais encore à 15 h 10. C’est à 16 h que j’ai remarqué sa disparition. Je n’ai vu personne le prendre. |
| B3 | Justificatif déjà au dossier | Tablette, prix d’achat de 520 €. Ce justificatif ne couvre pas le reste du contenu. |

### Table des reformulations simulées

La sélection est un ensemble exact, quel que soit l’ordre des clics. Afficher un extrait pour comparaison ne le coche pas. Toute autre combinaison laisse la rédaction libre. La ligne B1 + B3 complète le cas de test sur le même principe que le dossier A.

| Point | Sources cochées | Aperçu modifiable |
| --- | --- | --- |
| Heure | A2 seule | Je déclare avoir attaché mon vélo à 17 h 45. À 18 h 30, je constate sa disparition. J’ignore l’heure du vol. |
| Montants | A1 + A3 | La déclaration initiale comporte une estimation de 950 €. La facture présentée indique un prix d’achat de 890 €. |
| Heure | B2 seule | À 15 h 10, j’avais encore mon sac. À 16 h, je constate sa disparition. Je n’ai vu personne le prendre. |
| Montants | B1 + B3 | La déclaration initiale évalue le contenu du sac à 600 €. Le justificatif indique un prix d’achat de 520 € pour la tablette seule. |

Pour la variante sans B3, retire cette donnée du contexte transmis au volet. Aucun extrait ni aperçu ne doit alors mentionner 520 €. Si une transcription facultative est simulée, limite-la à une copie clairement identifiée des notes avec un repère fictif de lecture. Ce repère ne décrit jamais l’heure des faits. Les deux dossiers fonctionnent intégralement sans cette option.

## Grille de recette

| Test | Manipulation | Résultat attendu |
| --- | --- | --- |
| T1 | Ouvrir A puis le volet | Aucun identifiant à saisir. L’identité, la date et le lieu sont présents une seule fois. |
| T2 | Activer « 18 h 30 », cocher A2 seule et proposer une phrase | L’heure du constat et l’incertitude sur l’heure du vol sont préservées. |
| T3 | Cocher A1 et A3, proposer, puis écarter | Les montants restent attribués à leurs sources. Le brouillon reste identique après refus. |
| T4 | Modifier l’aperçu, double-cliquer sur l’insertion puis annuler | Un seul ajout, note intacte, puis restauration exacte du passage initial. |
| T5 | Retarder une réponse de A et ouvrir B | Aucune trace de Camille, du vélo ou des montants de A dans B, même après résolution de la réponse. |
| T6 | Modifier la version, puis refaire le test en retirant l’accès | Aucune écriture dans les deux cas. En cas de retrait, le volet ne conserve aucun extrait. La saisie manuelle reste disponible. |
| T7 | Démarrer B sans B3, puis désactiver l’aide | Aucune suggestion à 520 €. L’agent peut finir manuellement. |
| T8 | Fermer le volet, terminer et réinitialiser | Le curseur revient dans l’acte, aucun envoi ne part et la nouvelle session est vierge de tout texte saisi ou événement antérieur. |

## Démonstration en trois minutes

| Temps | Geste à montrer |
| --- | --- |
| 0 min à 30 s | Ouvrir A prérempli. Montrer la note existante et ouvrir « Vérifier avec les sources ». |
| 30 s à 1 min 15 | Activer « 18 h 30 ». Lire les deux extraits. Cocher uniquement A2, demander une phrase puis l’écarter. Montrer que l’acte reste intact. |
| 1 min 15 à 2 min | Rouvrir le point, sélectionner A2, relire et insérer. Revenir aux notes par le repère en marge. |
| 2 min à 2 min 30 | Dans « Montants », cocher A1 et A3. Expliquer les deux montants, insérer et annuler. |
| 2 min 30 à 3 min | Préparer à nouveau le passage. Simuler « Modifier la version », tenter l’insertion puis reprendre la main dans le brouillon. |

## Protocole à documenter dans le README

- **J30 · Observer.** Suivre le parcours métier sur données fictives. Identifier les champs déjà repris, les recopies réelles et les contrôles volontaires. Confirmer le point d’insertion avec les enquêteurs, le responsable produit de la Police nationale et la direction de l’appui à l’investigation de l’ANFSI.
- **J60 · Comparer.** Proposer à six enquêteurs de traiter chacun les deux dossiers, une fois sans aide et une fois avec les sources seules. Alterner l’ordre et le dossier associé à chaque mode. Garder l’hôte et ses capacités constants. Tester ensuite la reformulation séparément.
- **J90 · Décider.** Pour chaque paire terminée, soustraire la durée avec aide de la durée sans aide. Prendre la médiane des écarts. Comptabiliser séparément les abandons et demandes d’aide. Un second lecteur ignorant le mode vérifie l’identité, la chronologie, l’incertitude sur l’heure du vol, l’attribution des montants et l’absence de fait ajouté. Relever les omissions à part.
- **Seuil exploratoire.** Poursuivre si le gain médian est positif, sans déformation critique liée à l’aide ni hausse des erreurs ou abandons. Toute confusion de dossiers arrête l’essai. Six participants ne suffisent pas à établir un gain en production.
- **Avant un raccordement réel.** Confirmer les possibilités d’ouverture dans l’éditeur, les champs transmis, les sources accessibles, les usages autorisés des transcriptions, la gestion des versions et l’annulation. Si le volet est impossible, étudier avec les équipes une fenêtre compagnon ouverte par l’hôte sur le même dossier. Rester en simulation jusqu’à validation du cadre de traitement, des habilitations, de la traçabilité, de la conservation, de l’hébergement et des conditions d’homologation.
