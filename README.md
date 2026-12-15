# Du compte rendu au procès-verbal

Visite guidée de trois minutes : ce que Theodo a appris en construisant MIrAI Compte Rendu, et ce que cela change pour un enquêteur de la Police nationale.

> **Simulation didactique · Données fictives.** L’outil montré est une illustration scénarisée. Aucune IA réelle, aucun service connecté. Les seuls chiffres réels sont ceux de MIrAI Compte Rendu (de 4 % à 40 % des 50 000 agents cibles). Les autres sont marqués « illustratifs ».

Site publié : https://theodogulan.github.io/pv-audition-demo/

## La visite

| Écran | Ancre | Contenu |
| --- | --- | --- |
| 1 sur 6 | `#ecran-0` | Introduction : le cas de Camille Moreau, MIrAI Compte Rendu, de 4 % à 40 % |
| 2 sur 6 | `#ecran-1` | Reprendre les informations de la plainte (« Outil séparé » ou « Dans le PV ») |
| 3 sur 6 | `#ecran-2` | Rédiger les premières lignes (« Proposer un texte ») |
| 4 sur 6 | `#ecran-3` | Quelle heure inscrire dans le PV ? (plainte, audition ou les deux) |
| 5 sur 6 | `#ecran-4` | Quelle étape faut-il améliorer ? (exemple fictif sur 100 enquêteurs) |
| 6 sur 6 | `#ecran-5` | Du brouillon à la signature : le PV repris de l’écran 4, quatre points à retenir |

Navigation : boutons Précédent et Suivant, flèches gauche et droite du clavier, bouton Retour du navigateur.

**Captures** : ajouter `?etat=final` affiche chaque scène dans son état final, sans animation, par exemple `?etat=final#ecran-3`. Les captures de référence sont dans `captures/` (1366 × 768, état initial et final), avec la vidéo du parcours complet `captures/parcours.mp4`.

## Direction visuelle

Une seule feuille de procès-verbal traverse la visite. Elle apparaît à l’écran 1, se remplit écran après écran, se multiplie en cent feuilles à l’écran 4 et revient annotée à la clôture. Deux matières : la voix (une onde) et l’écrit (le texte de la feuille). Deux voix typographiques : Bricolage Grotesque pour le commentaire de Theodo, Source Serif 4 pour l’acte. Les polices sont embarquées (`@fontsource-variable`, fichiers `woff2` servis par le site lui-même).

Le mouvement n’anime que `transform`, `opacity` et `stroke-dashoffset`. Avec `prefers-reduced-motion`, les états finaux s’affichent directement. Briefs : `docs/brief-refonte.md` et `docs/brief-direction-visuelle.md`.

## Commandes

| Besoin | Commande |
| --- | --- |
| Installer | `npm install` |
| Lancer en local | `npm run dev`, puis http://localhost:5173 |
| Tests | `npm test` |
| Compiler | `npm run build` |
| Vérifier dans Chrome, refaire les captures et la vidéo | `npm run build && npm run test:e2e` (`CHROME_PATH` si Chrome n’est pas trouvé, `ffmpeg` pour la vidéo, `VIDEO=0` pour s’en passer) |

Chaque push sur `main` lance les tests puis publie sur GitHub Pages (`.github/workflows/pages.yml`).

## Garanties techniques

- Site statique, sans serveur, sans ressource externe : polices système, aucun CDN, aucun script tiers.
- La page compilée porte une politique de sécurité (`Content-Security-Policy`) qui interdit toute connexion sortante. GitHub Pages ne permet pas d’en-têtes HTTP, elle est donc posée dans la page.
- Aucun cookie, aucun stockage, aucune mesure d’audience. `noindex, nofollow`.
- Clavier, focus visible, annonces `aria-live`, respect de `prefers-reduced-motion`.
- Chaque écran tient sans défilement à 1366 × 768, et aussi à 1366 × 657 (fenêtre Chrome avec ses barres).

## Arborescence

```
src/contenu.ts     tous les textes affichés et annoncés (source : docs/textes-visite.md)
src/etats.ts       états initiaux et finaux des scènes
src/Scene.tsx      la feuille persistante et ce qui l’entoure, écran par écran
src/Ouverture.tsx  écran 0 : la voix devient un titre
src/primitives.tsx l’onde, le surligneur, les boutons
src/mouvement.ts   règles de mouvement, mouvement réduit, mode capture
src/App.tsx        navigation, ancres, clavier, colonne de gauche, fil de progression
e2e/visite.mjs     vérification dans Chrome et captures
```
