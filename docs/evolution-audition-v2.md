# Une audition en trois minutes

**Évolution du [prototype de Theodo](https://theodogulan.github.io/pv-audition-demo/#ecran-0) · Cas MIrAI Compte Rendu · Six étapes**

Camille Moreau situe le vol de son vélo vers 18 h 30. En audition, elle dit avoir constaté sa disparition à 19 h. Une question de l’enquêteur va changer la façon de rédiger le procès-verbal.

## Prompt à donner à Claude Code

> Lis ce fichier en entier, puis modifie le prototype existant. Examine d’abord le projet, ses instructions et les composants de la visite. Commence par la section « Ce qui change dans le prototype » : elle dit ce que tu supprimes, ce que tu gardes et ce que tu réemploies.
>
> Conserve la direction graphique, le PV en forme de feuille qui reste à l’écran d’une étape à l’autre, les six adresses de #ecran-0 à #ecran-5, la navigation et les interactions accessibles au clavier. Tout nouvel élément suit la section « Direction visuelle des nouveaux éléments ».
>
> Implémente le parcours décrit ci-dessous, y compris les états après chaque action, les sources consultables, l’exercice de relecture et le bilan de la session. Le scénario de Camille Moreau est le fil conducteur. Chaque étape affiche une ligne d’enseignement de MCR une fois l’action faite. Le détail et la présentation des outils sont accessibles à la demande. Les textes entre guillemets sont destinés à l’écran. Les instructions de réalisation restent dans ce document.
>
> Utilise des données fictives en mémoire et des propositions préécrites. Ne connecte aucun service externe. Vérifie les parcours de la grille de recette, corrige les défauts et lance la compilation. Indique la commande de lancement, les tests effectués, les limites restantes et la liste des points à valider. Ne publie rien.

## Ce qui change dans le prototype

La visite actuelle présente quatre enseignements, un par écran. La nouvelle fait vivre une audition au visiteur. Les six adresses restent, leur contenu change.

Les noms de composants ci-dessous sont ceux relevés dans la feuille de style en ligne. Vérifie-les dans le dépôt.

| Élément actuel | Décision | Précision |
| --- | --- | --- |
| Feuille de PV persistante (`feuille`) | Conservé | Reste le repère principal, de la première à la dernière étape. |
| Fil de progression, « Précédent », « Suivant » (`fil`, `navigation`) | Conservé | Voir « Cadre commun ». |
| Légende de scène « À faire » puis « À observer » (`legende`) | Conservé | Porte la consigne, puis le résultat de l’action. |
| Couleurs, deux polices embarquées, courbes de mouvement | Conservé | Aucun nouveau jeton sans nécessité. |
| Politique de sécurité de contenu (aucune connexion sortante) | Conservé | Ne pas l’assouplir. |
| Sélecteur « Outil à part » / « Dans l’acte » (`bascule`, `outil`) | Réemployé | Étape 2, avec les nouveaux libellés. |
| Premier jet avec onde et écriture mot par mot (`onde-ecriture`, `gestes-jet`) | Réemployé | Étape 3. |
| Fiches de sources, surligneur, traits (`sources`, `surligne`, `traits`) | Réemployé | Étapes 3, 4 et 5. |
| Passage de l’onde au texte | Réemployé | Ouverture de l’étape 1 et réponse de Camille Moreau à l’étape 4. Nulle part ailleurs. |
| Annotations reliées à la feuille par un trait (`annotations`) | Réemployé | Bilan de l’étape 6. |
| Pastilles « de 4 % à 40 % » (`pastilles`) | Déplacé | Dans le volet « Pourquoi cette démonstration ? ». |
| Grand numéro et titre d’enseignement de la colonne gauche | Remplacé | Le numéro devient celui de l’étape (1 à 6). Le titre devient la question de l’étape. |
| Blocs « Ce que nous avons vécu sur MCR » et « Ce que cela change pour l’enquêteur » | Remplacé | Par le récit de l’étape, puis par la ligne d’enseignement. |
| Titre d’ouverture « Du compte rendu au procès-verbal » et son animation | Supprimé | L’animation d’ouverture porte désormais sur la phrase de la plainte. |
| Choix « Retenir la déclaration initiale », « Retenir l’audition du jour », « Consigner les deux » | Supprimé | Remplacés par la question posée à Camille Moreau. |
| Chronomètre « écrit en 1,8 s » (`chrono`) | Supprimé | Une durée affichée n’a pas de sens avec un texte préécrit. |
| Grille des cent feuilles et chiffres illustratifs (`cellules`) | Supprimé | Le bilan repose sur les actions réelles de la session. |
| Bloc « Nos premières semaines à la Police nationale » | Supprimé | |

Éléments à créer : volet latéral, consultation d’une source avec retour au PV, champ éditable, carte d’exercice de relecture, frise des deux horaires, aperçu avant ajout avec remplacement et annulation, bilan calculé, habillages d’éditeur simulés, état de session partagé entre les étapes.

## Cadre commun à toutes les étapes

**Composition.** Colonne gauche : numéro de l’étape, question en titre, récit, puis ligne d’enseignement. À droite : la feuille, et à sa droite la colonne des sources.

**Pas de défilement.** Chaque étape, dans chacun de ses états, tient dans une fenêtre de 1366 x 768. Pour y parvenir, un seul état est visible à la fois : la consigne est remplacée par le résultat, les choix par le retour, le retour par la correction. Seul l’intérieur d’un volet peut défiler.

**Un seul bouton pour avancer.** C’est le bouton en bas à droite, à la place de « Suivant ». Il porte le libellé de fin d’étape quand il y en a un. Il est discret tant que l’action de l’étape n’est pas faite, puis passe en couleur d’accent. Il reste toujours utilisable. Exception : à l’étape 1, « Commencer l’audition » figure aussi dans la colonne gauche.

**Liens à la demande.** Ils sont regroupés dans le bandeau supérieur, à droite : le lien MCR de l’étape et « Comprendre le fonctionnement ». Aucun autre lien d’explication ailleurs dans la page.

**Ligne d’enseignement.** Aux étapes 2 à 5, une fois l’action faite, une ligne apparaît sous le récit, précédée de « Ce que nous avons appris avec MCR ». Elle est suivie du lien « En savoir plus », qui ouvre le volet MCR sur le paragraphe de l’étape. Le visiteur qui n’ouvre aucun volet doit quand même avoir lu ces quatre lignes.

**Vocabulaire à l’écran.** Écrire « PV » ou « procès-verbal », et « brouillon ». Ne plus écrire « acte » pour désigner le PV du visiteur. La plainte porte un seul nom, « Plainte en ligne », quel que soit l’extrait affiché. Ne plus écrire « Déclaration initiale ».

**Titre de l’onglet.** « n / 6 · Une audition en trois minutes ».

**Bandeau permanent**  
« Démonstration de Theodo · Dossier fictif. Ce site n’est pas un service de l’État. »

## Le déroulé

| Étape | Adresse | Ce que fait le visiteur | Durée indicative |
| --- | --- | --- | --- |
| 1 | `#ecran-0` | Il prend connaissance de la plainte de Camille Moreau. | 15 s |
| 2 | `#ecran-1` | Il retrouve dans le PV trois informations déjà saisies. | 20 s |
| 3 | `#ecran-2` | Il demande un premier texte et consulte l’origine d’une phrase. | 25 s |
| 4 | `#ecran-3` | Il compare deux horaires et pose une question à Camille. | 45 s |
| 5 | `#ecran-4` | Il repère une erreur dans une proposition et la corrige. | 35 s |
| 6 | `#ecran-5` | Il relit son brouillon et découvre le bilan de ses actions. | 30 s |

La visite dure environ 2 min 50 pour un visiteur guidé. Le visiteur avance à son rythme. Ne pas afficher de compte à rebours ni de durée promise.

Dans tout le document, « étape n » correspond à l’adresse `#ecran-(n-1)`.

## Le dossier de Camille Moreau

Les identifiants servent au code et aux tests. Dans l’interface, afficher le nom du document. Les citations reprennent le texte original. Les reformulations restent modifiables et apparaissent sans guillemets dans le PV.

| Repère | Nom affiché | Contenu fictif | Disponible |
| --- | --- | --- | --- |
| D1 | Plainte en ligne | Camille Moreau, victime. Le 17 juin, place des Tilleuls. | Dès l’ouverture |
| A1 | Plainte en ligne | « Vol de mon vélo vers 18 h 30. » | Dès l’ouverture |
| A2 | Notes d’audition | « Je suis sortie du travail à 19 h, le vélo n’était plus là. » | À partir de l’étape 3 |
| A3 | Réponse à votre question | « À 18 h 30, je suis sortie téléphoner. Mon vélo était encore là. » | Uniquement après la question de l’étape 4 |

D1 et A1 sont deux extraits de la même plainte : les informations d’en-tête et la déclaration. A3 est une nouvelle réplique fictive créée pour cette visite. Aucun détail ne doit la révéler avant la question, y compris dans les infobulles, les annonces vocales ou le code source visible de la page.

## Étape 1 · Vous recevez Camille Moreau

**Adresse** `#ecran-0`

**Titre**  
« Vous recevez Camille Moreau en audition »

**Introduction**  
« Camille Moreau a déposé plainte en ligne pour le vol de son vélo. Elle vient aujourd’hui préciser les circonstances de sa disparition. Vous allez rédiger ce passage du procès-verbal avec elle. »

**Sur la feuille**  
« Plainte en ligne · Extrait »  
« Vol de mon vélo vers 18 h 30. »

**Sous l’extrait**  
« Camille Moreau · 17 juin · Place des Tilleuls »

**Bouton**  
« Commencer l’audition »

**Lien du bandeau**  
« Pourquoi cette démonstration ? »

**Mise en scène.** C’est le seul moment animé sans action du visiteur. Une onde sonore apparaît sur la feuille, se résorbe de gauche à droite, et la phrase de la plainte s’écrit à sa place. Durée : 2 s au plus. Un clic ou une touche l’achève. Elle ne se rejoue pas au retour sur l’étape.

Au clic sur le bouton, conserver la feuille à l’écran. Son titre devient « PV d’audition complémentaire ». Le visiteur retrouve les mêmes informations à l’étape suivante.

## Étape 2 · Retrouver la plainte dans le PV

**Adresse** `#ecran-1`

**Titre**  
« Que faut-il encore saisir ? »

**Texte**  
« L’identité de Camille Moreau, la date et le lieu figurent déjà dans sa plainte. Regardez comment ces informations arrivent dans le procès-verbal. »

Réutiliser le sélecteur entre les deux vues et son animation : la fiche séparée vient se ranger contre la feuille. Présenter cette comparaison comme une simulation. Elle ne décrit pas les capacités réelles de LRPPN.

| Élément | Vue « Outil séparé » | Vue « Dans le PV » |
| --- | --- | --- |
| Informations de la plainte | Visibles sur une fiche séparée | Visibles dans les trois champs du PV |
| Identité | À recopier | Camille Moreau, victime |
| Date | À recopier | 17 juin |
| Lieu | À recopier | Place des Tilleuls |
| Légende | « 3 champs à recopier » | « 3 champs repris de la plainte » |

**Avant le changement de vue**  
« Sélectionnez “Dans le PV” et regardez les trois premières lignes du document. »

**Après le changement**  
« Vérifiez le nom, la date et le lieu. Vous pouvez maintenant compléter la rubrique “Circonstances”. »

**Ligne d’enseignement**  
« Quand MIrAI Compte Rendu a rejoint la visioconférence, son usage mensuel est passé de 4 % à 40 % des 50 000 agents visés. »

Chaque champ repris donne accès à D1. Au retour dans la vue séparée, rétablir les bons libellés. Les allers-retours ne multiplient pas le nombre de champs repris. Si le visiteur passe directement à l’étape 3, ouvrir le brouillon prérempli et conserver l’indication « Repris de la plainte ».

## Étape 3 · Commencer le récit des faits

**Adresse** `#ecran-2`

**Titre**  
« Comment commencer le procès-verbal ? »

**Texte**  
« Camille Moreau vous explique ce qu’elle a constaté en sortant du travail. Vous disposez de sa plainte et de vos notes d’audition. »

**Dans la colonne des sources**  
« Notes d’audition »  
« Je suis sortie du travail à 19 h, le vélo n’était plus là. »

**Consigne**  
« Dans la rubrique “Circonstances”, demandez un premier texte. »

**Bouton, sur la feuille**  
« Proposer un texte »

**Proposition à relire**  
« Le 17 juin, Camille Moreau a constaté la disparition de son vélo, place des Tilleuls. »

**Aide après affichage**  
« Sélectionnez la phrase pour voir d’où viennent la date, le lieu et le récit de la disparition. »

**Mise en scène.** Le texte s’écrit mot par mot, comme aujourd’hui. Au clic sur la phrase, afficher D1 et A2 dans la colonne des sources. Un trait relie chaque source au fragment de phrase qu’elle justifie : la date et le lieu vers D1, le constat vers A2. Le surligneur se pose sur le passage correspondant dans chaque source.

Le visiteur peut ensuite choisir l’une des trois actions suivantes.

| Action | Effet | Message |
| --- | --- | --- |
| Garder | Ajouter la phrase au brouillon une seule fois. | « Passage ajouté au brouillon. » |
| Modifier | Ouvrir un champ éditable, puis proposer « Garder mes modifications ». | « Vos modifications figurent dans le brouillon. » |
| Écarter | Laisser la rubrique vide et proposer « Rédiger moi-même » ou « Revoir la proposition ». | « Proposition écartée. Vous pouvez écrire votre propre texte. » |

**Transition**  
« Reste à préciser l’heure. Relisez la plainte et vos notes d’audition. »

**Ligne d’enseignement**  
« Avec MIrAI Compte Rendu, beaucoup d’agents s’arrêtaient avant la première transcription. »

Préserver le choix du visiteur. Si la rubrique reste vide, la suite fonctionne sur les extraits du dossier. Ne jamais réintroduire automatiquement un texte écarté.

## Étape 4 · Poser la question qui manque

**Adresse** `#ecran-3`

**Titre**  
« Quelle heure inscrire dans le PV ? »

**Texte**  
« Camille Moreau mentionne deux horaires. Relisez ses propos. Parle-t-elle du même moment ? »

Afficher A1 et A2 l’un sous l’autre dans la colonne des sources. Un bouton « Comparer les extraits » pose le surligneur sur « vers 18 h 30 » dans la plainte et sur « 19 h » dans les notes, et fait apparaître la frise. Conserver le mot « vers ». À ce stade, les deux horaires sont compatibles.

### La frise des deux horaires

Elle remplace tout tableau. Elle est placée sous les deux extraits. C’est elle qui fait comprendre l’étape d’un coup d’œil.

| État | 18 h 30 | Entre les deux | 19 h |
| --- | --- | --- | --- |
| Après « Comparer les extraits » | Repère en pointillé. « Heure estimée du vol » · Plainte en ligne | Rien | Repère plein. « Disparition constatée » · Notes d’audition |
| Après la question | Repère plein. « Le vélo était encore là. » · Réponse à votre question | Segment hachuré. « Heure exacte du vol non précisée » | Repère plein. « Le vélo avait disparu. » · Notes d’audition |

Le passage d’un état à l’autre est animé : le repère de 18 h 30 se remplit, son libellé change, le segment hachuré se trace de gauche à droite. Chaque repère ouvre sa source.

### La question

**Question proposée**  
« Quand avez-vous vu votre vélo pour la dernière fois ? »

**Bouton principal**  
« Poser la question »

**Action secondaire**  
« Continuer sans poser la question »

### Si le visiteur pose la question

La réponse arrive dans la colonne des sources, comme une troisième note, sous le nom « Réponse à votre question ». Laisser les deux premières déclarations visibles.

**Mise en scène.** C’est le moment fort de la visite. La réponse apparaît d’abord sous forme d’onde sonore, qui se résorbe pendant que le texte s’écrit. C’est une parole qui devient une note.

**Camille Moreau**  
« À 18 h 30, je suis sortie téléphoner. Mon vélo était encore là. »

**Explication, à la place de la question**  
« Vous savez maintenant que Camille Moreau a vu son vélo à 18 h 30. À 19 h, elle a constaté sa disparition. Elle n’a pas précisé l’heure exacte du vol. »

**Libellé du bouton d’avancement**  
« Relire le passage proposé »

**Ligne d’enseignement**  
« Pour relire un compte rendu, l’agent doit pouvoir vérifier ce qui a été dit. »

La nouvelle réponse est conservée dans le dossier. A1 reste consultable dans sa version initiale. La suite doit s’appuyer sur A2 et A3. Un second clic permet de relire la réponse et ne crée ni doublon ni nouvelle action au bilan.

### Si le visiteur continue sans poser la question

**Explication**  
« Dans sa plainte, Camille Moreau situe le vol vers 18 h 30. À 19 h, elle constate la disparition. Vous ignorez encore quand elle a vu son vélo pour la dernière fois. »

Garder l’accès à « Poser la question ». La frise reste dans son premier état. En cas de passage à l’étape suivante, ne pas afficher A3 ni écrire que le vélo était encore là à 18 h 30. Utiliser la variante prévue à l’étape 5.

## Étape 5 · Relire une proposition qui contient une erreur

**Adresse** `#ecran-4`

**Titre**  
« Pouvez-vous reprendre cette phrase dans le PV ? »

**Texte**  
« Comparez la phrase proposée avec les propos de Camille Moreau. Sélectionnez l’horaire pour retrouver les extraits utiles. »

**Carte distincte du brouillon**  
« Exercice de relecture · Proposition à vérifier »  
« Le vélo de Camille Moreau a été volé à 18 h 30. »

Cette phrase est volontairement inexacte. Ne jamais l’insérer automatiquement, même si le visiteur passe directement au bilan. Elle illustre une erreur possible d’un outil de rédaction.

**Mise en scène.** La carte occupe la colonne des sources, à droite de la feuille. Elle n’est jamais posée sur la feuille. Elle porte un filet dans la couleur de divergence. La phrase est composée dans la police du commentaire, pas dans celle du PV : elle ne doit pas ressembler à un passage du procès-verbal. La frise de l’étape 4 reste visible sous la carte, dans l’état atteint par le visiteur.

L’étape se déroule en quatre états. Un seul est visible à la fois.

**État 1, le choix**

| Choix du visiteur | Réponse si la question a été posée |
| --- | --- |
| « La phrase est fidèle aux déclarations » | « Relisez la dernière réponse de Camille Moreau. À 18 h 30, elle voyait encore son vélo. Que pouvez-vous écrire avec certitude ? » |
| « L’heure du vol est trop précise » | « À 18 h 30, le vélo était encore là. À 19 h, Camille Moreau a constaté sa disparition. Vous pouvez rapporter ces deux observations. » |

**État 2, le retour.** Après le premier choix, afficher A3 si elle existe, sinon A1, et permettre au visiteur de corriger sa réponse. Après le second, la phrase inexacte se barre d’un trait et la reformulation s’ouvre dans un champ éditable. Le visiteur peut aussi choisir « Corriger moi-même » à tout moment.

**Reformulation proposée après la question**  
« Camille Moreau indique avoir vu son vélo pour la dernière fois à 18 h 30. À 19 h, en sortant du travail, elle a constaté qu’il avait disparu. »

**Variante si la question a été passée**  
« Dans sa plainte, Camille Moreau situe le vol vers 18 h 30. En audition, elle précise qu’à 19 h, à la sortie du travail, son vélo n’était plus là. »

**Retour après l’un ou l’autre choix dans cette variante**  
« Dans la plainte, le mot “vers” indique une estimation. L’audition précise l’heure du constat. Aucun des deux extraits ne permet d’affirmer que le vol a eu lieu à 18 h 30 exactement. »

**Commandes**  
« Ajouter au brouillon » · « Modifier » · « Écarter »

**État 3, l’aperçu.** Montrer le paragraphe complet directement sur la feuille, en aperçu atténué, avant l’ajout. Si le visiteur a gardé la phrase type de l’étape 3, éviter de répéter deux fois le constat de disparition : lui montrer le remplacement proposé et demander « Remplacer le passage ». Si le texte a été modifié ou rédigé à la main, préserver chaque mot et lui laisser choisir l’emplacement.

**Exemple de paragraphe complet après la question et la correction**  
« Camille Moreau indique avoir vu son vélo pour la dernière fois le 17 juin à 18 h 30, place des Tilleuls. À 19 h, en sortant du travail, elle a constaté qu’il avait disparu. »

**État 4, la confirmation**  
« Le brouillon a été mis à jour. Sélectionnez un horaire pour relire les propos de Camille Moreau. »

Permettre l’annulation de la dernière insertion avec « Annuler l’ajout ».

**Libellé du bouton d’avancement**  
« Relire mon PV »

**Ligne d’enseignement**  
« Avec MIrAI Compte Rendu, le suivi des usages nous a aidés à repérer l’étape qui freinait les agents. »

## Étape 6 · Relire le PV et faire le bilan

**Adresse** `#ecran-5`

**Titre**  
« Votre procès-verbal est-il fidèle à l’audition ? »

Afficher le brouillon réellement constitué, ses repères de source et la ligne de signature vide. Si le visiteur a écarté tous les passages, afficher « La rubrique “Circonstances” reste à compléter. » et proposer « Revenir à la rédaction ».

**Si la question a été posée**  
« À 18 h 30, le vélo était encore là. À 19 h, Camille Moreau a constaté sa disparition. Votre texte permet-il de faire cette distinction ? »

**Si la question a été passée**  
« Vous pouvez encore demander à Camille Moreau quand elle a vu son vélo pour la dernière fois. »

**En bas de la feuille**  
« Brouillon à relire avant signature »  
« Signature de l’enquêteur »

### Votre audition en chiffres

**Mise en scène.** Pas de tableau ni de liste de chiffres isolés. Réemployer les annotations de la visite actuelle : chaque compteur est une annotation dans la marge droite de la feuille, reliée par un trait à la partie du PV qu’il concerne. Les annotations se posent une à une.

Calculer chaque valeur à partir de l’état de la session. Les nombres ci-dessous illustrent un parcours possible.

| Exemple d’annotation | Règle de calcul | Reliée à |
| --- | --- | --- |
| 3 champs repris de la plainte | Nombre de champs distincts préremplis dans le PV. | L’en-tête du PV |
| 2 déclarations comparées | Compter A1 et A2 si le visiteur a ouvert les deux extraits pour les comparer. Ne pas inclure A3 ici. | Le premier horaire du texte |
| 1 précision obtenue | Une réponse A3 effectivement affichée. Sinon, masquer l’annotation. | « 18 h 30 » dans le texte |
| 3 sources consultées | Nombre de sources distinctes que le visiteur a ouvertes volontairement. D1 et A1 comptent pour une seule plainte. | Les repères de la marge |
| 1 passage corrigé | Nombre de passages distincts dont la correction a été conservée dans le brouillon. Une correction annulée ne compte plus. | Le paragraphe « Circonstances » |

Accorder les libellés au singulier et au pluriel. Masquer une annotation dont la valeur est nulle. Ne pas déduire qu’une information a été vérifiée parce qu’elle s’est affichée. Si aucune action n’a eu lieu, indiquer « Vous pouvez reprendre la visite pour essayer les outils de rédaction. »

### Colonne gauche du bilan

**Conclusion**  
« L’enquêteur reste l’auteur du procès-verbal. Il vérifie le texte, le complète si nécessaire et le signe. »

**Ce que nous avons appris avec MCR, affiché sans clic**

1. « Éviter les ressaisies »
2. « Faciliter le premier essai »
3. « Retrouver les propos d’origine »
4. « Mesurer le travail de correction »

Chaque ligne ouvre le volet MCR sur son paragraphe.

**Lien**  
« Comment mesurer le temps gagné ? »

Il ouvre un volet avec ce texte :  
« Pour le savoir, nous proposerions aux enquêteurs de rédiger deux actes comparables, l’un avec l’assistant et l’autre sans. Nous mesurerions le temps jusqu’à la fin de la relecture, corrections comprises. Un second lecteur vérifierait la fidélité des deux textes aux déclarations. »

**Commandes**  
« Revoir les sources » · « Recommencer la démonstration »

Le premier bouton rouvre le dossier sans effacer le brouillon. Le second réinitialise la session et revient à l’étape 1. La démonstration ne signe ni ne transmet aucun document.

## Consulter les sources sans perdre sa place

À partir de l’étape 3, chaque passage proposé porte un repère discret dans la marge de la feuille. Un survol ou une prise de focus met en évidence le lien par un trait. Un clic, la touche Entrée ou un appui sur mobile ouvre le passage original dans la colonne des sources. Échap ou « Retour au PV » ramène au même endroit dans le PV, avec le focus sur le repère d’origine.

| Passage | Repère | Ce que le visiteur retrouve |
| --- | --- | --- |
| Identité, date, lieu | Plainte en ligne | Les trois champs D1 |
| Heure estimée dans la plainte | Plainte en ligne | A1 avec le mot « vers » |
| Constat à 19 h | Notes d’audition | La phrase A2 |
| Dernière observation à 18 h 30 | Réponse à votre question | La réponse A3, si elle existe |
| Texte écrit librement | Saisie de l’enquêteur | Le passage rédigé par le visiteur |

Lorsqu’un passage est retouché, conserver les sources d’origine comme repères et afficher « Modifié par l’enquêteur ». En cas de suppression complète, retirer le repère. Ne jamais présenter la nouvelle formulation comme une citation exacte. Les repères restent hors du texte du PV.

## Montrer comment l’assistant s’insère dans les outils existants

Le lien du bandeau « Comprendre le fonctionnement » ouvre un volet facultatif. Le fermer ramène à la même étape avec le même brouillon. Garder la visite principale centrée sur l’audition.

**Titre du volet**  
« D’où viennent les informations du dossier ? »

**Introduction**  
« Dans cette simulation, l’assistant consulte les éléments que l’éditeur de procédure met à sa disposition. Les raccordements restent à étudier avec les équipes du ministère. »

| Élément | Explication à afficher |
| --- | --- |
| Plainte en ligne | « L’identité, la date et le lieu proviennent de la plainte déjà présente au dossier. » |
| Notes d’audition et Parole | « Ici, l’enquêteur utilise ses notes. Lorsqu’une transcription est disponible et que son usage est autorisé, elle pourrait aussi servir de source. » |
| LRPPN | « Dans le premier exemple, vous rédigez le PV dans une représentation simplifiée de l’éditeur actuel. » |
| Assistant de rédaction | « Il rapproche les extraits utiles et prépare un passage que vous pouvez modifier. » |
| XPN | « Le second exemple montre comment retrouver la même aide dans un futur éditeur. » |

**Sélecteur facultatif**  
« LRPPN · Simulation » · « XPN · Simulation »

Changer la présentation du cadre de l’éditeur et garder le même volet, les mêmes sources, le même texte et les mêmes choix. Ne pas compter ce changement comme une nouvelle audition. Cette comparaison illustre la réutilisation envisagée du module. Elle ne démontre ni migration réelle de dossier ni compatibilité technique.

Regrouper dans un seul fichier de données les noms « LRPPN », « XPN » et « Parole » ainsi que les textes de ce volet. Prévoir un réglage unique qui retire le sélecteur et la ligne XPN sans autre modification. Voir les points à valider.

**Mention permanente du volet**  
« Les écrans et les échanges entre logiciels sont simulés. »

## Expliquer le lien avec MIrAI Compte Rendu

À l’étape 1, le lien du bandeau « Pourquoi cette démonstration ? » ouvre l’introduction ci-dessous, accompagnée des pastilles « de 4 % à 40 % » de la visite actuelle. Aux étapes 2 à 5, le lien du bandeau « Ce que nous avons appris avec MCR » et le lien « En savoir plus » de la ligne d’enseignement ouvrent le paragraphe de l’étape. Au bilan, les quatre enseignements sont listés et chacun ouvre son paragraphe.

**Introduction**  
« Au ministère de l’Intérieur, Theodo a développé MIrAI Compte Rendu (MCR). Le service transcrit une réunion et prépare un compte rendu que l’agent relit et valide. Comment s’inspirer de cette expérience pour aider un enquêteur à rédiger un procès-verbal ? »

**Étape 2 (`#ecran-1`) · Éviter les ressaisies**  
« Pour utiliser MCR, les agents devaient quitter la visioconférence et importer leur enregistrement. Après l’intégration de MCR à la visioconférence, l’usage mensuel est passé de 4 % à 40 % des 50 000 agents visés. Ici, l’enquêteur retrouve les éléments de la plainte dans son éditeur. »

**Étape 3 (`#ecran-2`) · Faciliter le premier essai**  
« Avec MCR, beaucoup d’agents s’arrêtaient avant la première transcription. Pour cette audition, nous voulons vérifier qu’un enquêteur peut obtenir un premier passage utile dès l’ouverture du dossier. »

**Étape 4 (`#ecran-3`) · Retrouver les propos d’origine**  
« Pour relire un compte rendu, l’agent doit pouvoir vérifier ce qui a été dit. Dans ce PV, consulter les deux extraits aide l’enquêteur à repérer la question qui reste à poser. »

**Étape 5 (`#ecran-4`) · Mesurer le travail de correction**  
« Avec MCR, le suivi des usages nous a aidés à repérer l’étape qui freinait les agents. Pour le PV, nous voulons aussi savoir combien de temps prend la correction d’un passage et quelles erreurs subsistent après relecture. »

## Direction visuelle des nouveaux éléments

Le prototype actuel est soigné parce qu’il suit un système. Tout nouvel élément s’y conforme. Aucun ne doit ressembler à un formulaire ou à un tableau de bord.

**Les jetons existants, sans ajout.** Encre `--encre`, texte secondaire `--douce`, fond `--fond`, feuille `--feuille`, accent `--accent` et `--accent-pale`, surligneur `--surligneur`, divergence `--divergence`, voix `--voix`, filet `--filet`. Polices `--f-theodo` pour le commentaire et `--f-acte` pour le PV.

**Deux voix typographiques.**

- Police du PV (`--f-acte`) : tout ce qui est écrit sur la feuille, tous les extraits de sources, les réponses de Camille Moreau. Les citations sont en italique.
- Police du commentaire (`--f-theodo`) : titres, récit, consignes, boutons, volets, annotations, et la phrase inexacte de l’étape 5.

**Trois couleurs, trois sens.**

- L’accent désigne ce que le visiteur doit faire. Un seul élément en accent plein par état.
- Le surligneur désigne un horaire ou un passage cité. Il se trace de gauche à droite.
- La couleur de divergence désigne ce qui pose problème : le filet de la carte d’exercice, le trait qui barre la phrase inexacte. Rien d’autre.

**Élément par élément.**

| Élément | Apparence et mouvement |
| --- | --- |
| Volet latéral | Un seul composant pour les trois usages (MCR, fonctionnement, mesure du temps gagné). Il s’ouvre par-dessus la colonne gauche, à sa largeur, et ne masque jamais la feuille. Fond `--feuille`, filet `--filet`, pas d’ombre lourde. Glissement de 250 ms. Fermeture par Échap, par « Fermer » et par clic hors du volet. Le focus y est retenu, puis rendu au lien d’origine. |
| Consultation d’une source | Pas de fenêtre superposée. La source s’affiche dans la colonne des sources, reliée au passage par un trait. |
| Champ éditable | Il prend la place exacte du texte sur la feuille, dans la police du PV, sans bordure de formulaire : un simple filet en accent sous le passage et un curseur. |
| Carte d’exercice | Dans la colonne des sources. Fond `--fond`, filet gauche en couleur de divergence. Deux boutons de choix du même poids visuel : ne pas suggérer la bonne réponse par la couleur. |
| Frise des horaires | Un trait horizontal fin, deux repères ronds, libellés au-dessus et sources au-dessous. Pointillé pour une estimation, plein pour un constat, hachures pour l’intervalle inconnu. Aucun axe gradué, aucune graduation. |
| Aperçu avant ajout | Le texte proposé apparaît sur la feuille à 50 % d’opacité. Le passage remplacé est barré. La confirmation rend le texte opaque. |
| Annotations du bilan | Chiffre en grand dans la police du commentaire, libellé en dessous, trait fin vers la feuille. Apparition une à une, 120 ms d’écart. |
| Habillages LRPPN et XPN | Seul le cadre autour de la feuille change : barre de titre et bordure. La feuille, les sources et le texte restent strictement identiques. Deux habillages sobres et neutres, sans imiter l’apparence réelle d’un logiciel du ministère. |

**Mouvement.** Tout mouvement répond à une action du visiteur, sauf l’ouverture de l’étape 1. Réponse à un geste : 120 à 200 ms. Transformation d’une scène : 400 à 700 ms. Courbe `--courbe`. Avec le réglage de réduction des mouvements, afficher directement les états finaux, avec de simples fondus.

**À ne pas faire.** Fenêtres modales centrées, tableaux à bordures, pastilles de statut multicolores, icônes décoratives, cartes arrondies identiques, dégradés, texte en capitales, flèches dans les boutons.

## Règles de réalisation

- Garder les textes courts. Afficher une consigne à la fois, puis la remplacer par le résultat de l’action. Utiliser des formulations concrètes et le vouvoiement. Éviter les slogans, les formules génériques et les tirets demi-cadratins.
- Conserver l’identité visuelle de la visite. La feuille de PV reste le principal repère d’une étape à l’autre et ne se recharge jamais. Réserver les explications techniques aux volets.
- Chaque action importante doit rester disponible au clavier et sur écran tactile. Associer une légende textuelle au surlignage des heures et aux états de la frise. Annoncer les changements d’état aux lecteurs d’écran.
- Ne pas modifier le brouillon lors d’une simple navigation. Si le visiteur revient poser la question après avoir déjà rédigé un texte, afficher « Une nouvelle précision est disponible. Relisez votre passage. » et attendre sa décision.
- En accès direct à une étape, charger les seules informations nécessaires. Ne jamais inventer un clic, une réponse de Camille ou une correction du visiteur.
- Conserver la session en mémoire, dans un état unique partagé par les six étapes. Aucun enregistrement sonore, appel à un modèle externe, envoi de données, journal de frappe ou stockage durable. Tous les exemples sont fictifs. L’exercice illustre un usage possible de l’IA à partir de textes préécrits.
- Sur mobile, le parcours complet doit rester faisable, colonnes empilées. La parité des animations n’est pas exigée.

## Mode capture

Le paramètre `?etat=final` existe déjà. Il sert aux captures destinées au mémoire. Il devient la seule exception à la règle « ne jamais inventer un clic ».

- Avec ce paramètre, chaque adresse affiche l’état final d’un **parcours type** : trois champs repris, texte de l’étape 3 gardé, extraits comparés, question posée, correction conservée.
- Le bilan porte alors la mention visible « Exemple de parcours ».
- Aucune animation dans ce mode.
- Sans ce paramètre, rien n’est jamais crédité au visiteur.

## Grille de recette

| Test | Manipulation | Résultat attendu |
| --- | --- | --- |
| 1 | Passer de l’outil séparé au PV plusieurs fois. | Trois champs repris au maximum. Aucun doublon. |
| 2 | Écarter le premier texte puis avancer. | Le passage écarté ne réapparaît pas dans le brouillon. |
| 3 | Comparer les sources sans poser la question. | A3 reste absente. La frise reste dans son premier état. La phrase sur la dernière observation du vélo n’est jamais proposée. |
| 4 | Poser la question, revenir en arrière et la relire. | Une seule réponse A3 et une seule précision obtenue. A1 reste inchangée. |
| 5 | Choisir que la phrase « Le vélo de Camille Moreau a été volé à 18 h 30 » est fidèle. | Le visiteur peut relire l’extrait pertinent. L’erreur reste hors du PV. |
| 6 | Corriger le passage puis annuler. | Le texte antérieur et le compteur de corrections sont rétablis. |
| 7 | Modifier le texte à la main et changer d’éditeur simulé. | Texte, repères, choix et compteurs restent identiques. |
| 8 | Aller au bilan sans avoir terminé l’exercice. | Le bilan ne crédite aucune action fictive. Le retour à la rédaction est possible. |
| 9 | Recommencer la démonstration. | La réponse A3, les saisies, les choix et les compteurs précédents disparaissent. |
| 10 | Parcourir la visite au clavier, puis en vue mobile. | Les sources, la correction, le retour au PV et le bilan sont accessibles sans survol. |
| 11 | À 1366 x 768, passer par chaque état de chaque étape. | La page ne défile jamais. Seul l’intérieur d’un volet peut défiler. |
| 12 | Faire toute la visite sans ouvrir aucun volet. | Les quatre lignes d’enseignement ont été affichées, dont le chiffre de 4 % à 40 %. Le bilan liste les quatre enseignements. |
| 13 | Ouvrir chaque adresse avec `?etat=final`, puis sans. | Avec : parcours type et mention « Exemple de parcours ». Sans : aucune action créditée. |
| 14 | Ouvrir l’onglet réseau pendant une visite complète. | Aucune requête vers un domaine tiers. |
| 15 | Chercher « Dans l’acte », « Outil à part » et « Déclaration initiale » dans les textes affichés. | Aucune occurrence. |
| 16 | Chronométrer une visite complète en lisant tout. | Noter la durée réelle dans le compte rendu. |

## Ordre de développement conseillé

0. Mettre en place l’état de session unique et supprimer ce que le tableau « Ce qui change » marque comme supprimé.
1. Coder le scénario de bout en bout avec la question facultative et les deux variantes de relecture, sans animation.
2. Relier les passages à leurs sources. Gérer les corrections, les refus et les retours en arrière.
3. Construire la frise, la réponse de Camille Moreau et la carte d’exercice. Ce sont les trois éléments qui portent la visite.
4. Calculer le bilan à partir des actions de la session et le poser en annotations.
5. Ajouter les lignes d’enseignement, le volet et ses trois contenus, puis les habillages d’éditeur.
6. Ajouter le mode capture.
7. Exécuter les seize tests. Faire des captures de chaque état et les comparer à la section « À ne pas faire ».

Si le temps manque, couper par la fin de cette liste, jamais par le début.

## Points à valider avec Guillaume

Ne bloque pas dessus. Réalise le document tel quel et rappelle cette liste en fin de travail.

1. **XPN.** Le nommer et le présenter comme « futur éditeur » est à confirmer. Le réglage prévu permet de retirer la ligne et le sélecteur.
2. **Parole.** Vérifier que ce nom est le bon et qu’il sera compris du lecteur.
3. **Faits rapportés sur MCR.** « Les agents devaient quitter la visioconférence et importer leur enregistrement », « beaucoup d’agents s’arrêtaient avant la première transcription » : à confirmer par l’équipe MCR.
4. **Éléments retirés par rapport à la version précédente de ce document.** La facture F1, qui n’avait pas de point d’entrée dans le parcours. À rétablir si elle compte.
5. **Éléments retirés par rapport au prototype en ligne.** Le chronomètre du premier texte, la grille des cent feuilles, le bloc « Nos premières semaines à la Police nationale ».
6. **Durée.** Si le test 16 dépasse nettement trois minutes, revoir le titre de la visite.
