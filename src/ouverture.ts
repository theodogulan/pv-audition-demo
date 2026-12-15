// Le premier écran a deux états : le prologue, puis la plainte de Camille Moreau.

/** Prologue : 0 avant le premier fragment, 1 à 3 pour les trois fragments du titre, 4 quand tout est affiché. */
export type PhasePrologue = 0 | 1 | 2 | 3 | 4;
/** Passage à la plainte : les traits s'effacent, une onde paraît, la citation s'écrit, puis tout est affiché. */
export type PhasePlainte = 'efface' | 'onde' | 'ecrit' | 'fin';

export type Ouverture =
  | { etat: 'prologue'; phase: PhasePrologue; /** affiché d'un coup, sans transition */ direct: boolean }
  | { etat: 'plainte'; phase: PhasePlainte };

/** Instants du prologue, en millisecondes : un fragment du titre à chaque temps. */
export const TEMPS_PROLOGUE: [PhasePrologue, number][] = [[1, 300], [2, 1900], [3, 3300], [4, 4300]];
/** Instants du passage à la plainte : 2,5 s au plus, bouton compris. */
export const TEMPS_PLAINTE: [PhasePlainte, number][] = [['onde', 400], ['ecrit', 850], ['fin', 2050]];

export const prologueComplet = (): Ouverture => ({ etat: 'prologue', phase: 4, direct: true });
export const plainteAffichee = (): Ouverture => ({ etat: 'plainte', phase: 'fin' });
