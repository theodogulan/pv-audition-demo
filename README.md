# De l’audition au procès-verbal

Démonstration de Theodo, inspirée de MIrAI Compte Rendu. Le visiteur mène l’audition fictive de Camille Moreau et rédige, avec une IA simulée, le passage sur les circonstances du vol de son vélo.

Spécification : `docs/parcours-guide.md`, révisée par `docs/audit-editorial.md`.

## Les six étapes, une action principale chacune

| Étape | Adresse | Action principale |
| --- | --- | --- |
| 1. La plainte | `#ecran-0` | Ouvrir le dossier d’audition |
| 2. L’audition | `#ecran-1` | Comparer les extraits avec l’IA |
| 3. Le point à préciser | `#ecran-2` | Poser cette question à Camille (sous la question) |
| 4. La réponse | `#ecran-3` | Demander à l’IA de rédiger le passage |
| 5. La rédaction | `#ecran-4` | Vérifier le texte avec les sources, puis Ajouter ce passage au PV |
| 6. Le bilan | `#ecran-5` | Revenir au passage ou Recommencer la démonstration |

Il n’y a pas de bouton « Étape suivante ». Un accès direct à une étape dont l’action précédente n’est pas faite (adresse, clavier) ramène à la première action manquante.

**Mode capture** : `?etat=final` affiche à chaque adresse l’état d’un parcours type, signalé au bilan par « Exemple de parcours ».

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
src/donnees.ts   tous les textes et le dossier fictif
src/secret.ts    la réponse complémentaire et les textes qui la révèlent, masqués jusqu’à la question
src/session.ts   l’état unique de la session, les prérequis de chaque étape, l’insertion du passage
src/Scene.tsx    la feuille (plainte puis PV), la colonne des extraits, les traits de relecture
src/Volet.tsx    les volets : lien avec MIrAI Compte Rendu, fonctionnement (avec la comparaison des modes de saisie), temps gagné
src/App.tsx      navigation, colonne gauche, actions principales
e2e/audition.mjs recette du document dans Chrome
```

## Garanties

- Aucune ressource externe, polices embarquées, politique de sécurité sans connexion sortante.
- Aucun enregistrement sonore, aucun modèle externe, aucun stockage durable. La session vit en mémoire et disparaît au rechargement.
- La réponse complémentaire de Camille Moreau n’apparaît ni dans la page ni en clair dans le code avant la question. C’est un masquage, pas un chiffrement.
- Chaque état de chaque étape tient à 1366 × 768 sans défilement. Seul l’intérieur du volet défile.
- Clavier, toucher, lecteurs d’écran, mouvement réduit.
