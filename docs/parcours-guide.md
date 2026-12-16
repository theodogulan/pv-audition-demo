# Refonte de la visite guidée du PV d’audition

## Prompt à donner à Claude Code

> Modifie le prototype existant pour que le visiteur réalise une tâche complète en six étapes. Il doit comprendre comment l’IA aide à rédiger un passage fidèle aux propos d’une victime. Implémente le parcours ci-dessous dans le dépôt, conserve les six adresses et la feuille de PV existante. Si tu disposes du fichier Audition_guidee.html, utilise-le comme maquette fonctionnelle pour les textes et les états. Ce document suffit aussi pour travailler seul. Exécute les tests et la compilation. Ne déploie rien.

## Le problème à corriger

En cliquant uniquement sur « Étape suivante », le visiteur peut actuellement atteindre le bilan avec la rubrique « Circonstances » vide. La navigation lui permet de passer à côté de la comparaison des extraits, de la question complémentaire et de l’aide à la rédaction.

**Une seule action principale par écran.** Elle accomplit le travail annoncé et affiche son résultat. Retirer le bouton générique « Étape suivante », y compris ses raccourcis. Le bouton principal reste au même endroit et porte le nom de l’action. Garder « Retour » et les commandes de modification en retrait.

Le visiteur doit repartir avec un exemple qu’il sait expliquer. Dans la plainte, 18 h 30 est une estimation de l’heure du vol. À la suite d’une question complémentaire, Camille précise qu’à cette heure son vélo était encore là. La phrase qui entre dans le PV doit refléter cette précision.

## Ce qui change dans le prototype actuel

| Élément actuel | Décision |
| --- | --- |
| Prologue puis présentation de Camille | Les réunir sur le premier écran. Le rôle et la tâche sont visibles immédiatement. |
| Saisie manuelle et remplissage automatique | Préremplir directement les trois champs. Garder la comparaison en option dans « Comprendre le fonctionnement ». |
| Premier jet générique avant l’audition | Attendre la réponse de Camille pour proposer un passage utile. |
| Comparaison et question facultatives | En faire le chemin principal de la visite. La question est choisie par le visiteur. La réponse est une réplique fictive du scénario. |
| QCM sur une erreur volontaire | Montrer le risque en une phrase et demander de vérifier la proposition avec les deux extraits. |
| Graphique de suivi, compteurs, quatre enseignements et réglages | Garder le texte rédigé et un bilan des contributions. Ranger les informations sur MCR, les raccordements et la mesure d’impact dans des volets secondaires. |

## Règles communes

- Conserver un bandeau « Dossier fictif · IA simulée » et la mention « Démonstration de Theodo. Ce site n’est pas un service de l’État. »
- Présenter la consigne et le document ensemble. Sur mobile, enchaîner titre, consigne, document, action. Ne jamais placer le bouton hors de la zone de lecture sans indication. Aucun clic essentiel ne doit dépendre d’un survol.
- Utiliser des phrases courtes, les heures au format « 18 h 30 » et la même terminologie sur les six écrans. Aucun tiret demi-cadratin, aucune phrase découpée qui apparaît mot par mot.
- Conserver une progression visible, descriptive, sans lien qui saute une action. Lors d’un accès direct à une étape sans prérequis, revenir à la première action manquante. Ne jamais simuler silencieusement une décision du visiteur.
- Les propositions sont préécrites. Aucune connexion au ministère, aucun appel à un modèle, aucune saisie de données réelles. Toute la session reste en mémoire. Aucun bouton de signature ou de transmission.

## 1. La plainte · #ecran-0

**Titre** « De l’audition au procès-verbal »

« Vous menez l’audition de Camille Moreau, un personnage fictif. Elle a déposé plainte en ligne pour le vol de son vélo. Votre tâche consiste à rédiger le passage sur les circonstances du vol. Vous allez voir comment l’IA vous aide à préciser les horaires et à préparer ce texte. »

Sur la feuille, afficher « Plainte en ligne · Extrait », le nom, le 17 juin, la place des Tilleuls et la déclaration « Vol de mon vélo vers 18 h 30. »

**Action** « Ouvrir le dossier d’audition ». Elle ouvre le PV prérempli. L’animation de la feuille, si elle existe, reste discrète et ne retarde aucun bouton.

## 2. L’audition · #ecran-1

**Titre** « Deux horaires figurent au dossier »

« Le logiciel a repris le nom, la date et le lieu depuis la plainte. Ce remplissage automatique ne nécessite pas d’IA. »

« Vous venez de noter la réponse de Camille. Demandez à l’IA de comparer ses propos avec sa plainte pour repérer ce qu’il reste à préciser. »

Sur le même document, montrer le nom, la date et le lieu. Afficher les extraits sans surlignage ni commentaire.

| Origine | Texte |
| --- | --- |
| Plainte en ligne | « Vol de mon vélo vers 18 h 30. » |
| Vos notes d’audition | « Je suis sortie du travail à 19 h, le vélo n’était plus là. » |

**Action** « Comparer les deux extraits avec l’IA ». Conserver les extraits dans le même ordre. Faire apparaître les mots surlignés et le sens des deux horaires. C’est la première intervention de l’IA simulée.

## 3. Le point à préciser · #ecran-2

**Titre** « Que représente chaque horaire ? »

« L’IA relève que Camille donne une estimation dans sa plainte et décrit un constat en audition. Les deux horaires sont compatibles. »

Dans la plainte, surligner « vers 18 h 30 », avec la légende « Heure estimée du vol ». Dans les notes, surligner « 19 h », avec la légende « Heure du constat ».

**Information manquante** « Quand Camille a-t-elle vu son vélo pour la dernière fois ? »

