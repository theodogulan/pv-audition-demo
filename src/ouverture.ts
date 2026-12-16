// Le premier écran a deux états : le prologue, puis la plainte de Camille Moreau.

/** Prologue, à droite : 0 avant l'onde, 1 l'onde se dessine, 2 la feuille paraît, 3 surlignage et signature, 4 tout est affiché. */
export type PhasePrologue = 0 | 1 | 2 | 3 | 4;
/** Passage à la plainte : les traits s'effacent, une onde paraît, la citation s'écrit, puis tout est affiché. */
export type PhasePlainte = 'efface' | 'onde' | 'ecrit' | 'fin';

export type Ouverture =
  | { etat: 'prologue'; phase: PhasePrologue; /** affiché d'un coup, sans transition */ direct: boolean }
  | { etat: 'plainte'; phase: PhasePlainte };

/** Instants du prologue, en millisecondes : un fragment du titre à chaque temps. */
export const TEMPS_PROLOGUE: [PhasePrologue, number][] = [[1, 100], [2, 1000], [3, 2000], [4, 2700]];
/** Instants du passage à la plainte : 2,5 s au plus, bouton compris. */
export const TEMPS_PLAINTE: [PhasePlainte, number][] = [['onde', 400], ['ecrit', 850], ['fin', 2050]];

export const prologueComplet = (): Ouverture => ({ etat: 'prologue', phase: 4, direct: true });
export const plainteAffichee = (): Ouverture => ({ etat: 'plainte', phase: 'fin' });
