# De la plainte au parquet

Démonstration de Theodo, inspirée de MIrAI Compte Rendu. Le visiteur joue un enquêteur qui reçoit Camille Moreau, personnage fictif, après le vol de son vélo. Il prépare un passage du PV, vérifie les pièces et suit le dossier jusqu’à une réception simulée au parquet. IA, documents et raccordements sont simulés localement.

Spécification : `docs/plainte-au-parquet.md`.

## Les onze étapes

| N° | Adresse | Action principale (et actions suivantes dans la même étape) |
| --- | --- | --- |
| 1 | `#plainte` | Ouvrir le dossier |
| 2 | `#preremplissage` | Préremplir le PV |
| 3 | `#comparaison` | Comparer les extraits avec l’IA |
| 4 | `#question` | Poser la question à Camille, puis Examiner la facture |
| 5 | `#facture` | Lire la facture avec l’IA, Demander cette précision à Camille, Demander un brouillon à l’IA |
| 6 | `#redaction` | Vérifier le texte avec les sources |
| 7 | `#relecture` | Ajouter ce passage au PV (ou Remplacer le passage du PV) |
| 8 | `#pieces` | Rattacher la facture, puis Préparer une synthèse avec l’IA |
| 9 | `#synthese` | Retenir cette synthèse |
| 10 | `#parquet` | Simuler la transmission au parquet, puis Voir le bilan |
| 11 | `#bilan` | Recommencer la démonstration |

Les anciennes adresses `#ecran-0` à `#ecran-5` restent valables. Une adresse qui désigne une étape dont les actions précédentes ne sont pas faites ramène à la première action manquante. Aucun bouton « Suivant ».

**Mode capture** : `?etat=final` montre chaque étape une fois son action faite, signalée au bilan par « Exemple de parcours ».

## Commandes

| Besoin | Commande |
| --- | --- |
| Installer | `npm install` |
| Lancer en local | `npm run dev`, puis http://localhost:5173 |
| Tests unitaires | `npm test` |
| Compiler | `npm run build` |
| Recette dans Chrome, captures et vidéo | `npm run build && npm run test:e2e` (`CHROME_PATH` si besoin, `ffmpeg` pour la vidéo, `VIDEO=0` pour s’en passer) |

Un push sur `main` lance les tests puis publie sur GitHub Pages.

## Organisation du code

```
src/donnees.ts   textes, dossier fictif (plainte, notes, facture FAC-DEMO-042, dossier DEMO-017), étapes et anciennes adresses
src/secret.ts    réponses de Camille et textes qui les révèlent, masqués jusqu’à la question correspondante
src/session.ts   état de la session, prérequis de chaque étape, insertion du passage, synthèse, réception simulée
src/Scene.tsx    feuille (plainte puis PV), pièces et extraits, facture, dossier, synthèse, circuit vers le parquet
src/Volet.tsx    volets MIrAI Compte Rendu, fonctionnement, bénéfices
src/App.tsx      navigation, colonne gauche, action principale de chaque étape
e2e/audition.mjs recette dans Chrome
```

## Garanties

- Aucune ressource externe, polices embarquées, politique de sécurité sans connexion sortante.
- Aucun enregistrement sonore, aucun modèle externe, aucun stockage durable. La session vit en mémoire et disparaît au rechargement.
- La réponse complémentaire de Camille Moreau n’apparaît ni dans la page ni en clair dans le code avant la question. C’est un masquage, pas un chiffrement.
- Chaque état de chaque étape tient à 1366 × 768 sans défilement. Seul l’intérieur du volet défile.
- Clavier, toucher, lecteurs d’écran, mouvement réduit.
