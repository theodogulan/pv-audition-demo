// Logique de rapprochement : tables explicites par dossier, aucune détection générique.
import type { DossierId, PointId, Rubrique, SourceRef } from '../data/fixtures';

export interface PointDef {
  readonly id: PointId;
  readonly titre: string;
  readonly rubrique: Rubrique;
  /** Sources attendues, dans l’ordre d’affichage. */
  readonly sources: readonly SourceRef[];
}

export const POINTS: Readonly<Record<DossierId, readonly PointDef[]>> = {
  'DEMO-A': [
    { id: 'heure', titre: 'Heure à préciser', rubrique: 'circonstances', sources: ['A1', 'A2'] },
    { id: 'montants', titre: 'Montants à distinguer', rubrique: 'montants', sources: ['A1', 'A3'] },
  ],
  'DEMO-B': [
    { id: 'heure', titre: 'Heure à préciser', rubrique: 'circonstances', sources: ['B1', 'B2'] },
    { id: 'montants', titre: 'Montants à distinguer', rubrique: 'montants', sources: ['B1', 'B3'] },
  ],
};

export const pointPourRubrique = (d: DossierId, r: Rubrique): PointId | null =>
  POINTS[d].find((p) => p.rubrique === r)?.id ?? null;

/** Valeur activable dans une source, qui ouvre un rapprochement avec une autre. */
export interface Ancre {
  readonly source: SourceRef;
  readonly valeur: string;
  readonly cible: SourceRef;
}

export interface RapprochementHeure {
  readonly ancre: Ancre;
  readonly plainte: { label: string; valeur: string; ref: SourceRef };
  readonly constat: { label: string; valeur: string; ref: SourceRef };
  readonly inconnue: { label: string; ref: SourceRef };
  readonly derniere?: { label: string; valeur: string; ref: SourceRef };
  readonly mise_en_garde: string;
}

export const HEURE: Readonly<Record<DossierId, RapprochementHeure>> = {
  'DEMO-A': {
    ancre: { source: 'A1', valeur: '18 h 30', cible: 'A2' },
    plainte: { label: 'Heure indiquée dans la plainte', valeur: 'vers 18 h 30', ref: 'A1' },
    constat: { label: 'Heure du constat', valeur: '18 h 30', ref: 'A2' },
    inconnue: { label: 'Heure du vol inconnue', ref: 'A2' },
    derniere: { label: 'Vélo attaché à', valeur: '17 h 45', ref: 'A2' },
    mise_en_garde: 'Deux valeurs identiques peuvent décrire deux événements différents.',
  },
  'DEMO-B': {
    ancre: { source: 'B1', valeur: '16 h', cible: 'B2' },
    plainte: { label: 'Heure indiquée dans la plainte', valeur: 'vers 16 h', ref: 'B1' },
    constat: { label: 'Heure du constat', valeur: '16 h', ref: 'B2' },
    inconnue: { label: 'Heure du vol inconnue', ref: 'B2' },
    derniere: { label: 'Sac encore présent à', valeur: '15 h 10', ref: 'B2' },
    mise_en_garde: 'Deux valeurs identiques peuvent décrire deux événements différents.',
  },
};

export interface LigneMontant {
  readonly label: string;
  readonly valeur: string | null; // null => « Non renseigné »
  readonly ref: SourceRef;
  readonly precision?: string;
}
export interface RapprochementMontants {
  readonly lignes: readonly LigneMontant[];
  readonly explication: string;
}

export const MONTANTS: Readonly<Record<DossierId, RapprochementMontants>> = {
  'DEMO-A': {
    lignes: [
      { label: 'Estimation indiquée dans la déclaration initiale', valeur: '950 €', ref: 'A1' },
      { label: 'Prix d’achat indiqué sur la facture', valeur: '890 €', ref: 'A3' },
      { label: 'Valeur actuelle selon la facture', valeur: null, ref: 'A3' },
    ],
    explication:
      'Ces deux montants n’ont pas la même nature : une estimation de la victime et un prix d’achat. Ce n’est pas une erreur de calcul.',
  },
  'DEMO-B': {
    lignes: [
      { label: 'Évaluation du contenu dans la déclaration initiale', valeur: '600 €', ref: 'B1' },
      { label: 'Prix d’achat de la tablette sur le justificatif', valeur: '520 €', ref: 'B3', precision: 'La tablette seule' },
      { label: 'Valeur du reste du contenu', valeur: null, ref: 'B3' },
    ],
    explication:
      'Ces deux montants n’ont pas le même périmètre ni la même nature : une évaluation de l’ensemble du contenu et le prix d’achat de la tablette seule.',
  },
};

/** Table des reformulations simulées : ensemble exact de sources, quel que soit l’ordre. */
interface Regle {
  readonly dossier: DossierId;
  readonly point: PointId;
  readonly sources: readonly SourceRef[];
  readonly texte: string;
}
const REGLES: readonly Regle[] = [
  {
    dossier: 'DEMO-A', point: 'heure', sources: ['A2'],
    texte: 'Je déclare avoir attaché mon vélo à 17 h 45. À 18 h 30, je constate sa disparition. J’ignore l’heure du vol.',
  },
  {
    dossier: 'DEMO-A', point: 'montants', sources: ['A1', 'A3'],
    texte: 'La déclaration initiale comporte une estimation de 950 €. La facture présentée indique un prix d’achat de 890 €.',
  },
  {
    dossier: 'DEMO-B', point: 'heure', sources: ['B2'],
    texte: 'À 15 h 10, j’avais encore mon sac. À 16 h, je constate sa disparition. Je n’ai vu personne le prendre.',
  },
  {
    dossier: 'DEMO-B', point: 'montants', sources: ['B1', 'B3'],
    texte: 'La déclaration initiale évalue le contenu du sac à 600 €. Le justificatif indique un prix d’achat de 520 € pour la tablette seule.',
  },
];

const memeEnsemble = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && new Set(a).size === a.length && a.every((x) => b.includes(x));

export interface Proposition {
  readonly texte: string;
  readonly refs: readonly SourceRef[];
}

/** Rend la phrase préécrite, ou null si aucune règle ne correspond ou si une source manque. */
export function chercherReformulation(
  dossier: DossierId,
  point: PointId,
  cochees: readonly SourceRef[],
  disponibles: readonly SourceRef[],
): Proposition | null {
  if (!cochees.every((r) => disponibles.includes(r))) return null;
  const regle = REGLES.find((r) => r.dossier === dossier && r.point === point && memeEnsemble(r.sources, cochees));
  return regle ? { texte: regle.texte, refs: [...regle.sources] } : null;
}

/** Passage affiché par défaut pour chaque source et chaque point (sous-chaîne exacte de l’original). */
export const PASSAGES: Readonly<Record<string, string>> = {
  'A1:heure': 'Vol de mon vélo vers 18 h 30.',
  'A1:montants': 'Je l’estime à 950 €.',
  'A2:heure': 'À 18 h 30, il n’était plus là.',
  'A3:montants': 'Vélo de ville, prix d’achat de 890 €.',
  'B1:heure': 'Mon sac a disparu vers 16 h.',
  'B1:montants': 'J’évalue son contenu à 600 €.',
  'B2:heure': 'C’est à 16 h que j’ai remarqué sa disparition.',
  'B3:montants': 'Tablette, prix d’achat de 520 €.',
};
