// Données fictives immuables. Aucun nom, lieu, montant ou horaire réel.
export type DossierId = 'DEMO-A' | 'DEMO-B';
export type SourceRef = 'A1' | 'A2' | 'A3' | 'B1' | 'B2' | 'B3';
export type Rubrique = 'circonstances' | 'montants' | 'note';
export type PointId = 'heure' | 'montants';

export interface Source {
  readonly ref: SourceRef;
  readonly nature: string;
  readonly texte: string;
  readonly ordre: number;
  /** Une pièce facultative peut être retirée du contexte transmis au volet. */
  readonly facultative?: boolean;
}

export interface Dossier {
  readonly id: DossierId;
  readonly lettre: 'A' | 'B';
  readonly titreCas: string;
  readonly personne: string;
  readonly qualite: string;
  readonly date: string;
  readonly lieu: string;
  readonly sources: readonly Source[];
}

export const ACTE_TITRE = 'PV d’audition complémentaire';
export const NOTE_INITIALE = 'Reprendre les éléments du dossier lors de la relecture.';

export const DOSSIERS: Readonly<Record<DossierId, Dossier>> = Object.freeze({
  'DEMO-A': Object.freeze({
    id: 'DEMO-A',
    lettre: 'A',
    titreCas: 'Vol de vélo',
    personne: 'Camille Moreau',
    qualite: 'Victime',
    date: '17 juin',
    lieu: 'Place des Tilleuls',
    sources: Object.freeze([
      { ref: 'A1', nature: 'Déclaration initiale', ordre: 1, texte: 'Vol de mon vélo vers 18 h 30. Je l’estime à 950 €.' },
      { ref: 'A2', nature: 'Notes d’audition', ordre: 2, texte: 'Je l’ai attaché à 17 h 45. À 18 h 30, il n’était plus là. Je n’ai pas vu quand il a été pris.' },
      { ref: 'A3', nature: 'Facture déjà au dossier', ordre: 3, texte: 'Vélo de ville, prix d’achat de 890 €. La pièce ne renseigne pas sa valeur actuelle.' },
    ] as Source[]),
  }),
  'DEMO-B': Object.freeze({
    id: 'DEMO-B',
    lettre: 'B',
    titreCas: 'Vol de sac',
    personne: 'Sam Lenoir',
    qualite: 'Victime',
    date: '12 juin',
    lieu: 'Médiathèque des Ormes',
    sources: Object.freeze([
      { ref: 'B1', nature: 'Déclaration initiale', ordre: 1, texte: 'Mon sac a disparu vers 16 h. J’évalue son contenu à 600 €.' },
      { ref: 'B2', nature: 'Notes d’audition', ordre: 2, texte: 'Je l’avais encore à 15 h 10. C’est à 16 h que j’ai remarqué sa disparition. Je n’ai vu personne le prendre.' },
      { ref: 'B3', nature: 'Justificatif déjà au dossier', ordre: 3, facultative: true, texte: 'Tablette, prix d’achat de 520 €. Ce justificatif ne couvre pas le reste du contenu.' },
    ] as Source[]),
  }),
});

export const DOSSIER_IDS: readonly DossierId[] = ['DEMO-A', 'DEMO-B'];
export const autreDossier = (id: DossierId): DossierId => (id === 'DEMO-A' ? 'DEMO-B' : 'DEMO-A');
export const RUBRIQUE_LABELS: Readonly<Record<Rubrique, string>> = {
  circonstances: 'Circonstances',
  montants: 'Montants',
  note: 'Note de l’enquêteur',
};
