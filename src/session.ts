// L'état unique de la session, partagé par les six étapes. En mémoire seulement.
import { ERREUR, ETAPE5, MOTS_P1, P1, type Document, type Editeur, type Origine } from './donnees';
import { reveler } from './secret';

export interface Passage {
  id: string;
  texte: string;
  sources: Origine[];
  /** Retouché par l'enquêteur. */
  modifie: boolean;
  /** Correction issue de l'exercice de relecture. */
  correction: boolean;
}

export type EtatJet = 'vide' | 'ecriture' | 'propose' | 'modif' | 'garde' | 'ecarte' | 'saisie';
export type EtatExo = 'choix' | 'retour' | 'correction' | 'apercu' | 'confirme';

export interface Session {
  vue: 'separe' | 'pv';
  vueFaite: boolean;
  jet: EtatJet;
  mots: number;
  /** Texte en cours d'édition (modification de la proposition ou saisie libre). */
  edition: string;
  /** La phrase proposée a été sélectionnée : ses sources sont affichées. */
  phraseOuverte: boolean;
  jetDecide: boolean;
  passages: Passage[];
  compare: boolean;
  question: 'aucune' | 'posee' | 'passee';
  exo: { etat: EtatExo; choix: 'fidele' | 'precise' | null; texte: string; edite: boolean; edition: boolean };
  /** Brouillon avant la dernière insertion, pour « Annuler l'ajout ». */
  avantAjout: Passage[] | null;
  nouvellePrecision: boolean;
  consultees: Document[];
  editeur: Editeur;
  /** Mode capture : parcours type, signalé comme exemple. */
  exemple: boolean;
}

let compteur = 0;
export const idPassage = () => `p${++compteur}`;

export const sessionInitiale = (): Session => ({
  vue: 'separe',
  vueFaite: false,
  jet: 'vide',
  mots: 0,
  edition: '',
  phraseOuverte: false,
  jetDecide: false,
  passages: [],
  compare: false,
  question: 'aucune',
  exo: { etat: 'choix', choix: null, texte: '', edite: false, edition: false },
  avantAjout: null,
  nouvellePrecision: false,
  consultees: [],
  editeur: 'LRPPN',
  exemple: false,
});

/** Proposition de la carte de relecture, selon que la question a été posée ou non. */
export const reformulation = (s: Session) => (s.question === 'posee' ? reveler('reformulation') : ETAPE5.reformulationPassee);
export const sourcesReformulation = (s: Session): Origine[] => (s.question === 'posee' ? ['A3', 'A2'] : ['A1', 'A2']);

/** Le passage de l'étape 3 est-il resté tel que proposé ? */
export const passageType = (s: Session): Passage | undefined => s.passages.find((p) => !p.correction && !p.modifie && p.texte === P1);

/** Ce que l'aperçu propose d'écrire, et comment. */
export function planAjout(s: Session): { mode: 'remplacer' | 'choisir' | 'ajouter'; texte: string; sources: Origine[]; remplace?: Passage } {
  const texte = s.exo.texte;
  const type = passageType(s);
  if (type) {
    const paragraphe = s.exo.edite ? texte : s.question === 'posee' ? reveler('paragraphe') : ETAPE5.paragraphePassee;
    const sources: Origine[] = ['D1', ...sourcesReformulation(s)];
    return { mode: 'remplacer', texte: paragraphe, sources, remplace: type };
  }
  const sources = s.exo.edite && s.exo.texte !== reformulation(s) ? sourcesReformulation(s) : sourcesReformulation(s);
  return { mode: s.passages.length ? 'choisir' : 'ajouter', texte, sources };
}

export function appliquerAjout(s: Session, emplacement: 'remplacer' | 'avant' | 'apres' | 'ajouter'): Session {
  const plan = planAjout(s);
  const nouveau: Passage = { id: idPassage(), texte: plan.texte, sources: plan.sources, modifie: s.exo.edite, correction: true };
  let passages: Passage[];
  if (emplacement === 'remplacer' && plan.remplace) passages = s.passages.map((p) => (p.id === plan.remplace!.id ? nouveau : p));
  else if (emplacement === 'avant') passages = [nouveau, ...s.passages];
  else passages = [...s.passages, nouveau];
  return { ...s, passages, avantAjout: s.passages, exo: { ...s.exo, etat: 'confirme', edition: false } };
}

export const consulter = (s: Session, docs: Document[]): Session => {
  const nouveaux = docs.filter((d) => !s.consultees.includes(d));
  return nouveaux.length ? { ...s, consultees: [...s.consultees, ...nouveaux] } : s;
};

// ---- Bilan : uniquement à partir des actions réelles de la session ----
export interface ValeursBilan { champs: number; comparees: number; precision: number; sources: number; corriges: number }
export const bilan = (s: Session): ValeursBilan => ({
  champs: 3, // les trois champs de l'en-tête sont préremplis dans le PV
  comparees: s.compare ? 2 : 0,
  precision: s.question === 'posee' ? 1 : 0,
  sources: s.consultees.length,
  corriges: s.passages.filter((p) => p.correction || p.modifie).length,
});
export const aucuneAction = (s: Session) => {
  const b = bilan(s);
  return !b.comparees && !b.precision && !b.sources && !b.corriges && !s.passages.length;
};

/** Mode capture : l'état final d'un parcours type à la fin de l'étape demandée. */
export function parcoursType(etape: number): Session {
  const s = sessionInitiale();
  s.exemple = true;
  if (etape >= 2) { s.vue = 'pv'; s.vueFaite = true; }
  if (etape >= 3) {
    s.jet = 'garde';
    s.mots = MOTS_P1.length;
    s.jetDecide = true;
    s.passages = [{ id: idPassage(), texte: P1, sources: ['D1', 'A2'], modifie: false, correction: false }];
  }
  if (etape >= 4) { s.compare = true; s.question = 'posee'; }
  if (etape >= 5) {
    s.exo = { etat: 'confirme', choix: 'precise', texte: reveler('reformulation'), edite: false, edition: false };
    s.passages = [{ id: idPassage(), texte: reveler('paragraphe'), sources: ['D1', 'A3', 'A2'], modifie: false, correction: true }];
  }
  return s;
}

export const ERREUR_EXERCICE = ERREUR;
