# Une audition en trois minutes

Démonstration de Theodo, inspirée de MIrAI Compte Rendu (MCR). Le visiteur mène une audition fictive : Camille Moreau situe le vol de son vélo vers 18 h 30, puis dit avoir constaté sa disparition à 19 h. Une question de l’enquêteur change la façon de rédiger le procès-verbal.

> Dossier fictif, propositions préécrites, aucun service connecté. Ce site n’est pas un service de l’État.

Spécification : `docs/evolution-audition-v2.md`, complétée par `docs/prologue.md` pour le premier écran.

## Les six étapes

| Étape | Adresse | Ce que fait le visiteur |
| --- | --- | --- |
| 1 | `#ecran-0` | Il lit le prologue (cinq secondes d’animation, interrompues par le premier geste), puis la plainte en ligne. |
| 2 | `#ecran-1` | Il retrouve dans le PV trois informations déjà saisies. |
| 3 | `#ecran-2` | Il demande un premier texte et consulte l’origine de la phrase. |
| 4 | `#ecran-3` | Il compare deux horaires et peut poser une question à Camille Moreau. |
| 5 | `#ecran-4` | Il repère une erreur dans une proposition et la corrige. |
| 6 | `#ecran-5` | Il relit son brouillon et découvre le bilan de ses actions. |

**Mode capture** : `?etat=final` ouvre la plainte au premier écran et affiche à chaque adresse l’état final d’un parcours type, sans animation, signalé au bilan par « Exemple de parcours ». Sans ce paramètre, rien n’est crédité au visiteur.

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
src/donnees.ts   tous les textes, le dossier fictif, les noms LRPPN, XPN, Parole, et le réglage AFFICHER_XPN
src/secret.ts    la réponse de Camille Moreau et les textes qui la révèlent, masqués jusqu’à la question
src/session.ts   l’état unique de la session, partagé par les six étapes, et les règles du bilan
src/Scene.tsx    la feuille du PV, toujours présente, la colonne des sources, l’exercice, le bilan
src/Frise.tsx    la frise des deux horaires
src/Volet.tsx    le volet latéral (MCR, fonctionnement, mesure du temps gagné)
src/App.tsx      navigation, colonne gauche, consignes, bandeau, mode capture
e2e/audition.mjs recette des tests 1 à 23 dans Chrome
src/ouverture.ts les deux états du premier écran et leurs instants
```

**Retirer XPN** : passer `AFFICHER_XPN` à `false` dans `src/donnees.ts` retire le sélecteur et la ligne XPN du volet, sans autre modification.

## Garanties

- Aucune ressource externe, polices embarquées, politique de sécurité sans connexion sortante.
- Aucun enregistrement sonore, aucun modèle externe, aucun stockage durable. La session vit en mémoire et disparaît au rechargement.
- La réponse de Camille Moreau n’apparaît ni dans la page ni en clair dans le code avant la question. C’est un masquage, pas un chiffrement.
- Chaque état de chaque étape tient à 1366 × 768 sans défilement. Seul l’intérieur du volet défile.
- Clavier, toucher, lecteurs d’écran, mouvement réduit.
