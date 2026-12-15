# Du compte rendu au procès-verbal

Visite guidée de trois minutes : ce que Theodo a appris en construisant MIrAI Compte Rendu, et ce que cela change pour un enquêteur de la Police nationale.

> **Simulation didactique · Données fictives.** L’outil montré est une illustration scénarisée. Aucune IA réelle, aucun service connecté. Les seuls chiffres réels sont ceux de MIrAI Compte Rendu (de 4 % à 40 % des 50 000 agents cibles). Les autres sont marqués « illustratifs ».

Site publié : https://theodogulan.github.io/pv-audition-demo/

## La visite

| Écran | Ancre | Contenu |
| --- | --- | --- |
| 0 | `#ecran-0` | Ouverture : de quoi il s’agit, qui parle, durée |
| 1 | `#ecran-1` | L’outil va à l’agent, pas l’inverse (bascule « Outil à part » / « Dans l’acte ») |
| 2 | `#ecran-2` | La première utilisation décide de tout (premier jet en moins de deux secondes) |
| 3 | `#ecran-3` | L’IA propose, l’agent décide et signe (deux déclarations, l’enquêteur tranche) |
| 4 | `#ecran-4` | On mesure pour savoir où agir (entonnoir, chiffres illustratifs) |
| 5 | `#ecran-5` | Clôture : quatre enseignements et nos premières semaines |

Navigation : boutons Précédent et Suivant, flèches gauche et droite du clavier, bouton Retour du navigateur.

**Captures** : ajouter `?etat=final` affiche chaque scène dans son état final, par exemple `?etat=final#ecran-3`. Les captures de référence sont dans `captures/` (1366 × 768, état initial et final).

## Commandes

| Besoin | Commande |
| --- | --- |
| Installer | `npm install` |
| Lancer en local | `npm run dev`, puis http://localhost:5173 |
| Tests | `npm test` |
| Compiler | `npm run build` |
| Vérifier dans Chrome et refaire les captures | `npm run build && npm run test:e2e` (`CHROME_PATH` si Chrome n’est pas trouvé) |

Chaque push sur `main` lance les tests puis publie sur GitHub Pages (`.github/workflows/pages.yml`).

## Garanties techniques

- Site statique, sans serveur, sans ressource externe : polices système, aucun CDN, aucun script tiers.
- La page compilée porte une politique de sécurité (`Content-Security-Policy`) qui interdit toute connexion sortante. GitHub Pages ne permet pas d’en-têtes HTTP, elle est donc posée dans la page.
- Aucun cookie, aucun stockage, aucune mesure d’audience. `noindex, nofollow`.
- Clavier, focus visible, annonces `aria-live`, respect de `prefers-reduced-motion`.
- Chaque écran tient sans défilement à 1366 × 768, et aussi à 1366 × 657 (fenêtre Chrome avec ses barres).

## Arborescence

```
src/contenu.ts     tous les textes, repris du brief (docs/brief-refonte.md)
src/etats.ts       états initiaux et finaux des scènes
src/Gabarit.tsx    grille commune des écrans 1 à 4
src/scenes/        les quatre scènes
src/App.tsx        navigation, ancres, clavier, écrans 0 et 5
e2e/visite.mjs     vérification dans Chrome et captures
```
