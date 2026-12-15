# Assistant de rédaction du PV d’audition, prototype de simulation

Prototype local en français, cas d’usage 2, Police nationale. Il simule le volet **« Vérifier avec les sources »** dans un éditeur de procédure fictif. Tout est simulé, rien n’est connecté.

> **Simulation · Données fictives.** Les phrases proposées sont **préécrites**. Aucune intégration réelle n’a été testée : ni LRPPN, ni XPN, ni Ma Sécurité, ni Plainte en ligne, ni Parole, ni système métier. Les interfaces internes décrites ici sont fictives.

## Commandes

Prérequis : Node 20 ou plus récent, npm.

| Besoin | Commande |
| --- | --- |
| Installer | `npm install` |
| Lancer la démo | `npm run dev` puis ouvrir l’adresse affichée (http://localhost:5173) |
| Tests unitaires et d’interface | `npm test` |
| Vérifier les types | `npm run typecheck` |
| Compiler | `npm run build` (sortie dans `dist/`) |
| Prévisualiser la version compilée | `npm run preview` |
| Test navigateur du parcours | `npm run build && npm run test:e2e` (Chrome ou Chromium requis, sinon `CHROME_PATH=/chemin/vers/chrome`) |

Après chargement des ressources locales, tout fonctionne hors ligne. Il n’y a ni serveur métier, ni microphone, ni téléversement, ni modèle distant, ni clé d’API, ni stockage persistant. Un rechargement revient au scénario initial.

## Démo en trois minutes

Premier clic : **« Vérifier avec les sources »**. La démo s’ouvre directement sur DEMO-A, brouillon, curseur dans « Circonstances ».

| Temps | Geste |
| --- | --- |
| 0 à 30 s | Montrer l’acte prérempli (identité, date, lieu « Déjà renseigné ») et la note existante. Ouvrir « Vérifier avec les sources ». |
| 30 s à 1 min 15 | Activer « 18 h 30 » dans A1, lire A1 et A2 en regard. Cocher uniquement A2, « Proposer une phrase », puis « Écarter ». L’acte reste intact. |
| 1 min 15 à 2 min | « Rouvrir ce point », cocher A2, relire (modifier si besoin) et « Insérer dans le brouillon ». Revenir aux notes par le repère « Revoir les sources » en marge. |
| 2 min à 2 min 30 | Dans « Montants », cocher A1 et A3, expliquer les deux montants (estimation et prix d’achat), insérer puis « Annuler l’insertion ». |
| 2 min 30 à 3 min | Préparer à nouveau le passage. Dans « Animation », cliquer « Modifier la version », tenter l’insertion (« Le texte a changé. Relisez la sélection. »), reprendre la main dans le brouillon. |

Points à dire à voix haute : l’enquêteur reste auteur et signataire, rien ne s’écrit sans « Insérer dans le brouillon », la date et l’heure du vol ne sont jamais déduites (« Heure du vol inconnue »).

## Réglages utiles (panneau « Animation », fermé au lancement)

- **Dossier** A ou B (nouvelle session, brouillon vierge).
- **Hôte simulé** : LRPPN ou XPN, deux adaptateurs fictifs vers le même contrat. Le volet ne connaît ni leur nom ni leurs champs.
- **Justificatif B3** facultatif (dossier B). Sans B3, aucun extrait ni aperçu ne mentionne 520 €.
- **Capacité** : « Consultation » (sources et rédaction manuelle, insertion désactivée et bloquée aussi côté adaptateur) ou « Insertion ».
- **Niveau d’aide** : « Sans aide » (originaux en onglets classiques), « Sources seules » (volet, comparaison, reprise d’une citation), « Sources et reformulation ».
- **Délai artificiel** des réponses : aucun, 1,5 s ou 4 s, pour tester les réponses tardives.

## Incidents simulables

| Commande | Effet attendu |
| --- | --- |
| Modifier la version | Le brouillon change pendant la prévisualisation. L’insertion est refusée, le texte le plus récent est conservé, une nouvelle comparaison est exigée. |
| Retirer l’accès | Extraits, sélections et propositions disparaissent, les demandes en cours sont invalidées, la saisie manuelle reste possible. |
| Couper la source | Une source choisie devient indisponible, les suggestions qui en dépendent disparaissent, les autres sources restent utilisables. Aucun import n’est proposé. |
| Changer de dossier | Le volet se ferme, l’ancien contexte est invalidé. Une réponse tardive ne peut ni réafficher un extrait ni écrire dans le nouveau brouillon. |
| Réinitialiser | Données de départ, nouvelle session, état de l’exercice effacé. |

Un double clic sur l’insertion n’insère qu’une fois (identifiant d’opération unique). Une annulation n’est possible que tant que l’insertion reste le dernier changement : une saisie plus récente la désactive, ce qui évite d’effacer du texte de l’enquêteur.

## Protocole de comparaison avec et sans assistance

Activer « Mode exercice » dans « Animation ». La consigne s’affiche, sans point de vigilance : *« Complétez le passage sur les circonstances et les montants à partir des éléments du dossier. Quand le texte vous paraît prêt pour votre relecture finale, relisez-le puis terminez l’exercice. »*

1. L’animateur prépare dossier, hôte, capacité et niveau d’aide. Ces réglages ne comptent pas dans le temps.
2. Le participant clique « Ouvrir l’acte » : le chronomètre démarre à cet instant et inclut attentes, corrections et relecture.
3. « Terminer l’exercice » arrête le temps une seule fois, sans valider ni transmettre le texte. Un abandon et une demande d’aide se comptent séparément depuis « Animation ».
4. Le bilan (durée, compteurs) n’apparaît que dans « Animation ». La « vue de relecture » montre le texte et les originaux sans révéler mode, repères d’assistance ni temps, pour la relecture à l’aveugle.
5. L’animateur relève les compteurs **avant** de réinitialiser. Rien n’est exporté ni conservé. En mémoire : identifiant aléatoire de session, scénario, mode, temps et types d’événements (consultations, insertions, refus, annulations, conflits, demandes d’aide, abandons, fins). Aucun texte, nom, montant, extrait ni frappe, ni dans le journal ni dans la console.

Plan d’étude proposé :

- **J30, observer.** Suivre le parcours métier sur données fictives. Identifier les champs déjà repris, les recopies réelles et les contrôles volontaires. Confirmer le point d’insertion avec les enquêteurs, le responsable produit de la Police nationale et la direction de l’appui à l’investigation de l’ANFSI.
- **J60, comparer.** Six enquêteurs traitent chacun les deux dossiers, une fois sans aide et une fois avec les sources seules. Alterner l’ordre et le dossier associé à chaque mode. Garder l’hôte et ses capacités constants. Tester ensuite la reformulation séparément.
- **J90, décider.** Pour chaque paire, soustraire la durée avec aide de la durée sans aide, puis prendre la médiane des écarts. Comptabiliser séparément abandons et demandes d’aide. Un second lecteur ignorant le mode vérifie identité, chronologie, incertitude sur l’heure du vol, attribution des montants et absence de fait ajouté. Les omissions sont relevées à part.
- **Seuil exploratoire.** Poursuivre si le gain médian est positif, sans déformation critique liée à l’aide ni hausse des erreurs ou abandons. Toute confusion de dossiers arrête l’essai. Six participants ne suffisent pas à établir un gain en production.

## Hypothèses à valider avant tout raccordement

Confirmer les possibilités d’ouverture dans l’éditeur, les champs transmis, les sources accessibles, les usages autorisés des transcriptions, la gestion des versions et l’annulation. Si le volet est impossible, étudier avec les équipes une fenêtre compagnon ouverte par l’hôte sur le même dossier. Rester en simulation jusqu’à validation du cadre de traitement, des habilitations, de la traçabilité, de la conservation, de l’hébergement et des conditions d’homologation.

## Mise en ligne (non réalisée)

Rien n'a été déployé. La version compilée est un site statique (`dist/`), sans serveur. Trois configurations sont prêtes :

| Hébergeur | Marche à suivre |
| --- | --- |
| Netlify | Importer le dépôt : `netlify.toml` fournit commande, dossier publié et en-têtes. |
| Vercel | Importer le dépôt : `vercel.json` fournit la même chose. |
| GitHub Pages | Onglet Actions, lancer « Déployer la démo (GitHub Pages) » (déclenchement manuel, tests exécutés avant). |

Les en-têtes imposent une politique CSP sans aucune connexion sortante (`connect-src 'none'`), interdisent l'indexation et l'affichage dans un cadre. Le site ne contient que des données fictives : à garder derrière un accès restreint si l'hébergeur le permet, et à ne jamais associer à un identifiant ou un service réel.

## Architecture

```
src/data/        données fictives immuables (dossiers A et B)
src/matching/    rapprochements et table des reformulations, explicites par dossier
src/host/        contrat asynchrone (contract.ts), brouillon et repères (draft.ts),
                 hôte simulé et incidents (simulator.ts), deux adaptateurs (adapters.ts)
src/panel/       volet « Vérifier avec les sources » (ne dépend que du contrat)
src/components/  acte, séparateur, pièces (sans aide), Animation, relecture, consigne
src/exercise/    mode Exercice : chronomètre à horloge injectable et compteurs
e2e/             test navigateur du parcours sur la version compilée
```

Le contrat `HostPort` expose : `ouvrirContexte`, `lireSources`, `proposer`, `inserer`, `annuler`, `fermer`, plus `abonner` pour les notifications de l’hôte (accès retiré, source coupée, capacités). Chaque demande porte la session, l’acte et la version attendue, vérifiées au moment d’écrire.

## Recette (dernier passage : tout exécuté)

| Test | Vérifié par | Résultat |
| --- | --- | --- |
| T1 Ouvrir A puis le volet | `App.test.tsx` (T1) et navigateur | Réussi |
| T2 « 18 h 30 », A2 seule, proposer | `App.test.tsx` (T2), `host.test.ts` (table), navigateur | Réussi |
| T3 A1 et A3, proposer, écarter | `App.test.tsx` (T3) et navigateur | Réussi |
| T4 Modifier, double clic, annuler | `App.test.tsx` (T4 et parcours), `host.test.ts`, navigateur | Réussi |
| T5 Réponse retardée de A, ouvrir B (y compris A vers B vers A) | `App.test.tsx` (T5, T5 bis), `host.test.ts` | Réussi |
| T6 Modifier la version, retirer l’accès | `App.test.tsx` (T6 deux cas), `host.test.ts` | Réussi |
| T7 B sans B3, désactiver l’aide | `App.test.tsx` (T7), `host.test.ts` | Réussi |
| T8 Fermer, terminer, réinitialiser | `App.test.tsx` (T8, exercice), navigateur (rechargement) | Réussi |

Détail des contrôles automatiques : 57 tests (Vitest, jsdom) et 25 contrôles dans Chrome sur la version compilée (1 366 × 768 et 960 px, Échap, séparateur au clavier, aucune requête externe, aucun message console, aucun stockage navigateur, rechargement).

## Limites restantes

- Aucune intégration réelle testée. Les deux adaptateurs sont des maquettes, leurs formats de version et de rubriques sont inventés.
- Les reformulations sont préécrites pour quatre combinaisons exactes de sources. Toute autre sélection laisse la rédaction libre. Il n’y a pas de détecteur générique.
- La transcription facultative des notes n’est pas simulée (le sujet est optionnel dans le cahier des charges).
- « Voir le contexte » et les consultations sont comptés en exercice, mais pas le simple défilement.
- Le chronomètre mesure le temps réel de la page. Un onglet mis en veille par le navigateur compte comme du temps écoulé.
- Le test navigateur couvre le parcours principal et la mise en page à deux largeurs. Il ne remplace pas une relecture visuelle humaine, ni un test avec un lecteur d’écran, ni un test avec de vrais enquêteurs.
- Les attributs ARIA et le focus visible sont contrôlés, mais aucune validation d’accessibilité formelle (RGAA) n’a été faite.
- Aucun déploiement n’a été réalisé.