**Question suggérée par l’IA** « Quand avez-vous vu votre vélo pour la dernière fois ? »

**Action** « Poser cette question à Camille ». Le visiteur choisit de la poser. Ne pas présenter la suite comme une réponse inventée par l’assistant. Ce passage obligatoire sert à guider la démo, sans préjuger du fonctionnement en service.

## 4. La réponse · #ecran-3

**Titre** « À 18 h 30, le vélo était encore là »

Afficher la question posée, puis la réponse fictive sous le nom de Camille Moreau.

« À 18 h 30, je suis sortie téléphoner. Mon vélo était encore là. »

Rappeler la note sur 19 h au-dessous. Conserver la plainte d’origine. La nouvelle déclaration précise le déroulement des faits sans modifier la première.

**À conserver dans le PV** « Distinguez le dernier moment où Camille a vu son vélo de celui où elle a constaté sa disparition. »

**Action** « Demander un brouillon à l’IA ». Le clic prépare le texte à relire sans l’insérer.

## 5. La rédaction · #ecran-4

### Premier état

**Titre** « Vérifiez les deux horaires »

« L’IA a réuni les deux réponses de Camille dans un paragraphe. Vérifiez sur quoi elle s’appuie avant d’ajouter le texte au procès-verbal. »

**Proposition à relire**

> Le 17 juin, Camille Moreau indique avoir vu son vélo pour la dernière fois à 18 h 30, place des Tilleuls. À 19 h, en sortant du travail, elle a constaté sa disparition.

**Point de vigilance** « Écrire “Le vol a eu lieu à 18 h 30” transformerait une estimation en certitude. »

**Action** « Afficher les propos de Camille ». Conserver le paragraphe et révéler les sources. Aucune insertion à ce stade.

### Deuxième état

**Titre** « Relisez le passage avant de l’ajouter »

« Comparez chaque phrase aux propos de Camille. Le passage doit indiquer quand elle a vu le vélo, puis quand elle a constaté sa disparition. »

Relier directement « 18 h 30 » à la réponse complémentaire et « 19 h » aux notes d’audition. Le lieu et la date proviennent de la plainte. Afficher les extraits à côté de la proposition, avec leur provenance écrite.

**Action principale** « Ajouter ce passage au PV ». Le clic insère une fois le texte qui figure à l’écran et ouvre le bilan.

**Action secondaire** « Modifier ou rédiger moi-même ». Ouvrir le champ prérempli avec une commande pour reprendre la proposition d’origine. Permettre de remplacer tout le texte. Bloquer uniquement l’ajout d’un passage vide. Les sources restent accessibles. Conserver les corrections lors des retours en arrière. L’application ne certifie pas l’exactitude d’une saisie libre.

## 6. Le bilan · #ecran-5

**Titre** « Votre passage figure dans le brouillon »

Afficher le texte réellement inséré. La ligne de signature reste vide. La commande « Relire les sources » montre les trois extraits sans réécrire le passage.

| Qui | Contribution visible |
| --- | --- |
| Logiciel | Il a repris les trois champs de la plainte. |
| IA | Elle a comparé les déclarations, suggéré une question et préparé un passage. |
| Vous | Vous avez posé la question, consulté les extraits et retenu la proposition. |

Si le texte diffère de la proposition, remplacer la fin de la dernière phrase par « et rédigé votre propre version ». Ne déduire aucun gain de temps des clics du visiteur.

**Actions** « Recommencer la démonstration » remet tout à zéro. « Revenir au passage » rouvre le texte sans l’effacer. La prochaine insertion remplace le passage précédent.

## Informations facultatives

**Le lien avec MIrAI Compte Rendu** · « Theodo a développé MIrAI Compte Rendu au sein du ministère de l’Intérieur. Le service transcrit une réunion et prépare un compte rendu que l’agent relit et corrige. Ici, l’enquêteur peut retrouver les propos de la victime au moment de relire le texte proposé. »

**Comprendre le fonctionnement** · Garder les explications sur les sources, l’intégration envisagée dans LRPPN puis XPN et le recours éventuel à une transcription autorisée. Ces raccordements sont simulés. Le parcours fonctionne avec des notes d’audition seules.

**Comment évaluer le temps gagné ?** · « Comparer deux dossiers similaires, avec et sans aide. Chronométrer la rédaction jusqu’à la fin des corrections. Faire relire les deux textes par une personne qui ignore la méthode utilisée. »

## Recette

1. Suivre uniquement les boutons principaux. Les six clics doivent produire un passage dans le PV, sans accès à un bilan vide.
2. Vérifier que la réponse complémentaire est absente avant la question, y compris dans les textes accessibles et les volets.
3. Vérifier que le rapprochement conserve « vers » et que le brouillon ne présente aucune heure comme celle du vol.
4. Essayer de passer directement au bilan, y compris par l’URL, le clavier et la progression. Revenir au premier prérequis manquant.
5. Modifier le passage, revenir aux extraits, puis reprendre la rédaction. Le texte reste intact. Une saisie vide ne permet pas l’insertion.
6. Revenir au brouillon depuis le bilan puis l’insérer à nouveau. Un seul passage doit figurer dans l’acte.
7. Recommencer. Toutes les saisies, la réponse complémentaire et les choix disparaissent.
8. Tester le clavier, un écran de 1 366 × 768 px et le mobile. Vérifier le focus, les retours à la ligne et l’absence de chevauchement.
9. Faire tester la visite sans commentaire oral. À la fin, demander « Qu’a fait l’IA ? », « Qu’avez-vous appris en posant la question ? » et « Qui choisit le texte du PV ? ». Repérer l’écran à retravailler si la personne confond le remplissage automatique et la rédaction assistée.
